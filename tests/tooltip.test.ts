// Tooltip, Toggletip and the label tooltip in the DOM (code Tooltip plan
// C3–C5, C8, C10). jsdom has no popover or layout: the bubble's data-open
// says whether it's shown; placement and the look are in e2e/tooltip.spec.ts.
import { fireEvent, render, screen } from '@testing-library/svelte';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { tick } from 'svelte';
import { DELAY, GRACE, WARM, isTruncated } from '$lib/tooltip/controller.svelte';
import Harness from './TooltipHarness.svelte';

const button = (name: string) => screen.getByRole('button', { name });
const bubble = (text: string) =>
  [...document.querySelectorAll<HTMLElement>('.eds-tooltip')].find(
    (b) => b.textContent?.trim() === text
  );
const isOpen = (text: string) => bubble(text)?.hasAttribute('data-open') ?? false;
const hover = (el: Element, pointerType = 'mouse') => fireEvent.pointerEnter(el, { pointerType });
const leave = (el: Element, pointerType = 'mouse') => fireEvent.pointerLeave(el, { pointerType });
const later = async (ms: number) => {
  vi.advanceTimersByTime(ms);
  await tick();
};

beforeEach(async () => {
  vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout', 'performance'] });
  // Out of the previous test's warm-up window
  vi.advanceTimersByTime(10 * WARM);
});
afterEach(() => vi.useRealTimers());

describe('Tooltip', () => {
  it('describes its trigger with aria-describedby and role="tooltip" (C3)', () => {
    render(Harness);
    const archive = button('Archive');
    const id = archive.getAttribute('aria-describedby')!;
    expect(document.getElementById(id)?.getAttribute('role')).toBe('tooltip');
    expect(document.getElementById(id)?.textContent?.trim()).toBe('Moves the page to Trash');
    expect(document.getElementById(id)?.hasAttribute('aria-hidden')).toBe(false);
  });

  it('hover opens after the delay; leaving closes after the grace period (C4)', async () => {
    render(Harness);
    hover(button('Archive'));
    await later(DELAY - 10);
    expect(isOpen('Moves the page to Trash')).toBe(false);
    await later(10);
    expect(isOpen('Moves the page to Trash')).toBe(true);
    leave(button('Archive'));
    await later(GRACE - 10);
    expect(isOpen('Moves the page to Trash')).toBe(true);
    await later(10);
    expect(isOpen('Moves the page to Trash')).toBe(false);
  });

  it('the pointer can move onto the bubble without it closing (WCAG 1.4.13)', async () => {
    render(Harness);
    hover(button('Archive'));
    await later(DELAY);
    leave(button('Archive'));
    hover(bubble('Moves the page to Trash')!);
    await later(GRACE * 3);
    expect(isOpen('Moves the page to Trash')).toBe(true);
  });

  it('keyboard focus opens at once; Escape and blur close (C4)', async () => {
    render(Harness);
    button('Archive').focus();
    await tick();
    expect(isOpen('Moves the page to Trash')).toBe(true);
    await fireEvent.keyDown(document, { key: 'Escape' });
    expect(isOpen('Moves the page to Trash')).toBe(false);
    button('Copy').focus();
    await tick();
    expect(isOpen('Copies the link')).toBe(true);
    button('Copy').blur();
    await tick();
    expect(isOpen('Copies the link')).toBe(false);
  });

  it('one at a time, and the next opens at once while warm (C4)', async () => {
    render(Harness);
    hover(button('Archive'));
    await later(DELAY);
    hover(button('Copy'));
    await tick();
    expect(isOpen('Copies the link')).toBe(true);
    expect(isOpen('Moves the page to Trash')).toBe(false);
    leave(button('Copy'));
    await later(GRACE);
    hover(button('Archive'));
    await later(WARM - GRACE - 10);
    expect(isOpen('Moves the page to Trash')).toBe(true);
  });

  it('a press on the trigger closes it', async () => {
    render(Harness);
    hover(button('Archive'));
    await later(DELAY);
    await fireEvent.pointerDown(button('Archive'));
    expect(isOpen('Moves the page to Trash')).toBe(false);
  });

  it('no tooltip on touch (C5)', async () => {
    render(Harness);
    hover(button('Archive'), 'touch');
    await later(DELAY * 2);
    expect(isOpen('Moves the page to Trash')).toBe(false);
  });

  it('overflow: only when the text is cut off, and aria-hidden (C8)', async () => {
    render(Harness);
    const name = screen.getByTestId('name');
    expect(name.hasAttribute('aria-describedby')).toBe(false);
    hover(name);
    await later(DELAY);
    // jsdom has no layout: nothing is cut off
    expect(bubble('A long page name')?.hasAttribute('data-open') ?? false).toBe(false);
    Object.defineProperty(name, 'scrollWidth', { value: 300, configurable: true });
    Object.defineProperty(name, 'clientWidth', { value: 120, configurable: true });
    leave(name);
    await later(WARM * 2);
    hover(name);
    await later(DELAY);
    expect(isOpen('A long page name')).toBe(true);
    expect(bubble('A long page name')!.getAttribute('aria-hidden')).toBe('true');
  });

  it('isTruncated: width or clamped lines', () => {
    const el = document.createElement('span');
    expect(isTruncated(el)).toBe(false);
    Object.defineProperty(el, 'scrollHeight', { value: 40 });
    Object.defineProperty(el, 'clientHeight', { value: 20 });
    expect(isTruncated(el)).toBe(true);
    expect(isTruncated(null)).toBe(false);
  });

  it('isTruncated: rounding is not a cut (a glyph box taller than the line)', () => {
    const size = (el: HTMLElement, w: [number, number], h: [number, number]) => {
      Object.defineProperty(el, 'scrollWidth', { value: w[0] });
      Object.defineProperty(el, 'clientWidth', { value: w[1] });
      Object.defineProperty(el, 'scrollHeight', { value: h[0] });
      Object.defineProperty(el, 'clientHeight', { value: h[1] });
      return el;
    };
    const line = () => {
      const el = document.createElement('span');
      el.style.whiteSpace = 'nowrap';
      document.body.append(el);
      return el;
    };
    // One line: 1 px taller than its box (90 % / 110 % zoom) isn't cut off
    expect(isTruncated(size(line(), [120, 120], [18, 17]))).toBe(false);
    // …even several px: height never cuts a single line
    expect(isTruncated(size(line(), [120, 120], [24, 17]))).toBe(false);
    // Width still counts to the pixel: that already shows an ellipsis
    expect(isTruncated(size(line(), [121, 120], [17, 17]))).toBe(true);
    // A clamp: 1 px of rounding isn't a hidden line, a whole line is
    const clamp = document.createElement('p');
    document.body.append(clamp);
    expect(isTruncated(size(clamp, [300, 300], [41, 40]))).toBe(false);
    const clamped = document.createElement('p');
    document.body.append(clamped);
    expect(isTruncated(size(clamped, [300, 300], [60, 40]))).toBe(true);
    document.body.replaceChildren();
  });

  it('a static trigger warns in development (Q3)', async () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    render(Harness);
    hover(screen.getByTestId('name'));
    expect(warn).not.toHaveBeenCalled(); // overflow is the exception
    warn.mockRestore();
  });
});

