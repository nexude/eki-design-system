// Menu behaviour (code Menu plan C1), ported from Second Brain's
// src/lib/menu/menu.ts and its tests: what can take focus, how the keyboard
// moves through a menu and where it opens. Pure, so Menu.svelte stays a thin
// renderer and this is unit-tested.
//
// Keyboard: ↑ / ↓ move between enabled items (wrapping), Home / End jump,
// Enter / Space activate, → opens a submenu, ← goes back to the parent,
// Esc and Tab close. One submenu level only.
import type { MenuCheckbox, MenuEntry, MenuItem } from './types.js';

export function isFocusable(entry: MenuEntry | undefined): entry is MenuItem | MenuCheckbox {
  if (!entry || entry.kind === 'heading' || entry.kind === 'divider' || entry.kind === 'spacer')
    return false;
  return !entry.disabled;
}

// The entry's submenu, if it can open one
export const submenuOf = (entry: MenuEntry | undefined): MenuEntry[] | undefined =>
  isFocusable(entry) && entry.kind !== 'checkbox' && entry.submenu?.length
    ? entry.submenu
    : undefined;

// Nested options: a Level 1 checkbox directly followed by Level 2 checkboxes
// is their parent. The indexes of its children; empty when it has none.
export function childrenOf(entries: MenuEntry[], i: number): number[] {
  const parent = entries[i];
  if (parent?.kind !== 'checkbox' || parent.level === 2) return [];
  const kids: number[] = [];
  for (let j = i + 1; j < entries.length; j++) {
    const e = entries[j];
    if (e.kind !== 'checkbox' || e.level !== 2) break;
    kids.push(j);
  }
  return kids;
}

// A parent's state comes from its children: all checked, none, or some
// ('mixed', drawn indeterminate). Other checkboxes show their own `checked`.
export function checkState(entries: MenuEntry[], i: number): boolean | 'mixed' {
  const entry = entries[i];
  if (entry?.kind !== 'checkbox') return false;
  const kids = childrenOf(entries, i);
  if (!kids.length) return entry.checked;
  const on = kids.filter((j) => (entries[j] as MenuCheckbox).checked).length;
  return on === kids.length ? true : on === 0 ? false : 'mixed';
}

// Toggling a checkbox: a parent checks all its enabled children, or clears
// them when all are checked, and tells itself too; others just flip.
export function toggleCheckbox(entries: MenuEntry[], i: number) {
  const entry = entries[i];
  if (entry?.kind !== 'checkbox') return;
  const kids = childrenOf(entries, i);
  const next = checkState(entries, i) !== true;
  for (const j of kids) {
    const kid = entries[j] as MenuCheckbox;
    if (!kid.disabled && kid.checked !== next) kid.ontoggle(next);
  }
  entry.ontoggle(next);
}

// The next focusable entry from `from` in `dir`, wrapping; -1 if none.
// `from` = -1 with dir 1 gives the first, entries.length with -1 the last.
export function nextIndex(entries: MenuEntry[], from: number, dir: 1 | -1): number {
  const n = entries.length;
  for (let step = 1; step <= n; step++) {
    const i = (((from + dir * step) % n) + n) % n;
    if (isFocusable(entries[i])) return i;
  }
  return -1;
}

export const firstIndex = (entries: MenuEntry[]) => nextIndex(entries, -1, 1);
export const lastIndex = (entries: MenuEntry[]) => nextIndex(entries, entries.length, -1);

// Typing a letter jumps to the next focusable entry whose label starts with
// it, after the current one; -1 if none.
export function typeahead(entries: MenuEntry[], from: number, char: string): number {
  const c = char.toLowerCase();
  const n = entries.length;
  for (let step = 1; step <= n; step++) {
    const i = (from + step) % n;
    const e = entries[i];
    if (isFocusable(e) && e.label.toLowerCase().startsWith(c)) return i;
  }
  return -1;
}

export type KeyAction =
  'next' | 'prev' | 'first' | 'last' | 'activate' | 'open-sub' | 'close-sub' | 'close' | null;

export function keyAction(
  key: string,
  active: MenuEntry | undefined,
  inSubmenu: boolean
): KeyAction {
  switch (key) {
    case 'ArrowDown':
      return 'next';
    case 'ArrowUp':
      return 'prev';
    case 'Home':
      return 'first';
    case 'End':
      return 'last';
    case 'Enter':
    case ' ':
      return isFocusable(active) ? 'activate' : null;
    case 'ArrowRight':
      return submenuOf(active) ? 'open-sub' : null;
    case 'ArrowLeft':
      return inSubmenu ? 'close-sub' : null;
    case 'Escape':
    case 'Tab':
      return 'close';
    default:
      return null;
  }
}

export type Rect = { left: number; top: number; right: number; bottom: number };
export type Point = { x: number; y: number };
export type Placement = 'bottom-start' | 'bottom-end' | 'right-start';

// Keep this far from the viewport edges
export const EDGE = 8;

// Where a menu of `size` opens next to `anchor` (an element's rect, or the
// pointer for a context menu) inside a `viewport`. Flips to the other side
// when the preferred one doesn't fit, then clamps to the edges; maxHeight
// caps a menu taller than the room left so it scrolls instead.
export function placeMenu(
  anchor: Rect | Point,
  size: { width: number; height: number },
  viewport: { width: number; height: number },
  placement: Placement = 'bottom-start'
): { x: number; y: number; maxHeight: number } {
  const r: Rect =
    'x' in anchor ? { left: anchor.x, top: anchor.y, right: anchor.x, bottom: anchor.y } : anchor;
  const gap = 'x' in anchor ? 0 : 4;
  const maxHeight = viewport.height - 2 * EDGE;
  const height = Math.min(size.height, maxHeight);

  let x: number;
  let y: number;

  if (placement === 'right-start') {
    // Submenu: beside the item, its top lined up with the item's
    x = r.right + size.width + EDGE <= viewport.width ? r.right : r.left - size.width;
    y = r.top;
  } else {
    x = placement === 'bottom-end' ? r.right - size.width : r.left;
    // Flip horizontally if the preferred alignment runs off-screen
    if (placement === 'bottom-start' && x + size.width > viewport.width - EDGE)
      x = r.right - size.width;
    if (placement === 'bottom-end' && x < EDGE) x = r.left;
    // Below, or above when there's no room below but there is above
    const below = r.bottom + gap;
    const above = r.top - gap - height;
    y = below + height <= viewport.height - EDGE || above < EDGE ? below : above;
  }

  x = Math.max(EDGE, Math.min(x, viewport.width - size.width - EDGE));
  y = Math.max(EDGE, Math.min(y, viewport.height - height - EDGE));
  return { x, y, maxHeight };
}
