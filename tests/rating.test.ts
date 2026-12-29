// RatingInput in the DOM (#115). The pointer, the arrow keys and the look need
// a real browser: e2e/rating.spec.ts.
import { fireEvent, render, screen } from '@testing-library/svelte';
import { describe, expect, it, vi } from 'vitest';
import RatingInput from '../src/lib/rating/RatingInput.svelte';
import { ratingAt, starFill, toStep } from '../src/lib/rating/rating.js';

const slider = () => screen.getByRole('slider') as HTMLInputElement;
const fills = () =>
  [...document.querySelectorAll<SVGElement>('.eds-rating__star')].map((s) => s.dataset.fill);

describe('rating rules', () => {
  it('each star has two zones: a half star, then a full one', () => {
    expect([0, 0.05, 0.1, 0.19, 0.2, 0.85, 0.95].map(ratingAt)).toEqual([
      0.5, 0.5, 1, 1, 1.5, 4.5, 5
    ]);
  });
  it('outside the row it is the nearest end', () => {
    expect([-3, 1, 7].map(ratingAt)).toEqual([0.5, 5, 5]);
  });
  it('a value between the steps goes to the nearest half', () => {
    expect([0, 0.2, 3.74, 4.3, 4.75].map(toStep)).toEqual([0, 0, 3.5, 4.5, 5]);
  });
  it('a star is full, half or empty', () => {
    expect([1, 2, 3, 4, 5].map((n) => starFill(n, 3.5))).toEqual([
      'full',
      'full',
      'full',
      'half',
      'empty'
    ]);
  });
});

describe('RatingInput', () => {
  it('is one slider named by its label, with the value as text', () => {
    render(RatingInput, { label: 'Your rating', value: 3.5 });
    expect(screen.getByRole('slider', { name: 'Your rating' })).toBe(slider());
    expect(slider().value).toBe('3.5');
    expect(slider().getAttribute('aria-valuetext')).toBe('3.5 out of 5');
    expect(fills()).toEqual(['full', 'full', 'full', 'half', 'empty']);
  });

  it('no rating: empty stars, its own text, and nothing to submit', async () => {
    const { rerender } = render(RatingInput, { label: 'Your rating', name: 'stars' });
    expect(slider().getAttribute('aria-valuetext')).toBe('No rating');
    expect(fills()).toEqual(Array(5).fill('empty'));
    expect(slider().hasAttribute('name')).toBe(false);
    await rerender({ value: 2 });
    expect(slider().name).toBe('stars');
  });

  it('the native input event sets the value', async () => {
    const oninput = vi.fn();
    render(RatingInput, { label: 'Your rating', oninput });
    await fireEvent.input(slider(), { target: { value: '4.5' } });
    expect(fills()).toEqual(['full', 'full', 'full', 'full', 'half']);
    expect(oninput).toHaveBeenCalledOnce();
  });

  it('Home goes to half a star; Delete and Backspace clear', async () => {
    const onchange = vi.fn();
    render(RatingInput, { label: 'Your rating', value: 3, onchange });
    await fireEvent.keyDown(slider(), { key: 'Home' });
    expect(slider().getAttribute('aria-valuetext')).toBe('0.5 out of 5');
    await fireEvent.keyDown(slider(), { key: 'Delete' });
    expect(slider().getAttribute('aria-valuetext')).toBe('No rating');
    await fireEvent.keyDown(slider(), { key: 'Backspace' });
    expect(onchange).toHaveBeenCalledTimes(2);
  });

  it('valueText replaces the English text', () => {
    render(RatingInput, {
      label: 'Arvio',
      value: 3.5,
      valueText: (v: number | null) => (v === null ? 'Ei arviota' : `${v}/5 tähteä`)
    });
    expect(slider().getAttribute('aria-valuetext')).toBe('3.5/5 tähteä');
  });

  it('the error and the description are linked; required shows the *', () => {
    render(RatingInput, {
      label: 'Your rating',
      required: true,
      error: 'Select a rating.',
      description: 'You can change this later.'
    });
    expect(slider().getAttribute('aria-invalid')).toBe('true');
    const ids = slider().getAttribute('aria-describedby')!.split(' ');
    expect(ids.map((id) => document.getElementById(id)?.textContent?.trim())).toEqual([
      'Select a rating.',
      'You can change this later.'
    ]);
    expect(screen.getByText('*').getAttribute('aria-hidden')).toBe('true');
  });
});

describe('RatingInput readOnly', () => {
  const image = () => screen.getByRole('img');

  it('is one image named by the label and the value, not an input', () => {
    const { container } = render(RatingInput, {
      label: 'Rating',
      value: 3.5,
      readOnly: true,
      required: true,
      error: 'Select a rating.',
      description: 'You can change this later.'
    });
    expect(image().getAttribute('aria-label')).toBe('Rating: 3.5 out of 5');
    expect(screen.queryByRole('slider')).toBeNull();
    expect(container.querySelector('input, label, [tabindex]')).toBeNull();
    expect(screen.getByText('Rating').getAttribute('aria-hidden')).toBe('true');
    expect(container.textContent?.trim()).toBe('Rating');
    expect(fills()).toEqual(['full', 'full', 'full', 'half', 'empty']);
  });

  it('draws the nearest half star and says the value itself', () => {
    render(RatingInput, { label: 'Average', value: 4.3, readOnly: true });
    expect(image().getAttribute('aria-label')).toBe('Average: 4.3 out of 5');
    expect(fills()).toEqual(['full', 'full', 'full', 'full', 'half']);
  });

  it('no rating has its own text', () => {
    render(RatingInput, { label: 'Rating', readOnly: true });
    expect(image().getAttribute('aria-label')).toBe('Rating: No rating');
    expect(fills()).toEqual(Array(5).fill('empty'));
  });

  it('without its label it is only the stars, with class and attributes on them', () => {
    const { container } = render(RatingInput, {
      label: 'Rating',
      hasLabel: false,
      value: 2,
      readOnly: true,
      class: 'mine',
      title: 'Two'
    });
    expect(container.querySelector('.eds-field')).toBeNull();
    expect(container.textContent?.trim()).toBe('');
    expect(image().classList.contains('mine')).toBe(true);
    expect(image().title).toBe('Two');
  });
});
