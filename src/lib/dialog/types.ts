import type { Snippet } from 'svelte';
import type { HTMLDialogAttributes } from 'svelte/elements';

/** Figma's Type: Alert has no close button and closes only through its actions */
export type DialogType = 'standard' | 'alert';
/** Figma's Width: S 400 / M 560 / L 720. The content is always M */
export type DialogWidth = 's' | 'm' | 'l';
/** Figma's Tone, Alert only: Danger adds the warning icon and a Danger primary */
export type DialogTone = 'neutral' | 'danger';
/** How the user closed it: the close button, Escape, a scrim click, or the
 *  secondary action (an Alert's Escape counts as cancel) */
export type DialogCloseReason = 'close' | 'escape' | 'scrim' | 'cancel';

/** The primary action: runs `onclick` but doesn't close the dialog; the app
 *  sets `open = false` when the work is done (code Dialog plan C3) */
export type DialogPrimaryAction = {
  label: string;
  onclick?: (event: MouseEvent) => void;
  disabled?: boolean;
  /** Spins and ignores clicks while the work runs */
  isLoading?: boolean;
};

/** The secondary action (Cancel): runs `onclick`, then closes the dialog */
export type DialogSecondaryAction = {
  label: string;
  onclick?: () => void;
};

export type DialogProps = {
  /** Shows the dialog (showModal) or closes it */
  open?: boolean;
  /** The header's title; it also names the dialog */
  title: string;
  /** Default 'standard' */
  type?: DialogType;
  /** Default 's' (Figma's default variant) */
  width?: DialogWidth;
  /** Alert only. Default 'neutral' */
  tone?: DialogTone;
  /** The body (Figma's Body slot). It scrolls when it's taller than the screen */
  children?: Snippet;
  /** A control at the footer's start (Figma's Footer start), e.g. a Checkbox */
  footerStart?: Snippet;
  primary?: DialogPrimaryAction;
  secondary?: DialogSecondaryAction;
  /** Makes the content a form: the primary submits it, so Enter does too.
   *  The default submit is prevented */
  onsubmit?: (event: SubmitEvent) => void;
  /** Unsaved input: a scrim click does nothing (C4) */
  dirty?: boolean;
  /** Called when the user closes it; not when the app sets `open = false` */
  onclose?: (reason: DialogCloseReason) => void;
  /** The close button's accessible name. Default "Close" */
  closeLabel?: string;
  /** Standard only: a back button before the title (Figma's Show back),
   *  e.g. for the steps of a multi-step dialog. It calls this and doesn't
   *  close the dialog. Ignored on an Alert (#91) */
  onback?: () => void;
  /** The back button's accessible name. Default "Back" */
  backLabel?: string;
} & Omit<HTMLDialogAttributes, 'open' | 'title' | 'children' | 'onclose' | 'onsubmit'>;
