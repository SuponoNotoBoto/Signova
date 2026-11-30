"""Unit tests for the Signova Python AI pipeline modules (PRD Sections 18-21)."""

from __future__ import annotations

import sys
import tempfile
import unittest
from pathlib import Path

SCRIPTS_DIR = Path(__file__).resolve().parents[1] / "scripts"
if str(SCRIPTS_DIR) not in sys.path:
    sys.path.insert(0, str(SCRIPTS_DIR))

from collect_data import register_sample_metadata
from evaluate_model import compute_signer_independent_metrics
from evaluate_similarity import cosine_similarity, dtw_distance, evaluate_retrieval_queries
from extract_landmarks import pack_canonical_hands
from harmonize_labels import harmonize_records, normalize_gloss, resolve_target_label
from inspect_dataset import audit_records
from inspect_video_quality import evaluate_technical_metrics
from preprocess_data import (
    interpolate_missing_frames,
    normalize_canonical_frame,
    resample_sequence,
    split_signer_independent,
)


class SignovaAiPipelineTests(unittest.TestCase):
    def test_label_harmonization_and_variant_strategy(self) -> None:
        self.assertEqual(normalize_gloss("terima_kasih"), "TERIMA KASIH")
        self.assertEqual(resolve_target_label("MAKASIH", "JOGJA_01", strategy="vocabulary"), "TERIMA KASIH")
        self.assertEqual(resolve_target_label("MAKASIH", "JOGJA_01", strategy="variant"), "TERIMA KASIH__JOGJA_01")

        out = harmonize_records(
            [
                {"gloss": "makasih", "region": "DKI Jakarta", "source": "WL-BISINDO"},
                {"gloss": "TERIMA_KASIH", "region": "Yogyakarta", "variant_code": "YOG", "source": "Community"},
            ],
            strategy="variant",
        )
        self.assertEqual(out["record_count"], 2)
        self.assertEqual(len(out["cross_source_warnings"]), 1)
        self.assertEqual(out["records"][1]["target_label"], "TERIMA KASIH__YOG")

    def test_dataset_audit_checks_governance_and_signer_balance(self) -> None:
        report = audit_records(
            [
                {
                    "sample_id": "s1",
                    "gloss": "HALO",
                    "anonymized_signer_id": "SIG01",
                    "source": "Independent",
                    "license": "CC-BY-4.0",
                    "consent": True,
                    "region": "DKI Jakarta",
                },
                {
                    "sample_id": "s2",
                    "gloss": "HALO",
                    "anonymized_signer_id": "SIG01",
                    "source": "Independent",
                    "license": "",
                    "consent": False,
                    "region": "DKI Jakarta",
                },
            ]
        )
        self.assertEqual(report["total_samples"], 2)
        self.assertEqual(report["governance_issue_count"], 1)
        self.assertGreaterEqual(len(report["balance_warnings"]), 2)

    def test_collect_metadata_registration_and_manifest(self) -> None:
        with tempfile.TemporaryDirectory() as tmp:
            tmp_dir = Path(tmp)
            meta_file = register_sample_metadata(
                output_dir=tmp_dir,
                gloss="terima kasih",
                signer_id="SIG_A",
                source_name="Independent Test",
                region="Jawa Barat",
                variant_code="BDG_01",
            )
            self.assertTrue(meta_file.exists())
            self.assertTrue((tmp_dir / "collection_manifest.json").exists())

    def test_quality_metrics_never_auto_reject_language_variant(self) -> None:
        good = evaluate_technical_metrics(1280, 720, 30.0, 2.0, 120.0, 80.0, 0.05, 0.1)
        self.assertEqual(good["technical_recommendation"], "Lolos Pemeriksaan Teknis")
        self.assertTrue(good["human_review_required"])

        dark_blur = evaluate_technical_metrics(320, 240, 10.0, 0.4, 20.0, 12.0, 0.6, 0.7)
        self.assertEqual(dark_blur["technical_recommendation"], "Perlu Ditinjau")
        self.assertIn("low_resolution", dark_blur["flags"])
        self.assertIn("high_missing_hand_landmarks", dark_blur["flags"])

    def test_canonical_hand_packing_and_wrist_normalization(self) -> None:
        left_hand = [(0.5 + i * 0.01, 0.5, 0.0) for i in range(21)]
        right_hand = [(0.2 + i * 0.02, 0.3, 0.0) for i in range(21)]
        vec, presence = pack_canonical_hands([("Right", right_hand), ("Left", left_hand)])
        self.assertEqual(presence, [1, 1])
        self.assertAlmostEqual(vec[0], 0.5)
        self.assertAlmostEqual(vec[63], 0.2)

        norm = normalize_canonical_frame(vec)
        # Wrist landmarks at indices 0..2 (left) and 63..65 (right) normalize to 0.0
        self.assertEqual(norm[0:3], [0.0, 0.0, 0.0])
        self.assertEqual(norm[63:66], [0.0, 0.0, 0.0])

    def test_interpolation_resampling_and_signer_independent_split(self) -> None:
        seq = [[1.0] * 126, [0.0] * 126, [3.0] * 126]
        filled = interpolate_missing_frames(seq, max_gap=2)
        self.assertAlmostEqual(filled[1][0], 2.0)

        resampled = resample_sequence(filled, target_frames=30)
        self.assertEqual(len(resampled), 30)

        samples = [
            {"sample_id": f"a{i}", "anonymized_signer_id": f"SIG_{i % 5}", "label": "HALO"}
            for i in range(15)
        ]
        splits = split_signer_independent(samples)
        train_s = set(splits["signers"]["train"])
        val_s = set(splits["signers"]["val"])
        test_s = set(splits["signers"]["test"])
        self.assertTrue(train_s.isdisjoint(test_s))
        self.assertTrue(train_s.isdisjoint(val_s))
        self.assertTrue(val_s.isdisjoint(test_s))

    def test_signer_independent_evaluation_and_similarity_metrics(self) -> None:
        metrics = compute_signer_independent_metrics(
            y_true=["HALO", "MAAF", "UNKNOWN", "HALO"],
            y_pred=["HALO", "MAAF", "HALO", "UNKNOWN"],
            confidences=[0.91, 0.84, 0.62, 0.40],
            regions=["DKI Jakarta", "Yogyakarta", "DKI Jakarta", "Yogyakarta"],
        )
        self.assertAlmostEqual(metrics["macro_f1"], 0.75)
        self.assertAlmostEqual(metrics["unknown_sign_far"], 1.0)
        self.assertAlmostEqual(metrics["known_sign_frr"], 0.3333)
        self.assertIn("Yogyakarta", metrics["by_region"])

        self.assertAlmostEqual(cosine_similarity([1.0, 2.0], [1.0, 2.0]), 1.0)
        self.assertAlmostEqual(dtw_distance([[0.0, 1.0], [1.0, 2.0]], [[0.0, 1.0], [1.0, 2.0]]), 0.0)
        retrieval = evaluate_retrieval_queries(
            [
                {"expected": "HALO", "candidates": [{"label": "HALO", "score": 0.9}]},
                {"expected": "MAAF", "candidates": [{"label": "TOLONG", "score": 0.6}, {"label": "MAAF", "score": 0.5}]},
                {"expected": "UNKNOWN", "candidates": [{"label": "HALO", "score": 0.2}]},
            ]
        )
        self.assertAlmostEqual(retrieval["top1_accuracy"], 0.5)
        self.assertAlmostEqual(retrieval["recall_at_3"], 1.0)
        self.assertAlmostEqual(retrieval["mrr"], 0.75)
        self.assertAlmostEqual(retrieval["unknown_query_rejection"], 1.0)


if __name__ == "__main__":
    unittest.main()
