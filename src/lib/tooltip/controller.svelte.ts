// The behaviour behind every EDS tooltip (code Tooltip plan C3–C5, C8):
// Tooltip, Toggletip, the label tooltip on IconButton / IconTag and the
// overflow tooltips inside ListItem, Table, Select, Menu and FileInput.
// One controller can serve many triggers (a table's cells): `text` and
// `measure` are read from the trigger that opened it.
import type { TooltipPlacement } from './place.js';

/** Hover opens after this long; keyboard focus opens at once (C4) */
export const DELAY = 500;
/** Within this long of one closing, the next opens at once (C4) */
export const WARM = 300;
/** Leaving the trigger closes after this long, so the pointer can reach the bubble */
export const GRACE = 100;

/**
 * description: the trigger points at the bubble with aria-describedby.
 * label: the text repeats the trigger's accessible name, so the bubble is
 * aria-hidden. Overflow tooltips are aria-hidden too: the text is in the page.
 */
export type TooltipKind = 'description' | 'label';

export type TooltipOptions = {
  text: (anchor: HTMLElement | null) => string;
  placement?: () => TooltipPlacement;
  kind?: () => TooltipKind;
  /** Open only when the measured element is cut off */
  overflow?: () => boolean;
  disabled?: () => boolean;
  /** The element whose overflow counts; default: the trigger */
  measure?: (anchor: HTMLElement) => Element | null | undefined;
};

let current: TooltipController | null = null;
let lastClosed = -Infinity;

/**
 * True when the element's text is cut off: a one-line ellipsis cuts its
 * width, a line clamp cuts its height. A one-line label is judged by width
 * only: a font whose glyph box is taller than the line (IBM Plex is 1.3 em
 * on a 1.2 line) pokes out of it by a fraction of a pixel, which some zoom
 * levels round to 1 px of "overflow" with nothing hidden. A clamp gets the
 * same 1 px of slack; a real one hides a whole line.
 */
export function isTruncated(el: Element | null | undefined): boolean {
  if (!el) return false;
  if (el.scrollWidth > el.clientWidth) return true;
  if (/^(nowrap|pre)$/.test(getComputedStyle(el).whiteSpace)) return false;
  return el.scrollHeight > el.clientHeight + 1;
}

function keyboardFocus(el: HTMLElement) {
  try {
    return el.matches(':focus-visible');
  } catch {
    return true;
  }
}

export class TooltipController {
  readonly id: string;
  open = $state(false);
  /** The bubble renders from the first time it's asked for (C1: no stray siblings) */
  mounted = $state(false);
  anchor = $state<HTMLElement | null>(null);
  #opts: TooltipOptions;
  #timer: ReturnType<typeof setTimeout> | undefined;
  toggled = $state(false);
  /** Bumped on scroll and resize, so the bubble follows its trigger */
  moved = $state(0);

  constructor(id: string, opts: TooltipOptions) {
    this.id = id;
    this.#opts = opts;
  }

  /** The text for the current trigger, or the only one before any trigger is used */
  get text(): string {
    return this.#opts.text(this.anchor);
  }
  get placement(): TooltipPlacement {
    return this.#opts.placement?.() ?? 'top';
  }
  get kind(): TooltipKind {
    return this.#opts.kind?.() ?? 'description';
  }
  get overflow(): boolean {
    return this.#opts.overflow?.() ?? false;
  }
  get disabled(): boolean {
    return this.#opts.disabled?.() ?? false;
  }
  /** The bubble is read by screen readers only as a description */
  get hidden(): boolean {
    return this.kind !== 'description' || this.overflow || this.toggled;
  }

  /** The props a trigger spreads (hover and focus tooltips) */
  get triggerProps() {
    return {
      'aria-describedby':
        this.kind === 'description' && !this.overflow && !this.disabled ? this.id : undefined,
      onpointerenter: (e: PointerEvent) => this.pointerEnter(e),
      onpointerleave: (e: PointerEvent) => this.pointerLeave(e),
      onfocus: (e: FocusEvent) => this.focus(e),
      onblur: () => this.hide(),
      onpointerdown: () => this.hide()
    };
  }

