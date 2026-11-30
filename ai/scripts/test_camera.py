"""Diagnostic utility to verify local webcam FPS, resolution, and MediaPipe hand tracking.

Does not save or export any recorded video files.
"""

from __future__ import annotations

import argparse
import json
import time


def probe_camera(camera_index: int = 0, duration_sec: float = 3.0, use_mediapipe: bool = True) -> dict:
    try:
        import cv2
    except ImportError as exc:
        raise RuntimeError("opencv-python is required to probe a live webcam.") from exc

    cap = cv2.VideoCapture(camera_index)
    if not cap.isOpened():
        return {
            "available": False,
            "camera_index": camera_index,
            "message": f"Camera index {camera_index} could not be opened.",
        }

    hands = None
    if use_mediapipe:
        try:
            import mediapipe as mp

            hands = mp.solutions.hands.Hands(
                static_image_mode=False, max_num_hands=2, min_detection_confidence=0.5
            )
        except ImportError:
            hands = None

    width = int(cap.get(cv2.CAP_PROP_FRAME_WIDTH) or 0)
    height = int(cap.get(cv2.CAP_PROP_FRAME_HEIGHT) or 0)
    frames = 0
    hand_frames = 0
    t_start = time.perf_counter()

    try:
        while (time.perf_counter() - t_start) < duration_sec:
            ok, frame = cap.read()
            if not ok:
                break
            frames += 1
            if hands is not None:
                rgb = cv2.cvtColor(frame, cv2.COLOR_BGR2RGB)
                res = hands.process(rgb)
                if res.multi_hand_landmarks:
                    hand_frames += 1
    finally:
        cap.release()
        if hands is not None:
            hands.close()

    elapsed = max(0.001, time.perf_counter() - t_start)
    return {
        "available": True,
        "camera_index": camera_index,
        "resolution": f"{width}x{height}",
        "measured_fps": round(frames / elapsed, 2),
        "frames_checked": frames,
        "mediapipe_enabled": hands is not None,
        "hand_detection_ratio": round(hand_frames / frames, 4) if frames > 0 and hands is not None else None,
    }


def main() -> None:
    parser = argparse.ArgumentParser(description="Verify local webcam and MediaPipe hand detection.")
    parser.add_argument("--camera-index", type=int, default=0)
    parser.add_argument("--duration-sec", type=float, default=3.0)
    parser.add_argument("--probe-only", action="store_true")
    parser.add_argument("--no-mediapipe", action="store_true")
    args = parser.parse_args()

    if args.probe_only:
        print(
            json.dumps(
                {"configured": True, "camera_index": args.camera_index, "duration_sec": args.duration_sec}
            )
        )
        return

    report = probe_camera(
        camera_index=args.camera_index,
        duration_sec=args.duration_sec,
        use_mediapipe=not args.no_mediapipe,
    )
    print(json.dumps(report, indent=2))


if __name__ == "__main__":
    main()
