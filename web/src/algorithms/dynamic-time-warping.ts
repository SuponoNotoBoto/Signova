export type LandmarkFrame = number[];

export interface MotionEvaluationResult {
  distance: number;
  normalizedDistance: number;
  similarityScore: number;
  status: 'aligned' | 'needs_attention' | 'divergent' | 'insufficient_data';
  note: string;
}

function euclideanDistance(a: LandmarkFrame, b: LandmarkFrame): number {
  const len = Math.min(a.length, b.length);
  if (len === 0) return 0;
  let sumSq = 0;
  for (let i = 0; i < len; i += 1) {
    const diff = a[i] - b[i];
    sumSq += diff * diff;
  }
  return Math.sqrt(sumSq);
}

/**
 * Dynamic Time Warping with optional Sakoe-Chiba band constraint for comparing temporal sign sequences.
 */
export function computeDTWDistance(
  sequenceA: LandmarkFrame[],
  sequenceB: LandmarkFrame[],
  windowSize?: number
): number {
  const n = sequenceA.length;
  const m = sequenceB.length;
  if (n === 0 || m === 0) return Number.POSITIVE_INFINITY;

  const band = windowSize !== undefined ? Math.max(windowSize, Math.abs(n - m)) : Math.max(n, m);
  const dp: number[][] = Array.from({ length: n + 1 }, () =>
    Array<number>(m + 1).fill(Number.POSITIVE_INFINITY)
  );
  dp[0][0] = 0;

  for (let i = 1; i <= n; i += 1) {
    const jStart = Math.max(1, i - band);
    const jEnd = Math.min(m, i + band);
    for (let j = jStart; j <= jEnd; j += 1) {
      const cost = euclideanDistance(sequenceA[i - 1], sequenceB[j - 1]);
      const bestPrev = Math.min(dp[i - 1][j], dp[i][j - 1], dp[i - 1][j - 1]);
      dp[i][j] = cost + bestPrev;
    }
  }

  return Number(dp[n][m].toFixed(4));
}

export function evaluateMotionSimilarity(
  userSequence: LandmarkFrame[],
  referenceSequence: LandmarkFrame[],
  trackingQuality: 'good' | 'poor' = 'good'
): MotionEvaluationResult {
  if (trackingQuality === 'poor') {
    return {
      distance: Number.POSITIVE_INFINITY,
      normalizedDistance: 1,
      similarityScore: 0,
      status: 'insufficient_data',
      note: 'Pelacakan kamera belum memadai untuk menilai urutan gerakan. Kondisi ini tidak mengurangi progres belajar Anda.',
    };
  }

  if (userSequence.length === 0 || referenceSequence.length === 0) {
    return {
      distance: Number.POSITIVE_INFINITY,
      normalizedDistance: 1,
      similarityScore: 0,
      status: 'insufficient_data',
      note: 'Data urutan gerakan belum mencukupi untuk perbandingan temporal.',
    };
  }

  const distance = computeDTWDistance(userSequence, referenceSequence);
  const pathSteps = userSequence.length + referenceSequence.length;
  const normalizedDistance = Number((distance / Math.max(1, pathSteps)).toFixed(4));
  const similarityScore = Number(Math.exp(-normalizedDistance).toFixed(2));

  if (similarityScore >= 0.78) {
    return {
      distance,
      normalizedDistance,
      similarityScore,
      status: 'aligned',
      note: 'Alur temporal gerakan mendekati urutan referensi tervalidasi.',
    };
  }

  if (similarityScore >= 0.5) {
    return {
      distance,
      normalizedDistance,
      similarityScore,
      status: 'needs_attention',
      note: 'Perhatikan kembali lintasan tangan dan orientasi akhir dengan membandingkan video referensi.',
    };
  }

  return {
    distance,
    normalizedDistance,
    similarityScore,
    status: 'divergent',
    note: 'Gerakan belum selaras dengan referensi. Ulangi perlahan mengikuti tahapan gerakan.',
  };
}
