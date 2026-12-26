// TextArea, SearchInput, PasswordInput and NumberInput through the DOM (code
// inputs plan C9–C12). The shared anatomy is in field.test.ts.
import { describe, expect, it, vi } from 'vitest';
import { render, screen } from '@testing-library/svelte';
import userEvent from '@testing-library/user-event';
import TextArea from '../src/lib/field/TextArea.svelte';
import SearchInput from '../src/lib/field/SearchInput.svelte';
import PasswordInput from '../src/lib/field/PasswordInput.svelte';
import NumberInput from '../src/lib/field/NumberInput.svelte';

describe('TextArea', () => {
  it('a labelled textarea; the counter is described and counts', async () => {
    const user = userEvent.setup();
    render(TextArea, { label: 'Notes', counter: true, maxlength: 10, description: 'Short.' });
    const area = screen.getByRole('textbox', { name: 'Notes' }) as HTMLTextAreaElement;
    expect(area.tagName).toBe('TEXTAREA');
    expect(area.maxLength).toBe(10);
    const ids = area.getAttribute('aria-describedby')!.split(' ');
    const counter = document.getElementById(ids[1])!;
    expect(counter.textContent?.replace(/\s/g, ' ')).toBe('0 / 10');
    await user.type(area, 'Hello');
    expect(counter.textContent?.replace(/\s/g, ' ')).toBe('5 / 10');
  });
});

describe('SearchInput', () => {
  it('a searchbox named by its hidden label; Clear only with a value', async () => {
    const user = userEvent.setup();
    const { container } = render(SearchInput, { label: 'Search pages' });
    const box = screen.getByRole('searchbox', { name: 'Search pages' }) as HTMLInputElement;
    expect(container.querySelector('.eds-field__label')?.hasAttribute('data-hidden')).toBe(true);
    expect(screen.queryByRole('button', { name: 'Clear' })).toBeNull();
    await user.type(box, 'lamp');
    await user.click(screen.getByRole('button', { name: 'Clear' }));
    expect(box.value).toBe('');
    expect(document.activeElement).toBe(box);
  });

  it('Escape clears and stops there; with no value it passes on', async () => {
    const user = userEvent.setup();
    const outer = vi.fn();
    render(SearchInput, { label: 'Search', value: 'lamp' });
    document.addEventListener('keydown', outer);
    const box = screen.getByRole('searchbox', { name: 'Search' }) as HTMLInputElement;
    box.focus();
    await user.keyboard('{Escape}');
    expect(box.value).toBe('');
    expect(outer).not.toHaveBeenCalled();
    await user.keyboard('{Escape}');
    expect(outer).toHaveBeenCalledOnce();
    document.removeEventListener('keydown', outer);
  });
});

describe('PasswordInput', () => {
  it('the show button switches the type and is pressed', async () => {
    const user = userEvent.setup();
    const { container } = render(PasswordInput, {
      label: 'Password',
      autocomplete: 'current-password'
    });
    const input = container.querySelector('input')!;
    expect(input.type).toBe('password');
    expect(input.getAttribute('autocomplete')).toBe('current-password');
    const show = screen.getByRole('button', { name: 'Show password' });
    expect(show.getAttribute('aria-pressed')).toBe('false');
    await user.click(show);
    expect(input.type).toBe('text');
    expect(show.getAttribute('aria-pressed')).toBe('true');
  });
});

describe('NumberInput', () => {
  const setup = (props: Record<string, unknown> = {}) => {
    const user = userEvent.setup();
    render(NumberInput, { label: 'Price', locale: 'fi-FI', ...props });
    return { user, input: screen.getByRole('textbox', { name: /Price/ }) as HTMLInputElement };
  };

  it('shows the value with the locale’s separator; a unit joins the name', () => {
    const { input } = setup({ value: 12.5, unit: '€' });
    expect(input.value).toBe('12,5');
    expect(input.getAttribute('inputmode')).toBe('decimal');
    expect(screen.getByRole('textbox', { name: 'Price (€)' })).toBe(input);
  });

  it('accepts a dot while typing and reformats on blur', async () => {
    const { user, input } = setup();
    await user.type(input, '3.75');
    await user.tab();
    expect(input.value).toBe('3,75');
  });

  it('↑ / ↓ and the steppers step within the limits', async () => {
    const { user, input } = setup({ value: 9, max: 10, min: 8 });
    await user.click(input);
    await user.keyboard('{ArrowUp}');
    expect(input.value).toBe('10');
    expect((screen.getByRole('button', { name: 'Increase' }) as HTMLButtonElement).disabled).toBe(
      true
    );
    await user.click(screen.getByRole('button', { name: 'Decrease' }));
    await user.click(screen.getByRole('button', { name: 'Decrease' }));
    expect(input.value).toBe('8');
    expect((screen.getByRole('button', { name: 'Decrease' }) as HTMLButtonElement).disabled).toBe(
      true
    );
  });

  it('tabs from − to the input to +', async () => {
    const { user, input } = setup({ value: 5 });
    await user.tab();
    expect(document.activeElement).toBe(screen.getByRole('button', { name: 'Decrease' }));
    await user.tab();
    expect(document.activeElement).toBe(input);
    await user.tab();
    expect(document.activeElement).toBe(screen.getByRole('button', { name: 'Increase' }));
  });

  it('steppers can be left out', () => {
    const { input } = setup({ steppers: false, unit: '€' });
    expect(screen.queryByRole('button')).toBeNull();
    expect(input.closest('.eds-field__input')?.hasAttribute('data-align')).toBe(false);
  });
});
