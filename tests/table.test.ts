// Table through the DOM (Table plan C1–C9): the semantics, sorting,
// selection, row links, the cell kinds and the states. The look, the sticky
// parts and the hover are in e2e/table.spec.ts.
import { describe, expect, it, vi } from 'vitest';
import { render, screen, within } from '@testing-library/svelte';
import userEvent from '@testing-library/user-event';
import Harness from './TableHarness.svelte';
import type { TableColumn } from '../src/lib/table/types.js';

type Row = { id: string; name: string; words: number; type: string; due?: string };
const rows: Row[] = [
  { id: 'a', name: 'Aurora', words: 1840, type: 'Note', due: 'Fri' },
  { id: 'b', name: 'Borealis', words: 420, type: 'Project' },
  { id: 'c', name: 'Corona', words: 96, type: '' }
];
const columns: TableColumn<Row>[] = [
  { key: 'name', label: 'Name', kind: 'lead', sortable: true, secondary: (r) => r.type },
  { key: 'type', label: 'Type', kind: 'tag', width: 120 },
  { key: 'words', label: 'Words', kind: 'number', sortable: true, width: '10%' },
  { key: 'due', label: 'Due', kind: 'custom' },
  { key: 'actions', label: 'Actions', kind: 'actions' }
];
const table = () => screen.getByRole('table');
const bodyRows = () => within(table()).getAllByRole('row').slice(1);
// The harness's <output> is a status too
const block = () => document.querySelector<HTMLElement>('.eds-table__state')!;
const selectedKeys = () => screen.getByTestId('selected').textContent;

