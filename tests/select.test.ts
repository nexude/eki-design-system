// The listbox rules, PhoneInput's numbers and Select through the DOM (code
// inputs plan C13, C15, C16). Placement and the list in the top layer are in
// e2e/select.spec.ts.
import { describe, expect, it, vi } from 'vitest';
import { render, screen } from '@testing-library/svelte';
import userEvent from '@testing-library/user-event';
import Select from '../src/lib/select/Select.svelte';
import {
  firstOption,
  lastOption,
  matchOption,
  nextOption,
  type ListOption
} from '../src/lib/select/listbox.js';
import { COUNTRIES, countryOptions, fromE164, toE164 } from '../src/lib/field/phone.js';

const opts: ListOption[] = [
  { value: 'a', label: 'Apple' },
  { value: 'b', label: 'Banana', disabled: true },
  { value: 'c', label: 'Cherry' },
  { value: 'd', label: 'Cranberry' }
];

describe('listbox rules', () => {
  it('moves past disabled options and stops at the ends', () => {
    expect(nextOption(opts, 0, 1)).toBe(2);
    expect(nextOption(opts, 2, -1)).toBe(0);
    expect(nextOption(opts, 3, 1)).toBe(3);
    expect(nextOption(opts, 0, -1)).toBe(0);
    expect(nextOption(opts, 0, 1, 10)).toBe(3);
    expect(firstOption(opts)).toBe(0);
    expect(lastOption(opts)).toBe(3);
  });
  it('typeahead: prefix, cycling one letter, skipping disabled', () => {
    expect(matchOption(opts, 0, 'c')).toBe(2);
    expect(matchOption(opts, 2, 'cc')).toBe(3);
    expect(matchOption(opts, 2, 'cr')).toBe(3);
    expect(matchOption(opts, 0, 'b')).toBe(-1);
  });
});

describe('phone numbers', () => {
  it('builds E.164 without the trunk 0, but Italy keeps it', () => {
    expect(toE164('FI', '040 123 4567')).toBe('+358401234567');
    expect(toE164('SE', '070-123 45 67')).toBe('+46701234567');
    expect(toE164('IT', '06 1234 5678')).toBe('+390612345678');
    expect(toE164('FI', '0')).toBe('');
    expect(toE164('FI', '')).toBe('');
  });
  it('splits E.164, preferring the current country on a shared code', () => {
    expect(fromE164('+358401234567')).toEqual({ country: 'FI', national: '401234567' });
    expect(fromE164('+358401234567', 'AX')).toEqual({ country: 'AX', national: '401234567' });
    expect(fromE164('+18765551234')).toEqual({ country: 'JM', national: '5551234' });
    expect(fromE164('+12025550123')?.country).toBe('US');
    expect(fromE164('0401234567')).toBeNull();
  });
  it('every country has a unique code, and the browser names them', () => {
    const codes = COUNTRIES.map((c) => c.code);
    expect(new Set(codes).size).toBe(codes.length);
    const fi = countryOptions('en').find((o) => o.value === 'FI');
    expect(fi).toMatchObject({ label: 'Finland', detail: '+358' });
  });
});

const cities = [
  { value: 'hel', label: 'Helsinki' },
  { value: 'tre', label: 'Tampere' },
  { value: 'tku', label: 'Turku' }
];

describe('Select', () => {
  it('a combobox named by the label, showing the value or the placeholder', async () => {
    const user = userEvent.setup();
    const onchange = vi.fn();
    render(Select, { label: 'City', options: cities, placeholder: 'Choose', onchange });
    const combo = screen.getByRole('combobox', { name: 'City' });
    expect(combo.getAttribute('aria-haspopup')).toBe('listbox');
    expect(combo.getAttribute('aria-expanded')).toBe('false');
    expect(combo.textContent).toContain('Choose');
    await user.click(combo);
    expect(combo.getAttribute('aria-expanded')).toBe('true');
    const list = screen.getByRole('listbox', { name: 'City' });
    expect(combo.getAttribute('aria-controls')).toBe(list.id);
    await user.click(screen.getByRole('option', { name: 'Turku' }));
    expect(onchange).toHaveBeenCalledWith('tku');
    expect(combo.textContent).toContain('Turku');
    expect(screen.queryByRole('listbox')).toBeNull();
  });

  it('error, required, disabled and hidden inputs for forms', () => {
    const { container } = render(Select, {
      label: 'City',
      options: cities,
      value: 'tre',
      error: 'Pick one.',
      required: true,
      name: 'city'
    });
    const combo = screen.getByRole('combobox', { name: 'City' });
    expect(combo.getAttribute('aria-invalid')).toBe('true');
    expect(combo.getAttribute('aria-required')).toBe('true');
    expect(combo.getAttribute('aria-describedby')).toMatch(/message/);
    const hidden = container.querySelector('input[type=hidden]') as HTMLInputElement;
    expect([hidden.name, hidden.value]).toEqual(['city', 'tre']);
  });

  it('multiple: an array value in the options’ order; the list stays open', async () => {
    const user = userEvent.setup();
    const onchange = vi.fn();
    render(Select, { label: 'Cities', options: cities, multiple: true, value: [], onchange });
    await user.click(screen.getByRole('combobox', { name: 'Cities' }));
    await user.click(screen.getByRole('option', { name: 'Turku' }));
    await user.click(screen.getByRole('option', { name: 'Helsinki' }));
    expect(onchange).toHaveBeenLastCalledWith(['hel', 'tku']);
    expect(screen.getByRole('listbox').getAttribute('aria-multiselectable')).toBe('true');
    expect(screen.getByRole('option', { name: 'Helsinki' }).getAttribute('aria-selected')).toBe(
      'true'
    );
  });
});
