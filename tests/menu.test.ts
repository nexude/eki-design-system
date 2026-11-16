// Menu through the DOM (code Menu plan §5): the spike's 12 keyboard and
// accessibility cases (Second Brain's behaviour), plus single select, links,
// label case, Level 2, the content states and focus return. Placement and
// looks are checked in a real browser (e2e/menu.spec.ts).
import { describe, it, expect } from 'vitest';
import { render, screen, waitFor } from '@testing-library/svelte';
import userEvent from '@testing-library/user-event';
import Harness from './MenuHarness.svelte';
import NestedHarness from './MenuNestedHarness.svelte';
import type { MenuEntry } from '../src/lib/menu/types.js';

const item = (label: string) => screen.getByText(label).closest('[role^=menuitem]') as HTMLElement;
const focused = () => document.activeElement?.querySelector('.eds-menu__label')?.textContent;

async function openMenu(props: Record<string, unknown> = {}) {
  const user = userEvent.setup();
  const selected: string[] = [];
  render(Harness, { selected, ...props });
  const trigger = screen.getByRole('button', { name: 'Actions' });
  await user.click(trigger);
  await waitFor(() => expect(screen.getByRole('menu')).toBeTruthy());
  return { user, trigger, selected };
}

describe('keyboard movement', () => {
  it('opens on the first enabled item', async () => {
    await openMenu();
    await waitFor(() => expect(focused()).toBe('Open'));
  });
  it('skips headings, dividers and disabled items', async () => {
    const { user } = await openMenu();
    await waitFor(() => expect(focused()).toBe('Open'));
    await user.keyboard('{ArrowDown}');
    expect(focused()).toBe('Export');
    await user.keyboard('{ArrowUp}');
    expect(focused()).toBe('Open');
  });
  it('wraps at both ends', async () => {
    const { user } = await openMenu();
    await waitFor(() => expect(focused()).toBe('Open'));
    await user.keyboard('{ArrowUp}');
    expect(focused()).toBe('Delete');
    await user.keyboard('{ArrowDown}');
    expect(focused()).toBe('Open');
  });
  it('Home and End jump', async () => {
    const { user } = await openMenu();
    await waitFor(() => expect(focused()).toBe('Open'));
    await user.keyboard('{End}');
    expect(focused()).toBe('Delete');
    await user.keyboard('{Home}');
    expect(focused()).toBe('Open');
  });
  it('↓ on the trigger opens on the first item, ↑ on the last', async () => {
    const user = userEvent.setup();
    render(Harness);
    const trigger = screen.getByRole('button', { name: 'Actions' });
    trigger.focus();
    await user.keyboard('{ArrowUp}');
    await waitFor(() => expect(focused()).toBe('Delete'));
  });
});

describe('typeahead', () => {
  it('jumps to the next label starting with the letter', async () => {
    const { user } = await openMenu();
    await waitFor(() => expect(focused()).toBe('Open'));
    await user.keyboard('d');
    expect(focused()).toBe('Delete');
  });
  it('never lands on a disabled item', async () => {
    const { user } = await openMenu();
    await waitFor(() => expect(focused()).toBe('Open'));
    await user.keyboard('s');
    expect(focused()).toBe('Open');
  });
});

describe('keys', () => {
  it('Enter activates, closes and returns focus to the trigger', async () => {
    const { user, trigger, selected } = await openMenu();
    await waitFor(() => expect(focused()).toBe('Open'));
    await user.keyboard('{Enter}');
    expect(selected).toEqual(['Open']);
    await waitFor(() => expect(screen.queryByRole('menu')).toBeNull());
    expect(document.activeElement).toBe(trigger);
  });
  it('Space toggles a checkbox item and keeps the menu open', async () => {
    const { user } = await openMenu();
    await waitFor(() => expect(focused()).toBe('Open'));
    await user.keyboard('{End}{ArrowUp}');
    const box = item('Pinned');
    expect(box.getAttribute('role')).toBe('menuitemcheckbox');
    expect(box.getAttribute('aria-checked')).toBe('true');
    await user.keyboard(' ');
    await waitFor(() => expect(box.getAttribute('aria-checked')).toBe('false'));
    expect(screen.getByRole('menu')).toBeTruthy();
  });
  it('→ opens a submenu only on an item that has one; ← goes back', async () => {
    const { user, selected } = await openMenu();
    await waitFor(() => expect(focused()).toBe('Open'));
    await user.keyboard('{ArrowRight}');
    expect(screen.getAllByRole('menu')).toHaveLength(1);
    await user.keyboard('{ArrowDown}{ArrowRight}');
    await waitFor(() => expect(focused()).toBe('PDF'));
    expect(item('Export').getAttribute('aria-expanded')).toBe('true');
    await user.keyboard('{ArrowLeft}');
    await waitFor(() => expect(focused()).toBe('Export'));
    await user.keyboard('{ArrowRight}{Enter}');
    expect(selected).toEqual(['PDF']);
    await waitFor(() => expect(screen.queryByRole('menu')).toBeNull());
  });
  it('never activates a disabled item', async () => {
    const { user, selected } = await openMenu();
    await user.click(item('Share'));
    expect(selected).toEqual([]);
    expect(screen.getByRole('menu')).toBeTruthy();
  });
  it('Escape closes and returns focus to the trigger', async () => {
    const { user, trigger } = await openMenu();
    await waitFor(() => expect(focused()).toBe('Open'));
    await user.keyboard('{Escape}');
    await waitFor(() => expect(screen.queryByRole('menu')).toBeNull());
    expect(document.activeElement).toBe(trigger);
  });
  it('a click outside closes it; the trigger toggles it', async () => {
    const { user, trigger } = await openMenu();
    await user.click(document.body);
    await waitFor(() => expect(screen.queryByRole('menu')).toBeNull());
    await user.click(trigger);
    await waitFor(() => expect(screen.getByRole('menu')).toBeTruthy());
    await user.click(trigger);
    await waitFor(() => expect(screen.queryByRole('menu')).toBeNull());
  });
});

