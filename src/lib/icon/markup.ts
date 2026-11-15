// The markup Icon.svelte and iconElement() share, so Svelte and plain DOM
// render the same thing.
import type { EdsIcon, IconOptions } from './types.js';

/** Attributes of the root <svg> */
export function rootAttributes(icon: EdsIcon, { size, label }: IconOptions = {}) {
  const attrs: Record<string, string> = {
    class: icon.spin ? 'eds-icon eds-icon--spin' : 'eds-icon',
    fill: 'none',
    focusable: 'false'
  };
  // A two-drawing icon nests one <svg> per drawing, each with its own viewBox
  if (!icon.s) attrs.viewBox = '0 0 24 24';
  if (size) attrs['data-size'] = size;
  if (label) {
    attrs.role = 'img';
    attrs['aria-label'] = label;
  } else attrs['aria-hidden'] = 'true';
  return attrs;
}

/** Inner markup: the drawing, or both drawings for the S / M sets (I7) */
export function innerMarkup(icon: EdsIcon): string {
  if (!icon.s) return icon.svg;
  return (
    `<svg class="eds-icon__m" viewBox="0 0 24 24" fill="none">${icon.svg}</svg>` +
    `<svg class="eds-icon__s" viewBox="0 0 16 16" fill="none">${icon.s}</svg>`
  );
}
