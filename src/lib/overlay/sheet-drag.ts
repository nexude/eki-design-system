// Dragging a bottom sheet down to close it (code overlays plan C7), shared
// by Drawer's Bottom placement and CommandPalette on phones. Past a third of
// the sheet's height, or a quick flick, it closes; else it springs back.

export type SheetDragOptions = {
  /** Whether a drag may start now (e.g. Bottom only, not while dirty) */
  enabled: () => boolean;
  /** The sheet's height, for the one-third rule */
  height: () => number;
  /** How far it's pulled down; `dragging` is true while a pointer holds it */
  onmove: (dy: number, dragging: boolean) => void;
  /** Released far or fast enough */
  onclose: () => void;
};

export function createSheetDrag(options: SheetDragOptions) {
  let drag: { id: number; y: number; t: number; dy: number } | null = null;

  return {
    onpointerdown(event: PointerEvent) {
      if (!options.enabled() || event.button !== 0) return;
      if ((event.target as Element).closest('button, input')) return;
      drag = { id: event.pointerId, y: event.clientY, t: event.timeStamp, dy: 0 };
      (event.currentTarget as Element).setPointerCapture(event.pointerId);
      options.onmove(0, true);
    },
    onpointermove(event: PointerEvent) {
      if (!drag || event.pointerId !== drag.id) return;
      drag.dy = Math.max(0, event.clientY - drag.y);
      options.onmove(drag.dy, true);
    },
    onpointerup(event: PointerEvent) {
      if (!drag || event.pointerId !== drag.id) return;
      const { dy, t } = drag;
      const speed = dy / Math.max(1, event.timeStamp - t);
      drag = null;
      // Closing slides on from where it was let go; else it springs back
      if (dy > options.height() / 3 || (dy > 16 && speed > 0.5)) {
        options.onmove(dy, false);
        options.onclose();
      } else {
        options.onmove(0, false);
      }
    }
  };
}
