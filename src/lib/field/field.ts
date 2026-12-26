// Shared helpers for the inputs (code inputs plan C1)

/** A press on the Input's padding (not on the text) focuses the control, as
 *  a click anywhere in a native field does. Never a button beside it */
export function focusFromPadding(event: PointerEvent): void {
  const box = event.currentTarget as HTMLElement;
  if (event.target !== box) return;
  const control = box.querySelector<HTMLElement>('.eds-field__native');
  if (!control || (control as HTMLInputElement).disabled) return;
  event.preventDefault();
  control.focus();
}

/** Joins aria-describedby ids, dropping empty ones */
export const joinIds = (...ids: (string | undefined | false)[]): string | undefined =>
  ids.filter(Boolean).join(' ') || undefined;
