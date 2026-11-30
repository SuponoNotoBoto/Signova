"""Extract MediaPipe two-hand landmarks (126 dims) with canonical Left/Right packing.

Aligned with Signova PRD Sections 19.2 (Landmark Representation) and 20.7 (Hand Assignment Consistency).
Left hand occupies features [0..62] and Right hand occupies [63..125].
Supports MediaPipe Tasks API (mediapipe >= 0.10.20 / 1.x) and legacy mp.solutions fallback.
"""

from __future__ import annotations

import argparse
import json
from pathlib import Path
from typing import Any

FEATURE_DIM = 126
HAND_DIM = 63
DEFAULT_TASK_MODEL = Path(__file__).resolve().parents[1] / "models" / "hand_landmarker.task"


def pack_canonical_hands(
    hands_with_labels: list[tuple[str, list[tuple[float, float, float]]]],
) -> tuple[list[float], list[int]]:
    """Pack up to 2 hands into canonical Left=[0..62], Right=[63..125] feature vector."""
    vec = [0.0] * FEATURE_DIM
    presence = [0, 0]

    for handedness, coords in hands_with_labels[:2]:
        label = handedness.strip().lower()
        if "left" in label:
            slot = 0
        elif "right" in label:
            slot = 1
        else:
            slot = 0 if presence[0] == 0 else 1

        offset = slot * HAND_DIM
        presence[slot] = 1
        for lm_idx, (x, y, z) in enumerate(coords[:21]):
            base = offset + lm_idx * 3
            vec[base] = float(x)
            vec[base + 1] = float(y)
            vec[base + 2] = float(z)

    return vec, presence


def _create_tasks_landmarker(task_model_path: Path, min_detection_confidence: float):
    import mediapipe as mp
    from mediapipe.tasks.python import BaseOptions
    from mediapipe.tasks.python.vision import (
        HandLandmarker,
        HandLandmarkerOptions,
        RunningMode,
    )

    if not task_model_path.exists():
        raise FileNotFoundError(
            f"MediaPipe hand_landmarker.task not found at {task_model_path}."
        )

    options = HandLandmarkerOptions(
        base_options=BaseOptions(model_asset_path=str(task_model_path)),
        running_mode=RunningMode.VIDEO,
        num_hands=2,
        min_hand_detection_confidence=min_detection_confidence,
        min_tracking_confidence=0.5,
    )
    return mp, HandLandmarker.create_from_options(options)


def _extract_with_tasks(
    video_path: Path,
    landmarker: Any,
    mp_module: Any,
) -> dict[str, Any]:
    import cv2

    cap = cv2.VideoCapture(str(video_path))
    if not cap.isOpened():
        raise FileNotFoundError(f"Unable to open video: {video_path}")

    fps = float(cap.get(cv2.CAP_PROP_FPS) or 30.0)
    if fps <= 0:
        fps = 30.0

    frames: list[list[float]] = []
    presence_masks: list[list[int]] = []
    detected_frames = 0
    frame_idx = 0
    prev_ts_ms = -1

    try:
        while True:
            ok, frame = cap.read()
            if not ok:
                break
            rgb = cv2.cvtColor(frame, cv2.COLOR_BGR2RGB)
            mp_image = mp_module.Image(image_format=mp_module.ImageFormat.SRGB, data=rgb)
            ts_ms = int(round((frame_idx * 1000.0) / fps))
            if ts_ms <= prev_ts_ms:
                ts_ms = prev_ts_ms + 1
            prev_ts_ms = ts_ms
            frame_idx += 1

            res = landmarker.detect_for_video(mp_image, ts_ms)
            hands_labeled: list[tuple[str, list[tuple[float, float, float]]]] = []
            if res.hand_landmarks:
                detected_frames += 1
                handedness_list = res.handedness or []
                for h_idx, hand_lms in enumerate(res.hand_landmarks[:2]):
                    label = (
                        handedness_list[h_idx][0].category_name
                        if h_idx < len(handedness_list) and handedness_list[h_idx]
                        else f"unknown_{h_idx}"
                    )
                    coords = [(float(lm.x), float(lm.y), float(lm.z)) for lm in hand_lms]
                    hands_labeled.append((label, coords))

            vec, presence = pack_canonical_hands(hands_labeled)
            frames.append(vec)
            presence_masks.append(presence)
    finally:
        cap.release()

    total = len(frames)
    missing_ratio = 1.0 if total == 0 else round(1.0 - (detected_frames / total), 4)
    return {
        "video_path": str(video_path),
        "fps": round(fps, 2),
        "feature_dim": FEATURE_DIM,
        "frame_count": total,
        "detected_frames": detected_frames,
        "missing_landmark_ratio": missing_ratio,
        "presence_masks": presence_masks,
        "sequence": frames,
    }


