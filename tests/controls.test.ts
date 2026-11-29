// Checkbox, RadioButton and Switch in the DOM (code ListItem plan C2–C6).
// Look, sizes, hover and focus need real CSS: e2e/checkbox.spec.ts, switch.spec.ts.
import { render, screen } from '@testing-library/svelte';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import Checkbox from '$lib/checkbox/Checkbox.svelte';
import RadioButton from '$lib/checkbox/RadioButton.svelte';
import Switch from '$lib/switch/Switch.svelte';

/** The text aria-describedby points to */
const described = (el: Element) =>
  document.getElementById(el.getAttribute('aria-describedby') ?? '')?.textContent;

describe('Checkbox', () => {
  it('is a native checkbox named by its label, M and Short by default (C2–C4)', () => {
    const { container } = render(Checkbox, { label: 'Remember me' });
    const box = screen.getByRole('checkbox', { name: 'Remember me' }) as HTMLInputElement;
    expect(box.type).toBe('checkbox');
    expect(box.checked).toBe(false);
    expect((container.querySelector('.eds-checkbox') as HTMLElement).dataset).toMatchObject({
      size: 'm',
      format: 'short'
    });
  });

  it('clicking the label toggles it and calls onchange', async () => {
    const onchange = vi.fn();
    render(Checkbox, { label: 'Remember me', onchange });
    await userEvent.click(screen.getByText('Remember me'));
    expect((screen.getByRole('checkbox') as HTMLInputElement).checked).toBe(true);
    expect(onchange).toHaveBeenCalledOnce();
  });

  it('indeterminate is the DOM property; a click clears it', async () => {
    render(Checkbox, { label: 'All', indeterminate: true });
    const box = screen.getByRole('checkbox') as HTMLInputElement;
    expect(box.indeterminate).toBe(true);
    expect(box.hasAttribute('indeterminate')).toBe(false);
    await userEvent.click(box);
    expect(box.indeterminate).toBe(false);
    expect(box.checked).toBe(true);
  });

  it('description is linked; required is native with a hidden *', () => {
    render(Checkbox, { label: 'Terms', description: 'Read them first', required: true });
    const box = screen.getByRole('checkbox', { name: /Terms/ });
    expect(described(box)).toBe('Read them first');
    expect(box.hasAttribute('required')).toBe(true);
    expect(screen.getByText('*').getAttribute('aria-hidden')).toBe('true');
  });

  it('hasLabel off keeps the label as the accessible name', () => {
    const { container } = render(Checkbox, { label: 'Select row', hasLabel: false });
    expect(screen.getByRole('checkbox', { name: 'Select row' })).toBeTruthy();
    expect(container.querySelector('.eds-checkbox__text')!.hasAttribute('data-hidden')).toBe(true);
  });

  it('Long and To-do always use the S box', () => {
    const { container } = render(Checkbox, { label: 'Buy milk', format: 'todo', size: 'm' });
    expect((container.querySelector('.eds-checkbox') as HTMLElement).dataset.size).toBe('s');
  });

  it('M marks are L icons, S marks M icons', () => {
    for (const [size, icon] of [
      ['m', 'l'],
      ['s', 'm']
    ] as const) {
      const { container } = render(Checkbox, { label: 'Done', size, checked: true });
      const svg = container.querySelector('.eds-checkbox__check svg') as SVGElement;
      expect(svg.dataset.size).toBe(icon);
    }
  });

  it('disabled: the input is disabled and ignores clicks', async () => {
    render(Checkbox, { label: 'Off', disabled: true });
    const box = screen.getByRole('checkbox') as HTMLInputElement;
    expect(box.disabled).toBe(true);
    await userEvent.click(box);
    expect(box.checked).toBe(false);
  });
});

describe('RadioButton', () => {
  it('is checked when group equals its value; selecting updates the group (C5)', async () => {
    const onchange = vi.fn();
    render(RadioButton, { label: 'Weekly', name: 'f', value: 'weekly', group: 'daily', onchange });
    const radio = screen.getByRole('radio', { name: 'Weekly' }) as HTMLInputElement;
    expect(radio.checked).toBe(false);
    expect(radio.name).toBe('f');
    await userEvent.click(screen.getByText('Weekly'));
    expect(radio.checked).toBe(true);
    expect(onchange).toHaveBeenCalledOnce();
  });

  it('draws a dot instead of the checkbox marks', () => {
    const { container } = render(RadioButton, { label: 'A', name: 'x', value: 'a' });
    expect(container.querySelector('.eds-radio .eds-checkbox__dot')).toBeTruthy();
    expect(container.querySelector('.eds-checkbox__check')).toBeNull();
  });
});

describe('Switch', () => {
  it('is a checkbox with role switch, named by its label (C2, C6)', async () => {
    const { container } = render(Switch, { label: 'Dark mode' });
    const sw = screen.getByRole('switch', { name: 'Dark mode' }) as HTMLInputElement;
    expect(sw.type).toBe('checkbox');
    expect((container.querySelector('.eds-switch') as HTMLElement).dataset.size).toBe('m');
    await userEvent.click(sw);
    expect(sw.checked).toBe(true);
  });

  it('Space switches it', async () => {
    render(Switch, { label: 'Dark mode', checked: true });
    const sw = screen.getByRole('switch') as HTMLInputElement;
    sw.focus();
    await userEvent.keyboard(' ');
    expect(sw.checked).toBe(false);
  });
});
