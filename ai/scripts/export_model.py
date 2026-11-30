"""Export trained Keras GRU model to portable Signova JSON weights (+ optional TF.js).

Aligned with Signova PRD Sections 19.6 (Browser Inference) and 21.1 (Model Export).
Produces `signova_gru_weights.json` (zero-dependency browser runtime), `model_metadata.json`,
and `coach_references.json` (if present), plus `model.json` when `tensorflowjs` is installed.
"""

from __future__ import annotations

import argparse
import json
import shutil
from datetime import datetime, timezone
from pathlib import Path
from typing import Any


def export_model_bundle(
    keras_model_path: Path,
    label_map_path: Path,
    dataset_version_path: Path,
    tfjs_out: Path,
    model_version: str = "v0.1.0-wl-bisindo",
) -> dict[str, Any]:
    if not keras_model_path.exists():
        return {
            "exported": False,
            "reason": "keras_model_missing",
            "message": f"Trained Keras model not found at {keras_model_path}. Run train_model.py first.",
        }

    import tensorflow as tf

    model = tf.keras.models.load_model(keras_model_path)
    tfjs_out.mkdir(parents=True, exist_ok=True)

    tfjs_exported = False
    try:
        import tensorflowjs as tfjs

        tfjs.converters.save_keras_model(model, str(tfjs_out))
        tfjs_exported = True
    except ImportError:
        tfjs_exported = False

    labels: list[str] = []
    if label_map_path.exists():
        labels = json.loads(label_map_path.read_text(encoding="utf-8")).get("labels", [])
    regions: list[str] = []
    if dataset_version_path.exists():
        regions = json.loads(dataset_version_path.read_text(encoding="utf-8")).get("regions", [])

    # Serialize layer weights for Signova's deterministic TypeScript GRU runtime
    layers_payload = []
    for layer in model.layers:
        weights = layer.get_weights()
        if not weights:
            continue
        layers_payload.append(
            {
                "name": layer.name,
                "class_name": layer.__class__.__name__,
                "config": {
                    k: v
                    for k, v in layer.get_config().items()
                    if k in ("units", "return_sequences", "activation")
                },
                "weights": [w.tolist() for w in weights],
            }
        )

    weights_path = tfjs_out / "signova_gru_weights.json"
    weights_path.write_text(
        json.dumps({"version": model_version, "layers": layers_payload}, ensure_ascii=False),
        encoding="utf-8",
    )

    coach_ref_src = dataset_version_path.parent / "coach_references.json"
    coach_ref_dst = tfjs_out / "coach_references.json"
    if coach_ref_src.exists():
        shutil.copy2(coach_ref_src, coach_ref_dst)

    metadata = {
        "version": model_version,
        "exported_at": datetime.now(timezone.utc).isoformat(),
        "sequence_length": 30,
        "feature_dim": 126,
        "preprocessing_version": "canonical_126_wrist_palm_v1",
        "labels": labels,
        "regional_coverage": regions,
        "thresholds": {"high": 0.75, "verify": 0.50, "low": 0.30},
        "limitation_notice": (
            "Model dilatih pada 32 kosakata WL-BISINDO (5 penutur varian Banten). "
            "Tidak mewakili seluruh variasi BISINDO Indonesia; semua kalimat tetap membutuhkan konfirmasi pengguna."
        ),
    }
    meta_path = tfjs_out / "model_metadata.json"
    meta_path.write_text(json.dumps(metadata, indent=2, ensure_ascii=False), encoding="utf-8")
    return {
        "exported": True,
        "tfjs_layers_exported": tfjs_exported,
        "tfjs_dir": str(tfjs_out),
        "weights_json": str(weights_path),
        "metadata_json": str(meta_path),
        "coach_references_json": str(coach_ref_dst) if coach_ref_dst.exists() else None,
    }


def main() -> None:
    parser = argparse.ArgumentParser(description="Export Keras GRU model to JSON/TF.js runtime.")
    parser.add_argument("--keras-model", type=Path, default=Path("ai/models/signova_gru.keras"))
    parser.add_argument("--label-map", type=Path, default=Path("ai/dataset/processed/label_map.json"))
    parser.add_argument("--dataset-version", type=Path, default=Path("ai/dataset/processed/dataset_version.json"))
    parser.add_argument("--tfjs-out", type=Path, default=Path("web/public/models/signova-gru"))
    parser.add_argument("--version", default="v0.1.0-wl-bisindo")
    args = parser.parse_args()

    result = export_model_bundle(
        keras_model_path=args.keras_model,
        label_map_path=args.label_map,
        dataset_version_path=args.dataset_version,
        tfjs_out=args.tfjs_out,
        model_version=args.version,
    )
    print(json.dumps(result, indent=2, ensure_ascii=False))


if __name__ == "__main__":
    main()
