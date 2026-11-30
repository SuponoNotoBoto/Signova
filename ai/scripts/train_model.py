"""Train the Signova baseline GRU temporal classifier for isolated BISINDO signs.

Aligned with Signova PRD Sections 19.3 (GRU 64 -> GRU 32 -> Dense 64 -> Dropout 0.3 -> Softmax),
19.4 (30 frames x 126 features, Adam, batch_size=32, epochs=50, EarlyStopping), and 21.1.
Never generates fabricated models or fake metrics when dataset splits are empty.
"""

from __future__ import annotations

import argparse
import json
from datetime import datetime, timezone
from pathlib import Path
from typing import Any


def build_gru_model(
    num_classes: int,
    sequence_length: int = 30,
    feature_dim: int = 126,
    gru1_units: int = 64,
    gru2_units: int = 32,
    dense_units: int = 64,
    dropout_rate: float = 0.3,
):
    """Build exact PRD Section 19.3/19.4 baseline GRU classifier."""
    import tensorflow as tf

    model = tf.keras.Sequential(
        [
            tf.keras.layers.Input(shape=(sequence_length, feature_dim)),
            tf.keras.layers.Masking(mask_value=0.0),
            tf.keras.layers.GRU(gru1_units, return_sequences=True, reset_after=True),
            tf.keras.layers.GRU(gru2_units, reset_after=True),
            tf.keras.layers.Dense(dense_units, activation="relu"),
            tf.keras.layers.Dropout(dropout_rate),
            tf.keras.layers.Dense(num_classes, activation="softmax"),
        ]
    )
    model.compile(
        optimizer=tf.keras.optimizers.Adam(),
        loss="sparse_categorical_crossentropy",
        metrics=["accuracy"],
    )
    return model


def train_from_processed_dir(
    processed_dir: Path,
    output_dir: Path,
    epochs: int = 50,
    batch_size: int = 32,
    patience: int = 8,
) -> dict[str, Any]:
    train_path = processed_dir / "train.json"
    val_path = processed_dir / "val.json"
    label_map_path = processed_dir / "label_map.json"

    if not train_path.exists() or not label_map_path.exists():
        return {
            "trained": False,
            "reason": "processed_splits_missing",
            "message": f"Run extract_landmarks.py and preprocess_data.py before training ({processed_dir}).",
        }

    train_items = json.loads(train_path.read_text(encoding="utf-8"))
    val_items = json.loads(val_path.read_text(encoding="utf-8")) if val_path.exists() else []
    label_map = json.loads(label_map_path.read_text(encoding="utf-8"))
    labels: list[str] = label_map.get("labels", [])

    if len(train_items) == 0 or len(labels) < 2:
        return {
            "trained": False,
            "reason": "insufficient_training_samples_or_classes",
            "train_count": len(train_items),
            "class_count": len(labels),
            "message": "Need at least 2 classes and non-empty signer-independent training split.",
        }

    import numpy as np
    import tensorflow as tf

    x_train = np.array([row["sequence"] for row in train_items], dtype=np.float32)
    y_train = np.array([row["label_index"] for row in train_items], dtype=np.int32)

    seq_len = int(x_train.shape[1])
    feat_dim = int(x_train.shape[2])
    model = build_gru_model(num_classes=len(labels), sequence_length=seq_len, feature_dim=feat_dim)

    callbacks = []
    fit_kwargs: dict[str, Any] = {
        "epochs": epochs,
        "batch_size": batch_size,
        "verbose": 1,
    }
    if len(val_items) > 0:
        x_val = np.array([row["sequence"] for row in val_items], dtype=np.float32)
        y_val = np.array([row["label_index"] for row in val_items], dtype=np.int32)
        fit_kwargs["validation_data"] = (x_val, y_val)
        callbacks.append(
            tf.keras.callbacks.EarlyStopping(
                monitor="val_loss", patience=patience, restore_best_weights=True
            )
        )
    else:
        callbacks.append(
            tf.keras.callbacks.EarlyStopping(
                monitor="loss", patience=patience, restore_best_weights=True
            )
        )

    history = model.fit(x_train, y_train, callbacks=callbacks, **fit_kwargs)

    output_dir.mkdir(parents=True, exist_ok=True)
    keras_path = output_dir / "signova_gru.keras"
    model.save(keras_path)

    history_payload = {
        "trained_at": datetime.now(timezone.utc).isoformat(),
        "labels": labels,
        "train_samples": len(train_items),
        "val_samples": len(val_items),
        "epochs_ran": len(history.history.get("loss", [])),
        "history": {k: [round(float(v), 6) for v in vals] for k, vals in history.history.items()},
        "keras_model_path": str(keras_path),
    }
    (output_dir / "training_history.json").write_text(
        json.dumps(history_payload, indent=2, ensure_ascii=False), encoding="utf-8"
    )
    return {"trained": True, **history_payload}


def main() -> None:
    parser = argparse.ArgumentParser(description="Train Signova GRU BISINDO classifier.")
    parser.add_argument("--processed-dir", type=Path, default=Path("ai/dataset/processed"))
    parser.add_argument("--output-dir", type=Path, default=Path("ai/models"))
    parser.add_argument("--epochs", type=int, default=50)
    parser.add_argument("--batch-size", type=int, default=32)
    parser.add_argument("--patience", type=int, default=8)
    args = parser.parse_args()

    result = train_from_processed_dir(
        processed_dir=args.processed_dir,
        output_dir=args.output_dir,
        epochs=args.epochs,
        batch_size=args.batch_size,
        patience=args.patience,
    )
    print(json.dumps(result, indent=2, ensure_ascii=False))


if __name__ == "__main__":
    main()
