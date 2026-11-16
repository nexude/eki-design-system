// Menu behaviour (code Menu plan C1): Second Brain's tests/menu.test.ts,
// ported with menu.ts. Keyboard movement skips what can't take focus and
// wraps, typeahead, which keys do what (submenus one level deep), and
// placement that flips and clamps so a menu never leaves the screen.
import { describe, it, expect } from 'vitest';
import {
  EDGE,
  firstIndex,
  keyAction,
  lastIndex,
  nextIndex,
  placeMenu,
  typeahead,
  isFocusable,
  childrenOf,
  checkState,
  toggleCheckbox
} from '../src/lib/menu/menu.js';
import type { MenuEntry } from '../src/lib/menu/types.js';

const entries: MenuEntry[] = [
  { kind: 'heading', label: 'Page' },
  { label: 'Open' },
  { label: 'Share', disabled: true },
  { kind: 'divider' },
  { label: 'Export', submenu: [{ label: 'PDF' }] },
  { kind: 'checkbox', label: 'Pinned', checked: true, ontoggle: () => {} },
  { label: 'Delete', tone: 'danger' }
];

describe('nextIndex', () => {
  it('skips headings, dividers and disabled items', () => {
    expect(nextIndex(entries, 1, 1)).toBe(4);
    expect(nextIndex(entries, 4, -1)).toBe(1);
  });

  it('wraps at both ends', () => {
    expect(nextIndex(entries, 6, 1)).toBe(1);
    expect(nextIndex(entries, 1, -1)).toBe(6);
  });

  it('finds the first and last focusable entry', () => {
    expect(firstIndex(entries)).toBe(1);
    expect(lastIndex(entries)).toBe(6);
  });

  it('is -1 when nothing can take focus', () => {
    expect(
      firstIndex([
        { kind: 'heading', label: 'x' },
        { label: 'y', disabled: true }
      ])
    ).toBe(-1);
  });

  it('never stops on a spacer', () => {
    expect(isFocusable({ kind: 'spacer' })).toBe(false);
    expect(nextIndex([{ label: 'a' }, { kind: 'spacer' }, { label: 'b' }], 0, 1)).toBe(2);
  });
});

describe('typeahead', () => {
  it('jumps to the next label starting with the letter, after the current one', () => {
    expect(typeahead(entries, 1, 'd')).toBe(6);
    expect(typeahead(entries, 6, 'O')).toBe(1);
  });

  it('never lands on a disabled item', () => {
    expect(typeahead(entries, 1, 's')).toBe(-1);
  });
});

describe('keyAction', () => {
  it('maps arrows, Home/End, Enter/Space and Esc', () => {
    expect(keyAction('ArrowDown', entries[1], false)).toBe('next');
    expect(keyAction('ArrowUp', entries[1], false)).toBe('prev');
    expect(keyAction('Home', entries[1], false)).toBe('first');
    expect(keyAction('End', entries[1], false)).toBe('last');
    expect(keyAction('Enter', entries[1], false)).toBe('activate');
    expect(keyAction(' ', entries[5], false)).toBe('activate');
    expect(keyAction('Escape', entries[1], false)).toBe('close');
  });

  it('opens a submenu with → only on an item that has one', () => {
    expect(keyAction('ArrowRight', entries[4], false)).toBe('open-sub');
    expect(keyAction('ArrowRight', entries[1], false)).toBeNull();
  });

  it('goes back to the parent with ← only from inside a submenu', () => {
    expect(keyAction('ArrowLeft', entries[1], true)).toBe('close-sub');
    expect(keyAction('ArrowLeft', entries[1], false)).toBeNull();
  });

  it('never activates a disabled item', () => {
    expect(keyAction('Enter', entries[2], false)).toBeNull();
  });
});

