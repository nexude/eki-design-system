// @nexude/eds/dom: everything that works without Svelte (code PRD D1), for
// plain DOM code and for tools that can't load .svelte files (Node, test
// runners without the Svelte plugin). Load '@nexude/eds/icon.css' once.
// The `svelte` package (a peer dependency) is still needed at runtime.
export { iconElement } from './icon/dom.js';
export type { EdsIcon, IconOptions, IconSize } from './icon/types.js';
// Toasts (#60): the same stack as the root entry's, so they show in the
// <Toaster /> the app renders. The store is plain TypeScript (no runes),
// so this entry still needs no Svelte compiler
export { toast, dismissToast } from './notification/toast.js';
export type { NotificationStatus, ToastOptions } from './notification/types.js';
