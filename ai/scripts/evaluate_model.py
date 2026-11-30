"""Signer-independent evaluation for BISINDO recognition (PRD Sections 21.2 & 21.3).

Computes Accuracy, Macro Precision/Recall/F1, Confusion Matrix, Unknown-Sign FAR,
Known-Sign FRR, Inference Latency, and Regional/Variant performance breakdowns.
"""

from __future__ import annotations

import argparse
import json
import time
from collections import defaultdict
from pathlib import Path
from typing import Any


def compute_signer_independent_metrics(
    y_true: list[str],
    y_pred: list[str],
    confidences: list[float] | None = None,
    unknown_label: str = "UNKNOWN",
    accept_threshold: float = 0.50,
    regions: list[str] | None = None,
    variants: list[str] | None = None,
    latency_ms_per_sample: float | None = None,
) -> dict[str, Any]:
    if len(y_true) != len(y_pred):
        raise ValueError("y_true and y_pred must have equal length.")

    labels = sorted({*y_true, *y_pred} - {unknown_label})
    matrix_labels = sorted({*labels, *( [unknown_label] if unknown_label in y_true or unknown_label in y_pred else [] )})
    label_idx = {lbl: i for i, lbl in enumerate(matrix_labels)}
    confusion = [[0 for _ in matrix_labels] for _ in matrix_labels]

    correct = 0
    for yt, yp in zip(y_true, y_pred):
        confusion[label_idx[yt]][label_idx[yp]] += 1
        if yt == yp:
            correct += 1

    total = len(y_true)
    accuracy = round(correct / total, 4) if total > 0 else 0.0

    per_class: dict[str, dict[str, float | int]] = {}
    precisions: list[float] = []
    recalls: list[float] = []
    f1s: list[float] = []

    for lbl in labels:
        tp = sum(1 for yt, yp in zip(y_true, y_pred) if yt == lbl and yp == lbl)
        fp = sum(1 for yt, yp in zip(y_true, y_pred) if yt != lbl and yp == lbl)
        fn = sum(1 for yt, yp in zip(y_true, y_pred) if yt == lbl and yp != lbl)
        support = sum(1 for yt in y_true if yt == lbl)

        prec = tp / (tp + fp) if (tp + fp) > 0 else 0.0
        rec = tp / (tp + fn) if (tp + fn) > 0 else 0.0
        f1 = (2 * prec * rec) / (prec + rec) if (prec + rec) > 0 else 0.0

        precisions.append(prec)
        recalls.append(rec)
        f1s.append(f1)
        per_class[lbl] = {
            "precision": round(prec, 4),
            "recall": round(rec, 4),
            "f1": round(f1, 4),
            "support": support,
        }

    macro_precision = round(sum(precisions) / len(precisions), 4) if precisions else 0.0
    macro_recall = round(sum(recalls) / len(recalls), 4) if recalls else 0.0
    macro_f1 = round(sum(f1s) / len(f1s), 4) if f1s else 0.0

    # Unknown-sign FAR & Known-sign FRR
    unknown_far = None
    known_frr = None
    if confidences is not None and len(confidences) == total:
        unknown_indices = [i for i, yt in enumerate(y_true) if yt == unknown_label]
        known_indices = [i for i, yt in enumerate(y_true) if yt != unknown_label]
        if unknown_indices:
            false_accepts = sum(1 for i in unknown_indices if confidences[i] >= accept_threshold and y_pred[i] != unknown_label)
            unknown_far = round(false_accepts / len(unknown_indices), 4)
        if known_indices:
            false_rejects = sum(1 for i in known_indices if confidences[i] < accept_threshold or y_pred[i] == unknown_label)
            known_frr = round(false_rejects / len(known_indices), 4)

    def _group_accuracy(group_values: list[str] | None) -> dict[str, dict[str, float | int]]:
        if not group_values or len(group_values) != total:
            return {}
        buckets: dict[str, list[bool]] = defaultdict(list)
        for grp, yt, yp in zip(group_values, y_true, y_pred):
            buckets[grp].append(yt == yp)
        return {
            grp: {
                "support": len(hits),
                "accuracy": round(sum(1 for h in hits if h) / len(hits), 4),
            }
            for grp, hits in sorted(buckets.items())
        }

    return {
        "support_total": total,
        "accuracy": accuracy,
        "macro_precision": macro_precision,
        "macro_recall": macro_recall,
        "macro_f1": macro_f1,
        "accept_threshold": accept_threshold,
        "unknown_sign_far": unknown_far,
        "known_sign_frr": known_frr,
        "latency_ms_per_sample": latency_ms_per_sample,
        "confusion_labels": matrix_labels,
        "confusion_matrix": confusion,
        "per_class": per_class,
        "by_region": _group_accuracy(regions),
        "by_variant": _group_accuracy(variants),
    }


