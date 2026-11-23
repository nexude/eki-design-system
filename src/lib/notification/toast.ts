// The toast stack's state (code Notification plan C6, C7): a queue, at most
// MAX_VISIBLE shown, a timer per shown toast that pauses together, and a
// leaving step so the exit fade can run (C10). Toaster.svelte draws it;
// `toast()` and `dismissToast()` are the public API, callable from any code
// (Svelte or plain DOM) in the browser.
//
// Plain TypeScript, no runes (#60): '@nexude/eds/dom' exports it, and that
// entry must load without the Svelte compiler. `createSubscriber` makes
// reads reactive inside Svelte; every change makes a new array and new item
// objects, so a keyed {#each} sees it.
import { createSubscriber } from 'svelte/reactivity';
import type { NotificationStatus, ToastOptions } from './types.js';

export const MAX_VISIBLE = 5;
export const AUTO_HIDE_MS = 5000;
// If the exit animation never reports its end (animations off), remove anyway
const LEAVE_FALLBACK_MS = 1000;

export type ToastItem = Omit<ToastOptions, 'status' | 'duration'> & {
  id: string;
  status: NotificationStatus;
  duration: number;
  leaving: boolean;
};

type Timer = { remaining: number; startedAt: number; handle?: ReturnType<typeof setTimeout> };

class ToastStore {
  #items: ToastItem[] = [];
  #notify: (() => void) | undefined;
  #subscribe = createSubscriber((update) => {
    this.#notify = update;
    return () => (this.#notify = undefined);
  });
  #timers = new Map<string, Timer>();
  #paused = false;
  #next = 0;

  /** Shown first, then queued, oldest first */
  get items(): readonly ToastItem[] {
    this.#subscribe();
    return this.#items;
  }

  get visible() {
    return this.items.slice(0, MAX_VISIBLE);
  }

  #set(items: ToastItem[]) {
    this.#items = items;
    this.#notify?.();
  }

  add(options: ToastOptions): string {
    const status = options.status ?? 'info';
    const duration =
      options.duration ?? (status === 'info' || status === 'success' ? AUTO_HIDE_MS : 0);
    const id = `eds-toast-${++this.#next}`;
    this.#set([...this.#items, { ...options, id, status, duration, leaving: false }]);
    this.#sync();
    return id;
  }

  /** Starts the exit; Toaster calls `remove` when the fade ends */
  dismiss(id: string) {
    const item = this.#items.find((t) => t.id === id);
    if (!item || item.leaving) return;
    this.#stop(id);
    this.#timers.delete(id);
    this.#set(this.#items.map((t) => (t.id === id ? { ...t, leaving: true } : t)));
    setTimeout(() => this.remove(id), LEAVE_FALLBACK_MS);
  }

  remove(id: string) {
    if (!this.#items.some((t) => t.id === id)) return;
    this.#set(this.#items.filter((t) => t.id !== id));
    this.#timers.delete(id);
    this.#sync();
  }

  /** Hover or focus in the stack pauses every timer (C6) */
  pause() {
    if (this.#paused) return;
    this.#paused = true;
    const now = Date.now();
    for (const [id, t] of this.#timers) {
      this.#stop(id);
      t.remaining = Math.max(0, t.remaining - (now - t.startedAt));
    }
  }

  resume() {
    if (!this.#paused) return;
    this.#paused = false;
    for (const id of this.#timers.keys()) this.#start(id);
  }

  /** Tests and page changes: drop everything at once */
  clear() {
    for (const id of this.#timers.keys()) this.#stop(id);
    this.#timers.clear();
    this.#set([]);
    this.#paused = false;
  }

  // A shown toast with a duration gets a timer once; queued ones wait
  #sync() {
    for (const t of this.#items.slice(0, MAX_VISIBLE)) {
      if (t.leaving || t.duration <= 0 || this.#timers.has(t.id)) continue;
      this.#timers.set(t.id, { remaining: t.duration, startedAt: Date.now() });
      if (!this.#paused) this.#start(t.id);
    }
  }

  #start(id: string) {
    const t = this.#timers.get(id);
    if (!t) return;
    t.startedAt = Date.now();
    t.handle = setTimeout(() => this.dismiss(id), t.remaining);
  }

  #stop(id: string) {
    const t = this.#timers.get(id);
    if (t?.handle) clearTimeout(t.handle);
    if (t) t.handle = undefined;
  }
}

/** The one stack; Toaster draws it */
export const toasts = new ToastStore();

/** Shows a toast and returns its id. Needs a <Toaster /> on the page */
export function toast(options: ToastOptions): string {
  return toasts.add(options);
}

/** Hides a toast (with its exit fade) */
export function dismissToast(id: string) {
  toasts.dismiss(id);
}
