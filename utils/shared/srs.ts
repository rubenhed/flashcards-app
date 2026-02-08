export enum Rating {
  Again = 0,
  Hard = 1,
  Good = 2,
  Easy = 3,
}

const DAY_MINUTES = 1440;
const MONTH_DAYS = 30;

export interface CardProgress {
  easeFactor: number;
  interval: number;
  reviewCount: number;
}

export interface ReviewResult {
  easeFactor: number;
  interval: number;
  nextReviewAt: Date;
}

export const SRS_DEFAULTS: CardProgress = {
  easeFactor: 2.5,
  interval: 0,
  reviewCount: 0,
};

const MIN_EASE = 1.3;
const EASY_BONUS = 1.3;

// Learning card intervals (in minutes)
const LEARNING_INTERVALS = {
  [Rating.Again]: 1,
  [Rating.Hard]: 10,
  [Rating.Good]: 1 * DAY_MINUTES, // 1 day in minutes
  [Rating.Easy]: 4 * DAY_MINUTES, // 4 days in minutes
} as const;

// Lapse interval (review card answered Again)
const LAPSE_MINUTES = 10;

function addMinutes(date: Date, minutes: number): Date {
  return new Date(date.getTime() + minutes * 60_000);
}

export function calculateNextReview(
  progress: CardProgress,
  rating: Rating,
): ReviewResult {
  const { easeFactor, interval } = progress;
  const now = new Date();

  // Learning card (new or lapsed with interval 0)
  if (interval === 0) {
    const minutes = LEARNING_INTERVALS[rating];
    const intervalDays = Math.floor(minutes / DAY_MINUTES);

    return {
      easeFactor,
      interval: intervalDays,
      nextReviewAt: addMinutes(now, minutes),
    };
  }

  // Review card
  let newEase = easeFactor;
  let newInterval: number;

  switch (rating) {
    case Rating.Again:
      newEase = Math.max(MIN_EASE, easeFactor - 0.2);
      return {
        easeFactor: newEase,
        interval: 0,
        nextReviewAt: addMinutes(now, LAPSE_MINUTES),
      };

    case Rating.Hard:
      newEase = Math.max(MIN_EASE, easeFactor - 0.15);
      newInterval = Math.max(interval + 1, Math.round(interval * 1.2));
      break;

    case Rating.Good:
      newInterval = Math.max(interval + 1, Math.round(interval * easeFactor));
      break;

    case Rating.Easy:
      newEase = easeFactor + 0.15;
      newInterval = Math.max(
        interval + 1,
        Math.round(interval * easeFactor * EASY_BONUS),
      );
      break;
  }

  return {
    easeFactor: newEase,
    interval: newInterval,
    nextReviewAt: addMinutes(now, newInterval * DAY_MINUTES),
  };
}

// Preview what each rating would produce — for button labels
export function previewIntervals(
  progress: CardProgress,
): { rating: Rating; label: string }[] {
  return [Rating.Again, Rating.Hard, Rating.Good, Rating.Easy].map((rating) => {
    if (rating === Rating.Again) return { rating, label: "<1m" };
    const result = calculateNextReview(progress, rating);
    return { rating, label: formatInterval(progress, result, rating) };
  });
}

function formatInterval(
  progress: CardProgress,
  result: ReviewResult,
  rating: Rating,
): string {
  // Learning card — show minutes
  if (progress.interval === 0) {
    const minutes = LEARNING_INTERVALS[rating];
    if (minutes >= DAY_MINUTES) return `${Math.round(minutes / DAY_MINUTES)}d`;
    return `${minutes}m`;
  }

  // Review card — show days
  const days = result.interval;
  if (days >= MONTH_DAYS) return `${(days / MONTH_DAYS).toFixed(1)}mo`;
  return `${days}d`;
}
