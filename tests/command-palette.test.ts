// CommandPalette through the DOM (code overlays plan C10–C17). jsdom has no
// showModal(), so tests/setup.ts stubs it; the look, the scrim and the
// motion are in e2e/command-palette.spec.ts.
import { describe, expect, it, vi } from 'vitest';
import { render, screen } from '@testing-library/svelte';
import userEvent from '@testing-library/user-event';
import Harness from './CommandPaletteHarness.svelte';
import type { CommandEntry } from '../src/lib/command-palette/types.js';

const entries = (run = vi.fn()): CommandEntry[] => [
  { kind: 'heading', label: 'Pages' },
  { label: 'Aurora', onselect: () => run('Aurora') },
  { label: 'Borealis', onselect: () => run('Borealis') },
  { kind: 'divider' },
  { kind: 'heading', label: 'Commands' },
  { label: 'Archive', disabled: true },
  { label: 'Invite people', shortcut: '⌘ I', onselect: () => run('Invite') }
];
const input = () => screen.getByRole('combobox');
const active = () =>
  document.getElementById(input().getAttribute('aria-activedescendant') ?? '')?.textContent?.trim();
// jsdom's <dialog> doesn't turn Escape into `cancel`; the browser does
// (e2e covers the key itself)
const escape = async () => {
  const d = document.querySelector('dialog')!;
  d.dispatchEvent(new Event('cancel', { cancelable: true }));
  await Promise.resolve();
};

describe('CommandPalette', () => {
  it('a dialog with a combobox and a listbox; groups are labelled by their headings', () => {
    const { container } = render(Harness, { items: entries() });
    const d = container.querySelector('dialog.eds-palette') as HTMLDialogElement;
    expect(d.open).toBe(true);
    expect(d.getAttribute('aria-label')).toBe('Search');
    expect(d.dataset.size).toBe('m');
    expect(document.activeElement).toBe(input());
    const list = screen.getByRole('listbox');
    expect(input().getAttribute('aria-controls')).toBe(list.id);
    expect(input().getAttribute('aria-expanded')).toBe('true');
    const groups = screen.getAllByRole('group');
    expect(groups.map((g) => g.getAttribute('aria-labelledby'))).toHaveLength(2);
    expect(screen.getByRole('group', { name: 'Commands' })).toBeTruthy();
    expect(screen.getAllByRole('option')).toHaveLength(4);
    expect(screen.getByRole('option', { name: /Archive/ }).getAttribute('aria-disabled')).toBe(
      'true'
    );
  });

  it('the first result is active; arrows wrap and skip disabled ones', async () => {
    const user = userEvent.setup();
    render(Harness, { items: entries() });
    expect(active()).toBe('Aurora');
    await user.keyboard('{ArrowUp}');
    expect(active()).toContain('Invite people');
    await user.keyboard('{ArrowUp}');
    expect(active()).toBe('Borealis');
    await user.keyboard('{ArrowDown}');
    expect(active()).toContain('Invite people');
    await user.keyboard('{ArrowDown}');
    expect(active()).toBe('Aurora');
    expect(screen.getByRole('option', { name: 'Aurora' }).getAttribute('aria-selected')).toBe(
      'true'
    );
  });

  it('Enter runs the active result and closes with select; a click runs one too', async () => {
    const user = userEvent.setup();
    const run = vi.fn();
    const onclose = vi.fn();
    const { rerender } = render(Harness, { items: entries(run), onclose });
    await user.keyboard('{ArrowDown}{Enter}');
    expect(run).toHaveBeenCalledWith('Borealis');
    expect(onclose).toHaveBeenCalledWith('select');
    expect(screen.getByTestId('open').textContent).toBe('false');
    await rerender({ open: true });
    await user.click(screen.getByRole('option', { name: /Invite people/ }));
    expect(run).toHaveBeenLastCalledWith('Invite');
  });

  it('typing reports the query; Escape clears it, then closes', async () => {
    const user = userEvent.setup();
    const oninput = vi.fn();
    const onclose = vi.fn();
    render(Harness, { items: entries(), oninput, onclose });
    await user.type(input(), 'aur');
    expect(oninput).toHaveBeenLastCalledWith('aur');
    expect(screen.getByTestId('value').textContent).toBe('aur');
    // The SearchInput clears on Escape and keeps the dialog open
    await user.keyboard('{Escape}');
    expect(screen.getByTestId('value').textContent).toBe('');
    expect(oninput).toHaveBeenLastCalledWith('');
    expect(screen.getByTestId('open').textContent).toBe('true');
    await escape();
    expect(onclose).toHaveBeenCalledWith('escape');
    expect(screen.getByTestId('open').textContent).toBe('false');
  });

  it('Loading, Empty and Error replace the list; texts can be translated', () => {
    const { rerender } = render(Harness, { items: entries(), status: 'loading' });
    expect(screen.queryByRole('listbox')).toBeNull();
    expect(input().getAttribute('aria-expanded')).toBe('false');
    expect(screen.getByText('Searching…')).toBeTruthy();
    rerender({ status: 'empty' });
    expect(screen.getByText('No results')).toBeTruthy();
    rerender({ status: 'error', messages: { error: 'Haku epäonnistui' } });
    expect(screen.getByText('Haku epäonnistui')).toBeTruthy();
    expect(screen.getByText('Check your connection and try again.')).toBeTruthy();
  });

  it('labelCase, the size and the footer', () => {
    const { container } = render(Harness, {
      items: entries(),
      labelCase: 'asTyped',
      size: 'l',
      showFooter: false
    });
    expect(container.querySelector('dialog')?.dataset.size).toBe('l');
    expect(screen.getByRole('option', { name: 'Aurora' }).dataset.case).toBe('as-typed');
    expect(container.querySelector('.eds-palette__footer')).toBeNull();
  });
});
