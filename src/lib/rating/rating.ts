// RatingInput's rules (#115): five stars in half steps, null for no rating.

export const MAX = 5;
export const STEP = 0.5;

export type StarFill = 'empty' | 'half' | 'full';

/** Star n (1–5) at this rating */
export function starFill(star: number, rating: number): StarFill {
  if (rating >= star) return 'full';
  return rating >= star - STEP ? 'half' : 'empty';
}

/** The rating at a point along the row (0 = its start, 1 = its end). Each
 *  star has two zones: the first half is a half star, the second a full one.
 *  Outside the row it's the nearest end */
export function ratingAt(ratio: number): number {
  const zone = Math.floor(ratio * (MAX / STEP)) + 1;
  return Math.min(MAX, Math.max(STEP, zone * STEP));
}

/** The nearest half star, for values between the steps (an average) */
export const toStep = (value: number): number => Math.round(value / STEP) * STEP;

export const defaultValueText = (value: number | null): string =>
  value === null ? 'No rating' : `${value} out of ${MAX}`;
