import type { HTMLDialogAttributes } from 'svelte/elements';
import type { MenuDivider, MenuHeading, MenuItem, MenuLabelCase } from '../menu/types.js';

/** Figma's Size: M 560 / L 720; the rows, query and icons follow */
export type CommandPaletteSize = 'm' | 'l';
/** Figma's Content besides Results: replaces the list */
export type CommandPaletteStatus = 'loading' | 'empty' | 'error';
/** How it closed: a result was run, Escape on an empty query, the close
 *  button, a scrim click, or dragging the phone sheet down */
export type CommandPaletteCloseReason = 'select' | 'escape' | 'close' | 'scrim' | 'drag';

/** A result: Menu's item without submenus, selection or links. `onselect`
 *  runs it; the palette closes after */
export type CommandItem = Omit<MenuItem, 'submenu' | 'selected' | 'href' | 'download'>;
/** Results are items, headings (which start a labelled group) and dividers */
export type CommandEntry = CommandItem | MenuHeading | MenuDivider;

export type CommandPaletteProps = {
  /** Shows the palette (showModal) or closes it */
  open?: boolean;
  /** The query. Bindable; the app filters or searches with it (C12) */
  value?: string;
  /** What to show for the current query, in order */
  items?: CommandEntry[];
  /** Default 'm' */
  size?: CommandPaletteSize;
  /** Replaces the list: Loading, Empty or Error */
  status?: CommandPaletteStatus;
  /** Default 'uppercase' (Figma); 'asTyped' for content such as page titles */
  labelCase?: MenuLabelCase;
  /** The input's placeholder. Default "Search or type a command…" */
  placeholder?: string;
  /** The search field's and the palette's name, and the phone sheet's
   *  title. Default "Search" */
  label?: string;
  /** The close buttons' accessible name. Default "Close" */
  closeLabel?: string;
  /** Figma's Show footer: the key hints. Default true */
  showFooter?: boolean;
  /** Texts, for translation */
  messages?: Partial<CommandPaletteMessages>;
  /** Every change of the query */
  oninput?: (value: string) => void;
  onclose?: (reason: CommandPaletteCloseReason) => void;
} & Omit<HTMLDialogAttributes, 'open' | 'title' | 'children' | 'onclose' | 'oninput'>;

export type CommandPaletteMessages = {
  loading: string;
  empty: string;
  emptyHint: string;
  error: string;
  errorHint: string;
  navigate: string;
  select: string;
  close: string;
};
