// Drawer through the DOM (code overlays plan C3–C9). jsdom has no
// showModal(), so tests/setup.ts stubs it; sliding, dragging, the scrim and
// the look are in e2e/drawer.spec.ts.
import { describe, expect, it, vi } from 'vitest';
import { render, screen } from '@testing-library/svelte';
import userEvent from '@testing-library/user-event';
import DrawerHarness from './DrawerHarness.svelte';

const drawer = (container: HTMLElement) =>
  container.querySelector('dialog.eds-drawer') as HTMLDialogElement;
const isOpen = () => screen.getByTestId('open').textContent;

describe('Drawer', () => {
  it('defaults: End, M, named by the title, a close button, no footer', () => {
    const { container } = render(DrawerHarness, { open: true });
    const d = drawer(container);
    expect(d.open).toBe(true);
    expect(d.classList.contains('eds-overlay')).toBe(true);
    expect(d.dataset).toMatchObject({ placement: 'end', width: 'm', size: 'm' });
    const title = d.querySelector('h2')!;
    expect(d.getAttribute('aria-labelledby')).toBe(title.id);
    expect(title.textContent).toBe('Filters');
    expect(screen.getByRole('button', { name: 'Close' })).toBeTruthy();
    expect(d.querySelector('.eds-overlay__footer')).toBeNull();
    expect(d.querySelector('.eds-drawer__handle')).toBeNull();
  });

  it('opens with `open`; focus goes to the title, then back to the opener', async () => {
    const user = userEvent.setup();
    const { container } = render(DrawerHarness);
    const opener = screen.getByRole('button', { name: 'Open' });
    await user.click(opener);
    const d = drawer(container);
    expect(d.open).toBe(true);
    expect(document.activeElement).toBe(d.querySelector('h2'));
    await user.click(screen.getByRole('button', { name: 'Close' }));
    expect(d.open).toBe(false);
    expect(isOpen()).toBe('false');
    expect(document.activeElement).toBe(opener);
  });

  it('secondary closes with cancel; primary runs and leaves closing to the app', async () => {
    const user = userEvent.setup();
    const onclose = vi.fn();
    const reset = vi.fn();
    const apply = vi.fn();
    render(DrawerHarness, {
      open: true,
      onclose,
      secondary: { label: 'Reset', onclick: reset },
      primary: { label: 'Apply', onclick: apply }
    });
    await user.click(screen.getByRole('button', { name: 'Apply' }));
    expect(apply).toHaveBeenCalledOnce();
    expect(isOpen()).toBe('true');
    await user.click(screen.getByRole('button', { name: 'Reset' }));
    expect(reset).toHaveBeenCalledOnce();
    expect(onclose).toHaveBeenLastCalledWith('cancel');
    expect(isOpen()).toBe('false');
  });

  it('Start and L; showClose={false} drops the close button', () => {
    const { container } = render(DrawerHarness, {
      open: true,
      placement: 'start',
      width: 'l',
      showClose: false
    });
    expect(drawer(container).dataset).toMatchObject({ placement: 'start', width: 'l' });
    expect(screen.queryByRole('button', { name: 'Close' })).toBeNull();
  });

  it('Bottom: a handle, no width, the primary only', () => {
    const { container } = render(DrawerHarness, {
      open: true,
      placement: 'bottom',
      width: 'l',
      secondary: { label: 'Reset' },
      primary: { label: 'Done' }
    });
    const d = drawer(container);
    expect(d.dataset.width).toBeUndefined();
    expect(d.querySelector('.eds-drawer__handle')?.getAttribute('aria-hidden')).toBe('true');
    expect(screen.getByRole('button', { name: 'Done' })).toBeTruthy();
    expect(screen.queryByRole('button', { name: 'Reset' })).toBeNull();
  });

  it('onsubmit makes a form whose primary submits', async () => {
    const user = userEvent.setup();
    const onsubmit = vi.fn();
    const { container } = render(DrawerHarness, {
      open: true,
      onsubmit,
      primary: { label: 'Apply' }
    });
    expect(container.querySelector('form.eds-drawer__panel')).toBeTruthy();
    await user.click(screen.getByRole('button', { name: 'Apply' }));
    expect(onsubmit).toHaveBeenCalledOnce();
  });
});