describe('Table', () => {
  it('a native table named by its caption, with column and row headers', () => {
    const { container } = render(Harness, { columns, rows });
    expect(screen.getByRole('table', { name: 'Pages' })).toBeTruthy();
    expect(container.querySelector('caption')!.hasAttribute('data-hidden')).toBe(true);
    const headers = screen.getAllByRole('columnheader');
    expect(headers.map((h) => h.textContent?.trim())).toEqual([
      'Name',
      'Type',
      'Words',
      'Due',
      'Actions'
    ]);
    expect(headers.every((h) => h.getAttribute('scope') === 'col')).toBe(true);
    const names = screen.getAllByRole('rowheader');
    expect(names).toHaveLength(3);
    expect(names[0].getAttribute('scope')).toBe('row');
    expect(names[0].textContent).toContain('Aurora');
    expect(container.querySelector('.eds-table')!.getAttribute('data-size')).toBe('m');
  });

  it('widths go to the columns; numbers and actions align to the end', () => {
    const { container } = render(Harness, { columns, rows });
    const cols = [...container.querySelectorAll('col')];
    expect(cols.map((c) => c.style.width)).toEqual(['', '120px', '10%', '', '']);
    expect(cols.map((c) => c.dataset.kind)).toEqual(['lead', 'tag', 'number', 'custom', 'actions']);
    const cells = bodyRows()[0].querySelectorAll<HTMLElement>('.eds-table__cell');
    expect([...cells].map((c) => c.dataset.align)).toEqual([
      'start',
      'start',
      'end',
      'start',
      'end'
    ]);
  });

  it('the cell kinds: secondary values, tags, the custom and actions snippets', async () => {
    const onaction = vi.fn();
    render(Harness, { columns, rows, onaction });
    const [first, , third] = bodyRows();
    const value = first.querySelector('.eds-table__value')!;
    expect(value.textContent).toBe('Aurora');
    // No native title: cut-off text gets the overflow tooltip (code Tooltip plan C9)
    expect(value.hasAttribute('title')).toBe(false);
    expect(first.querySelector('.eds-table__secondary')!.textContent).toBe('Note');
    expect(first.querySelector('[data-kind="tag"] .eds-tag')!.textContent).toContain('Note');
    // An empty tag value draws nothing, an empty secondary value nothing
    expect(third.querySelector('[data-kind="tag"]')!.children).toHaveLength(0);
    expect(third.querySelector('.eds-table__secondary')).toBeNull();
    expect(within(first).getByTestId('custom').textContent).toBe('Due: Fri');
    await userEvent.setup().click(screen.getByRole('button', { name: 'Open Borealis' }));
    expect(onaction).toHaveBeenCalledWith(rows[1]);
  });

  it('S draws tags as plain labels', () => {
    const { container } = render(Harness, { columns, rows, size: 's' });
    expect(container.querySelector('.eds-tag')).toBeNull();
    expect(container.querySelector('[data-kind="tag"] .eds-table__label')!.textContent).toBe(
      'Note'
    );
  });

  it('sorting is controlled: aria-sort on the sorted column, onsort with the next direction', async () => {
    const user = userEvent.setup();
    const onsort = vi.fn();
    const { rerender } = render(Harness, {
      columns,
      rows,
      sort: { key: 'words', direction: 'ascending' },
      onsort
    });
    const words = screen.getByRole('columnheader', { name: 'Words' });
    expect(words.getAttribute('aria-sort')).toBe('ascending');
    expect(screen.getByRole('columnheader', { name: 'Name' }).hasAttribute('aria-sort')).toBe(
      false
    );
    // Not sortable: no button
    const type = screen.getByRole('columnheader', { name: 'Type' });
    expect(within(type).queryByRole('button')).toBeNull();
    await user.click(within(words).getByRole('button'));
    expect(onsort).toHaveBeenLastCalledWith({ key: 'words', direction: 'descending' });
    await user.click(screen.getByRole('button', { name: 'Name' }));
    expect(onsort).toHaveBeenLastCalledWith({ key: 'name', direction: 'ascending' });
    // The Table never reorders the rows itself
    expect(bodyRows().map((r) => r.querySelector('.eds-table__value')!.textContent)).toEqual([
      'Aurora',
      'Borealis',
      'Corona'
    ]);
    await rerender({ columns, rows, sort: { key: 'words', direction: 'descending' }, onsort });
    expect(words.getAttribute('aria-sort')).toBe('descending');
  });

  it('rowHref links the lead cell, one link per row', () => {
    render(Harness, { columns, rows, rowHref: (r: Row) => (r.id === 'c' ? null : `/p/${r.id}`) });
    const links = screen.getAllByRole('link');
    expect(links.map((l) => l.getAttribute('href'))).toEqual(['/p/a', '/p/b']);
    expect(links[0].closest('th')).toBe(screen.getAllByRole('rowheader')[0]);
    expect(bodyRows().map((r) => r.hasAttribute('data-link'))).toEqual([true, true, false]);
  });

  it('selection: row checkboxes named by the row, select-all with indeterminate', async () => {
    const user = userEvent.setup();
    render(Harness, { columns, rows, selectable: true, selected: ['b'] });
    const all = screen.getByRole('checkbox', { name: 'Select all' }) as HTMLInputElement;
    const b = screen.getByRole('checkbox', { name: 'Select Borealis' }) as HTMLInputElement;
    expect(b.checked).toBe(true);
    expect(all.indeterminate).toBe(true);
    expect(bodyRows().map((r) => r.hasAttribute('data-selected'))).toEqual([false, true, false]);

    await user.click(screen.getByRole('checkbox', { name: 'Select Aurora' }));
    expect(selectedKeys()).toBe('b,a');
    await user.click(all);
    expect(selectedKeys()).toBe('b,a,c');
    expect(all.checked).toBe(true);
    expect(all.indeterminate).toBe(false);
    await user.click(all);
    expect(selectedKeys()).toBe('');
    expect(bodyRows().some((r) => r.hasAttribute('data-selected'))).toBe(false);
  });

  it('select-all keeps the keys of rows that aren’t shown', async () => {
    const user = userEvent.setup();
    render(Harness, { columns, rows, selectable: true, selected: ['x', 'a', 'b', 'c'] });
    await user.click(screen.getByRole('checkbox', { name: 'Select all' }));
    expect(selectedKeys()).toBe('x');
  });

  it('states replace the rows with a status block; Error has Retry', async () => {
    const onretry = vi.fn();
    const { rerender } = render(Harness, { columns, rows, status: 'loading' });
    expect(table().getAttribute('aria-busy')).toBe('true');
    const more = () => table().querySelector('.eds-table__load-status')!;
    expect(more().getAttribute('role')).toBe('status');
    expect(more().textContent).toContain('Loading…');
    expect(screen.queryAllByRole('rowheader')).toHaveLength(0);
    expect(more().closest('td')!.getAttribute('colspan')).toBe('5');

    await rerender({ columns, rows, status: 'empty', messages: { empty: 'No pages' } });
    expect(block().getAttribute('role')).toBe('status');
    expect(block().textContent).toContain('No pages');
    expect(screen.queryByRole('button', { name: 'Retry' })).toBeNull();

    await rerender({ columns, rows, status: 'error', onretry, selectable: true });
    expect(block().closest('td')!.getAttribute('colspan')).toBe('6');
    await userEvent.setup().click(screen.getByRole('button', { name: 'Retry' }));
    expect(onretry).toHaveBeenCalledOnce();
  });

  it('column rules, the sticky first column and a visible caption are opt-in', () => {
    const { container } = render(Harness, {
      columns,
      rows,
      columnRules: true,
      stickyFirstColumn: true,
      showCaption: true,
      maxHeight: 320
    });
    const wrap = container.querySelector<HTMLElement>('.eds-table')!;
    expect(wrap.hasAttribute('data-rules')).toBe(true);
    expect(wrap.hasAttribute('data-sticky')).toBe(true);
    expect(wrap.style.maxHeight).toBe('320px');
    expect(container.querySelector('caption')!.hasAttribute('data-hidden')).toBe(false);
    expect(screen.getAllByRole('rowheader')[0].hasAttribute('data-sticky')).toBe(true);
  });

  it('scrolls sideways only, unless it has a max height or says otherwise (scroll plan T1)', () => {
    const wrap = (props: Record<string, unknown>) => {
      const { container, unmount } = render(Harness, { columns, rows, ...props });
      const el = container.querySelector<HTMLElement>('.eds-table')!;
      const result = [el.dataset.scroll, el.classList.contains('eds-scroll')];
      unmount();
      return result;
    };
    expect(wrap({})).toEqual(['x', true]);
    expect(wrap({ maxHeight: 320 })).toEqual(['both', true]);
    expect(wrap({ scroll: 'both' })).toEqual(['both', true]);
    expect(wrap({ maxHeight: 320, scroll: 'x' })).toEqual(['x', true]);
    // Nothing to scroll: no scrollbar styles either
    expect(wrap({ scroll: 'none' })).toEqual(['none', false]);
  });
});
