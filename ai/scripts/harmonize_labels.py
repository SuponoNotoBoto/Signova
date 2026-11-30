"""Harmonize cross-dataset BISINDO labels without erasing regional or variant metadata.

Aligned with Signova PRD Sections 19.5 (Label Strategy), 20.3 (Multi-Regional Policy),
and 20.7 (Cross-dataset Label Mapping).
"""

from __future__ import annotations

import argparse
import json
from pathlib import Path
from typing import Any

CANONICAL_GLOSS_MAP: dict[str, str] = {
    "TERIMA_KASIH": "TERIMA KASIH",
    "MAKASIH": "TERIMA KASIH",
    "SELAMAT_PAGI": "SELAMAT PAGI",
    "PAGI": "SELAMAT PAGI",
    "TOLONG": "TOLONG",
    "BANTU": "BANTUAN",
    "BANTUAN": "BANTUAN",
    "BUTUH": "PERLU",
    "MAAF": "MAAF",
    "PERMISI": "PERMISI",
    "DOKTER": "DOKTER",
    "SAKIT": "SAKIT",
    "RUMAH_SAKIT": "RUMAH SAKIT",
    "APOTEK": "APOTEK",
    "MINUM": "MINUM",
    "MAKAN": "MAKAN",
}


def normalize_gloss(raw_label: str, custom_map: dict[str, str] | None = None) -> str:
    cleaned = " ".join(raw_label.strip().upper().replace("_", " ").replace("-", " ").split())
    underscore_key = cleaned.replace(" ", "_")
    mapping = {**CANONICAL_GLOSS_MAP, **(custom_map or {})}
    if cleaned in mapping:
        return mapping[cleaned]
    if underscore_key in mapping:
        return mapping[underscore_key]
    return cleaned


def resolve_target_label(
    canonical_gloss: str,
    variant_code: str = "STANDARD",
    strategy: str = "vocabulary",
) -> str:
    """Resolve classification target under PRD 19.5 vocabulary vs variant strategy."""
    clean_gloss = normalize_gloss(canonical_gloss)
    clean_variant = (variant_code or "STANDARD").strip().upper()
    if strategy == "variant" and clean_variant not in ("", "STANDARD", "UMUM"):
        return f"{clean_gloss}__{clean_variant}"
    return clean_gloss


def harmonize_records(
    records: list[dict[str, Any]],
    strategy: str = "vocabulary",
    custom_map: dict[str, str] | None = None,
) -> dict[str, Any]:
    harmonized: list[dict[str, Any]] = []
    sources_by_gloss: dict[str, set[str]] = {}

    for row in records:
        raw_gloss = str(row.get("gloss", "")).strip()
        canonical_gloss = normalize_gloss(raw_gloss, custom_map=custom_map)
        region = str(row.get("region") or "Wilayah Belum Tercatat").strip()
        variant_code = str(row.get("variant_code") or "STANDARD").strip().upper()
        source = str(row.get("source") or "Unknown Source").strip()
        target_label = resolve_target_label(canonical_gloss, variant_code, strategy=strategy)

        sources_by_gloss.setdefault(canonical_gloss, set()).add(source)
        harmonized.append(
            {
                **row,
                "raw_gloss": raw_gloss,
                "gloss": canonical_gloss,
                "variant_code": variant_code,
                "region": region,
                "target_label": target_label,
            }
        )

    cross_source_warnings = [
        {
            "gloss": gloss,
            "sources": sorted(srcs),
            "notice": "Verify semantic and regional alignment before merging samples across sources.",
        }
        for gloss, srcs in sorted(sources_by_gloss.items())
        if len(srcs) > 1
    ]

    return {
        "strategy": strategy,
        "record_count": len(harmonized),
        "cross_source_warnings": cross_source_warnings,
        "records": harmonized,
    }


def main() -> None:
    parser = argparse.ArgumentParser(description="Harmonize raw BISINDO label metadata.")
    parser.add_argument("--input", type=Path, required=True)
    parser.add_argument("--output", type=Path, required=True)
    parser.add_argument("--strategy", choices=["vocabulary", "variant"], default="vocabulary")
    parser.add_argument("--mapping-json", type=Path, required=False)
    args = parser.parse_args()

    payload = json.loads(args.input.read_text(encoding="utf-8"))
    items = payload["samples"] if isinstance(payload, dict) and "samples" in payload else payload
    custom_map = (
        json.loads(args.mapping_json.read_text(encoding="utf-8"))
        if args.mapping_json and args.mapping_json.exists()
        else None
    )
    result = harmonize_records(items, strategy=args.strategy, custom_map=custom_map)
    args.output.parent.mkdir(parents=True, exist_ok=True)
    args.output.write_text(json.dumps(result, indent=2, ensure_ascii=False), encoding="utf-8")
    print(
        f"Harmonized {result['record_count']} records (strategy={args.strategy}, "
        f"warnings={len(result['cross_source_warnings'])}) -> {args.output}"
    )


if __name__ == "__main__":
    main()
