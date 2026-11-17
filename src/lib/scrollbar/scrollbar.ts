// The scrollbar's hover, delayed and animated (Eki, 2026-11-17). Browsers
// switch the scrollbar's own :hover instantly and don't animate its parts,
// so this watches whether the pointer is over the scrollbar and, after a
// short delay, sets data-scrollbar="hover" on the element; scrollbar.css
// fades the track's state layer in from that. Pressing the scrollbar sets
// "pressed" at once. Use it with the .eds-scroll class:
//   <div class="eds-scroll" use:scrollbar>…</div>
// Without it, the scrollbar still works and its hover is instant.

/** How long the pointer must rest on the scrollbar before it shows hover,
 *  so crossing it quickly doesn't flash */
export const SCROLLBAR_HOVER_DELAY = 200;

type State = 'rest' | 'hover' | 'pressed';

/** Whether a point is on the element's scrollbars (outside its content and
 *  padding box, inside its border box). Works for either side in RTL */
function onScrollbar(el: HTMLElement, x: number, y: number): boolean {
  const r = el.getBoundingClientRect();
  if (x < r.left || x > r.right || y < r.top || y > r.bottom) return false;
  const cs = getComputedStyle(el);
  const left = r.left + parseFloat(cs.borderLeftWidth);
  const right = r.right - parseFloat(cs.borderRightWidth);
  const top = r.top + parseFloat(cs.borderTopWidth);
  const bottom = r.bottom - parseFloat(cs.borderBottomWidth);
  const innerLeft = r.left + el.clientLeft;
  const innerRight = innerLeft + el.clientWidth;
  const innerBottom = r.top + el.clientTop + el.clientHeight;
  const vertical =
    y >= top && y <= bottom && ((x >= innerRight && x <= right) || (x >= left && x < innerLeft));
  const horizontal = x >= left && x <= right && y >= innerBottom && y <= bottom;
  return vertical || horizontal;
}

export function scrollbar(node: HTMLElement) {
  let state: State = 'rest';
  let timer: ReturnType<typeof setTimeout> | undefined;

  const set = (next: State) => {
    state = next;
    node.dataset.scrollbar = next;
  };
  set('rest');

  function onMove(event: PointerEvent) {
    if (event.pointerType === 'touch' || state === 'pressed') return;
    const over = onScrollbar(node, event.clientX, event.clientY);
    if (over && state === 'rest' && timer === undefined) {
      timer = setTimeout(() => {
        timer = undefined;
        set('hover');
      }, SCROLLBAR_HOVER_DELAY);
    } else if (!over) {
      clearTimeout(timer);
      timer = undefined;
      if (state === 'hover') set('rest');
    }
  }
  function onLeave() {
    clearTimeout(timer);
    timer = undefined;
    if (state === 'hover') set('rest');
  }
  function onDown(event: PointerEvent) {
    if (event.pointerType === 'touch') return;
    if (!onScrollbar(node, event.clientX, event.clientY)) return;
    clearTimeout(timer);
    timer = undefined;
    set('pressed');
    window.addEventListener('pointerup', onUp, { once: true });
    window.addEventListener('pointercancel', onUp, { once: true });
  }
  function onUp(event: PointerEvent) {
    set(onScrollbar(node, event.clientX, event.clientY) ? 'hover' : 'rest');
  }

  node.addEventListener('pointermove', onMove);
  node.addEventListener('pointerleave', onLeave);
  node.addEventListener('pointerdown', onDown);
  return {
    destroy() {
      clearTimeout(timer);
      node.removeEventListener('pointermove', onMove);
      node.removeEventListener('pointerleave', onLeave);
      node.removeEventListener('pointerdown', onDown);
      window.removeEventListener('pointerup', onUp);
      window.removeEventListener('pointercancel', onUp);
      delete node.dataset.scrollbar;
    }
  };
}
