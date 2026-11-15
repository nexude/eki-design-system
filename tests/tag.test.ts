// Tag, IconTag and Choice in the DOM (code Tag plan T3, T4, T9, T10, T12).
// Look, sizes, hover, widths and the hit area need real CSS: e2e/tag.spec.ts.
import { render, screen } from '@testing-library/svelte';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import Tag from '$lib/tag/Tag.svelte';
import IconTag from '$lib/tag/IconTag.svelte';
import Choice from '$lib/tag/Choice.svelte';
import check from '$lib/icons/check.js';
import layoutGrid from '$lib/icons/layout-grid.js';
import layoutList from '$lib/icons/layout-list.js';
import map from '$lib/icons/map.js';
import alertTriangle from '$lib/icons/alert-triangle.js';
import circleCheck from '$lib/icons/circle-check.js';
import { innerMarkup } from '$lib/icon/markup.js';
import type { EdsIcon } from '$lib/icon/types.js';

// Icons carry no name, so compare each drawn <svg> with the module's markup
const normalised = (icon: EdsIcon) => {
  const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  svg.innerHTML = innerMarkup(icon);
  return svg.innerHTML;
};
const drawn = (el: Element) => [...el.querySelectorAll('svg.eds-icon')].map((s) => s.innerHTML);

describe('Tag', () => {
  it('is a static span, Informative and S by default (T1, T2)', () => {
    const { container } = render(Tag, { label: 'Gym' });
    const t = container.querySelector('.eds-tag') as HTMLElement;
    expect(t.tagName).toBe('SPAN');
    expect(t.dataset).toMatchObject({ variant: 'informative', size: 's' });
    expect(t.textContent?.trim()).toBe('Gym');
  });

  it('status shows its fixed icon in place of the start icon', () => {
    const { container } = render(Tag, { label: 'At risk', status: 'warning', startIcon: check });
    const t = container.querySelector('.eds-tag') as HTMLElement;
    expect(t.dataset.status).toBe('warning');
    expect(drawn(t)).toEqual([normalised(alertTriangle)]);
  });

  it('status is ignored on other variants', () => {
    render(Tag, { label: 'Go', variant: 'selectable', status: 'danger' });
    expect(screen.getByRole('button').hasAttribute('data-status')).toBe(false);
  });

  it('link: an <a> with its href; disabled drops it', () => {
    const { unmount } = render(Tag, { label: 'Open', variant: 'link', href: '/x' });
    expect(screen.getByRole('link', { name: 'Open' }).getAttribute('href')).toBe('/x');
    unmount();
    render(Tag, { label: 'Open', variant: 'link', href: '/x', disabled: true });
    const off = screen.getByRole('link', { name: 'Open' });
    expect(off.hasAttribute('href')).toBe(false);
    expect(off.getAttribute('aria-disabled')).toBe('true');
  });

  it('selectable: a toggle button with aria-pressed that flips on click (T4)', async () => {
    const onclick = vi.fn();
    render(Tag, { label: 'Cardio', variant: 'selectable', onclick });
    const b = screen.getByRole('button', { name: 'Cardio' });
    expect(b.getAttribute('type')).toBe('button');
    expect(b.getAttribute('aria-pressed')).toBe('false');
    await userEvent.click(b);
    expect(b.getAttribute('aria-pressed')).toBe('true');
    expect(b.hasAttribute('data-selected')).toBe(true);
    expect(onclick).toHaveBeenCalledOnce();
  });

  it('selectable carries the hidden Bold copy of its label (T5)', () => {
    render(Tag, { label: 'Cardio', variant: 'selectable' });
    const label = screen.getByRole('button').querySelector('.eds-tag__label')!;
    expect(label.getAttribute('data-label')).toBe('Cardio');
  });

  it('selectable + href: the current page link (aria-current), not a toggle', async () => {
    render(Tag, { label: 'Journal', variant: 'selectable', href: '/journal', isSelected: true });
    const a = screen.getByRole('link', { name: 'Journal' });
    expect(a.getAttribute('aria-current')).toBe('page');
    expect(a.hasAttribute('aria-pressed')).toBe(false);
  });

  it('disabled selectable: native disabled, no toggle', async () => {
    render(Tag, { label: 'Cardio', variant: 'selectable', disabled: true });
    const b = screen.getByRole('button') as HTMLButtonElement;
    expect(b.disabled).toBe(true);
    await userEvent.click(b);
    expect(b.getAttribute('aria-pressed')).toBe('false');
  });

  it('removable: a "Remove <label>" IconButton that calls onremove; none when disabled (T12)', async () => {
    const onremove = vi.fn();
    const { unmount } = render(Tag, { label: 'React', variant: 'removable', onremove });
    await userEvent.click(screen.getByRole('button', { name: 'Remove React' }));
    expect(onremove).toHaveBeenCalledOnce();
    unmount();
    render(Tag, { label: 'React', variant: 'removable', onremove, disabled: true });
    expect(screen.queryByRole('button')).toBeNull();
  });
});

