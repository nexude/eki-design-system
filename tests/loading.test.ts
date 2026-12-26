// Skeleton, LoadStatus, LoadRegion and the loading states of Card and Table
// in the DOM. Look, sizes and the pulse need real CSS: e2e/loading.spec.ts.
import { fireEvent, render, screen } from '@testing-library/svelte';
import { tick } from 'svelte';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import Card from '$lib/card/Card.svelte';
import LoadStatus from '$lib/load-region/LoadStatus.svelte';
import Skeleton from '$lib/skeleton/Skeleton.svelte';
import Table from '$lib/table/Table.svelte';
import Harness from './LoadRegionHarness.svelte';

describe('Skeleton', () => {
  it('is hidden from assistive tech and takes a size', () => {
    const { container } = render(Skeleton, { shape: 'text', width: 120, height: '50%' });
    const el = container.querySelector<HTMLElement>('.eds-skeleton')!;
    expect(el.getAttribute('aria-hidden')).toBe('true');
    expect(el.dataset.shape).toBe('text');
    expect(el.style.width).toBe('120px');
    expect(el.style.height).toBe('50%');
  });
});

describe('LoadStatus', () => {
  it('Loading, Slow with Retry, Ready as a button', async () => {
    const onretry = vi.fn();
    const onshow = vi.fn();
    const { container, rerender } = render(LoadStatus, {
      label: 'Loading notes…',
      onretry,
      onshow
    });
    expect(container.textContent?.trim()).toBe('Loading notes…');
    expect(screen.queryByRole('button')).toBeNull();
    await rerender({ status: 'slow' });
    expect(container.textContent).toContain('This is taking longer than usual.');
    await fireEvent.click(screen.getByRole('button', { name: 'Retry' }));
    expect(onretry).toHaveBeenCalledOnce();
    await rerender({ status: 'ready', label: 'Show 3 notes' });
    await fireEvent.click(screen.getByRole('button', { name: 'Show 3 notes' }));
    expect(onshow).toHaveBeenCalledOnce();
  });
});

describe('LoadRegion', () => {
  beforeEach(() => void vi.useFakeTimers());
  afterEach(() => void vi.useRealTimers());
  const base = {
    status: 'loading' as const,
    label: 'Loading notes…',
    errorText: 'Couldn’t load notes.',
    loadedText: '6 notes loaded'
  };
  const view = () => screen.getByTestId('view').textContent;
  const line = () => screen.getByTestId('line');
  const said = () => screen.getByTestId('region').querySelector('[role="status"]')!.textContent;
  const wait = async (ms: number) => {
    await vi.advanceTimersByTimeAsync(ms);
    await tick();
  };

  it('waits 300 ms, loads, and is slow after 10 seconds; says loading once', async () => {
    render(Harness, base);
    await tick();
    expect(view()).toBe('waiting true false');
    expect(said()).toBe('');
    await wait(299);
    expect(view()).toBe('waiting true false');
    await wait(1);
    expect(view()).toBe('loading true false');
    expect(said()).toBe('Loading notes…');
    await wait(9700);
    expect(view()).toBe('slow true false');
    expect(said()).toBe('Loading notes…');
  });

  it('a fast load draws and says nothing', async () => {
    const { rerender } = render(Harness, base);
    await wait(200);
    await rerender({ ...base, status: 'loaded' });
    expect(view()).toBe('loaded false false');
    expect(said()).toBe('');
    await wait(20_000);
    expect(view()).toBe('loaded false false');
  });

  it('says loaded after a load it announced', async () => {
    const { rerender } = render(Harness, base);
    await wait(500);
    await rerender({ ...base, status: 'loaded' });
    expect(said()).toBe('6 notes loaded');
  });

  it('Error: what failed and Retry, which answers at once', async () => {
    const onretry = vi.fn();
    const { rerender } = render(Harness, { ...base, onretry });
    await wait(100);
    await rerender({ ...base, onretry, status: 'error' });
    expect(view()).toBe('error false false');
    expect(said()).toBe('Couldn’t load notes.');
    await fireEvent.click(screen.getByRole('button', { name: 'Retry' }));
    expect(onretry).toHaveBeenCalledOnce();
    await rerender({ ...base, onretry, status: 'loading' });
    await wait(0);
    expect(view()).toBe('loading true false');
    expect(said()).toBe('Loading notes…');
  });

  it('Retry while slow restarts the clock and keeps focus in place', async () => {
    const onretry = vi.fn();
    render(Harness, { ...base, onretry });
    await wait(10_000);
    const button = screen.getByRole('button', { name: 'Retry' });
    button.focus();
    await fireEvent.click(button);
    await wait(0);
    expect(onretry).toHaveBeenCalledOnce();
    expect(view()).toBe('loading true false');
    expect(line().contains(document.activeElement)).toBe(true);
    await wait(10_000);
    expect(view()).toBe('slow true false');
  });

  it('a refresh keeps the old content: no skeletons, even after it fails', async () => {
    const { rerender } = render(Harness, { ...base, status: 'loaded' });
    await rerender({ ...base, status: 'loading' });
    await wait(300);
    expect(view()).toBe('loading false false');
    await rerender({ ...base, status: 'error' });
    await rerender({ ...base, status: 'loading' });
    await wait(300);
    expect(view()).toBe('loading false false');
  });

  it('late content waits for a click once the reader has scrolled', async () => {
    const onshow = vi.fn();
    const props = { ...base, showLabel: 'Show 2 notes', onshow };
    const { rerender } = render(Harness, props);
    await wait(500);
    await fireEvent.scroll(document);
    await rerender({ ...props, status: 'loaded' });
    expect(view()).toBe('ready false true');
    expect(said()).toBe('Show 2 notes');
    await fireEvent.click(screen.getByRole('button', { name: 'Show 2 notes' }));
    expect(onshow).toHaveBeenCalledOnce();
    expect(view()).toBe('loaded false false');
    expect(said()).toBe('6 notes loaded');
  });

  it('late content goes straight in when nothing was touched, or without showLabel', async () => {
    const props = { ...base, showLabel: 'Show 2 notes' };
    const first = render(Harness, props);
    await wait(500);
    await first.rerender({ ...props, status: 'loaded' });
    expect(view()).toBe('loaded false false');
    first.unmount();
    const second = render(Harness, base);
    await wait(500);
    await fireEvent.scroll(document);
    await second.rerender({ ...base, status: 'loaded' });
    expect(view()).toBe('loaded false false');
  });

  it('scrolling something elsewhere on the page does not count', async () => {
    const props = { ...base, showLabel: 'Show 2 notes' };
    const other = document.body.appendChild(document.createElement('div'));
    const { rerender } = render(Harness, props);
    await wait(500);
    await fireEvent.scroll(other);
    await rerender({ ...props, status: 'loaded' });
    expect(view()).toBe('loaded false false');
    other.remove();
  });
});

