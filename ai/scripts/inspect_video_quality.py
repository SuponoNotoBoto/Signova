"""Inspect technical quality of BISINDO contribution videos for validator review.

Aligned with Signova PRD Sections 18.8 (Quality Engine) and 21.7 (Quality Assistant).
Produces technical recommendations only; never rejects regional variations automatically.
"""

from __future__ import annotations

import argparse
import hashlib
import json
from pathlib import Path
from typing import Any


def compute_file_sha256(file_path: Path) -> str:
    digest = hashlib.sha256()
    with file_path.open("rb") as fh:
        for chunk in iter(lambda: fh.read(65536), b""):
            digest.update(chunk)
    return digest.hexdigest()


def evaluate_technical_metrics(
    width: int,
    height: int,
    fps: float,
    duration_sec: float,
    mean_brightness: float,
    laplacian_sharpness: float,
    frozen_frame_ratio: float,
    missing_landmark_ratio: float | None = None,
) -> dict[str, Any]:
    flags: list[str] = []
    if height < 480 or width < 480:
        flags.append("low_resolution")
    if fps > 0 and fps < 15.0:
        flags.append("low_fps")
    if duration_sec < 0.8:
        flags.append("too_short")
    elif duration_sec > 8.0:
        flags.append("too_long_for_isolated_sign")
    if mean_brightness < 45.0:
        flags.append("too_dark")
    elif mean_brightness > 235.0:
        flags.append("overexposed")
    if laplacian_sharpness < 35.0:
        flags.append("motion_or_focus_blur")
    if frozen_frame_ratio > 0.35:
        flags.append("frame_discontinuity_or_frozen")
    if missing_landmark_ratio is not None and missing_landmark_ratio > 0.4:
        flags.append("high_missing_hand_landmarks")

    return {
        "flags": flags,
        "technical_recommendation": "Lolos Pemeriksaan Teknis" if len(flags) == 0 else "Perlu Ditinjau",
        "human_review_required": True,
        "note": "Rekomendasi ini menilai mutu teknis berkas dan tidak menilai keabsahan variasi bahasa daerah.",
    }


def inspect_video_file(video_path: Path, check_landmarks: bool = False) -> dict[str, Any]:
    try:
        import cv2
        import numpy as np
    except ImportError as exc:
        raise RuntimeError("opencv-python and numpy are required for video quality checks.") from exc

    if not video_path.exists():
        raise FileNotFoundError(f"Cannot open video file: {video_path}")

    cap = cv2.VideoCapture(str(video_path))
    if not cap.isOpened():
        raise RuntimeError(f"OpenCV could not decode video file: {video_path}")

    fps = float(cap.get(cv2.CAP_PROP_FPS) or 0.0)
    width = int(cap.get(cv2.CAP_PROP_FRAME_WIDTH) or 0)
    height = int(cap.get(cv2.CAP_PROP_FRAME_HEIGHT) or 0)
    frame_count = int(cap.get(cv2.CAP_PROP_FRAME_COUNT) or 0)
    duration = round(frame_count / fps, 2) if fps > 0 else 0.0

    brightness_vals: list[float] = []
    sharpness_vals: list[float] = []
    frozen_pairs = 0
    compared_pairs = 0
    prev_gray = None

    sample_step = max(1, frame_count // 20) if frame_count > 0 else 1
    idx = 0
    try:
        while True:
            ok, frame = cap.read()
            if not ok:
                break
            gray = cv2.cvtColor(frame, cv2.COLOR_BGR2GRAY)
            if prev_gray is not None:
                diff = float(np.mean(cv2.absdiff(gray, prev_gray)))
                compared_pairs += 1
                if diff < 0.35:
                    frozen_pairs += 1
            prev_gray = gray

            if idx % sample_step == 0:
                brightness_vals.append(float(np.mean(gray)))
                sharpness_vals.append(float(cv2.Laplacian(gray, cv2.CV_64F).var()))
            idx += 1
    finally:
        cap.release()

    avg_brightness = round(sum(brightness_vals) / len(brightness_vals), 2) if brightness_vals else 0.0
    avg_sharpness = round(sum(sharpness_vals) / len(sharpness_vals), 2) if sharpness_vals else 0.0
    frozen_ratio = round(frozen_pairs / compared_pairs, 4) if compared_pairs > 0 else 0.0

    missing_landmark_ratio: float | None = None
    if check_landmarks:
        from extract_landmarks import extract_video_landmarks

        lm_res = extract_video_landmarks(video_path)
        missing_landmark_ratio = float(lm_res["missing_landmark_ratio"])

    decision = evaluate_technical_metrics(
        width=width,
        height=height,
        fps=fps,
        duration_sec=duration,
        mean_brightness=avg_brightness,
        laplacian_sharpness=avg_sharpness,
        frozen_frame_ratio=frozen_ratio,
        missing_landmark_ratio=missing_landmark_ratio,
    )

    return {
        "file": str(video_path),
        "sha256": compute_file_sha256(video_path),
        "resolution": f"{width}x{height}",
        "fps": round(fps, 2),
        "frame_count": frame_count,
        "duration_sec": duration,
        "mean_brightness": avg_brightness,
        "laplacian_sharpness": avg_sharpness,
        "frozen_frame_ratio": frozen_ratio,
        "missing_landmark_ratio": missing_landmark_ratio,
        **decision,
    }


def inspect_video_directory(video_dir: Path, check_landmarks: bool = False) -> dict[str, Any]:
    reports = []
    seen_hashes: dict[str, str] = {}
    duplicates: list[dict[str, str]] = []
    for ext in ("*.mp4", "*.mov", "*.webm", "*.avi"):
        for vid in sorted(video_dir.glob(ext)):
            item = inspect_video_file(vid, check_landmarks=check_landmarks)
            digest = item["sha256"]
            if digest in seen_hashes:
                duplicates.append({"file": str(vid), "duplicate_of": seen_hashes[digest]})
            else:
                seen_hashes[digest] = str(vid)
            reports.append(item)
    return {"checked_count": len(reports), "exact_duplicates": duplicates, "reports": reports}


def main() -> None:
    parser = argparse.ArgumentParser(description="Inspect technical quality of BISINDO video file(s).")
    parser.add_argument("--video", type=Path, required=False)
    parser.add_argument("--dir", type=Path, required=False)
    parser.add_argument("--check-landmarks", action="store_true")
    parser.add_argument("--output-json", type=Path, required=False)
    args = parser.parse_args()

    if args.video:
        result: Any = inspect_video_file(args.video, check_landmarks=args.check_landmarks)
    elif args.dir:
        result = inspect_video_directory(args.dir, check_landmarks=args.check_landmarks)
    else:
        parser.error("Specify --video or --dir.")
        return

    if args.output_json:
        args.output_json.parent.mkdir(parents=True, exist_ok=True)
        args.output_json.write_text(json.dumps(result, indent=2, ensure_ascii=False), encoding="utf-8")
    print(json.dumps(result, indent=2, ensure_ascii=False))


if __name__ == "__main__":
    main()
