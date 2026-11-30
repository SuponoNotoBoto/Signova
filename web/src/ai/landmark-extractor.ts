import type { LandmarkFrame } from '@/algorithms/dynamic-time-warping';

export interface FrameBufferConfig {
  targetFrames: number;
  featureDimensions: number;
}

export const DEFAULT_FRAME_BUFFER_CONFIG: FrameBufferConfig = {
  targetFrames: 30,
  featureDimensions: 126, // Canonical Left [0..62] + Right [63..125] (21 landmarks x xyz)
};

export interface LandmarkPoint3D {
  x: number;
  y: number;
  z: number;
}

export interface LandmarkExtractionStatus {
  detectorReady: boolean;
  handsDetected: number;
  missingLandmarkRatio: number;
  message: string;
}

const HAND_DIM = 63;

function hasNonZeroValues(vec: readonly number[]): boolean {
  return vec.some((v) => Math.abs(v) > 1e-8);
}

/**
 * Translates a 21-point hand vector (63 floats) to its wrist origin (landmark 0)
 * and scales by wrist-to-middle-MCP distance (landmark 9) to match Python preprocessing.
 */
export function normalizeHandLandmarks(handSlice: readonly number[]): number[] {
  if (handSlice.length !== HAND_DIM || !hasNonZeroValues(handSlice)) {
    return new Array<number>(HAND_DIM).fill(0);
  }

  const wx = handSlice[0];
  const wy = handSlice[1];
  const wz = handSlice[2];
  const mx = handSlice[27];
  const my = handSlice[28];
  const mz = handSlice[29];
  const palmSpan = Math.hypot(mx - wx, my - wy, mz - wz);
  const scale = palmSpan > 1e-4 ? palmSpan : 1;

  const out = new Array<number>(HAND_DIM).fill(0);
  for (let i = 0; i < 21; i += 1) {
    const base = i * 3;
    out[base] = Number(((handSlice[base] - wx) / scale).toFixed(6));
    out[base + 1] = Number(((handSlice[base + 1] - wy) / scale).toFixed(6));
    out[base + 2] = Number(((handSlice[base + 2] - wz) / scale).toFixed(6));
  }
  return out;
}

/**
 * Packs up to two detected hands deterministically into canonical 126-dim slots:
 * Left hand -> [0..62], Right hand -> [63..125].
 */
export function packCanonicalTwoHandFrame(
  hands: Array<{ handedness: string; landmarks: LandmarkPoint3D[] }>,
  normalize = true
): { vector: number[]; handsDetected: number; presenceMask: [number, number] } {
  const raw = new Array<number>(DEFAULT_FRAME_BUFFER_CONFIG.featureDimensions).fill(0);
  const presenceMask: [number, number] = [0, 0];

  for (const hand of hands.slice(0, 2)) {
    const label = hand.handedness.trim().toLowerCase();
    let slot: 0 | 1;
    if (label.includes('left')) {
      slot = 0;
    } else if (label.includes('right')) {
      slot = 1;
    } else {
      slot = presenceMask[0] === 0 ? 0 : 1;
    }

    presenceMask[slot] = 1;
    const offset = slot * HAND_DIM;
    for (let i = 0; i < Math.min(21, hand.landmarks.length); i += 1) {
      const lm = hand.landmarks[i];
      raw[offset + i * 3] = lm.x;
      raw[offset + i * 3 + 1] = lm.y;
      raw[offset + i * 3 + 2] = lm.z;
    }
  }

  const vector = normalize
    ? [
        ...normalizeHandLandmarks(raw.slice(0, HAND_DIM)),
        ...normalizeHandLandmarks(raw.slice(HAND_DIM, DEFAULT_FRAME_BUFFER_CONFIG.featureDimensions)),
      ]
    : raw;

  return {
    vector,
    handsDetected: presenceMask[0] + presenceMask[1],
    presenceMask,
  };
}

/**
 * Linearly fills short zero-frame tracking dropouts without fabricating long sequences.
 */
export function interpolateMissingLandmarkFrames(
  frames: LandmarkFrame[],
  maxGap = 3
): LandmarkFrame[] {
  if (frames.length === 0) return [];
  const out = frames.map((f) => [...f]);
  const validIndices: number[] = [];
  for (let i = 0; i < out.length; i += 1) {
    if (hasNonZeroValues(out[i])) validIndices.push(i);
  }
  if (validIndices.length < 2) return out;

  for (let k = 0; k < validIndices.length - 1; k += 1) {
    const leftIdx = validIndices[k];
    const rightIdx = validIndices[k + 1];
    const gap = rightIdx - leftIdx - 1;
    if (gap > 0 && gap <= maxGap) {
      const left = out[leftIdx];
      const right = out[rightIdx];
      for (let step = 1; step <= gap; step += 1) {
        const alpha = step / (gap + 1);
        out[leftIdx + step] = left.map((lv, d) => (1 - alpha) * lv + alpha * (right[d] ?? 0));
      }
    }
  }
  return out;
}

/**
 * Normalizes a sequence of landmark frames to a fixed temporal window using linear sampling.
 */
