"""Audit BISINDO dataset metadata completeness, license/consent checks, and balance.

Aligned with Signova PRD Sections 20.2 (Dataset Verification) and 20.3 (Multi-Regional Policy).
"""

from __future__ import annotations

import argparse
import json
from collections import Counter
from pathlib import Path
from typing import Any

REQUIRED_METADATA_FIELDS = ("gloss", "anonymized_signer_id", "source", "license", "consent")


def audit_records(records: list[dict[str, Any]], check_video_paths: bool = False) -> dict[str, Any]:
    gloss_counts: Counter[str] = Counter()
    region_counts: Counter[str] = Counter()
    variant_counts: Counter[str] = Counter()
    signer_counts: Counter[str] = Counter()
    source_counts: Counter[str] = Counter()
    issues: list[dict[str, Any]] = []

    for idx, data in enumerate(records):
        sample_ref = str(data.get("sample_id") or data.get("id") or f"row-{idx}")
        missing_fields = [
            field
            for field in REQUIRED_METADATA_FIELDS
            if data.get(field) in (None, "", False)
        ]
        if missing_fields:
            issues.append(
                {
                    "sample_id": sample_ref,
                    "issue": "missing_or_unverified_governance_fields",
                    "fields": missing_fields,
                }
            )

        video_path = data.get("video_path")
        if check_video_paths and video_path and not Path(str(video_path)).exists():
            issues.append(
                {
                    "sample_id": sample_ref,
                    "issue": "missing_video_file",
                    "video_path": str(video_path),
                }
            )

        gloss_counts[str(data.get("gloss") or "UNKNOWN").upper()] += 1
        region_counts[str(data.get("region") or "Wilayah Belum Tercatat")] += 1
        variant_counts[str(data.get("variant_code") or "STANDARD")] += 1
        signer_counts[str(data.get("anonymized_signer_id") or "UNKNOWN")] += 1
        source_counts[str(data.get("source") or "UNKNOWN")] += 1

    balance_warnings: list[str] = []
    if len(signer_counts) > 0 and len(signer_counts) < 3:
        balance_warnings.append(
            f"Only {len(signer_counts)} distinct signer(s) recorded; signer-independent train/val/test split requires at least 3 signers."
        )
    if gloss_counts:
        max_c = max(gloss_counts.values())
        min_c = min(gloss_counts.values())
        if max_c >= max(3, min_c * 3):
            balance_warnings.append(
                f"Class imbalance detected across glosses (min={min_c}, max={max_c})."
            )
    if len(region_counts) == 1:
        only_region = next(iter(region_counts))
        balance_warnings.append(
            f"All samples currently originate from a single region tag ('{only_region}'); avoid national generalization claims."
        )

    return {
        "total_samples": len(records),
        "unique_glosses": len(gloss_counts),
        "unique_signers": len(signer_counts),
        "unique_regions": len(region_counts),
        "gloss_distribution": dict(sorted(gloss_counts.items())),
        "region_distribution": dict(sorted(region_counts.items())),
        "variant_distribution": dict(sorted(variant_counts.items())),
        "source_distribution": dict(sorted(source_counts.items())),
        "governance_issue_count": len(issues),
        "governance_issues": issues,
        "balance_warnings": balance_warnings,
    }


def inspect_metadata_dir(metadata_dir: Path, check_video_paths: bool = False) -> dict[str, Any]:
    files = sorted(metadata_dir.glob("*.json")) if metadata_dir.exists() else []
    records = [json.loads(f.read_text(encoding="utf-8")) for f in files]
    report = audit_records(records, check_video_paths=check_video_paths)
    report["metadata_dir"] = str(metadata_dir)
    return report


def main() -> None:
    parser = argparse.ArgumentParser(description="Audit BISINDO dataset metadata, consent, and balance.")
    parser.add_argument("--metadata-dir", type=Path, default=Path("ai/dataset/metadata"))
    parser.add_argument("--check-videos", action="store_true")
    parser.add_argument("--output-json", type=Path, required=False)
    args = parser.parse_args()

    report = inspect_metadata_dir(args.metadata_dir, check_video_paths=args.check_videos)
    if args.output_json:
        args.output_json.parent.mkdir(parents=True, exist_ok=True)
        args.output_json.write_text(json.dumps(report, indent=2, ensure_ascii=False), encoding="utf-8")
    print(json.dumps(report, indent=2, ensure_ascii=False))


if __name__ == "__main__":
    main()