describe('IconTag', () => {
  it('is named by its label and draws only its icon', () => {
    render(IconTag, { label: 'Grid view', icon: layoutGrid, variant: 'selectable' });
    const b = screen.getByRole('button', { name: 'Grid view' });
    expect(b.classList.contains('eds-tag--icon')).toBe(true);
    expect(b.textContent?.trim()).toBe('');
    expect(drawn(b)).toEqual([normalised(layoutGrid)]);
  });

  it('informative: an image with a name; status replaces the icon', () => {
    render(IconTag, { label: 'Done', status: 'success' });
    const img = screen.getByRole('img', { name: 'Done' });
    expect(drawn(img)).toEqual([normalised(circleCheck)]);
  });

  it('navigation: href + isSelected gives aria-current (#26)', () => {
    render(IconTag, {
      label: 'Journal',
      icon: check,
      variant: 'selectable',
      href: '/journal',
      isSelected: true
    });
    expect(screen.getByRole('link', { name: 'Journal' }).getAttribute('aria-current')).toBe('page');
  });
});

describe('Choice', () => {
  const options = [
    { value: 'list', label: 'List', icon: layoutList },
    { value: 'grid', label: 'Grid', icon: layoutGrid, disabled: true },
    { value: 'map', label: 'Map', icon: map }
  ];

  it('is a named radiogroup of radios with one Tab stop on the checked item', () => {
    render(Choice, { label: 'View', options, value: 'map' });
    expect(screen.getByRole('radiogroup', { name: 'View' })).toBeTruthy();
    const radios = screen.getAllByRole('radio');
    expect(radios.map((r) => r.getAttribute('aria-checked'))).toEqual(['false', 'false', 'true']);
    expect(radios.map((r) => r.getAttribute('tabindex'))).toEqual(['-1', '-1', '0']);
  });

  it('with no value, the Tab stop is the first enabled item', () => {
    render(Choice, { label: 'View', options });
    expect(screen.getAllByRole('radio').map((r) => r.getAttribute('tabindex'))).toEqual([
      '0',
      '-1',
      '-1'
    ]);
  });

  it('a click selects and calls onchange', async () => {
    const onchange = vi.fn();
    render(Choice, { label: 'View', options, value: 'list', onchange });
    await userEvent.click(screen.getByRole('radio', { name: 'Map' }));
    expect(screen.getByRole('radio', { name: 'Map' }).getAttribute('aria-checked')).toBe('true');
    expect(onchange).toHaveBeenCalledWith('map');
  });

  it('arrows move focus and selection, skip disabled and wrap; Home / End (T10)', async () => {
    render(Choice, { label: 'View', options, value: 'list' });
    const [list, , mapItem] = screen.getAllByRole('radio');
    list.focus();
    await userEvent.keyboard('{ArrowRight}');
    expect(document.activeElement).toBe(mapItem);
    expect(mapItem.getAttribute('aria-checked')).toBe('true');
    await userEvent.keyboard('{ArrowRight}');
    expect(document.activeElement).toBe(list);
    await userEvent.keyboard('{ArrowLeft}');
    expect(document.activeElement).toBe(mapItem);
    await userEvent.keyboard('{Home}');
    expect(document.activeElement).toBe(list);
    await userEvent.keyboard('{End}');
    expect(document.activeElement).toBe(mapItem);
    expect(mapItem.getAttribute('aria-checked')).toBe('true');
  });

  it('iconOnly: items are IconTags named by their option labels', () => {
    render(Choice, { label: 'View', options, iconOnly: true });
    const map = screen.getByRole('radio', { name: 'Map' });
    expect(map.classList.contains('eds-tag--icon')).toBe(true);
    expect(map.textContent?.trim()).toBe('');
  });

  it('text items carry the Bold copy and their size', () => {
    render(Choice, { label: 'Day', options: [{ value: 'w', label: 'Work' }], size: 'm' });
    const r = screen.getByRole('radio', { name: 'Work' });
    expect(r.dataset.size).toBe('m');
    expect(r.querySelector('.eds-tag__label')!.getAttribute('data-label')).toBe('Work');
  });

  it('a disabled group disables every item', () => {
    render(Choice, { label: 'View', options, disabled: true });
    expect(screen.getAllByRole('radio').every((r) => (r as HTMLButtonElement).disabled)).toBe(true);
  });
});