def extract_video_landmarks(
    video_path: Path,
    min_detection_confidence: float = 0.5,
    task_model_path: Path = DEFAULT_TASK_MODEL,
) -> dict[str, Any]:
    import mediapipe as mp

    if hasattr(mp, "tasks"):
        mp_module, landmarker = _create_tasks_landmarker(task_model_path, min_detection_confidence)
        try:
            return _extract_with_tasks(video_path, landmarker, mp_module)
        finally:
            landmarker.close()

    import cv2

    cap = cv2.VideoCapture(str(video_path))
    if not cap.isOpened():
        raise FileNotFoundError(f"Unable to open video: {video_path}")

    fps = float(cap.get(cv2.CAP_PROP_FPS) or 0.0)
    hands = mp.solutions.hands.Hands(
        static_image_mode=False,
        max_num_hands=2,
        min_detection_confidence=min_detection_confidence,
        min_tracking_confidence=0.5,
    )

    frames: list[list[float]] = []
    presence_masks: list[list[int]] = []
    detected_frames = 0

    try:
        while True:
            ok, frame = cap.read()
            if not ok:
                break
            rgb = cv2.cvtColor(frame, cv2.COLOR_BGR2RGB)
            res = hands.process(rgb)

            hands_labeled: list[tuple[str, list[tuple[float, float, float]]]] = []
            if res.multi_hand_landmarks:
                detected_frames += 1
                handedness_list = res.multi_handedness or []
                for h_idx, hand_lms in enumerate(res.multi_hand_landmarks[:2]):
                    label = (
                        handedness_list[h_idx].classification[0].label
                        if h_idx < len(handedness_list) and handedness_list[h_idx].classification
                        else f"unknown_{h_idx}"
                    )
                    coords = [(float(lm.x), float(lm.y), float(lm.z)) for lm in hand_lms.landmark]
                    hands_labeled.append((label, coords))

            vec, presence = pack_canonical_hands(hands_labeled)
            frames.append(vec)
            presence_masks.append(presence)
    finally:
        cap.release()
        hands.close()

    total = len(frames)
    missing_ratio = 1.0 if total == 0 else round(1.0 - (detected_frames / total), 4)
    return {
        "video_path": str(video_path),
        "fps": round(fps, 2),
        "feature_dim": FEATURE_DIM,
        "frame_count": total,
        "detected_frames": detected_frames,
        "missing_landmark_ratio": missing_ratio,
        "presence_masks": presence_masks,
        "sequence": frames,
    }


_WORKER_LANDMARKER = None
_WORKER_MP = None


def _init_image_worker(task_model_str: str) -> None:
    global _WORKER_LANDMARKER, _WORKER_MP
    import mediapipe as mp
    from mediapipe.tasks.python import BaseOptions
    from mediapipe.tasks.python.vision import (
        HandLandmarker,
        HandLandmarkerOptions,
        RunningMode,
    )

    options = HandLandmarkerOptions(
        base_options=BaseOptions(model_asset_path=task_model_str),
        running_mode=RunningMode.IMAGE,
        num_hands=2,
        min_hand_detection_confidence=0.5,
    )
    _WORKER_MP = mp
    _WORKER_LANDMARKER = HandLandmarker.create_from_options(options)