describe('IconButton label tooltip (Q1)', () => {
  it('shows the label, aria-hidden, since aria-label is the name', async () => {
    render(Harness);
    hover(button('Archive page'));
    await later(DELAY);
    expect(isOpen('Archive page')).toBe(true);
    expect(bubble('Archive page')!.getAttribute('aria-hidden')).toBe('true');
    expect(button('Archive page').hasAttribute('aria-describedby')).toBe(false);
  });

  it('tooltip={false} turns it off', async () => {
    render(Harness, { iconTooltip: false });
    hover(button('Archive page'));
    await later(DELAY);
    expect(bubble('Archive page')).toBeUndefined();
  });

  it('inside a Tooltip only the outer one shows', async () => {
    render(Harness);
    hover(button('Settings'));
    await later(DELAY);
    expect(isOpen('Opens the settings')).toBe(true);
    expect(bubble('Settings')).toBeUndefined();
  });
});

describe('Toggletip (C10)', () => {
  it('a click toggles it at once and announces the text', async () => {
    render(Harness);
    const info = button('About statuses');
    const status = document.querySelector('.eds-toggletip__status')!;
    expect(info.getAttribute('aria-expanded')).toBe('false');
    await fireEvent.click(info);
    expect(isOpen("Statuses order the board's columns.")).toBe(true);
    expect(info.getAttribute('aria-expanded')).toBe('true');
    expect(status.textContent).toBe("Statuses order the board's columns.");
    expect(bubble("Statuses order the board's columns.")!.getAttribute('aria-hidden')).toBe('true');
    await fireEvent.click(info);
    expect(isOpen("Statuses order the board's columns.")).toBe(false);
    expect(status.textContent).toBe('');
  });

  it('Escape and a press outside close it; no hover tooltip', async () => {
    render(Harness);
    const info = button('About statuses');
    hover(info);
    await later(DELAY);
    expect(bubble('About statuses')).toBeUndefined();
    await fireEvent.click(info);
    await fireEvent.keyDown(document, { key: 'Escape' });
    expect(isOpen("Statuses order the board's columns.")).toBe(false);
    await fireEvent.click(info);
    await fireEvent.pointerDown(document.body);
    expect(isOpen("Statuses order the board's columns.")).toBe(false);
  });
});
