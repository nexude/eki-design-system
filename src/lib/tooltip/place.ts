// Where a tooltip bubble goes next to its trigger (code Tooltip plan C2).
// Pure, so it's unit-tested without a browser.

export type TooltipPlacement = 'top' | 'bottom' | 'start' | 'end';
/** The physical side the bubble ended up on */
export type TooltipSide = 'top' | 'bottom' | 'left' | 'right';

type Rect = { left: number; top: number; right: number; bottom: number };
type Size = { width: number; height: number };

/** The arrow is 8 px deep; its tip sits Space/4 from the trigger */
export const ARROW = 8;
export const GAP = 4;
/** Keep this far from the viewport edges, as menus do */
export const EDGE = 8;
/** The arrow never comes closer than this to a bubble corner */
const ARROW_INSET = 12;

const opposite: Record<TooltipSide, TooltipSide> = {
  top: 'bottom',
  bottom: 'top',
  left: 'right',
  right: 'left'
};

/** start / end follow the text direction */
export function sideOf(placement: TooltipPlacement, rtl = false): TooltipSide {
  if (placement === 'start') return rtl ? 'right' : 'left';
  if (placement === 'end') return rtl ? 'left' : 'right';
  return placement;
}

/** The room between the trigger and the viewport edge on each side */
function room(a: Rect, viewport: Size, side: TooltipSide) {
  if (side === 'top') return a.top - EDGE;
  if (side === 'bottom') return viewport.height - EDGE - a.bottom;
  if (side === 'left') return a.left - EDGE;
  return viewport.width - EDGE - a.right;
}

/**
 * The bubble's top-left corner (`x`, `y`), the side it sits on, and the
 * arrow's offset along that side from the bubble's start edge (left for
 * top / bottom, top for left / right). `size` is the bubble without its
 * arrow. It flips to the opposite side when the preferred one is too
 * small and the opposite one is bigger, then clamps to the viewport edges;
 * the arrow keeps pointing at the trigger's centre.
 */
export function placeTooltip(
  anchor: Rect,
  size: Size,
  viewport: Size,
  placement: TooltipPlacement = 'top',
  rtl = false
): { x: number; y: number; side: TooltipSide; arrow: number } {
  const preferred = sideOf(placement, rtl);
  const vertical = preferred === 'top' || preferred === 'bottom';
  const need = (vertical ? size.height : size.width) + ARROW + GAP;
  let side = preferred;
  const other = opposite[preferred];
  if (
    room(anchor, viewport, side) < need &&
    room(anchor, viewport, other) > room(anchor, viewport, side)
  )
    side = other;

  const offset = ARROW + GAP;
  const cx = (anchor.left + anchor.right) / 2;
  const cy = (anchor.top + anchor.bottom) / 2;
  let x: number;
  let y: number;
  if (side === 'top' || side === 'bottom') {
    x = cx - size.width / 2;
    y = side === 'top' ? anchor.top - offset - size.height : anchor.bottom + offset;
  } else {
    y = cy - size.height / 2;
    x = side === 'left' ? anchor.left - offset - size.width : anchor.right + offset;
  }

  x = Math.max(EDGE, Math.min(x, viewport.width - EDGE - size.width));
  y = Math.max(EDGE, Math.min(y, viewport.height - EDGE - size.height));

  const along = side === 'top' || side === 'bottom' ? cx - x : cy - y;
  const length = side === 'top' || side === 'bottom' ? size.width : size.height;
  const inset = Math.min(ARROW_INSET, length / 2);
  const arrow = Math.max(inset, Math.min(along, length - inset));
  return { x, y, side, arrow };
}
