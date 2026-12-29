import type { HTMLInputAttributes } from 'svelte/elements';
import type { FieldProps, InputOwned } from '../field/types.js';

/** RatingInput has M (24 px stars) and S (16 px); it always sets its own size */
export type RatingSize = 'm' | 's';

export type RatingInputProps = Omit<FieldProps, 'size'> & {
  /** Bindable: 0.5–5 in half steps, null for no rating (never 0) */
  value?: number | null;
  /** Default 'm' */
  size?: RatingSize;
  /** Shows the rating as one image instead of an input: only the label and the
   *  stars. Any value works, e.g. an average; the stars show the nearest half */
  readOnly?: boolean;
  /** What screen readers say for a value. Default "3.5 out of 5" and "No rating" */
  valueText?: (value: number | null) => string;
} & Omit<HTMLInputAttributes, InputOwned | 'min' | 'max' | 'step'>;
