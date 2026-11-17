// The toast stack's state (code Notification plan C6, C7): a queue, at most
// MAX_VISIBLE shown, a timer per shown toast that pauses together, and a
// leaving step so the exit fade can run (C10). Toaster.svelte draws it;
// `toast()` and `dismissToast()` are the public API, callable from any code
// (Svelte or plain DOM) in the browser.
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
  /** Shown first, then queued, oldest first */
  items = $state<ToastItem[]>([]);
  #timers = new Map<string, Timer>();
  #paused = false;
  #next = 0;

  get visible() {
    return this.items.slice(0, MAX_VISIBLE);
  }

  add(options: ToastOptions): string {
    const status = options.status ?? 'info';
    const duration =
      options.duration ?? (status === 'info' || status === 'success' ? AUTO_HIDE_MS : 0);
    const id = `eds-toast-${++this.#next}`;
    this.items.push({ ...options, id, status, duration, leaving: false });
    this.#sync();
    return id;
  }

  /** Starts the exit; Toaster calls `remove` when the fade ends */
  dismiss(id: string) {
    const item = this.items.find((t) => t.id === id);
    if (!item || item.leaving) return;
    this.#stop(id);
    this.#timers.delete(id);
    item.leaving = true;
    setTimeout(() => this.remove(id), LEAVE_FALLBACK_MS);
  }

  remove(id: string) {
    const i = this.items.findIndex((t) => t.id === id);
    if (i < 0) return;
    this.items.splice(i, 1);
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
    this.items = [];
    this.#paused = false;
  }

  // A shown toast with a duration gets a timer once; queued ones wait
  #sync() {
    for (const t of this.visible) {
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
