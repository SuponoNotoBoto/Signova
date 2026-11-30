export type ReviewGroup = 'today' | 'upcoming' | 'newly_learned' | 'history';

export interface ReviewScheduleRecord {
  id: string;
  vocabId: string;
  gloss: string;
  intervalDays: number;
  easeFactor: number;
  nextReviewAt: string;
  lastReviewAt?: string | null;
  completedReviews: number;
  recommendationReason: string;
  lastFeedbackSummary: string;
}

export function calculateNextReview(
  currentIntervalDays: number,
  currentEaseFactor: number,
  completedReviews: number,
  outcome: 'completed' | 'needs_practice' | 'tracking_poor'
): { nextIntervalDays: number; nextEaseFactor: number; nextCompletedReviews: number } {
  // Poor tracking never penalizes learning interval or ease factor.
  if (outcome === 'tracking_poor') {
    return {
      nextIntervalDays: currentIntervalDays,
      nextEaseFactor: currentEaseFactor,
      nextCompletedReviews: completedReviews,
    };
  }

  if (outcome === 'needs_practice') {
    return {
      nextIntervalDays: 1,
      nextEaseFactor: Math.max(1.3, Number((currentEaseFactor - 0.15).toFixed(2))),
      nextCompletedReviews: completedReviews,
    };
  }

  const nextCompletedReviews = completedReviews + 1;
  let nextIntervalDays = 1;
  if (nextCompletedReviews === 1) nextIntervalDays = 1;
  else if (nextCompletedReviews === 2) nextIntervalDays = 3;
  else nextIntervalDays = Math.max(1, Math.round(currentIntervalDays * currentEaseFactor));

  const nextEaseFactor = Math.min(2.8, Number((currentEaseFactor + 0.05).toFixed(2)));
  return { nextIntervalDays, nextEaseFactor, nextCompletedReviews };
}

export function classifyReviewGroup(
  record: Pick<ReviewScheduleRecord, 'nextReviewAt' | 'lastReviewAt' | 'completedReviews'>,
  now = new Date()
): ReviewGroup {
  if (record.completedReviews === 0 && !record.lastReviewAt) {
    return 'newly_learned';
  }
  const nextDate = new Date(record.nextReviewAt);
  const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const endOfToday = new Date(startOfToday.getTime() + 24 * 60 * 60 * 1000);

  if (record.lastReviewAt) {
    const lastDate = new Date(record.lastReviewAt);
    if (lastDate >= startOfToday && nextDate >= endOfToday) {
      return 'history';
    }
  }

  if (nextDate < endOfToday) {
    return 'today';
  }
  return 'upcoming';
}
