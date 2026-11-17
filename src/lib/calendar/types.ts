import type { HTMLAttributes, HTMLInputAttributes } from 'svelte/elements';
import type { FieldProps, InputOwned } from '../field/types.js';

export type CalendarProps = {
  /** Bindable: the picked date as ISO (2026-11-17), '' for none */
  value?: string;
  /** The first date that can be picked (ISO) */
  min?: string;
  /** The last date that can be picked (ISO) */
  max?: string;
  /** Default 'm' */
  size?: 'm' | 'l';
  /** 'none' on a page, 'raised' in a popover (Surface/Raised, border, Shadow M). Default 'none' */
  surface?: 'none' | 'raised';
  /** ISO week numbers before each week */
  weekNumbers?: boolean;
  /** Dates that get a dot (ISO), e.g. days with entries */
  markers?: string[];
  /** For the month and weekday names. Default: <html lang>, else the browser's */
  locale?: string;
  /** Overrides today (ISO), for tests and demos */
  today?: string;
  /** The grid's accessible name. Default "Choose date" */
  label?: string;
  /** Called with the picked date (ISO) */
  onselect?: (value: string) => void;
} & Omit<HTMLAttributes<HTMLDivElement>, 'onselect'>;

export type DateInputProps = FieldProps & {
  /** Bindable: ISO (2026-11-17), '' when empty or not a date */
  value?: string;
  /** The first date that can be picked (ISO); earlier typed dates leave value '' */
  min?: string;
  /** The last date that can be picked (ISO) */
  max?: string;
  /** Week numbers in the calendar */
  weekNumbers?: boolean;
  /** Dates with a dot in the calendar (ISO) */
  markers?: string[];
  /** For the calendar's names. Default: <html lang>, else the browser's */
  locale?: string;
  /** Overrides today (ISO), for tests and demos */
  today?: string;
  /** Default 'd.m.yyyy' */
  placeholder?: string;
  /** The calendar button's and popover's name. Default "Choose date" */
  chooseLabel?: string;
  /** Called with the new value (ISO or '') */
  onchange?: (value: string) => void;
} & Omit<HTMLInputAttributes, InputOwned | 'min' | 'max' | 'placeholder' | 'onchange'>;
