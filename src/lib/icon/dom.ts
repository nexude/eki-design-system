// The Icon as a DOM node, for code outside Svelte (e.g. ProseMirror node
// views). Load '@nexude/eds/icon.css' once for its styles.
import { innerMarkup, rootAttributes } from './markup.js';
import type { EdsIcon, IconOptions } from './types.js';

const SVG_NS = 'http://www.w3.org/2000/svg';

export function iconElement(icon: EdsIcon, options: IconOptions = {}): SVGSVGElement {
  const svg = document.createElementNS(SVG_NS, 'svg');
  for (const [k, v] of Object.entries(rootAttributes(icon, options))) svg.setAttribute(k, v);
  svg.innerHTML = innerMarkup(icon);
  return svg;
}
