import type { Snippet } from 'svelte';
import type { EdsIcon } from '../icon/types.js';

/** Figma's Size on Menu; its items follow */
export type MenuSize = 's' | 'm' | 'l';
/** 'uppercase' (a legend, the default) or 'asTyped' (content such as page titles) (C10, #25) */
export type MenuLabelCase = 'uppercase' | 'asTyped';
/** Figma's Content: anything but Items replaces the list (C13) */
export type MenuStatus = 'loading' | 'empty' | 'error';
/** Where the menu opens next to its trigger; submenus open beside their item */
export type MenuPlacement = 'bottom-start' | 'bottom-end';
/** Why the menu closed: an item was chosen, or it was dismissed (Esc, Tab, outside, scroll) */
export type MenuCloseReason = 'select' | 'dismiss';

/** An action, a link, a single-select option or a submenu parent */
export type MenuItem = {
  kind?: 'item';
  label: string;
  icon?: EdsIcon;
  /** Other leading content (an emoji, an avatar); replaces `icon` (C10) */
  start?: Snippet;
  /** Right-aligned hint, shown as given (not with a submenu) */
  shortcut?: string;
  /** Renders a link */
  href?: string;
  download?: boolean | string;
  onselect?: () => void;
  /** Default 'neutral' */
  tone?: 'neutral' | 'danger';
  disabled?: boolean;
  /** Single select: the current option, with a check. Any item with `selected` makes the menu a single select */
  selected?: boolean;
  /** One level: opens beside the item with → or hover */
  submenu?: MenuEntry[];
  /** Overrides the menu's `labelCase` */
  labelCase?: MenuLabelCase;
};

/** Multi select (M and L): toggles in place, the menu stays open */
export type MenuCheckbox = {
  kind: 'checkbox';
  label: string;
  checked: boolean;
  ontoggle: (checked: boolean) => void;
  disabled?: boolean;
  /** 2: indented under a parent option, with a guide line (Figma's Level 2).
   *  The Level 1 checkbox right above a run of Level 2 ones is their parent:
   *  it shows checked, unchecked or indeterminate from them, and toggling it
   *  checks or clears them all (its own `checked` is then ignored) */
  level?: 1 | 2;
  labelCase?: MenuLabelCase;
};

export type MenuHeading = { kind: 'heading'; label: string };
/** A line between groups */
export type MenuDivider = { kind: 'divider' };
/** Space between groups, no line */
export type MenuSpacer = { kind: 'spacer' };

export type MenuEntry = MenuItem | MenuCheckbox | MenuHeading | MenuDivider | MenuSpacer;

/** Spread these on the trigger's button (C3) */
export type MenuTriggerProps = {
  'aria-haspopup': 'menu';
  'aria-expanded': boolean;
  'aria-controls': string | undefined;
  onclick: (event: MouseEvent) => void;
  onkeydown: (event: KeyboardEvent) => void;
};

export type MenuProps = {
  items: MenuEntry[];
  /** Required: the menu's accessible name, e.g. "Page actions" */
  label: string;
  /** Default 'm' */
  size?: MenuSize;
  /** Default 'uppercase' */
  labelCase?: MenuLabelCase;
  /** Bindable. Open and close it yourself for a context menu */
  open?: boolean;
  /** The trigger: render a Button or IconButton and spread the props on it */
  trigger?: Snippet<[MenuTriggerProps]>;
  /** A context menu: open at this point (e.g. the pointer) instead of under a trigger */
  at?: { x: number; y: number };
  /** Default 'bottom-start' */
  placement?: MenuPlacement;
  status?: MenuStatus;
  /** Default "Loading…", "No options", "Couldn't load options." */
  statusMessage?: string;
  /** Error: shows a Retry button */
  onretry?: () => void;
  onclose?: (reason: MenuCloseReason) => void;
};
