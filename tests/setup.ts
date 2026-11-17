// DOM test setup for components (jsdom): shims for browser APIs jsdom lacks
// (first found in the step 3 spike).
import { afterEach } from 'vitest';
import { cleanup } from '@testing-library/svelte';
import { configure } from '@testing-library/dom';

// Node-environment tests (the token build) skip all of this
if (typeof document !== 'undefined') {
  class ResizeObserverShim {
    observe() {}
    unobserve() {}
    disconnect() {}
  }
  globalThis.ResizeObserver ??= ResizeObserverShim;
  Element.prototype.scrollIntoView ??= function () {};
  Element.prototype.hasPointerCapture ??= () => false;
  Element.prototype.releasePointerCapture ??= () => {};
  // jsdom has no showModal(): a dialog just gets `open`, and close() fires
  // `close` as browsers do
  HTMLDialogElement.prototype.showModal ??= function (this: HTMLDialogElement) {
    this.open = true;
  };
  HTMLDialogElement.prototype.close ??= function (this: HTMLDialogElement) {
    if (!this.open) return;
    this.open = false;
    this.dispatchEvent(new Event('close'));
  };
  globalThis.PointerEvent ??= class extends MouseEvent {
    pointerType: string;
    constructor(type: string, init: PointerEventInit = {}) {
      super(type, init);
      this.pointerType = init.pointerType ?? 'mouse';
    }
  } as typeof PointerEvent;

  afterEach(() => {
    cleanup();
    document.body.innerHTML = '';
  });

  // jsdom has no layout, so an overlay's pre-positioning styles (a menu is
  // hidden until placed) make Testing Library treat it as hidden; include
  // such layers in role queries.
  configure({ defaultHidden: true });
}
