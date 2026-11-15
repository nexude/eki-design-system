// @nexude/eds: Svelte components and helpers. Styles: '@nexude/eds/tokens.css'
// (required), '@nexude/eds/fonts.css' (optional), '@nexude/eds/icon.css' (for
// iconElement; the Svelte Icon loads it itself). Icons: one module each,
// '@nexude/eds/icons/<name>'.
// Code that can't load .svelte files imports '@nexude/eds/dom' instead.
export { default as Icon } from './icon/Icon.svelte';
export { iconElement } from './icon/dom.js';
export type { EdsIcon, IconOptions, IconSize } from './icon/types.js';
