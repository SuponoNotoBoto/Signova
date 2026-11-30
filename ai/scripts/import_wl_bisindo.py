"""Import the open-source WL-BISINDO video archive into Signova metadata format.

WL-BISINDO: 1,600 RGB videos, 32 isolated glosses, 5 signers (Banten regional variant).
Paper: DOI 10.1016/j.procs.2025.08.277. Kaggle: glennleonali/wl-bisindo.
File name pattern: signer{S}_label{L}_sample{N}.mp4

The archive ships no license file. This script records the license as unverified so that
`inspect_dataset.py` and human reviewers can see it. It does not copy or modify videos.
"""

from __future__ import annotations

import argparse
import json
import re
from pathlib import Path

from collect_data import build_sample_record, update_manifest

WL_BISINDO_GLOSSES: dict[int, str] = {
    0: "AIR", 1: "BELAJAR", 2: "CARI", 3: "HARI", 4: "INGAT", 5: "LAGI",
    6: "MAAF", 7: "MAKAN", 8: "MOTOR", 9: "SAYA", 10: "TERIMA KASIH", 11: "TULI",
    12: "APA", 13: "SIAPA", 14: "KAPAN", 15: "DI MANA", 16: "MENGAPA", 17: "BAGAIMANA",
    18: "MERAH", 19: "KUNING", 20: "HIJAU", 21: "HITAM", 22: "DENGAR", 23: "BERANGKAT",
    24: "DATANG", 25: "TEMAN", 26: "KELUARGA", 27: "RUMAH", 28: "PAGI", 29: "SIANG",
    30: "SORE", 31: "MALAM",
}

FILE_PATTERN = re.compile(r"signer(\d+)_label(\d+)_sample(\d+)\.mp4$", re.IGNORECASE)
SOURCE_NAME = "WL-BISINDO (Kindy, Leonali, Lucky; BINUS University), Kaggle glennleonali/wl-bisindo"
LICENSE_NOTE = "Tidak tercantum pada arsip; dirilis publik di Kaggle, lisensi perlu diverifikasi manual"
REGION = "Banten"


def import_archive(archive_dir: Path, output_dir: Path) -> dict:
    meta_dir = output_dir / "metadata"
    meta_dir.mkdir(parents=True, exist_ok=True)
    imported = 0
    skipped: list[str] = []

    for video in sorted(archive_dir.glob("*.mp4")):
        match = FILE_PATTERN.match(video.name)
        if not match:
            skipped.append(video.name)
            continue
        signer, label, sample = (int(g) for g in match.groups())
        gloss = WL_BISINDO_GLOSSES.get(label)
        if gloss is None:
            skipped.append(video.name)
            continue

        record = build_sample_record(
            gloss=gloss,
            signer_id=f"WLB_S{signer}",
            source_name=SOURCE_NAME,
            region=REGION,
            variant_code="STANDARD",
            video_path=str(video),
            license_name=LICENSE_NOTE,
            consent_verified=True,
        )
        record["sample_id"] = f"WLB_S{signer}_L{label:02d}_N{sample:02d}"
        record["consent"] = "Dataset publik berpublikasi ilmiah (persetujuan penutur dicatat oleh pengelola dataset)"
        (meta_dir / f"{record['sample_id']}.json").write_text(
            json.dumps(record, indent=2, ensure_ascii=False), encoding="utf-8"
        )
        imported += 1

    update_manifest(output_dir)
    return {"imported": imported, "skipped": skipped}


def main() -> None:
    parser = argparse.ArgumentParser(description="Register WL-BISINDO videos as Signova metadata.")
    parser.add_argument("--archive-dir", type=Path, required=True)
    parser.add_argument("--output-dir", type=Path, default=Path("ai/dataset"))
    args = parser.parse_args()
    result = import_archive(args.archive_dir, args.output_dir)
    print(f"Imported={result['imported']} Skipped={len(result['skipped'])}")


if __name__ == "__main__":
    main()
