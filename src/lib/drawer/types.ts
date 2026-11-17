import type { Snippet } from 'svelte';
import type { HTMLDialogAttributes } from 'svelte/elements';
import type { DialogPrimaryAction, DialogSecondaryAction } from '../dialog/types.js';

/** Figma's Placement. End / Start are full height and mirror in
 *  right-to-left; Bottom is the mobile sheet */
export type DrawerPlacement = 'end' | 'start' | 'bottom';
/** Figma's Width, End / Start only: M 400 / L 560 */
export type DrawerWidth = 'm' | 'l';
/** How the user closed it: the close button, Escape, a scrim click, the
 *  secondary action, or dragging a Bottom sheet down */
export type DrawerCloseReason = 'close' | 'escape' | 'scrim' | 'cancel' | 'drag';

export type DrawerProps = {
  /** Shows the drawer (showModal) or closes it */
  open?: boolean;
  /** The header's title; it also names the drawer */
  title: string;
  /** Default 'end' (Figma's default variant) */
  placement?: DrawerPlacement;
  /** End / Start only. Default 'm'. `--eds-drawer-width` overrides it */
  width?: DrawerWidth;
  /** The body (Figma's Body slot). It scrolls when it's taller than the drawer */
  children?: Snippet;
  /** Runs its `onclick`; the app closes the drawer when the work is done.
   *  Full width at Bottom */
  primary?: DialogPrimaryAction;
  /** Runs its `onclick`, then closes. End / Start only (Figma's Bottom has
   *  one action; the close button and the scrim cancel there) */
  secondary?: DialogSecondaryAction;
  /** Makes the content a form: the primary submits it, so Enter does too */
  onsubmit?: (event: SubmitEvent) => void;
  /** Figma's Show close. Default true */
  showClose?: boolean;
  /** Unsaved input: a scrim click or a drag does nothing */
  dirty?: boolean;
  /** Called when the user closes it; not when the app sets `open = false` */
  onclose?: (reason: DrawerCloseReason) => void;
  /** The close button's accessible name. Default "Close" */
  closeLabel?: string;
} & Omit<HTMLDialogAttributes, 'open' | 'title' | 'children' | 'onclose' | 'onsubmit'>;
