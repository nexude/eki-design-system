// @vitest-environment node
// The token build (code PRD D3, D4, D5): what Figma exports must reach the CSS
// whole, under its own names, in the right mode blocks.
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { buildCss, loadTokens, OUT } from '../scripts/tokens/build-css.mjs';

const { tokens, styles } = loadTokens();
const { css, problems } = buildCss({ tokens, styles });
const named = [...tokens.values()].filter((t) => t.$type !== 'boolean' && t.$extensions.eds.css);

/** The body of the first rule whose selector is exactly `sel` */
function block(sel: string, source = css) {
  const at = source.indexOf(`${sel} {\n`);
  if (at < 0) return null;
  const start = at + sel.length + 3;
  return source.slice(start, source.indexOf('\n}', start));
}
const declared = new Set([...css.matchAll(/^\s*(--[\w-]+):/gm)].map((m) => m[1]));

describe('token build', () => {
  it('has no problems (duplicate names, unresolved aliases, unknown weights)', () => {
    expect(problems).toEqual([]);
  });

  it('matches the committed tokens.css (run `npm run tokens:css` after a token change)', () => {
    // Line endings aside: a Windows checkout may turn LF into CRLF
    expect(readFileSync(OUT, 'utf8').replace(/\r\n/g, '\n')).toBe(css);
  });

  it('gives every Figma variable with a code syntax a unique CSS name', () => {
    const names = named.map((t) => t.$extensions.eds.css ?? '');
    expect(new Set(names).size).toBe(names.length);
    expect(names.every((n) => /^--[a-z0-9-]+$/.test(n))).toBe(true);
  });

  it('declares every variable on :root', () => {
    const root = block(':root')!;
    for (const t of named) expect(root, t.path).toContain(`  ${t.$extensions.eds.css}: `);
  });

  it('only references variables it declares', () => {
    const used = [...css.matchAll(/var\((--[\w-]+)\)/g)].map((m) => m[1]);
    expect(used.filter((n) => !declared.has(n))).toEqual([]);
  });
});

describe('mode selectors (D4)', () => {
  const darkOnly = named.filter(
    (t) =>
      t.col === 'color' &&
      t.$extensions.eds.modes?.Dark !== undefined &&
      JSON.stringify(t.$extensions.eds.modes.Dark) !== JSON.stringify(t.$value)
  );

  it('follows the system dark mode unless data-theme="light" is set', () => {
    const media = css.slice(css.indexOf('@media (prefers-color-scheme: dark)'));
    const body = block('  :root:not([data-theme="light"])', media)!;
    expect(body).toBeTruthy();
    for (const t of darkOnly) expect(body, t.path).toContain(t.$extensions.eds.css);
  });

  it('forces Dark and Light with data-theme, also on nested regions', () => {
    expect(block('[data-theme="dark"]')!.split('\n')).toHaveLength(darkOnly.length);
    const light = block('[data-theme="light"]')!;
    for (const t of named.filter((t) => t.col === 'color'))
      expect(light).toContain(t.$extensions.eds.css);
  });

  it('re-declares the Size variables for data-size s, m and l', () => {
    const sizeVars = named.filter((t) => t.col === 'size').map((t) => t.$extensions.eds.css);
    // Every size re-declares all of them, so S inside an L region doesn't keep L's strokes
    for (const size of ['s', 'm', 'l'])
      expect(block(`[data-size="${size}"]`)!.split('\n')).toHaveLength(sizeVars.length);
    expect(block('[data-size="s"]')).toContain('--icon-size: var(--space-16);');
    expect(block('[data-size="l"]')).toContain('--icon-stroke: 2px;');
  });

  it('switches brand, reduced motion and the breakpoints', () => {
    expect(block('[data-brand="timeless"]')).toContain('--font-ui: "Rajdhani"');
    expect(css).toMatch(
      /@media \(prefers-reduced-motion: reduce\) \{\n {2}:root \{\n[^}]*--duration-loader: 3000ms;/
    );
    expect(css).toMatch(
      /@media \(min-width: 1024px\) \{\n {2}:root \{\n[^}]*--text-size-body-m: 18px;/
    );
    // Mobile first: the base value is the Mobile one
    expect(block(':root')).toContain('--text-size-body-m: 16px;');
  });
});

describe('styles (D5)', () => {
  it('builds the three shadows from the theme-aware shadow colours', () => {
    for (const s of ['s', 'm', 'l'])
      expect(block(':root', css.slice(css.lastIndexOf(':root {')))).toMatch(
        new RegExp(
          `--shadow-${s}: [^;]*var\\(--color-shadow-ambient\\), [^;]*var\\(--color-shadow-key\\);`
        )
      );
  });

  it('builds one utility class per text style', () => {
    const count = Object.values(styles.Text).reduce((n, g) => n + Object.keys(g).length, 0);
    expect(css.match(/^\.eds-text-[\w-]+ \{/gm)).toHaveLength(count);
    expect(block('.eds-text-label-s-medium')).toContain('text-transform: uppercase;');
  });
});