export function resampleLandmarkSequence(
  frames: LandmarkFrame[],
  targetLength = DEFAULT_FRAME_BUFFER_CONFIG.targetFrames
): LandmarkFrame[] {
  if (frames.length === 0 || targetLength <= 0) return [];
  if (frames.length === targetLength) return frames.map((f) => [...f]);

  const result: LandmarkFrame[] = [];
  for (let i = 0; i < targetLength; i += 1) {
    const ratio = targetLength === 1 ? 0 : i / (targetLength - 1);
    const sourceIdx = Math.min(frames.length - 1, Math.round(ratio * (frames.length - 1)));
    result.push([...frames[sourceIdx]]);
  }
  return result;
}

const HAND_CONNECTIONS: ReadonlyArray<readonly [number, number]> = [
  [0, 1], [1, 2], [2, 3], [3, 4],
  [0, 5], [5, 6], [6, 7], [7, 8],
  [5, 9], [9, 10], [10, 11], [11, 12],
  [9, 13], [13, 14], [14, 15], [15, 16],
  [13, 17], [17, 18], [18, 19], [19, 20],
  [0, 17],
];

export function drawHandLandmarksOverlay(
  canvas: HTMLCanvasElement,
  detectedHands: Array<{ handedness: string; landmarks: LandmarkPoint3D[] }>
): void {
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  ctx.clearRect(0, 0, canvas.width, canvas.height);

  for (const hand of detectedHands) {
    const isLeft = hand.handedness.toLowerCase().includes('left');
    ctx.strokeStyle = isLeft ? '#E5EAAE' : '#DCD3F4';
    ctx.lineWidth = 2;

    for (const [startIdx, endIdx] of HAND_CONNECTIONS) {
      const a = hand.landmarks[startIdx];
      const b = hand.landmarks[endIdx];
      if (!a || !b) continue;
      ctx.beginPath();
      ctx.moveTo(a.x * canvas.width, a.y * canvas.height);
      ctx.lineTo(b.x * canvas.width, b.y * canvas.height);
      ctx.stroke();
    }

    ctx.fillStyle = '#FFFFFF';
    for (const pt of hand.landmarks) {
      ctx.beginPath();
      ctx.arc(pt.x * canvas.width, pt.y * canvas.height, 3, 0, Math.PI * 2);
      ctx.fill();
    }
  }
}

interface MediaPipeHandLandmarkerLike {
  detectForVideo: (
    video: HTMLVideoElement,
    timestampMs: number
  ) => {
    landmarks?: LandmarkPoint3D[][];
    handednesses?: Array<Array<{ categoryName?: string; displayName?: string }>>;
  };
  close?: () => void;
}

/**
 * Lazy browser MediaPipe HandLandmarker wrapper for live webcam frames.
 * Enforces strictly monotonic timestamps per instance so tab switches never fail.
 */
export class BrowserHandLandmarkTracker {
  private landmarker: MediaPipeHandLandmarkerLike | null = null;
  private initFailed = false;
  private lastError: string | null = null;
  private lastTimestampMs = -1;

  getError(): string | null {
    return this.lastError;
  }

  async init(): Promise<boolean> {
    if (this.landmarker) return true;
    if (this.initFailed || typeof window === 'undefined') return false;

    try {
      const vision = await import('@mediapipe/tasks-vision');
      const wasmRoot = process.env.NEXT_PUBLIC_MEDIAPIPE_WASM_PATH || '/mediapipe/wasm';
      const taskAsset =
        process.env.NEXT_PUBLIC_MEDIAPIPE_HAND_TASK_URL || '/mediapipe/hand_landmarker.task';

      const filesetResolver = await vision.FilesetResolver.forVisionTasks(wasmRoot);
      const created = await vision.HandLandmarker.createFromOptions(filesetResolver, {
        baseOptions: { modelAssetPath: taskAsset },
        runningMode: 'VIDEO',
        numHands: 2,
        minHandDetectionConfidence: 0.25,
        minTrackingConfidence: 0.25,
      });
      this.landmarker = created as unknown as MediaPipeHandLandmarkerLike;
      this.lastError = null;
      this.lastTimestampMs = -1;
      return true;
    } catch (err: unknown) {
      this.initFailed = true;
      this.lastError = err instanceof Error ? err.message : 'Gagal memuat MediaPipe HandLandmarker.';
      return false;
    }
  }

  detectFrame(
    video: HTMLVideoElement,
    rawTimestampMs?: number
  ): {
    hands: Array<{ handedness: string; landmarks: LandmarkPoint3D[] }>;
    vector: number[];
    handsDetected: number;
  } | null {
    if (!this.landmarker || video.readyState < 2 || video.videoWidth === 0) return null;
    try {
      const candidateTs = Math.round(rawTimestampMs ?? performance.now());
      const monotonicTs =
        candidateTs <= this.lastTimestampMs ? this.lastTimestampMs + 1 : candidateTs;
      this.lastTimestampMs = monotonicTs;
      const result = this.landmarker.detectForVideo(video, monotonicTs);
    const lms = result.landmarks ?? [];
    const handednesses = result.handednesses ?? [];

    const hands = lms.slice(0, 2).map((points, idx) => ({
      handedness:
        handednesses[idx]?.[0]?.categoryName ??
        handednesses[idx]?.[0]?.displayName ??
        `hand_${idx}`,
      landmarks: points,
    }));

    const packed = packCanonicalTwoHandFrame(hands, true);
    return {
      hands,
      vector: packed.vector,
      handsDetected: packed.handsDetected,
    };
    } catch {
      return null;
    }
  }

  dispose(): void {
    this.landmarker?.close?.();
    this.landmarker = null;
  }
}
