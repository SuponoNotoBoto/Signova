"""Collect isolated BISINDO sign samples from a live webcam or register existing video metadata.

Aligned with Signova PRD Section 20.6 (Dataset Collector).
Never generates synthetic or demo video files.
"""

from __future__ import annotations

import argparse
import json
import time
from datetime import datetime, timezone
from pathlib import Path
from typing import Any


def build_sample_record(
    gloss: str,
    signer_id: str,
    source_name: str,
    region: str = "Umum (Lintas Wilayah)",
    variant_code: str = "STANDARD",
    video_path: str | None = None,
    license_name: str = "Independent Collection Consent",
    consent_verified: bool = True,
    fps: float | None = None,
    frame_count: int | None = None,
) -> dict[str, Any]:
    clean_gloss = gloss.strip().upper().replace("-", " ")
    clean_signer = signer_id.strip()
    clean_variant = variant_code.strip().upper() or "STANDARD"
    timestamp_tag = datetime.now(timezone.utc).strftime("%Y%m%dT%H%M%SZ")
    sample_id = f"{clean_gloss.replace(' ', '_')}_{clean_variant}_{clean_signer}_{timestamp_tag}"
    return {
        "sample_id": sample_id,
        "gloss": clean_gloss,
        "variant_code": clean_variant,
        "region": region.strip() or "Umum (Lintas Wilayah)",
        "anonymized_signer_id": clean_signer,
        "source": source_name.strip(),
        "license": license_name.strip(),
        "consent": bool(consent_verified),
        "video_path": video_path,
        "fps": fps,
        "frame_count": frame_count,
        "recorded_at": datetime.now(timezone.utc).isoformat(),
    }


def register_sample_metadata(
    output_dir: Path,
    gloss: str,
    signer_id: str,
    source_name: str,
    region: str = "Umum (Lintas Wilayah)",
    variant_code: str = "STANDARD",
    video_path: Path | None = None,
    license_name: str = "Independent Collection Consent",
    consent_verified: bool = True,
) -> Path:
    meta_dir = output_dir / "metadata"
    meta_dir.mkdir(parents=True, exist_ok=True)
    record = build_sample_record(
        gloss=gloss,
        signer_id=signer_id,
        source_name=source_name,
        region=region,
        variant_code=variant_code,
        video_path=str(video_path) if video_path else None,
        license_name=license_name,
        consent_verified=consent_verified,
    )
    target = meta_dir / f"{record['sample_id']}.json"
    target.write_text(json.dumps(record, indent=2, ensure_ascii=False), encoding="utf-8")
    update_manifest(output_dir)
    return target


def update_manifest(output_dir: Path) -> Path:
    meta_dir = output_dir / "metadata"
    meta_dir.mkdir(parents=True, exist_ok=True)
    records = []
    for item in sorted(meta_dir.glob("*.json")):
        records.append(json.loads(item.read_text(encoding="utf-8")))
    manifest = {
        "updated_at": datetime.now(timezone.utc).isoformat(),
        "total_samples": len(records),
        "samples": records,
    }
    manifest_path = output_dir / "collection_manifest.json"
    manifest_path.write_text(json.dumps(manifest, indent=2, ensure_ascii=False), encoding="utf-8")
    return manifest_path