describe('placeMenu', () => {
  const size = { width: 248, height: 160 };
  const desktop = { width: 1280, height: 800 };
  const phone = { width: 375, height: 812 };
  const button = (left: number, top: number) => ({
    left,
    top,
    right: left + 40,
    bottom: top + 40
  });

  it('opens below the trigger, start-aligned', () => {
    expect(placeMenu(button(100, 100), size, desktop)).toMatchObject({ x: 100, y: 144 });
  });

  it('end-aligns under a right-hand trigger', () => {
    expect(placeMenu(button(1000, 100), size, desktop, 'bottom-end')).toMatchObject({
      x: 1040 - 248,
      y: 144
    });
  });

  it('flips above when there is no room below', () => {
    expect(placeMenu(button(100, 700), size, desktop).y).toBe(700 - 4 - 160);
  });

  it('stays inside a phone screen near the right edge', () => {
    const { x } = placeMenu(button(330, 10), size, phone, 'bottom-start');
    expect(x).toBeGreaterThanOrEqual(EDGE);
    expect(x + size.width).toBeLessThanOrEqual(phone.width - EDGE);
  });

  it('keeps a context menu at the pointer inside the viewport', () => {
    const { x, y } = placeMenu({ x: 1270, y: 790 }, size, desktop);
    expect(x + size.width).toBeLessThanOrEqual(desktop.width - EDGE);
    expect(y + size.height).toBeLessThanOrEqual(desktop.height - EDGE);
  });

  it('opens a submenu to the right, or to the left at the edge', () => {
    const item = { left: 100, top: 200, right: 348, bottom: 240 };
    expect(placeMenu(item, size, desktop, 'right-start')).toMatchObject({ x: 348, y: 200 });
    const edgeItem = { left: 1000, top: 200, right: 1248, bottom: 240 };
    expect(placeMenu(edgeItem, size, desktop, 'right-start').x).toBe(1000 - 248);
  });

  it('caps a menu taller than the viewport', () => {
    const { y, maxHeight } = placeMenu(button(100, 100), { width: 248, height: 2000 }, desktop);
    expect(maxHeight).toBe(800 - 2 * EDGE);
    expect(y).toBe(EDGE);
  });
});

describe('nested options (Level 2)', () => {
  const nested = (work: boolean, home: boolean, log: string[] = []): MenuEntry[] => [
    { kind: 'checkbox', label: 'All', checked: false, ontoggle: (v) => log.push(`All ${v}`) },
    {
      kind: 'checkbox',
      label: 'Work',
      level: 2,
      checked: work,
      ontoggle: (v) => log.push(`Work ${v}`)
    },
    {
      kind: 'checkbox',
      label: 'Home',
      level: 2,
      checked: home,
      ontoggle: (v) => log.push(`Home ${v}`)
    },
    { kind: 'divider' },
    { kind: 'checkbox', label: 'Archived', level: 2, checked: true, ontoggle: () => {} }
  ];

  it('a Level 1 checkbox owns the Level 2 run right after it', () => {
    expect(childrenOf(nested(true, true), 0)).toEqual([1, 2]);
    expect(childrenOf(nested(true, true), 1)).toEqual([]);
  });

  it('the parent is checked, unchecked or mixed from its children', () => {
    expect(checkState(nested(true, true), 0)).toBe(true);
    expect(checkState(nested(false, false), 0)).toBe(false);
    expect(checkState(nested(true, false), 0)).toBe('mixed');
  });

  it('toggling the parent checks the rest, or clears all when all are checked', () => {
    const some: string[] = [];
    toggleCheckbox(nested(true, false, some), 0);
    expect(some).toEqual(['Home true', 'All true']);
    const all: string[] = [];
    toggleCheckbox(nested(true, true, all), 0);
    expect(all).toEqual(['Work false', 'Home false', 'All false']);
  });

  it('leaves a disabled child as it is', () => {
    const log: string[] = [];
    const entries = nested(false, false, log);
    (entries[2] as { disabled?: boolean }).disabled = true;
    toggleCheckbox(entries, 0);
    expect(log).toEqual(['Work true', 'All true']);
  });
});
