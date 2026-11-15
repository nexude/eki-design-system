// @vitest-environment node
// The icon export (code Icon plan I3, I4, I10): what Figma gave us, after
// normalising, must be drawable in any colour and size by CSS alone.
import { readdirSync, readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { loadIcons, SRC } from '../scripts/icons/build.mjs';

const files = readdirSync(SRC).filter((f) => f.endsWith('.svg'));
const svgs = files.map((f) => [f, readFileSync(SRC + f, 'utf8')] as const);
const icons = loadIcons();

describe('icon export', () => {
  it('has every EDS icon (3425 + the S drawings of 4 sets)', () => {
    expect(icons.size).toBe(3425);
    expect(files.length).toBe(3429);
  });

  it('names are Figma component names: lowercase, digits and hyphens', () => {
    for (const f of files) expect(f).toMatch(/^[a-z0-9]+(?:-[a-z0-9]+)*(?:\.s)?\.svg$/);
  });

  it('draws only in currentColor, with no size or stroke width of its own', () => {
    const bad = svgs.filter(
      ([, s]) =>
        /\s(?:width|height)="\d/.test(s.match(/<svg\b[^>]*>/)![0]) ||
        /stroke-width=/.test(s) ||
        /(?:stroke|fill|stop-color)="(?!currentColor|none)/.test(s)
    );
    expect(bad.map(([f]) => f)).toEqual([]);
  });

  it('is 24 × 24, and the S drawings 16 × 16', () => {
    for (const [f, s] of svgs)
      expect(s, f).toContain(f.endsWith('.s.svg') ? 'viewBox="0 0 16 16"' : 'viewBox="0 0 24 24"');
  });

  it('has both drawings for the 4 sets drawn twice in Figma', () => {
    const sets = [...icons.values()].filter((i) => i.s).map((i) => i.name);
    expect(sets.sort()).toEqual(['dots', 'dots-vertical', 'grip-horizontal', 'grip-vertical']);
  });

  it('modules hold markup only: no line breaks or text between elements', () => {
    // On a Windows checkout the SVGs have CRLF; a stray \r inside an icon is a
    // text node that ends up in its parent's textContent
    const bad = [...icons.values()].filter((i) => /[\r\n]|>\s+</.test(i.svg + (i.s ?? '')));
    expect(bad.map((i) => i.name)).toEqual([]);
  });

  it('spins loader-2 only', () => {
    expect([...icons.values()].filter((i) => i.spin).map((i) => i.name)).toEqual(['loader-2']);
  });

  it('keeps ids unique per icon (several icons can share a page)', () => {
    const ids = svgs.flatMap(([f, s]) => [...s.matchAll(/\bid="([^"]+)"/g)].map((m) => [f, m[1]]));
    for (const [f, id] of ids)
      expect(id, f).toMatch(new RegExp(`^eds-${f.replace(/\.(s\.)?svg$/, '')}-`));
  });
});
