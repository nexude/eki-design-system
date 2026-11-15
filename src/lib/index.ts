// @nexude/eds: Svelte components and helpers. Styles: '@nexude/eds/tokens.css'
// (required), '@nexude/eds/fonts.css' (optional), '@nexude/eds/icon.css' and
// '@nexude/eds/button.css' (for plain markup; the Svelte components load
// their own). Icons: one module each, '@nexude/eds/icons/<name>'.
// Code that can't load .svelte files imports '@nexude/eds/dom' instead.
export { default as Icon } from './icon/Icon.svelte';
export { iconElement } from './icon/dom.js';
export { default as Button } from './button/Button.svelte';
export { default as IconButton } from './button/IconButton.svelte';
export type { ButtonProps, ButtonTone, ButtonVariant, IconButtonProps } from './button/types.js';
export type { EdsIcon, IconOptions, IconSize } from './icon/types.js';
