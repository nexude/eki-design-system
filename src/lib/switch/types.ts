import type { HTMLInputAttributes } from 'svelte/elements';

/** Switch has only S and M; it always sets its own size (C3) */
export type SwitchSize = 'm' | 's';

export type SwitchProps = {
  /** Required: the label above the track, or the accessible name when hasLabel is false */
  label: string;
  /** Default true. Off hides the label visually; it stays the accessible name */
  hasLabel?: boolean;
  /** Bindable */
  checked?: boolean;
  /** Default 'm' */
  size?: SwitchSize;
  disabled?: boolean;
  name?: string;
  value?: string;
} & Omit<HTMLInputAttributes, 'type' | 'role' | 'checked' | 'size' | 'value' | 'name' | 'disabled'>;
