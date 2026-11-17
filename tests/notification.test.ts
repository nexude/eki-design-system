// Notification and Toaster through the DOM (code Notification plan C1–C5).
// Timing rules are in toast.test.ts; looks and the exit fade in
// e2e/notification.spec.ts.
import { afterEach, describe, expect, it, vi } from 'vitest';
import { render, screen, waitFor } from '@testing-library/svelte';
import userEvent from '@testing-library/user-event';
import { createRawSnippet } from 'svelte';
import Notification from '../src/lib/notification/Notification.svelte';
import Toaster from '../src/lib/notification/Toaster.svelte';
import { toast, toasts } from '../src/lib/notification/toast.svelte.js';

afterEach(() => toasts.clear());

const root = (container: HTMLElement) =>
  container.querySelector('.eds-notification') as HTMLElement;

describe('Notification', () => {
  it('defaults: inline, info, M, no live role, no buttons', () => {
    const { container } = render(Notification, { text: 'Saved' });
    const n = root(container);
    expect(n.dataset).toMatchObject({ type: 'inline', status: 'info', size: 'm' });
    expect(n.getAttribute('role')).toBeNull();
    expect(screen.queryByRole('button')).toBeNull();
    expect(n.querySelector('.eds-notification__icon svg')?.getAttribute('aria-hidden')).toBe(
      'true'
    );
  });

  it('title, status, size, type and a passed role', () => {
    const { container } = render(Notification, {
      type: 'banner',
      status: 'danger',
      size: 'l',
      title: 'Sync failed',
      text: 'Check the connection.',
      role: 'alert'
    });
    const n = root(container);
    expect(n.dataset).toMatchObject({ type: 'banner', status: 'danger', size: 'l' });
    expect(screen.getByRole('alert').textContent).toContain('Sync failed');
    expect(n.querySelector('.eds-notification__title')?.textContent).toBe('Sync failed');
  });

  it('an action and a dismiss button, only when given', async () => {
    const onclick = vi.fn();
    const ondismiss = vi.fn();
    render(Notification, {
      text: 'Unsaved',
      action: { label: 'Retry', onclick },
      ondismiss,
      dismissLabel: 'Close message'
    });
    await userEvent.click(screen.getByRole('button', { name: 'Retry' }));
    await userEvent.click(screen.getByRole('button', { name: 'Close message' }));
    expect(onclick).toHaveBeenCalledOnce();
    expect(ondismiss).toHaveBeenCalledOnce();
  });

  it('children replace the text, so it can hold a link', () => {
    const children = createRawSnippet(() => ({
      render: () => '<span>Saved to <a href="/vault">the vault</a></span>'
    }));
    render(Notification, { text: 'ignored', children });
    expect(screen.getByRole('link', { name: 'the vault' })).toBeTruthy();
    expect(screen.queryByText('ignored')).toBeNull();
  });
});

describe('Toaster', () => {
  it('a labelled region with a polite list; Warning and Danger are alerts', async () => {
    render(Toaster);
    toast({ text: 'Saved' });
    toast({ status: 'danger', text: 'Failed' });
    const region = screen.getByRole('region', { name: 'Notifications' });
    expect(region.getAttribute('popover')).toBe('manual');
    expect(region.querySelector('ol')?.getAttribute('aria-live')).toBe('polite');
    await waitFor(() => expect(region.querySelectorAll('.eds-notification')).toHaveLength(2));
    expect(screen.getByRole('alert').textContent).toContain('Failed');
    for (const n of region.querySelectorAll('.eds-notification'))
      expect((n as HTMLElement).dataset.type).toBe('toast');
  });

  it('every toast can be dismissed; it leaves, then goes', async () => {
    render(Toaster);
    toast({ status: 'warning', text: 'Careful' });
    const dismiss = await screen.findByRole('button', { name: 'Dismiss' });
    await userEvent.click(dismiss);
    const li = document.querySelector('.eds-toaster__item') as HTMLElement;
    expect(li.hasAttribute('data-leaving')).toBe(true);
    li.dispatchEvent(new Event('animationend', { bubbles: true }));
    await waitFor(() => expect(document.querySelector('.eds-toaster__item')).toBeNull());
  });

  it('an action runs and dismisses its toast', async () => {
    const onclick = vi.fn();
    render(Toaster);
    toast({ text: 'New version', duration: 0, action: { label: 'Reload', onclick } });
    await userEvent.click(await screen.findByRole('button', { name: 'Reload' }));
    expect(onclick).toHaveBeenCalledOnce();
    expect(toasts.items[0].leaving).toBe(true);
  });

  it('focus inside pauses the timers; leaving resumes them', async () => {
    vi.useFakeTimers({ shouldAdvanceTime: true });
    try {
      render(Toaster);
      const id = toast({ text: 'Saved', duration: 1000 });
      const dismiss = await screen.findByRole('button', { name: 'Dismiss' });
      dismiss.focus();
      vi.advanceTimersByTime(5000);
      expect(toasts.items.find((t) => t.id === id)?.leaving).toBe(false);
      dismiss.blur();
      vi.advanceTimersByTime(1000);
      expect(toasts.items.find((t) => t.id === id)?.leaving).toBe(true);
    } finally {
      vi.useRealTimers();
    }
  });
});