def _process_clip_worker(job: tuple[str, str]) -> tuple[str, float]:
    meta_path_str, out_path_str = job
    import cv2

    meta_file = Path(meta_path_str)
    out_file = Path(out_path_str)
    meta = json.loads(meta_file.read_text(encoding="utf-8"))
    vid_path = Path(str(meta["video_path"]))

    cap = cv2.VideoCapture(str(vid_path))
    if not cap.isOpened():
        raise FileNotFoundError(f"Unable to open video: {vid_path}")

    fps = float(cap.get(cv2.CAP_PROP_FPS) or 30.0)
    total_video_frames = int(cap.get(cv2.CAP_PROP_FRAME_COUNT) or 0)
    step = max(1, total_video_frames // 36) if total_video_frames > 40 else 1
    frames: list[list[float]] = []
    presence_masks: list[list[int]] = []
    detected_frames = 0
    raw_idx = 0

    try:
        while True:
            if step > 1 and (raw_idx % step != 0):
                if not cap.grab():
                    break
                raw_idx += 1
                continue

            ok, frame = cap.read()
            if not ok:
                break
            raw_idx += 1
            rgb = cv2.cvtColor(frame, cv2.COLOR_BGR2RGB)
            mp_image = _WORKER_MP.Image(image_format=_WORKER_MP.ImageFormat.SRGB, data=rgb)
            res = _WORKER_LANDMARKER.detect(mp_image)
            hands_labeled: list[tuple[str, list[tuple[float, float, float]]]] = []
            if res.hand_landmarks:
                detected_frames += 1
                handedness_list = res.handedness or []
                for h_idx, hand_lms in enumerate(res.hand_landmarks[:2]):
                    label = (
                        handedness_list[h_idx][0].category_name
                        if h_idx < len(handedness_list) and handedness_list[h_idx]
                        else f"unknown_{h_idx}"
                    )
                    coords = [(float(lm.x), float(lm.y), float(lm.z)) for lm in hand_lms]
                    hands_labeled.append((label, coords))
            vec, presence = pack_canonical_hands(hands_labeled)
            frames.append(vec)
            presence_masks.append(presence)
    finally:
        cap.release()

    total = len(frames)
    missing_ratio = 1.0 if total == 0 else round(1.0 - (detected_frames / total), 4)
    payload = {
        **meta,
        "feature_dim": FEATURE_DIM,
        "frame_count": total,
        "missing_landmark_ratio": missing_ratio,
        "presence_masks": presence_masks,
        "sequence": frames,
    }
    out_file.write_text(json.dumps(payload, ensure_ascii=False), encoding="utf-8")
    return meta_file.name, missing_ratio


def extract_dataset_from_metadata(
    metadata_dir: Path,
    output_dir: Path,
    skip_existing: bool = True,
    task_model_path: Path = DEFAULT_TASK_MODEL,
    workers: int = 6,
) -> int:
    from concurrent.futures import ProcessPoolExecutor, as_completed
    import mediapipe as mp

    output_dir.mkdir(parents=True, exist_ok=True)
    meta_files = sorted(metadata_dir.glob("*.json"))
    jobs: list[tuple[str, str]] = []
    skipped_count = 0

    for meta_file in meta_files:
        out_file = output_dir / meta_file.name
        if skip_existing and out_file.exists():
            skipped_count += 1
            continue
        meta = json.loads(meta_file.read_text(encoding="utf-8"))
        video_path_str = meta.get("video_path")
        if not video_path_str or not Path(str(video_path_str)).exists():
            continue
        jobs.append((str(meta_file), str(out_file)))

    if not jobs:
        return skipped_count

    use_tasks = hasattr(mp, "tasks")
    if use_tasks:
        done = 0
        total_jobs = len(jobs)
        with ProcessPoolExecutor(
            max_workers=max(1, workers),
            initializer=_init_image_worker,
            initargs=(str(task_model_path),),
        ) as pool:
            futures = [pool.submit(_process_clip_worker, job) for job in jobs]
            for fut in as_completed(futures):
                name, missing = fut.result()
                done += 1
                if done % 100 == 0 or done == total_jobs:
                    print(f"[{done}/{total_jobs}] Extracted {name} (missing={missing})", flush=True)
        return skipped_count + done

    processed = skipped_count
    for meta_path_str, out_path_str in jobs:
        meta_file = Path(meta_path_str)
        out_file = Path(out_path_str)
        meta = json.loads(meta_file.read_text(encoding="utf-8"))
        extracted = extract_video_landmarks(Path(str(meta["video_path"])), task_model_path=task_model_path)
        payload = {
            **meta,
            "feature_dim": extracted["feature_dim"],
            "frame_count": extracted["frame_count"],
            "missing_landmark_ratio": extracted["missing_landmark_ratio"],
            "presence_masks": extracted["presence_masks"],
            "sequence": extracted["sequence"],
        }
        out_file.write_text(json.dumps(payload, ensure_ascii=False), encoding="utf-8")
        processed += 1
    return processed


def main() -> None:
    parser = argparse.ArgumentParser(description="Extract canonical 126-dim hand landmarks from BISINDO videos.")
    parser.add_argument("--video", type=Path, required=False)
    parser.add_argument("--metadata-dir", type=Path, required=False)
    parser.add_argument("--output-dir", type=Path, default=Path("ai/dataset/landmarks"))
    parser.add_argument("--output-json", type=Path, required=False)
    parser.add_argument("--no-skip", action="store_true")
    parser.add_argument("--task-model", type=Path, default=DEFAULT_TASK_MODEL)
    args = parser.parse_args()

    if args.video:
        result = extract_video_landmarks(args.video, task_model_path=args.task_model)
        if args.output_json:
            args.output_json.parent.mkdir(parents=True, exist_ok=True)
            args.output_json.write_text(json.dumps(result, indent=2), encoding="utf-8")
        print(
            f"Extracted {result['frame_count']} frames (missing_ratio={result['missing_landmark_ratio']}) "
            f"from {args.video}"
        )
    elif args.metadata_dir:
        count = extract_dataset_from_metadata(
            args.metadata_dir,
            args.output_dir,
            skip_existing=not args.no_skip,
            task_model_path=args.task_model,
        )
        print(f"Batch landmark extraction complete: {count} files -> {args.output_dir}")
    else:
        parser.error("Specify --video or --metadata-dir.")


if __name__ == "__main__":
    main()
