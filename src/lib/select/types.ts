import type { HTMLButtonAttributes } from 'svelte/elements';
import type { FieldProps } from '../field/types.js';
import type { ListOption } from './listbox.js';

/** One option: a value, its label, and whether it can be picked */
export type SelectOption = Omit<ListOption, 'detail'>;

type SelectShared = FieldProps & {
  options: SelectOption[];
  /** Shown while nothing is picked */
  placeholder?: string;
  /** A Clear button inside the field while something is picked */
  clearable?: boolean;
  /** The clear button's accessible name. Default "Clear" */
  clearLabel?: string;
  /** Options as typed instead of Menu's uppercase */
  asTyped?: boolean;
  /** For forms: hidden inputs carry the value(s) */
  name?: string;
} & Omit<
    HTMLButtonAttributes,
    'value' | 'disabled' | 'class' | 'style' | 'id' | 'type' | 'name' | 'children' | 'onchange'
  >;

export type SelectProps = SelectShared & {
  /** Pick many: the value is an array and the list stays open while toggling */
  multiple?: boolean;
  /** Bindable: the picked value (or null); with `multiple`, the picked
   *  values in the options' order */
  value?: string | string[] | null;
  onchange?: (value: string | string[] | null) => void;
  /** With `multiple`: the picks as removable Tags under the field (.Select/Tags) */
  showTags?: boolean;
};
