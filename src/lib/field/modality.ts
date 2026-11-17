// Input modality (Conventions §4, code inputs plan C6): `data-modality` on
// <html> is "keyboard" after a key press and "pointer" after a pointer
// press. Text inputs show their focus ring only for the keyboard, because
// :focus-visible also matches a text input focused by a click. Installed
// once, by the first field that mounts.
let installed = false;

export function trackModality(): void {
  if (installed || typeof document === 'undefined') return;
  installed = true;
  const root = document.documentElement;
  const set = (modality: 'keyboard' | 'pointer') => {
    if (root.dataset.modality !== modality) root.dataset.modality = modality;
  };
  addEventListener(
    'keydown',
    (event) => {
      // Shortcuts (Ctrl / ⌘ + key) don't move focus
      if (!event.ctrlKey && !event.metaKey && !event.altKey) set('keyboard');
    },
    true
  );
  addEventListener('pointerdown', () => set('pointer'), true);
}