def run_interactive_webcam_session(
    output_dir: Path,
    gloss: str,
    variant_code: str,
    region: str,
    signer_id: str,
    source_name: str,
    camera_index: int = 0,
    target_count: int = 20,
    fps: float = 30.0,
    duration_sec: float = 2.5,
) -> list[Path]:
    """Capture real isolated sign clips from a physical webcam (no synthetic media)."""
    try:
        import cv2
    except ImportError as exc:
        raise RuntimeError(
            "opencv-python is required for live webcam capture. Use --register-existing or --metadata-only otherwise."
        ) from exc

    cap = cv2.VideoCapture(camera_index)
    if not cap.isOpened():
        raise RuntimeError(f"Unable to open camera index {camera_index}.")

    videos_dir = output_dir / "videos"
    meta_dir = output_dir / "metadata"
    videos_dir.mkdir(parents=True, exist_ok=True)
    meta_dir.mkdir(parents=True, exist_ok=True)

    saved_metadata: list[Path] = []
    last_video_path: Path | None = None
    last_meta_path: Path | None = None

    print(
        "Controls: [r] Record clip after 2s countdown | [p] Replay last clip | [d] Delete last invalid clip | [q] Quit"
    )

    try:
        while len(saved_metadata) < target_count:
            ok, frame = cap.read()
            if not ok:
                break

            hud = frame.copy()
            status_text = (
                f"GLOSS: {gloss.upper()} ({variant_code}) | Signer: {signer_id} | "
                f"Saved: {len(saved_metadata)}/{target_count}"
            )
            cv2.putText(hud, status_text, (16, 32), cv2.FONT_HERSHEY_SIMPLEX, 0.65, (235, 240, 175), 2)
            cv2.putText(
                hud,
                "[r] Record  [p] Preview Last  [d] Delete Last  [q] Finish",
                (16, 64),
                cv2.FONT_HERSHEY_SIMPLEX,
                0.55,
                (255, 255, 255),
                1,
            )
            cv2.imshow("Signova Dataset Collector", hud)
            key = cv2.waitKey(1) & 0xFF

            if key == ord("q"):
                break

            if key == ord("d") and last_video_path and last_meta_path:
                if last_video_path.exists():
                    last_video_path.unlink()
                if last_meta_path.exists():
                    last_meta_path.unlink()
                if last_meta_path in saved_metadata:
                    saved_metadata.remove(last_meta_path)
                update_manifest(output_dir)
                print(f"Deleted invalid sample: {last_video_path.name}")
                last_video_path = None
                last_meta_path = None
                continue

            if key == ord("p") and last_video_path and last_video_path.exists():
                preview_cap = cv2.VideoCapture(str(last_video_path))
                while preview_cap.isOpened():
                    pok, pframe = preview_cap.read()
                    if not pok:
                        break
                    cv2.imshow("Signova Preview", pframe)
                    if cv2.waitKey(int(1000 / max(fps, 1.0))) & 0xFF == ord("q"):
                        break
                preview_cap.release()
                cv2.destroyWindow("Signova Preview")
                continue

            if key == ord("r"):
                countdown_end = time.time() + 2.0
                while time.time() < countdown_end:
                    cok, cframe = cap.read()
                    if not cok:
                        break
                    rem = max(0.0, countdown_end - time.time())
                    cv2.putText(
                        cframe,
                        f"Bersiap: {rem:.1f}s",
                        (16, 96),
                        cv2.FONT_HERSHEY_SIMPLEX,
                        0.9,
                        (0, 220, 180),
                        2,
                    )
                    cv2.imshow("Signova Dataset Collector", cframe)
                    cv2.waitKey(1)

                width = int(cap.get(cv2.CAP_PROP_FRAME_WIDTH) or 640)
                height = int(cap.get(cv2.CAP_PROP_FRAME_HEIGHT) or 480)
                record = build_sample_record(
                    gloss=gloss,
                    signer_id=signer_id,
                    source_name=source_name,
                    region=region,
                    variant_code=variant_code,
                    fps=fps,
                )
                clip_path = videos_dir / f"{record['sample_id']}.mp4"
                writer = cv2.VideoWriter(
                    str(clip_path),
                    cv2.VideoWriter_fourcc(*"mp4v"),
                    fps,
                    (width, height),
                )
                target_frames = max(1, int(round(fps * duration_sec)))
                written = 0
                for _ in range(target_frames):
                    rok, rframe = cap.read()
                    if not rok:
                        break
                    writer.write(rframe)
                    written += 1
                    rec_hud = rframe.copy()
                    cv2.putText(
                        rec_hud,
                        f"MEREKAM {written}/{target_frames}",
                        (16, 96),
                        cv2.FONT_HERSHEY_SIMPLEX,
                        0.8,
                        (40, 40, 230),
                        2,
                    )
                    cv2.imshow("Signova Dataset Collector", rec_hud)
                    cv2.waitKey(1)
                writer.release()

                record["video_path"] = str(clip_path)
                record["frame_count"] = written
                meta_path = meta_dir / f"{record['sample_id']}.json"
                meta_path.write_text(json.dumps(record, indent=2, ensure_ascii=False), encoding="utf-8")
                saved_metadata.append(meta_path)
                last_video_path = clip_path
                last_meta_path = meta_path
                update_manifest(output_dir)
                print(f"Saved sample {len(saved_metadata)}/{target_count}: {clip_path}")
    finally:
        cap.release()
        cv2.destroyAllWindows()

    return saved_metadata


def main() -> None:
    parser = argparse.ArgumentParser(
        description="Collect live BISINDO camera samples or register existing sample metadata."
    )
    parser.add_argument("--output-dir", type=Path, default=Path("ai/dataset"))
    parser.add_argument("--gloss", "--vocab", dest="gloss", required=True)
    parser.add_argument("--variant", default="STANDARD")
    parser.add_argument("--region", default="Umum (Lintas Wilayah)")
    parser.add_argument("--signer-id", required=True)
    parser.add_argument("--source", default="Independent Signova Collection")
    parser.add_argument("--license", default="Independent Collection Consent")
    parser.add_argument("--register-existing", type=Path, required=False)
    parser.add_argument("--metadata-only", action="store_true")
    parser.add_argument("--camera-index", type=int, default=0)
    parser.add_argument("--target-count", type=int, default=20)
    parser.add_argument("--fps", type=float, default=30.0)
    parser.add_argument("--duration-sec", type=float, default=2.5)
    args = parser.parse_args()

    if args.metadata_only or args.register_existing is not None:
        if args.register_existing is not None and not args.register_existing.exists():
            raise FileNotFoundError(f"Video file does not exist: {args.register_existing}")
        meta_path = register_sample_metadata(
            output_dir=args.output_dir,
            gloss=args.gloss,
            signer_id=args.signer_id,
            source_name=args.source,
            region=args.region,
            variant_code=args.variant,
            video_path=args.register_existing,
            license_name=args.license,
        )
        print(f"Sample metadata registered: {meta_path}")
        return

    saved = run_interactive_webcam_session(
        output_dir=args.output_dir,
        gloss=args.gloss,
        variant_code=args.variant,
        region=args.region,
        signer_id=args.signer_id,
        source_name=args.source,
        camera_index=args.camera_index,
        target_count=args.target_count,
        fps=args.fps,
        duration_sec=args.duration_sec,
    )
    print(f"Session completed with {len(saved)} recorded clips.")


if __name__ == "__main__":
    main()
