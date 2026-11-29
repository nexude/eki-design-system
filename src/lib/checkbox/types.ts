import type { HTMLInputAttributes } from 'svelte/elements';

/** Checkbox and RadioButton have only M and S; they always set their own size (C3) */
export type ControlSize = 'm' | 's';
/** Figma's Format: Short (uppercase, hugs), Long (sentence case, wraps). To-do is
 * Figma's Long with Checked = Done: struck through when checked */
export type CheckboxFormat = 'short' | 'long' | 'todo';

// Other attributes and events go to the <input>
type InputRest = Omit<
  HTMLInputAttributes,
  'type' | 'checked' | 'indeterminate' | 'size' | 'value' | 'name' | 'disabled' | 'required'
>;

type Shared = {
  /** Required: the visible label, or the accessible name when hasLabel is false */
  label: string;
  /** Default true. Off hides the label visually; it stays the accessible name */
  hasLabel?: boolean;
  /** Helper text under the label, linked with aria-describedby */
  description?: string;
  /** Default 'm' (C3) */
  size?: ControlSize;
  disabled?: boolean;
  name?: string;
};

export type CheckboxProps = Shared &
  InputRest & {
    /** Bindable */
    checked?: boolean;
    /** Bindable: the mixed state (a minus). Cleared by the next click */
    indeterminate?: boolean;
    /** Default 'short'. Long and To-do always use the S box, with a Body/S label */
    format?: CheckboxFormat;
    /** For a standalone checkbox (consent): native required + a visible * */
    required?: boolean;
    value?: string;
  };

export type RadioButtonProps = Shared &
  InputRest & {
    /** Required: groups the radios (native arrow keys move between them) */
    name: string;
    /** Required: this radio's value */
    value: string;
    /** Bindable: the group's selected value. This radio is checked when group === value (C5) */
    group?: string;
  };
