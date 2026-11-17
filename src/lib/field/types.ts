import type { HTMLInputAttributes } from 'svelte/elements';

/** Inputs have M and L; they always set their own size (code inputs plan C2) */
export type FieldSize = 'm' | 'l';

/** The field anatomy every input shares (Conventions §6, C2) */
export type FieldProps = {
  /** Required: the visible label, or the accessible name when hasLabel is false */
  label: string;
  /** Default true. Off hides the label visually; it stays the accessible name */
  hasLabel?: boolean;
  /** Native required + a visible * */
  required?: boolean;
  /** Helper text under the field, linked with aria-describedby */
  description?: string;
  /** An error message: shows it as a Danger message and sets aria-invalid */
  error?: string;
  /** A success message: shows it; the field itself doesn't change */
  success?: string;
  /** Default 'm' */
  size?: FieldSize;
  disabled?: boolean;
  /** On the wrapper */
  class?: string;
  /** On the wrapper */
  style?: string;
};

/** The ids Field hands to the control inside it */
export type FieldIds = {
  /** The control's id (the label's `for`) */
  id: string;
  labelId: string;
  /** The message and the description, for aria-describedby */
  describedby: string | undefined;
  invalid: boolean;
};

// Native attributes that go to the <input>; the field owns these
type InputOwned =
  'value' | 'size' | 'disabled' | 'required' | 'class' | 'style' | 'id' | 'children' | 'type';

export type TextFieldType = 'text' | 'email' | 'url' | 'tel';

export type TextFieldProps = FieldProps & {
  /** Bindable */
  value?: string;
  /** Default 'text'. Time is a TextField with the hh:mm placeholder */
  type?: TextFieldType;
} & Omit<HTMLInputAttributes, InputOwned>;

export type { InputOwned };
