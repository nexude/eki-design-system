// SideNavigation in the DOM (code SideNavigation plan C1–C7, Q1). Look,
// heights and colours need real CSS: e2e/side-navigation.spec.ts.
import { render, screen } from '@testing-library/svelte';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import Harness from './SideNavigationHarness.svelte';

describe('SideNavigation', () => {
  it('a labelled navigation landmark with header, sections and footer (C2)', () => {
    const { container } = render(Harness);
    const nav = screen.getByRole('navigation', { name: 'Components' });
    expect(nav.dataset.size).toBe('m');
    expect(container.querySelector('.eds-side-nav__header')!.textContent).toBe('EDS');
    expect(container.querySelector('.eds-side-nav__footer')).toBeTruthy();
    expect(container.querySelector('.eds-side-nav__sections')).toBeTruthy();
  });

  it('each section is a list named by its legend, not a heading (Q1)', () => {
    render(Harness);
    const list = screen.getByRole('list', { name: 'Overlays' });
    expect(list.querySelectorAll('li')).toHaveLength(3);
    expect(screen.queryByRole('heading')).toBeNull();
  });

  it('the current row is the only one with aria-current="page" (C4)', () => {
    render(Harness);
    const current = screen.getByRole('link', { name: 'Dialog' });
    expect(current.getAttribute('aria-current')).toBe('page');
    expect(current.closest('li')!.hasAttribute('data-current')).toBe(true);
    expect(screen.getByRole('link', { name: 'Drawer' }).hasAttribute('aria-current')).toBe(false);
  });

  it('href makes a link row, onclick a button row', async () => {
    const user = userEvent.setup();
    const onrow = vi.fn();
    render(Harness, { onrow });
    expect(screen.getByRole('link', { name: 'Drawer' }).getAttribute('href')).toBe('/drawer');
    await user.click(screen.getByRole('button', { name: /^Weekly review/ }));
    expect(onrow).toHaveBeenCalledOnce();
  });

  it('a disabled link has no href and is not focusable', () => {
    render(Harness);
    const locked = screen.getByRole('link', { name: 'Locked' });
    expect(locked.hasAttribute('href')).toBe(false);
    expect(locked.getAttribute('aria-disabled')).toBe('true');
  });

  it('a row action is a sibling button, not inside the row (C5)', async () => {
    const user = userEvent.setup();
    const onaction = vi.fn();
    const onrow = vi.fn();
    render(Harness, { onaction, onrow });
    const close = screen.getByRole('button', { name: 'Close Weekly review' });
    expect(close.closest('.eds-side-nav__row')).toBeNull();
    expect(close.parentElement!.classList.contains('eds-side-nav__item')).toBe(true);
    await user.click(close);
    expect(onaction).toHaveBeenCalledOnce();
    expect(onrow).not.toHaveBeenCalled();
  });

  it('a collapsible legend toggles its list, which stays mounted (C3)', async () => {
    const user = userEvent.setup();
    render(Harness);
    const legend = screen.getByRole('button', { name: 'Tabs' });
    const list = document.getElementById(legend.getAttribute('aria-controls')!)!;
    expect(legend.getAttribute('aria-expanded')).toBe('true');
    await user.click(legend);
    expect(legend.getAttribute('aria-expanded')).toBe('false');
    expect(list.hidden).toBe(true);
    expect(list.textContent).toContain('Weekly review');
    expect(screen.getByTestId('open').textContent).toBe('closed');
  });

  it('a legend action is its own button', async () => {
    const user = userEvent.setup();
    const onadd = vi.fn();
    render(Harness, { onadd });
    await user.click(screen.getByRole('button', { name: 'New tab' }));
    expect(onadd).toHaveBeenCalledOnce();
    expect(screen.getByRole('button', { name: 'Tabs' }).getAttribute('aria-expanded')).toBe('true');
  });

  it('the size reaches the actions: S in M rows, M in L rows (C1)', () => {
    const m = render(Harness);
    expect(m.getByRole('button', { name: 'New tab' }).dataset.size).toBe('s');
    m.unmount();
    render(Harness, { size: 'l' });
    expect(screen.getByRole('navigation').dataset.size).toBe('l');
    expect(screen.getByRole('button', { name: 'New tab' }).dataset.size).toBe('m');
  });

  it('other attributes and events go to the row, not the item or its action (#90)', async () => {
    const user = userEvent.setup();
    const oncontext = vi.fn();
    const onkey = vi.fn();
    const onrow = vi.fn();
    render(Harness, { oncontext, onkey, onrow });

    const drawer = screen.getByRole('link', { name: 'Drawer' });
    expect(drawer.dataset.pageId).toBe('drawer');
    expect(drawer.classList.contains('app-row')).toBe(true);
    expect(drawer.classList.contains('eds-side-nav__row')).toBe(true);
    expect(drawer.getAttribute('href')).toBe('/drawer');
    await user.pointer({ keys: '[MouseRight]', target: drawer });
    expect(oncontext).toHaveBeenCalledOnce();

    const tab = screen.getByRole('button', { name: /^Weekly review/ });
    tab.focus();
    await user.keyboard('{Delete}');
    expect(onkey).toHaveBeenCalledOnce();
    expect(onkey.mock.calls[0][0].key).toBe('Delete');
    // The row's own click handler still runs
    await user.click(tab);
    expect(onrow).toHaveBeenCalledOnce();
  });
});