  /**
   * The props for a container whose focus lands on something inside it (a
   * ListItem row's input, a table cell): focusin / focusout instead of
   * focus / blur. Used by the overflow tooltips inside EDS components.
   */
  get containerProps() {
    return {
      onpointerenter: (e: PointerEvent) => this.pointerEnter(e),
      onpointerleave: (e: PointerEvent) => this.pointerLeave(e),
      onfocusin: (e: FocusEvent) => this.focus(e),
      onfocusout: (e: FocusEvent) => {
        const to = e.relatedTarget;
        if (!(to instanceof Node && (e.currentTarget as HTMLElement).contains(to))) this.hide();
      },
      onpointerdown: () => this.hide()
    };
  }

  pointerEnter(e: PointerEvent) {
    if (e.pointerType === 'touch') return;
    this.#prepare(e.currentTarget as HTMLElement);
    clearTimeout(this.#timer);
    if (this.open) return;
    if (current || performance.now() - lastClosed < WARM) this.show();
    else this.#timer = setTimeout(() => this.show(), DELAY);
  }

  pointerLeave(e: PointerEvent) {
    if (e.pointerType === 'touch') return;
    clearTimeout(this.#timer);
    if (this.open) this.#timer = setTimeout(() => this.hide(), GRACE);
  }

  focus(e: FocusEvent) {
    // The element that has focus decides keyboard vs pointer; the trigger
    // (maybe its container) is what the bubble points at
    if (!keyboardFocus(e.target as HTMLElement)) return;
    this.#prepare(e.currentTarget as HTMLElement);
    clearTimeout(this.#timer);
    this.show();
  }

  /** The pointer reached the bubble: keep it open (WCAG 1.4.13) */
  bubbleEnter() {
    clearTimeout(this.#timer);
  }
  bubbleLeave() {
    if (this.toggled) return;
    clearTimeout(this.#timer);
    this.#timer = setTimeout(() => this.hide(), GRACE);
  }

  /** Toggletip: a click opens or closes it, no delay */
  toggle(anchor: HTMLElement) {
    if (this.open) return this.hide();
    this.#prepare(anchor);
    this.toggled = true;
    this.show();
  }

  #prepare(anchor: HTMLElement) {
    this.anchor = anchor;
  }

  show() {
    if (this.disabled || !this.text || !this.anchor) return;
    if (this.overflow && !isTruncated(this.#opts.measure?.(this.anchor) ?? this.anchor)) return;
    if (current && current !== this) current.hide();
    // One tooltip open at a time across the page
    // eslint-disable-next-line @typescript-eslint/no-this-alias
    current = this;
    this.mounted = true;
    this.open = true;
    document.addEventListener('keydown', this.#onKey, true);
    window.addEventListener('scroll', this.#onScroll, true);
    window.addEventListener('resize', this.#onScroll);
    if (this.toggled) document.addEventListener('pointerdown', this.#onOutside, true);
  }

  hide() {
    clearTimeout(this.#timer);
    this.#timer = undefined;
    if (!this.open) return;
    this.open = false;
    this.toggled = false;
    if (current === this) current = null;
    lastClosed = performance.now();
    document.removeEventListener('keydown', this.#onKey, true);
    window.removeEventListener('scroll', this.#onScroll, true);
    window.removeEventListener('resize', this.#onScroll);
    document.removeEventListener('pointerdown', this.#onOutside, true);
  }

  destroy() {
    this.hide();
  }

  // Escape closes the tooltip only, not the dialog or menu around it
  #onKey = (e: KeyboardEvent) => {
    if (e.key !== 'Escape') return;
    e.preventDefault();
    e.stopPropagation();
    this.hide();
  };

  // Scrolling and resizing move the bubble with its trigger
  #onScroll = () => {
    this.moved++;
  };

  #onOutside = (e: PointerEvent) => {
    const t = e.target as Node;
    if (this.anchor?.contains(t) || document.getElementById(this.id)?.contains(t)) return;
    this.hide();
  };
}

/** Calls both handlers: a component's own and the tooltip's */
export function mergeHandlers(own: object, tip: object): Record<string, unknown> {
  const out: Record<string, unknown> = { ...own };
  for (const [key, value] of Object.entries(tip as Record<string, unknown>)) {
    const mine = out[key];
    if (key.startsWith('on') && typeof mine === 'function' && typeof value === 'function')
      out[key] = (e: Event) => {
        (mine as (e: Event) => void)(e);
        (value as (e: Event) => void)(e);
      };
    else if (key === 'aria-describedby' && mine && value) out[key] = `${mine} ${value}`;
    else if (value !== undefined) out[key] = value;
  }
  return out;
}
