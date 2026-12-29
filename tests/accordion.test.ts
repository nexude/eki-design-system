// Accordion in the DOM (code Accordion plan C1–C10). Look, heights,
// colours, hover and focus need real CSS: e2e/accordion.spec.ts.
import { render, screen } from '@testing-library/svelte';
import userEvent from '@testing-library/user-event';
import { tick } from 'svelte';
import { afterEach, describe, expect, it } from 'vitest';
import AccordionHarness from './AccordionHarness.svelte';

const header = (name: string) => screen.getByRole('button', { name });
const region = (name: string) =>
  document.getElementById(header(name).getAttribute('aria-controls') ?? '') as HTMLElement;

afterEach(() => history.replaceState(null, '', location.pathname));

describe('Accordion', () => {
  it('defaults: Flush, M, multiple, headers in h3 (C3)', () => {
    const { container } = render(AccordionHarness);
    const root = container.querySelector('.eds-accordion') as HTMLElement;
    expect(root.dataset).toMatchObject({ variant: 'flush', size: 'm' });
    expect(header('Shipping').closest('h3')).toBeTruthy();
  });

  it('headingLevel, variant and size reach the items', () => {
    const { container } = render(AccordionHarness, {
      headingLevel: 2,
      variant: 'outline',
      size: 'l'
    });
    expect(header('Shipping').closest('h2')).toBeTruthy();
    expect((container.querySelector('.eds-accordion') as HTMLElement).dataset).toMatchObject({
      variant: 'outline',
      size: 'l'
    });
  });

  it('header button controls a labelled region (C5)', () => {
    render(AccordionHarness);
    const button = header('Shipping');
    expect(button.getAttribute('aria-expanded')).toBe('false');
    const body = region('Shipping');
    expect(body.getAttribute('role')).toBe('region');
    expect(body.getAttribute('aria-labelledby')).toBe(button.id);
  });

  it('actions sit in the header but outside the toggle and its name', async () => {
    const user = userEvent.setup();
    render(AccordionHarness);
    const edit = screen.getByRole('button', { name: 'Edit' });
    expect(header('Shipping').contains(edit)).toBe(false);
    expect(edit.closest('.eds-accordion__bar')).toBe(
      header('Shipping').closest('.eds-accordion__bar')
    );
    await user.click(edit);
    expect(header('Shipping').getAttribute('aria-expanded')).toBe('false');
    expect(header('Returns').closest('.eds-accordion__bar')?.children).toHaveLength(1);
  });

  it('a click toggles it and updates bind:open', async () => {
    const user = userEvent.setup();
    render(AccordionHarness);
    await user.click(header('Shipping'));
    expect(header('Shipping').getAttribute('aria-expanded')).toBe('true');
    expect(region('Shipping').hidden).toBe(false);
    expect(screen.getByTestId('first').textContent).toBe('open');
    await user.click(header('Shipping'));
    expect(screen.getByTestId('first').textContent).toBe('closed');
  });

  it('Enter and Space toggle', async () => {
    const user = userEvent.setup();
    render(AccordionHarness);
    header('Shipping').focus();
    await user.keyboard('{Enter}');
    expect(header('Shipping').getAttribute('aria-expanded')).toBe('true');
    await user.keyboard(' ');
    expect(header('Shipping').getAttribute('aria-expanded')).toBe('false');
  });

  it('closed bodies stay mounted, hidden (C7)', () => {
    render(AccordionHarness);
    expect(region('Shipping').hidden).toBe(true);
    expect(region('Shipping').textContent).toContain('Ships in 2 days');
  });

  it('multiple: items open independently', async () => {
    const user = userEvent.setup();
    render(AccordionHarness, { second: true });
    await user.click(header('Shipping'));
    expect(header('Returns').getAttribute('aria-expanded')).toBe('true');
    expect(header('Shipping').getAttribute('aria-expanded')).toBe('true');
  });

  it('single: opening one closes the others; the open one can close (C6)', async () => {
    const user = userEvent.setup();
    render(AccordionHarness, { type: 'single', second: true });
    await user.click(header('Shipping'));
    expect(header('Shipping').getAttribute('aria-expanded')).toBe('true');
    expect(header('Returns').getAttribute('aria-expanded')).toBe('false');
    await user.click(header('Shipping'));
    expect(header('Shipping').getAttribute('aria-expanded')).toBe('false');
  });

  it('disabled: not focusable and closed, even with open set (C10)', () => {
    const { container } = render(AccordionHarness);
    const button = header('Warranty');
    expect(button.hasAttribute('disabled')).toBe(true);
    expect(button.getAttribute('aria-expanded')).toBe('false');
    expect(region('Warranty').hidden).toBe(true);
    expect(container.querySelector('[data-disabled]')).toBeTruthy();
  });

  it('a hash naming the item opens it (C8)', async () => {
    history.replaceState(null, '', '#shipping');
    render(AccordionHarness);
    await tick();
    expect(header('Shipping').getAttribute('aria-expanded')).toBe('true');
  });

  it('a hash naming an element in a body opens its item, also on hashchange (C8)', async () => {
    render(AccordionHarness);
    history.replaceState(null, '', '#refunds');
    window.dispatchEvent(new HashChangeEvent('hashchange'));
    await tick();
    expect(header('Returns').getAttribute('aria-expanded')).toBe('true');
    expect(header('Shipping').getAttribute('aria-expanded')).toBe('false');
  });
});
