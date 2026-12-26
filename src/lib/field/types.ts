import type { HTMLInputAttributes, HTMLTextareaAttributes } from 'svelte/elements';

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

export type TextAreaProps = FieldProps & {
  /** Bindable */
  value?: string;
  /** Shows the character count (with maxlength: "n / max") next to the description */
  counter?: boolean;
} & Omit<HTMLTextareaAttributes, InputOwned>;

export type SearchInputProps = Omit<FieldProps, 'error' | 'success' | 'required'> & {
  /** Bindable */
  value?: string;
  /** The clear button's accessible name. Default "Clear" */
  clearLabel?: string;
} & Omit<HTMLInputAttributes, InputOwned>;

export type PasswordInputProps = FieldProps & {
  /** Bindable */
  value?: string;
  /** Bindable: the password shown as text */
  visible?: boolean;
  /** The show / hide button's accessible name. Default "Show password" */
  showLabel?: string;
} & Omit<HTMLInputAttributes, InputOwned>;

export type NumberInputProps = FieldProps & {
  /** Bindable: null when empty */
  value?: number | null;
  min?: number;
  max?: number;
  /** Default 1: the steppers and the arrow keys */
  step?: number;
  /** Default true: a − / + button on each side, with the text centered. Off,
   *  the text starts at the left */
  steppers?: boolean;
  /** A suffix inside the field (€, kg); it joins the accessible name */
  unit?: string;
  /** For the decimal separator. Default: <html lang>, else the browser's */
  locale?: string;
  decreaseLabel?: string;
  increaseLabel?: string;
} & Omit<HTMLInputAttributes, InputOwned | 'min' | 'max' | 'step'>;

export type PhoneInputProps = FieldProps & {
  /** Bindable: E.164 (+358401234567), '' when empty */
  value?: string;
  /** Bindable: ISO 3166-1 alpha-2. Default 'FI' */
  country?: string;
  /** Only these countries in the list (ISO codes) */
  countries?: string[];
  /** For the country names. Default: <html lang>, else the browser's */
  locale?: string;
  /** The country picker's name. Default "Country code" */
  countryLabel?: string;
} & Omit<HTMLInputAttributes, InputOwned | 'autocomplete'>;

export type SelectionGroupProps = Omit<FieldProps, 'size' | 'disabled'> & {
  /** Figma's Type. 'radio' makes the group a radiogroup; 'tag' lays the
   *  items out in a wrapping row. Default 'checkbox' */
  type?: 'checkbox' | 'radio' | 'tag';
  /** Checkbox and Radio only. Default 'vertical' */
  direction?: 'vertical' | 'horizontal';
  /** Disables every control inside (a disabled fieldset) */
  disabled?: boolean;
  /** The options: Checkboxes, RadioButtons, or Tags and Choice groups */
  children: import('svelte').Snippet;
};
