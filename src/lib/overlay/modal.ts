// The modal behaviour Dialog, Drawer and CommandPalette share (code
// overlays plan C1): a native <dialog> opened with showModal(), so the
// browser keeps it in the top layer, makes the page inert and keeps Tab
// inside. Focus goes in on open and back to the opener on close; Escape and
// a scrim click are reported, and each component decides what they do.

export type ModalOptions = {
  /** The <dialog> (bind:this) */
  dialog: () => HTMLDialogElement | undefined;
  /** The element to focus on open */
  focus: () => HTMLElement | null | undefined;
  /** Escape (the dialog's `cancel` event; the default close is prevented) */
  onescape: () => void;
  /** A click on the scrim: both the press and the release on the <dialog>
   *  itself, so a text drag that ends outside doesn't count */
  onscrim: () => void;
  /** The browser closed it while the app still had it open (Chrome can
   *  skip `cancel` after repeated Escapes) */
  onclosed: () => void;
};

export function createModal(options: ModalOptions) {
  let opener: HTMLElement | null = null;
  let downOnScrim = false;
  // `close` events still to come from our own dialog.close() calls
  let ownCloses = 0;

  function restoreFocus() {
    if (opener?.isConnected) opener.focus();
    opener = null;
  }

  return {
    /** Shows or closes the <dialog> to match `open` (call from an $effect) */
    sync(open: boolean) {
      const dialog = options.dialog();
      if (!dialog) return;
      if (open && !dialog.open) {
        opener = document.activeElement instanceof HTMLElement ? document.activeElement : null;
        dialog.showModal();
        options.focus()?.focus();
      } else if (!open && dialog.open) {
        ownCloses++;
        dialog.close();
        restoreFocus();
      }
    },
    oncancel(event: Event) {
      event.preventDefault();
      options.onescape();
    },
    // The `close` event comes a moment after close(). Ours are already
    // handled in sync(); and if it was opened again in between, a late
    // event must not close it or move focus
    onclose() {
      if (ownCloses > 0) {
        ownCloses--;
        return;
      }
      if (options.dialog()?.open) return;
      options.onclosed();
      restoreFocus();
    },
    onpointerdown(event: PointerEvent) {
      downOnScrim = event.target === options.dialog();
    },
    onclick(event: MouseEvent) {
      const scrim = event.target === options.dialog() && downOnScrim;
      downOnScrim = false;
      if (scrim) options.onscrim();
    }
  };
}
