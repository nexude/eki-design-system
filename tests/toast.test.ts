// The toast stack's rules (code Notification plan C6, C7): timing per status,
// duration, the queue of 5, pause and resume, dismiss and the exit step.
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import {
  AUTO_HIDE_MS,
  MAX_VISIBLE,
  dismissToast,
  toast,
  toasts
} from '../src/lib/notification/toast.svelte.js';

beforeEach(() => vi.useFakeTimers());
afterEach(() => {
  toasts.clear();
  vi.useRealTimers();
});

const leaving = (id: string) => toasts.items.find((t) => t.id === id)?.leaving;

describe('timing', () => {
  it('Info and Success hide after 5 s; Warning and Danger stay', () => {
    const info = toast({ text: 'Saved' });
    const success = toast({ status: 'success', text: 'Done' });
    const warning = toast({ status: 'warning', text: 'Careful' });
    const danger = toast({ status: 'danger', text: 'Failed' });
    vi.advanceTimersByTime(AUTO_HIDE_MS - 1);
    expect(leaving(info)).toBe(false);
    vi.advanceTimersByTime(1);
    expect(leaving(info)).toBe(true);
    expect(leaving(success)).toBe(true);
    vi.advanceTimersByTime(60_000);
    expect(leaving(warning)).toBe(false);
    expect(leaving(danger)).toBe(false);
  });

  it('duration overrides it; 0 stays', () => {
    const quick = toast({ status: 'danger', text: 'x', duration: 1000 });
    const stays = toast({ text: 'y', duration: 0 });
    vi.advanceTimersByTime(1000);
    expect(leaving(quick)).toBe(true);
    vi.advanceTimersByTime(60_000);
    expect(leaving(stays)).toBe(false);
  });

  it('pause keeps the time left; resume finishes it', () => {
    const id = toast({ text: 'Saved' });
    vi.advanceTimersByTime(3000);
    toasts.pause();
    vi.advanceTimersByTime(60_000);
    expect(leaving(id)).toBe(false);
    toasts.resume();
    vi.advanceTimersByTime(1999);
    expect(leaving(id)).toBe(false);
    vi.advanceTimersByTime(1);
    expect(leaving(id)).toBe(true);
  });
});

describe('the stack', () => {
  it(`shows at most ${MAX_VISIBLE}; the rest wait and their timers start when shown`, () => {
    const ids = Array.from({ length: 7 }, (_, i) => toast({ text: `t${i}`, duration: 0 }));
    expect(toasts.visible.map((t) => t.id)).toEqual(ids.slice(0, MAX_VISIBLE));
    const late = toast({ text: 'late' });
    vi.advanceTimersByTime(AUTO_HIDE_MS * 2);
    expect(leaving(late)).toBe(false);
    for (const id of ids.slice(0, 3)) toasts.remove(id);
    expect(toasts.visible.map((t) => t.id)).toContain(late);
    vi.advanceTimersByTime(AUTO_HIDE_MS);
    expect(leaving(late)).toBe(true);
  });

  it('dismiss marks it leaving, then it is removed (fallback without an animation)', () => {
    const id = toast({ status: 'warning', text: 'x' });
    dismissToast(id);
    expect(leaving(id)).toBe(true);
    expect(toasts.items).toHaveLength(1);
    vi.advanceTimersByTime(1000);
    expect(toasts.items).toHaveLength(0);
  });

  it('returns unique ids and keeps the options', () => {
    const a = toast({
      title: 'Moved',
      text: 'To Inbox',
      action: { label: 'Open', href: '/inbox' }
    });
    const b = toast({ text: 'Again' });
    expect(a).not.toBe(b);
    expect(toasts.items[0]).toMatchObject({
      title: 'Moved',
      text: 'To Inbox',
      status: 'info',
      duration: AUTO_HIDE_MS
    });
  });
});
