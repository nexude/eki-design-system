// Button and IconButton in the DOM (code Button plan B1, B3, B4, B9). Look,
// sizes, hover and focus need real CSS: e2e/button.spec.ts.
import { render, screen } from '@testing-library/svelte';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import Button from '$lib/button/Button.svelte';
import IconButton from '$lib/button/IconButton.svelte';
import check from '$lib/icons/check.js';
import arrowRight from '$lib/icons/arrow-right.js';

const svgNames = (el: Element) =>
  [...el.querySelectorAll('svg.eds-icon')].map((s) =>
    s.classList.contains('eds-icon--spin') ? 'loader' : 'icon'
  );

describe('Button', () => {
  it('is a button with its label, Primary Brand by default (B1), type=button', () => {
    render(Button, { label: 'Save' });
    const b = screen.getByRole('button', { name: 'Save' });
    expect(b.getAttribute('type')).toBe('button');
    expect(b.dataset.variant).toBe('primary');
    expect(b.dataset.tone).toBe('brand');
    expect(b.hasAttribute('data-size')).toBe(false);
  });

  it('sets variant, tone, size and passes other attributes through', () => {
    render(Button, {
      label: 'Delete',
      variant: 'secondary',
      tone: 'danger',
      size: 's',
      type: 'submit',
      'aria-describedby': 'x',
      class: 'mine'
    });
    const b = screen.getByRole('button', { name: 'Delete' });
    expect(b.dataset).toMatchObject({ variant: 'secondary', tone: 'danger', size: 's' });
    expect(b.getAttribute('type')).toBe('submit');
    expect(b.getAttribute('aria-describedby')).toBe('x');
    expect(b.className).toBe('eds-button mine');
  });

  it('draws the start and end icons around the label', () => {
    render(Button, { label: 'Next', startIcon: check, endIcon: arrowRight });
    const b = screen.getByRole('button', { name: 'Next' });
    expect([...b.children].map((c) => c.tagName.toLowerCase())).toEqual(['svg', 'span', 'svg']);
  });

  it('calls onclick', async () => {
    const onclick = vi.fn();
    render(Button, { label: 'Go', onclick });
    await userEvent.click(screen.getByRole('button', { name: 'Go' }));
    expect(onclick).toHaveBeenCalledOnce();
  });

  it('disabled: the native attribute, not focusable, no click', async () => {
    const onclick = vi.fn();
    render(Button, { label: 'Go', disabled: true, onclick });
    const b = screen.getByRole('button', { name: 'Go' }) as HTMLButtonElement;
    expect(b.disabled).toBe(true);
    await userEvent.click(b);
    expect(onclick).not.toHaveBeenCalled();
  });

  it('loading: focusable, aria-disabled and aria-busy, ignores clicks and keys, shows loader-2 (B4)', async () => {
    const onclick = vi.fn();
    render(Button, { label: 'Saving…', isLoading: true, startIcon: check, onclick });
    const b = screen.getByRole('button', { name: 'Saving…' }) as HTMLButtonElement;
    expect(b.disabled).toBe(false);
    expect(b.getAttribute('aria-disabled')).toBe('true');
    expect(b.getAttribute('aria-busy')).toBe('true');
    await userEvent.click(b);
    b.focus();
    expect(document.activeElement).toBe(b);
    await userEvent.keyboard('{Enter}{ }');
    expect(onclick).not.toHaveBeenCalled();
    expect(svgNames(b)).toEqual(['loader']);
  });

  it('loading inside a form doesn’t submit it', async () => {
    const submit = vi.fn((e: Event) => e.preventDefault());
    const form = document.createElement('form');
    form.addEventListener('submit', submit);
    document.body.append(form);
    render(Button, { target: form, props: { label: 'Send', type: 'submit', isLoading: true } });
    await userEvent.click(screen.getByRole('button', { name: 'Send' }));
    expect(submit).not.toHaveBeenCalled();
  });

  it('href: a link with the same look (B3); disabled drops the href', () => {
    const { unmount } = render(Button, { label: 'Open', href: '/x', variant: 'tertiary' });
    const a = screen.getByRole('link', { name: 'Open' });
    expect(a.tagName).toBe('A');
    expect(a.getAttribute('href')).toBe('/x');
    expect(a.classList.contains('eds-button')).toBe(true);
    unmount();
    render(Button, { label: 'Open', href: '/x', disabled: true });
    const off = screen.getByRole('link', { name: 'Open' });
    expect(off.hasAttribute('href')).toBe(false);
    expect(off.getAttribute('aria-disabled')).toBe('true');
  });
});

describe('IconButton', () => {
  it('is a square button named by its label (B9), drawing its icon', () => {
    render(IconButton, { label: 'Close', icon: check, variant: 'tertiary', tone: 'neutral' });
    const b = screen.getByRole('button', { name: 'Close' });
    expect(b.classList.contains('eds-button--icon')).toBe(true);
    expect(b.textContent?.trim()).toBe('');
    expect(svgNames(b)).toEqual(['icon']);
    expect(b.querySelector('svg')!.getAttribute('aria-hidden')).toBe('true');
  });

  it('loading swaps the icon for loader-2 and ignores clicks', async () => {
    const onclick = vi.fn();
    render(IconButton, { label: 'Refresh', icon: check, isLoading: true, onclick });
    const b = screen.getByRole('button', { name: 'Refresh' });
    await userEvent.click(b);
    expect(onclick).not.toHaveBeenCalled();
    expect(svgNames(b)).toEqual(['loader']);
  });
});
