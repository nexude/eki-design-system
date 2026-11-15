// Demo helpers: the committed W3C token files as flat lists for the token page.
import primitives from '../../../tokens/primitives.json';
import size from '../../../tokens/size.json';
import color from '../../../tokens/color.json';
import responsive from '../../../tokens/responsive.json';
import brand from '../../../tokens/brand.json';
import motion from '../../../tokens/motion.json';
import styles from '../../../tokens/styles.json';

export type Token = { path: string; css: string; type: string; value: unknown };

type Node = { [key: string]: Node | unknown };

function flatten(node: Node, path: string[] = []): Token[] {
  return Object.entries(node).flatMap(([key, v]) => {
    if (key.startsWith('$') || typeof v !== 'object' || v === null) return [];
    const t = v as { $type?: string; $value?: unknown; $extensions?: { eds: { css: string | null } } };
    if (t.$type) {
      const css = t.$extensions?.eds.css;
      return css ? [{ path: [...path, key].join('/'), css, type: t.$type, value: t.$value }] : [];
    }
    return flatten(v as Node, [...path, key]);
  });
}

export const collections = {
  primitives: flatten(primitives as Node),
  size: flatten(size as Node),
  color: flatten(color as Node),
  responsive: flatten(responsive as Node),
  brand: flatten(brand as Node),
  motion: flatten(motion as Node)
};

/** Utility class names generated from the text styles (D5a) */
export const textClasses = Object.entries(styles.Text).flatMap(([group, items]) =>
  Object.keys(items).map((name) => ({
    name: `${group}/${name}`,
    cls: `eds-text-${group}-${name}`.toLowerCase().replace(/ /g, '-')
  }))
);

export const shadows = Object.keys(styles.Shadow).map((n) => `--shadow-${n.toLowerCase()}`);
