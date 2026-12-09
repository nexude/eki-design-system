// Dialog through the DOM (code Dialog plan C2–C7). jsdom has no showModal(),
// so tests/setup.ts stubs it; focus trapping, the scrim, Escape, scrolling
// and the look are in e2e/dialog.spec.ts.
import { describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/svelte';
import userEvent from '@testing-library/user-event';
import DialogHarness from './DialogHarness.svelte';

const dialog = (container: HTMLElement) =>
  container.querySelector('dialog.eds-dialog') as HTMLDialogElement;
const isOpen = () => screen.getByTestId('open').textContent;

describe('Dialog', () => {
  it('defaults: standard, S, M content, named by the title, a close button, no footer', () => {
    const { container } = render(DialogHarness, { open: true });
    const d = dialog(container);
    expect(d.open).toBe(true);
    expect(d.dataset).toMatchObject({ type: 'standard', width: 's', size: 'm' });
    expect(d.getAttribute('role')).toBeNull();
    const title = d.querySelector('h2')!;
    expect(d.getAttribute('aria-labelledby')).toBe(title.id);
    expect(title.textContent).toBe('Rename page');
    expect(screen.getByRole('button', { name: 'Close' })).toBeTruthy();
    expect(d.querySelector('.eds-overlay__footer')).toBeNull();
  });

  it('onback: a back button before the title that does not close (#91)', async () => {
    const user = userEvent.setup();
    const onback = vi.fn();
    const onclose = vi.fn();
    const { container } = render(DialogHarness, { open: true, onback, onclose });
    const back = screen.getByRole('button', { name: 'Back' });
    const header = container.querySelector('.eds-overlay__header')!;
    expect(header.firstElementChild).toBe(back);
    expect(back.dataset.size).toBe('s');
    await user.click(back);
    expect(onback).toHaveBeenCalledOnce();
    expect(onclose).not.toHaveBeenCalled();
    expect(dialog(container).open).toBe(true);
  });

  it('no back button without onback, and none on an Alert; backLabel names it', () => {
    const plain = render(DialogHarness, { open: true });
    expect(screen.queryByRole('button', { name: 'Back' })).toBeNull();
    plain.unmount();
    const alert = render(DialogHarness, { open: true, type: 'alert', onback: () => {} });
    expect(screen.queryByRole('button', { name: 'Back' })).toBeNull();
    alert.unmount();
    render(DialogHarness, { open: true, onback: () => {}, backLabel: 'Takaisin' });
    expect(screen.getByRole('button', { name: 'Takaisin' })).toBeTruthy();
  });

  it('opens and closes with `open`; focus goes to the title, then back', async () => {
    const user = userEvent.setup();
    const { container } = render(DialogHarness);
    const d = dialog(container);
    expect(d.open).toBe(false);
    const opener = screen.getByRole('button', { name: 'Open' });
    await user.click(opener);
    expect(d.open).toBe(true);
    expect(document.activeElement).toBe(d.querySelector('h2'));
    await user.click(screen.getByRole('button', { name: 'Close' }));
    expect(d.open).toBe(false);
    expect(isOpen()).toBe('false');
    expect(document.activeElement).toBe(opener);
  });

  it('the close button and the secondary action report why it closed', async () => {
    const user = userEvent.setup();
    const onclose = vi.fn();
    const cancel = vi.fn();
    render(DialogHarness, {
      open: true,
      onclose,
      secondary: { label: 'Cancel', onclick: cancel }
    });
    await user.click(screen.getByRole('button', { name: 'Cancel' }));
    expect(cancel).toHaveBeenCalledOnce();
    expect(onclose).toHaveBeenLastCalledWith('cancel');
    expect(isOpen()).toBe('false');
  });

  it('the primary action runs but leaves closing to the app (C3)', async () => {
    const user = userEvent.setup();
    const save = vi.fn();
    const onclose = vi.fn();
    render(DialogHarness, { open: true, onclose, primary: { label: 'Save', onclick: save } });
    await user.click(screen.getByRole('button', { name: 'Save' }));
    expect(save).toHaveBeenCalledOnce();
    expect(isOpen()).toBe('true');
    expect(onclose).not.toHaveBeenCalled();
  });

  it('closing from the app does not call onclose', async () => {
    const onclose = vi.fn();
    const { container, rerender } = render(DialogHarness, { open: true, onclose });
    await rerender({ open: false });
    expect(dialog(container).open).toBe(false);
    expect(onclose).not.toHaveBeenCalled();
  });

  it('Escape (the cancel event) closes it with "escape"', async () => {
    const onclose = vi.fn();
    const { container } = render(DialogHarness, { open: true, onclose });
    await fireEvent(dialog(container), new Event('cancel', { cancelable: true }));
    expect(onclose).toHaveBeenCalledWith('escape');
    expect(isOpen()).toBe('false');
  });

  it('a scrim click closes it, unless dirty; a click inside does not', async () => {
    const onclose = vi.fn();
    const { container, rerender } = render(DialogHarness, { open: true, onclose, dirty: true });
    const d = dialog(container);
    const scrim = async () => {
      await fireEvent.pointerDown(d);
      await fireEvent.click(d);
    };
    await scrim();
    expect(isOpen()).toBe('true');
    await rerender({ dirty: false });
    await fireEvent.pointerDown(d.querySelector('p')!);
    await fireEvent.click(d);
    expect(isOpen()).toBe('true');
    await scrim();
    expect(onclose).toHaveBeenCalledWith('scrim');
    expect(isOpen()).toBe('false');
  });

  it('onsubmit makes a form whose primary submits it', async () => {
    const user = userEvent.setup();
    const onsubmit = vi.fn();
    const { container } = render(DialogHarness, {
      open: true,
      onsubmit,
      primary: { label: 'Rename' }
    });
    const form = container.querySelector('form.eds-dialog__panel');
    expect(form).toBeTruthy();
    const button = screen.getByRole('button', { name: 'Rename' });
    expect(button.getAttribute('type')).toBe('submit');
    await user.click(button);
    expect(onsubmit).toHaveBeenCalledOnce();
    expect(onsubmit.mock.calls[0][0].defaultPrevented).toBe(true);
  });
});

describe('Alert', () => {
  it('alertdialog, described by the body, no close button, Cancel focused', () => {
    const { container } = render(DialogHarness, {
      open: true,
      type: 'alert',
      secondary: { label: 'Cancel' },
      primary: { label: 'Discard' }
    });
    const d = dialog(container);
    expect(d.getAttribute('role')).toBe('alertdialog');
    expect(document.getElementById(d.getAttribute('aria-describedby')!)?.textContent).toContain(
      'Body text.'
    );
    expect(screen.queryByRole('button', { name: 'Close' })).toBeNull();
    expect(document.activeElement).toBe(screen.getByRole('button', { name: 'Cancel' }));
    expect(d.querySelector('.eds-dialog__icon')).toBeNull();
    expect(d.querySelector('.eds-dialog__primary')?.getAttribute('data-tone')).toBe('brand');
  });

  it('Danger: the warning icon and a Danger primary', () => {
    const { container } = render(DialogHarness, {
      open: true,
      type: 'alert',
      tone: 'danger',
      primary: { label: 'Delete' }
    });
    const d = dialog(container);
    expect(d.dataset.tone).toBe('danger');
    expect(d.querySelector('.eds-dialog__icon svg')).toBeTruthy();
    expect(d.querySelector('.eds-dialog__primary')?.getAttribute('data-tone')).toBe('danger');
  });

  it('ignores the scrim; Escape runs Cancel', async () => {
    const onclose = vi.fn();
    const cancel = vi.fn();
    const { container } = render(DialogHarness, {
      open: true,
      type: 'alert',
      onclose,
      secondary: { label: 'Cancel', onclick: cancel }
    });
    const d = dialog(container);
    await fireEvent.pointerDown(d);
    await fireEvent.click(d);
    expect(isOpen()).toBe('true');
    await fireEvent(d, new Event('cancel', { cancelable: true }));
    expect(cancel).toHaveBeenCalledOnce();
    expect(onclose).toHaveBeenCalledWith('cancel');
    expect(isOpen()).toBe('false');
  });

  it('tone is ignored on a standard dialog', () => {
    const { container } = render(DialogHarness, { open: true, tone: 'danger' });
    expect(dialog(container).dataset.tone).toBeUndefined();
  });
});
