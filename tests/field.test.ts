// The shared field anatomy through TextField (code inputs plan C1–C7). The
// looks and the keyboard ring are in e2e/inputs.spec.ts.
import { describe, expect, it } from 'vitest';
import { render, screen } from '@testing-library/svelte';
import userEvent from '@testing-library/user-event';
import TextField from '../src/lib/field/TextField.svelte';

const field = (container: HTMLElement) => container.querySelector('.eds-field') as HTMLElement;

describe('field anatomy', () => {
  it('a label tied to the input; M by default; attributes go to the input', () => {
    const { container } = render(TextField, {
      label: 'Name',
      name: 'name',
      autocomplete: 'name',
      placeholder: 'Your name',
      class: 'wide'
    });
    const input = screen.getByRole('textbox', { name: 'Name' }) as HTMLInputElement;
    expect(input.name).toBe('name');
    expect(input.getAttribute('autocomplete')).toBe('name');
    expect(input.placeholder).toBe('Your name');
    expect(input.type).toBe('text');
    const f = field(container);
    expect(f.dataset.size).toBe('m');
    expect(f.classList.contains('wide')).toBe(true);
    expect(input.classList.contains('wide')).toBe(false);
    expect(input.getAttribute('aria-describedby')).toBeNull();
    expect(input.getAttribute('aria-invalid')).toBeNull();
  });

  it('required: native required and an aria-hidden *', () => {
    const { container } = render(TextField, { label: 'Name', required: true });
    const input = screen.getByRole('textbox', { name: 'Name' }) as HTMLInputElement;
    expect(input.required).toBe(true);
    expect(container.querySelector('.eds-field__required')?.getAttribute('aria-hidden')).toBe(
      'true'
    );
  });

  it('a hidden label stays the accessible name', () => {
    const { container } = render(TextField, { label: 'Search', hasLabel: false });
    expect(screen.getByRole('textbox', { name: 'Search' })).toBeTruthy();
    expect(container.querySelector('.eds-field__label')?.hasAttribute('data-hidden')).toBe(true);
  });

  it('error: aria-invalid, a Danger message first in aria-describedby, then the description', () => {
    const { container } = render(TextField, {
      label: 'Email',
      error: 'Enter an email.',
      description: 'We never share it.'
    });
    const input = screen.getByRole('textbox', { name: 'Email' });
    expect(input.getAttribute('aria-invalid')).toBe('true');
    const [first, second] = input.getAttribute('aria-describedby')!.split(' ');
    expect(document.getElementById(first)?.textContent).toContain('Enter an email.');
    expect(document.getElementById(first)?.dataset.status).toBe('danger');
    expect(document.getElementById(second)?.textContent).toBe('We never share it.');
    expect(field(container).hasAttribute('data-invalid')).toBe(true);
  });

  it('success: a Success message, the field stays valid', () => {
    const { container } = render(TextField, { label: 'Username', success: 'That name is free.' });
    const input = screen.getByRole('textbox', { name: 'Username' });
    expect(input.getAttribute('aria-invalid')).toBeNull();
    const message = document.getElementById(input.getAttribute('aria-describedby')!);
    expect(message?.dataset.status).toBe('success');
    expect(field(container).hasAttribute('data-invalid')).toBe(false);
  });

  it('size L, disabled, and the type passes through', () => {
    const { container } = render(TextField, {
      label: 'Email',
      size: 'l',
      disabled: true,
      type: 'email'
    });
    const input = screen.getByRole('textbox', { name: 'Email' }) as HTMLInputElement;
    expect(input.disabled).toBe(true);
    expect(input.type).toBe('email');
    expect(field(container).dataset).toMatchObject({ size: 'l', disabled: '' });
  });

  it('binds the value', async () => {
    const user = userEvent.setup();
    render(TextField, { label: 'Name', value: 'Ek' });
    const input = screen.getByRole('textbox', { name: 'Name' }) as HTMLInputElement;
    expect(input.value).toBe('Ek');
    await user.type(input, 'i');
    expect(input.value).toBe('Eki');
  });

  it('tracks input modality on <html>', async () => {
    const user = userEvent.setup();
    render(TextField, { label: 'Name' });
    await user.keyboard('{Tab}');
    expect(document.documentElement.dataset.modality).toBe('keyboard');
    await user.click(screen.getByRole('textbox', { name: 'Name' }));
    expect(document.documentElement.dataset.modality).toBe('pointer');
  });
});