def evaluate_keras_on_split(model_path: Path, test_json: Path, label_map_json: Path) -> dict[str, Any]:
    test_items = json.loads(test_json.read_text(encoding="utf-8"))
    label_map = json.loads(label_map_json.read_text(encoding="utf-8"))
    labels: list[str] = label_map.get("labels", [])
    if not test_items:
        return {"evaluated": False, "message": "Unseen-signer test split is empty."}

    import numpy as np
    import tensorflow as tf

    model = tf.keras.models.load_model(model_path)
    x_test = np.array([row["sequence"] for row in test_items], dtype=np.float32)

    t0 = time.perf_counter()
    probs = model.predict(x_test, verbose=0)
    elapsed_ms = ((time.perf_counter() - t0) * 1000.0) / max(len(test_items), 1)

    y_true = [str(row["label"]) for row in test_items]
    pred_indices = probs.argmax(axis=1)
    y_pred = [labels[int(idx)] for idx in pred_indices]
    confidences = [float(probs[i, int(idx)]) for i, idx in enumerate(pred_indices)]
    regions = [str(row.get("region", "Wilayah Belum Tercatat")) for row in test_items]
    variants = [str(row.get("variant_code", "STANDARD")) for row in test_items]

    metrics = compute_signer_independent_metrics(
        y_true=y_true,
        y_pred=y_pred,
        confidences=confidences,
        regions=regions,
        variants=variants,
        latency_ms_per_sample=round(elapsed_ms, 3),
    )
    return {"evaluated": True, **metrics}


def main() -> None:
    parser = argparse.ArgumentParser(description="Evaluate BISINDO model on unseen signers.")
    parser.add_argument("--predictions-json", type=Path, required=False)
    parser.add_argument("--keras-model", type=Path, default=Path("ai/models/signova_gru.keras"))
    parser.add_argument("--test-json", type=Path, default=Path("ai/dataset/processed/test.json"))
    parser.add_argument("--label-map", type=Path, default=Path("ai/dataset/processed/label_map.json"))
    parser.add_argument("--output-json", type=Path, required=False)
    args = parser.parse_args()

    if args.predictions_json and args.predictions_json.exists():
        payload = json.loads(args.predictions_json.read_text(encoding="utf-8"))
        metrics: Any = compute_signer_independent_metrics(
            y_true=payload["y_true"],
            y_pred=payload["y_pred"],
            confidences=payload.get("confidences"),
            regions=payload.get("regions"),
            variants=payload.get("variants"),
        )
    elif args.keras_model.exists() and args.test_json.exists() and args.label_map.exists():
        metrics = evaluate_keras_on_split(args.keras_model, args.test_json, args.label_map)
    else:
        metrics = {
            "evaluated": False,
            "message": "Provide --predictions-json or trained --keras-model + unseen-signer --test-json.",
        }

    if args.output_json:
        args.output_json.parent.mkdir(parents=True, exist_ok=True)
        args.output_json.write_text(json.dumps(metrics, indent=2, ensure_ascii=False), encoding="utf-8")
    print(json.dumps(metrics, indent=2, ensure_ascii=False))


if __name__ == "__main__":
    main()