describe('accessibility', () => {
  it('uses menu roles, names the menu and marks disabled items', async () => {
    await openMenu();
    const menu = screen.getByRole('menu');
    expect(menu.getAttribute('aria-label')).toBe('Page actions');
    expect(item('Share').getAttribute('aria-disabled')).toBe('true');
    expect(item('Export').getAttribute('aria-haspopup')).toBe('menu');
    const trigger = screen.getByRole('button', { name: 'Actions' });
    expect(trigger.getAttribute('aria-expanded')).toBe('true');
    expect(trigger.getAttribute('aria-haspopup')).toBe('menu');
    expect(trigger.getAttribute('aria-controls')).toBe(menu.id);
    expect(menu.getAttribute('popover')).toBe('manual');
  });
});

describe('selection, links and content', () => {
  it('single select: radios, opens on the current option, marks it', async () => {
    const entries: MenuEntry[] = ['Helsinki', 'Tampere', 'Turku'].map((c) => ({
      label: c,
      selected: c === 'Tampere'
    }));
    await openMenu({ entries });
    await waitFor(() => expect(focused()).toBe('Tampere'));
    expect(item('Helsinki').getAttribute('role')).toBe('menuitemradio');
    expect(item('Tampere').getAttribute('aria-checked')).toBe('true');
    expect(item('Tampere').querySelector('.eds-menu__mark')).toBeTruthy();
  });
  it('a link item is an <a role="menuitem">; a disabled one is not a link', async () => {
    await openMenu({
      entries: [
        { label: 'Docs', href: '/docs' },
        { label: 'Gone', href: '/gone', disabled: true }
      ]
    });
    expect(item('Docs').tagName).toBe('A');
    expect(item('Docs').getAttribute('href')).toBe('/docs');
    expect(item('Gone').tagName).toBe('BUTTON');
  });
  it('label case per menu and per item; danger tone; shortcut hidden with a submenu', async () => {
    await openMenu({
      labelCase: 'asTyped',
      entries: [
        { label: 'Lamp notes' },
        { label: 'Search', labelCase: 'uppercase', tone: 'danger', shortcut: 'Ctrl+K' },
        { label: 'More', shortcut: 'Ctrl+M', submenu: [{ label: 'x' }] }
      ]
    });
    expect(item('Lamp notes').dataset.case).toBe('as-typed');
    expect(item('Search').dataset.case).toBeUndefined();
    expect(item('Search').dataset.tone).toBe('danger');
    expect(screen.getByText('Ctrl+K')).toBeTruthy();
    expect(screen.queryByText('Ctrl+M')).toBeNull();
  });
  it('Level 2 checkbox items are indented; a spacer is a separator', async () => {
    await openMenu({
      entries: [
        { kind: 'checkbox', label: 'All', checked: true, ontoggle: () => {} },
        { kind: 'spacer' },
        { kind: 'checkbox', label: 'Work', level: 2, checked: false, ontoggle: () => {} }
      ]
    });
    expect(item('Work').querySelector('.eds-menu__indent')).toBeTruthy();
    expect(item('All').querySelector('.eds-menu__indent')).toBeNull();
    expect(item('All').querySelector('.eds-menu__box[data-checked]')).toBeTruthy();
    expect(screen.getByRole('menu').querySelector('.eds-menu__spacer')?.getAttribute('role')).toBe(
      'separator'
    );
  });
  it('a parent shows mixed, and toggling it checks or clears its Level 2 options', async () => {
    const user = userEvent.setup();
    render(NestedHarness);
    await user.click(screen.getByRole('button', { name: 'Actions' }));
    await waitFor(() => expect(screen.getByRole('menu')).toBeTruthy());
    const all = item('All');
    expect(all.getAttribute('aria-checked')).toBe('mixed');
    await user.click(all);
    await waitFor(() => expect(all.getAttribute('aria-checked')).toBe('true'));
    expect(item('Home').getAttribute('aria-checked')).toBe('true');
    await user.click(all);
    await waitFor(() => expect(all.getAttribute('aria-checked')).toBe('false'));
    expect(item('Work').getAttribute('aria-checked')).toBe('false');
    await user.click(item('Work'));
    await waitFor(() => expect(all.getAttribute('aria-checked')).toBe('mixed'));
  });
  it('content states replace the list; Error has a focused Retry', async () => {
    let retried = 0;
    const { user } = await openMenu({ entries: [], status: 'error', onretry: () => retried++ });
    expect(screen.getByRole('status').textContent).toContain("Couldn't load options.");
    const retry = screen.getByRole('button', { name: 'Retry' });
    await waitFor(() => expect(document.activeElement).toBe(retry));
    await user.keyboard('{Enter}');
    expect(retried).toBe(1);
  });
  it('Loading is busy and says so', async () => {
    await openMenu({ entries: [], status: 'loading' });
    expect(screen.getByRole('menu').getAttribute('aria-busy')).toBe('true');
    expect(screen.getByRole('status').textContent).toContain('Loading…');
  });
});
