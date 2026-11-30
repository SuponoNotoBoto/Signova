"""Preprocess extracted BISINDO landmark sequences into training-ready datasets.

Aligned with Signova PRD Sections 20.7 (Preprocessing), 20.8 (Signer-Independent Splitting),
20.9 (Coach Reference Dataset), and 20.10 (Dataset Versioning).
"""

from __future__ import annotations

import argparse
import json
import math
from datetime import datetime, timezone
from pathlib import Path
from typing import Any

FEATURE_DIM = 126
HAND_DIM = 63
TARGET_FRAMES = 30


def _is_nonzero(vec: list[float]) -> bool:
    return any(abs(v) > 1e-8 for v in vec)


def interpolate_missing_frames(
    sequence: list[list[float]],
    max_gap: int = 3,
) -> list[list[float]]:
    """Linearly fill short zero-landmark dropouts without fabricating long sequences."""
    if not sequence:
        return []
    out = [list(frame) for frame in sequence]
    n = len(out)
    valid_indices = [i for i, frame in enumerate(out) if _is_nonzero(frame)]
    if len(valid_indices) < 2:
        return out

    for left_idx, right_idx in zip(valid_indices, valid_indices[1:]):
        gap = right_idx - left_idx - 1
        if 0 < gap <= max_gap:
            left_frame = out[left_idx]
            right_frame = out[right_idx]
            for step in range(1, gap + 1):
                alpha = step / (gap + 1)
                out[left_idx + step] = [
                    (1.0 - alpha) * l_val + alpha * r_val
                    for l_val, r_val in zip(left_frame, right_frame)
                ]
    return out


def normalize_hand_slot(hand_slice: list[float]) -> list[float]:
    """Translate hand landmarks to wrist (idx 0) and scale by wrist->middle-MCP palm span."""
    if len(hand_slice) != HAND_DIM or not _is_nonzero(hand_slice):
        return [0.0] * HAND_DIM

    wx, wy, wz = hand_slice[0], hand_slice[1], hand_slice[2]
    # Middle finger MCP is landmark 9 -> base index 27
    mx, my, mz = hand_slice[27], hand_slice[28], hand_slice[29]
    palm_span = math.sqrt((mx - wx) ** 2 + (my - wy) ** 2 + (mz - wz) ** 2)
    scale = palm_span if palm_span > 1e-4 else 1.0

    normalized = [0.0] * HAND_DIM
    for lm_idx in range(21):
        base = lm_idx * 3
        normalized[base] = round((hand_slice[base] - wx) / scale, 6)
        normalized[base + 1] = round((hand_slice[base + 1] - wy) / scale, 6)
        normalized[base + 2] = round((hand_slice[base + 2] - wz) / scale, 6)
    return normalized


def normalize_canonical_frame(frame: list[float]) -> list[float]:
    if len(frame) < FEATURE_DIM:
        padded = list(frame) + [0.0] * (FEATURE_DIM - len(frame))
    else:
        padded = list(frame[:FEATURE_DIM])
    left = normalize_hand_slot(padded[:HAND_DIM])
    right = normalize_hand_slot(padded[HAND_DIM:FEATURE_DIM])
    return left + right


def resample_sequence(sequence: list[list[float]], target_frames: int = TARGET_FRAMES) -> list[list[float]]:
    if not sequence or target_frames <= 0:
        return []
    n = len(sequence)
    if n == target_frames:
        return [list(f) for f in sequence]
    out = []
    for i in range(target_frames):
        idx = 0 if target_frames == 1 else min(n - 1, round((i / (target_frames - 1)) * (n - 1)))
        out.append(list(sequence[idx]))
    return out


def preprocess_sample_sequence(
    sequence: list[list[float]],
    target_frames: int = TARGET_FRAMES,
    max_gap: int = 3,
) -> list[list[float]]:
    filled = interpolate_missing_frames(sequence, max_gap=max_gap)
    normalized = [normalize_canonical_frame(frame) for frame in filled]
    return resample_sequence(normalized, target_frames=target_frames)


def split_signer_independent(records: list[dict[str, Any]]) -> dict[str, Any]:
    """Group strictly by anonymized_signer_id so no signer appears in both train and test."""
    signers = sorted({str(r.get("anonymized_signer_id") or "UNKNOWN") for r in records})
    if len(signers) == 0:
        return {"train": [], "val": [], "test": [], "signers": {}, "warning": "No samples found."}

    if len(signers) < 3:
        return {
            "train": records,
            "val": [],
            "test": [],
            "signers": {"train": signers, "val": [], "test": []},
            "warning": (
                f"Only {len(signers)} signer(s) available; signer-independent val/test splits require >= 3 distinct signers."
            ),
        }

    n = len(signers)
    test_count = max(1, round(n * 0.2))
    val_count = max(1, round(n * 0.15))
    if test_count + val_count >= n:
        test_count = 1
        val_count = 1

    train_signers = set(signers[: n - val_count - test_count])
    val_signers = set(signers[n - val_count - test_count : n - test_count])
    test_signers = set(signers[n - test_count :])

    train = [r for r in records if str(r.get("anonymized_signer_id") or "UNKNOWN") in train_signers]
    val = [r for r in records if str(r.get("anonymized_signer_id") or "UNKNOWN") in val_signers]
    test = [r for r in records if str(r.get("anonymized_signer_id") or "UNKNOWN") in test_signers]

    return {
        "train": train,
        "val": val,
        "test": test,
        "signers": {
            "train": sorted(train_signers),
            "val": sorted(val_signers),
            "test": sorted(test_signers),
        },
        "warning": None,
    }