describe('Card isLoading', () => {
  it('is skeletons only, hidden from assistive tech, with the parts asked for', async () => {
    const { container, rerender } = render(Card, { isLoading: true, href: '#a' });
    const card = container.querySelector<HTMLElement>('.eds-card')!;
    expect(card.getAttribute('aria-hidden')).toBe('true');
    expect(card.dataset.interaction).toBe('static');
    expect(container.querySelector('a, h3')).toBeNull();
    expect(container.querySelectorAll('.eds-skeleton')).toHaveLength(4);
    await rerender({
      isLoading: true,
      skeleton: { media: true, start: true, description: false, lines: 0 }
    });
    expect(container.querySelectorAll('.eds-skeleton')).toHaveLength(3);
    await rerender({ isLoading: false, title: 'Aurora' });
    expect(screen.getByRole('link', { name: 'Aurora' })).toBeTruthy();
    expect(container.querySelector('.eds-skeleton')).toBeNull();
  });
});

describe('Table loading', () => {
  const columns = [
    { key: 'name', label: 'Name', kind: 'lead' as const, start: () => '📄' },
    { key: 'type', label: 'Type', kind: 'tag' as const }
  ];
  it('five hidden skeleton rows and a status row', async () => {
    const { container, rerender } = render(Table, {
      caption: 'Notes',
      columns,
      rows: [],
      status: 'loading',
      selectable: true
    });
    const rows = container.querySelectorAll('tbody tr[data-loading]');
    expect(rows).toHaveLength(5);
    expect(rows[0].getAttribute('aria-hidden')).toBe('true');
    // The checkbox, the icon, the name and the tag
    expect(rows[0].querySelectorAll('.eds-skeleton')).toHaveLength(4);
    expect(screen.getByRole('status').textContent?.trim()).toBe('Loading…');
    await rerender({ skeletonRows: 2, loadStatus: false });
    expect(container.querySelectorAll('tbody tr')).toHaveLength(2);
    expect(screen.queryByRole('status')).toBeNull();
  });
  it('loadStatus under the rows while more is coming', async () => {
    const onretry = vi.fn();
    const props = { caption: 'Notes', columns, rows: [{ id: '1', name: 'Aurora', type: 'Note' }] };
    const { rerender } = render(Table, props);
    expect(screen.queryByRole('status')).toBeNull();
    await rerender({ loadStatus: { status: 'slow', label: 'Loading shared notes…', onretry } });
    expect(screen.getByText('Aurora')).toBeTruthy();
    expect(screen.getByRole('status').textContent).toContain('Loading shared notes…');
    await fireEvent.click(screen.getByRole('button', { name: 'Retry' }));
    expect(onretry).toHaveBeenCalledOnce();
  });
});
