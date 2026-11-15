// @nexude/eds/dom: everything that works without Svelte (code PRD D1), for
// plain DOM code and for tools that can't load .svelte files (Node, test
// runners without the Svelte plugin). Load '@nexude/eds/icon.css' once.
export { iconElement } from './icon/dom.js';
export type { EdsIcon, IconOptions, IconSize } from './icon/types.js';