def run_preprocessing_pipeline(
    input_dir: Path,
    output_dir: Path,
    target_frames: int = TARGET_FRAMES,
    max_missing_ratio: float = 0.4,
    strategy: str = "vocabulary",
) -> dict[str, Any]:
    from harmonize_labels import resolve_target_label

    output_dir.mkdir(parents=True, exist_ok=True)
    raw_files = sorted(input_dir.glob("*.json")) if input_dir.exists() else []
    accepted: list[dict[str, Any]] = []
    rejected: list[dict[str, Any]] = []

    for f in raw_files:
        row = json.loads(f.read_text(encoding="utf-8"))
        missing_ratio = float(row.get("missing_landmark_ratio", 0.0))
        seq = row.get("sequence", [])
        if missing_ratio > max_missing_ratio or len(seq) == 0:
            rejected.append({"sample_id": row.get("sample_id", f.stem), "missing_ratio": missing_ratio})
            continue
        gloss = str(row.get("gloss", "UNKNOWN"))
        variant_code = str(row.get("variant_code", "STANDARD"))
        label = resolve_target_label(gloss, variant_code, strategy=strategy)
        accepted.append(
            {
                "sample_id": row.get("sample_id", f.stem),
                "gloss": gloss,
                "variant_code": variant_code,
                "label": label,
                "region": str(row.get("region", "Wilayah Belum Tercatat")),
                "source": str(row.get("source", "Unknown")),
                "anonymized_signer_id": str(row.get("anonymized_signer_id", "UNKNOWN")),
                "sequence": preprocess_sample_sequence(seq, target_frames=target_frames),
            }
        )

    labels = sorted({item["label"] for item in accepted})
    label_to_idx = {lbl: idx for idx, lbl in enumerate(labels)}
    for item in accepted:
        item["label_index"] = label_to_idx[item["label"]]

    splits = split_signer_independent(accepted)
    for split_name in ("train", "val", "test"):
        (output_dir / f"{split_name}.json").write_text(
            json.dumps(splits[split_name], ensure_ascii=False),
            encoding="utf-8",
        )

    label_map_payload = {"labels": labels, "label_to_index": label_to_idx, "strategy": strategy}
    (output_dir / "label_map.json").write_text(
        json.dumps(label_map_payload, indent=2, ensure_ascii=False), encoding="utf-8"
    )

    coach_refs = {}
    for item in accepted:
        coach_refs.setdefault(
            item["label"],
            {
                "label": item["label"],
                "variant_code": item["variant_code"],
                "region": item["region"],
                "signer_id": item["anonymized_signer_id"],
                "feature_version": "canonical_126_wrist_palm_v1",
                "sequence": item["sequence"],
            },
        )
    (output_dir / "coach_references.json").write_text(
        json.dumps(list(coach_refs.values()), ensure_ascii=False), encoding="utf-8"
    )

    version_manifest = {
        "version_id": f"ds-{datetime.now(timezone.utc).strftime('%Y%m%d%H%M%S')}",
        "created_at": datetime.now(timezone.utc).isoformat(),
        "preprocessing_version": "canonical_126_wrist_palm_v1",
        "target_frames": target_frames,
        "feature_dim": FEATURE_DIM,
        "accepted_count": len(accepted),
        "rejected_count": len(rejected),
        "labels": labels,
        "regions": sorted({item["region"] for item in accepted}),
        "sources": sorted({item["source"] for item in accepted}),
        "signers": splits["signers"],
        "warning": splits["warning"],
    }
    (output_dir / "dataset_version.json").write_text(
        json.dumps(version_manifest, indent=2, ensure_ascii=False), encoding="utf-8"
    )
    return version_manifest


def main() -> None:
    parser = argparse.ArgumentParser(description="Preprocess extracted BISINDO landmark JSON files.")
    parser.add_argument("--input-dir", type=Path, default=Path("ai/dataset/landmarks"))
    parser.add_argument("--output-dir", type=Path, default=Path("ai/dataset/processed"))
    parser.add_argument("--target-frames", type=int, default=TARGET_FRAMES)
    parser.add_argument("--max-missing-ratio", type=float, default=0.4)
    parser.add_argument("--strategy", choices=["vocabulary", "variant"], default="vocabulary")
    args = parser.parse_args()

    manifest = run_preprocessing_pipeline(
        input_dir=args.input_dir,
        output_dir=args.output_dir,
        target_frames=args.target_frames,
        max_missing_ratio=args.max_missing_ratio,
        strategy=args.strategy,
    )
    print(json.dumps(manifest, indent=2, ensure_ascii=False))


if __name__ == "__main__":
    main()
