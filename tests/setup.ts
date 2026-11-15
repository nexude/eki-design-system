// DOM test setup for components (jsdom). The shims are the APIs Bits UI and
// Floating UI touch that jsdom lacks (found in the step 3 spike).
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

  // jsdom has no layout, so Floating UI's pre-positioning styles make Testing
  // Library treat floating layers as hidden; include them in role queries.
  configure({ defaultHidden: true });
}
