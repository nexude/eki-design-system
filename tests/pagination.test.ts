// Pagination in the DOM (code Tabs and Pagination plan B1–B8). Look,
// heights and colours need real CSS: e2e/pagination.spec.ts.
import { render, screen } from '@testing-library/svelte';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import Pagination from '$lib/pagination/Pagination.svelte';
import { pageCells, range } from '$lib/pagination/pages';

describe('pageCells', () => {
  it('every page up to 7', () => {
    expect(pageCells(1, 1)).toEqual([1]);
    expect(pageCells(3, 7)).toEqual([1, 2, 3, 4, 5, 6, 7]);
  });
  it('first, last, the current ±1 and ellipses: always 7 cells', () => {
    expect(pageCells(1, 10)).toEqual([1, 2, 3, 4, 5, 'ellipsis', 10]);
    expect(pageCells(4, 10)).toEqual([1, 2, 3, 4, 5, 'ellipsis', 10]);
    expect(pageCells(5, 10)).toEqual([1, 'ellipsis', 4, 5, 6, 'ellipsis', 10]);
    expect(pageCells(7, 10)).toEqual([1, 'ellipsis', 6, 7, 8, 9, 10]);
    expect(pageCells(10, 10)).toEqual([1, 'ellipsis', 6, 7, 8, 9, 10]);
    for (let p = 1; p <= 30; p++) expect(pageCells(p, 30)).toHaveLength(7);
  });
  it('range: "21–30 of 100", the last page short', () => {
    expect(range(3, 10, 100)).toBe('21–30 of 100');
    expect(range(4, 30, 100)).toBe('91–100 of 100');
    expect(range(1, 10, 0)).toBe('0 of 0');
  });
});

describe('Pagination', () => {
  it('Pages: a labelled nav, the current page aria-current, arrows disabled at the ends', async () => {
    const onchange = vi.fn();
    render(Pagination, { pages: 10, page: 1, onchange });
    expect(screen.getByRole('navigation', { name: 'Pagination' })).toBeTruthy();
    const first = screen.getByRole('button', { name: 'Page 1' });
    expect(first.getAttribute('aria-current')).toBe('page');
    expect(
      (screen.getByRole('button', { name: 'Previous page' }) as HTMLButtonElement).disabled
    ).toBe(true);
    await userEvent.click(screen.getByRole('button', { name: 'Next page' }));
    expect(onchange).toHaveBeenLastCalledWith(2);
    expect(screen.getByRole('button', { name: 'Page 2' }).getAttribute('aria-current')).toBe(
      'page'
    );
    await userEvent.click(screen.getByRole('button', { name: 'Page 10' }));
    expect((screen.getByRole('button', { name: 'Next page' }) as HTMLButtonElement).disabled).toBe(
      true
    );
  });

  it('href: pages and arrows are links', () => {
    render(Pagination, { pages: 3, page: 2, href: (p: number) => `?page=${p}` });
    expect(screen.getByRole('link', { name: 'Page 3' }).getAttribute('href')).toBe('?page=3');
    expect(screen.getByRole('link', { name: 'Next page' }).getAttribute('href')).toBe('?page=3');
    expect(screen.getByRole('link', { name: 'Page 2' }).getAttribute('aria-current')).toBe('page');
  });

  it('Count: the range; the page size Select keeps the first item in view', async () => {
    const { container } = render(Pagination, {
      type: 'count',
      items: 100,
      page: 3,
      pageSizes: [10, 25, 50]
    });
    expect(container.querySelector('.eds-pagination__readout')!.textContent).toBe('21–30 of 100');
    await userEvent.click(screen.getByRole('combobox', { name: 'Items per page' }));
    await userEvent.click(screen.getByRole('option', { name: '25' }));
    expect(container.querySelector('.eds-pagination__readout')!.textContent).toBe('1–25 of 100');
  });

  it('Compact: "Page 3 of 10"; a stepper without pages calls onprevious / onnext', async () => {
    const { unmount } = render(Pagination, { type: 'compact', pages: 10, page: 3 });
    expect(screen.getByText('Page 3 of 10')).toBeTruthy();
    expect(screen.queryByRole('button', { name: 'First page' })).toBeNull();
    unmount();
    const onprevious = vi.fn();
    const onnext = vi.fn();
    render(Pagination, { type: 'compact', readout: '2026', onprevious, onnext });
    expect(screen.getByText('2026')).toBeTruthy();
    await userEvent.click(screen.getByRole('button', { name: 'Previous page' }));
    await userEvent.click(screen.getByRole('button', { name: 'Next page' }));
    expect(onprevious).toHaveBeenCalledOnce();
    expect(onnext).toHaveBeenCalledOnce();
  });

  it('Input: first / last on; typing a page commits on Enter, clamped', async () => {
    const onchange = vi.fn();
    render(Pagination, { type: 'input', pages: 10, page: 3, onchange });
    expect(screen.getByRole('button', { name: 'First page' })).toBeTruthy();
    const input = screen.getByRole('textbox', { name: 'Page' }) as HTMLInputElement;
    expect(input.value).toBe('3');
    await userEvent.clear(input);
    await userEvent.type(input, '42{Enter}');
    expect(onchange).toHaveBeenLastCalledWith(10);
    expect(input.value).toBe('10');
    await userEvent.clear(input);
    await userEvent.type(input, 'x{Enter}');
    expect(input.value).toBe('10');
  });

  it('Dots: "Slide n" buttons, the current one aria-current', async () => {
    render(Pagination, { type: 'dots', pages: 5, page: 3 });
    expect(screen.getByRole('button', { name: 'Slide 3' }).getAttribute('aria-current')).toBe(
      'true'
    );
    await userEvent.click(screen.getByRole('button', { name: 'Next slide' }));
    expect(screen.getByRole('button', { name: 'Slide 4' }).getAttribute('aria-current')).toBe(
      'true'
    );
  });
});
