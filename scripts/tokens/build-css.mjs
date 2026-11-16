// tokens/*.json → src/lib/styles/tokens.css, with the mode → selector mapping
// from code PRD D4. Every token keeps the name of its Figma code syntax; an
// alias becomes var(--target) so modes keep working.
//
// `node scripts/tokens/build-css.mjs` writes the file; tests import buildCss()
// and compare it with the committed file.
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

export const COLLECTIONS = ['primitives', 'size', 'color', 'responsive', 'brand', 'motion'];
export const OUT = new URL('../../src/lib/styles/tokens.css', import.meta.url);

const FALLBACK = 'system-ui, sans-serif';
const MONO = 'ui-monospace, monospace';
const WEIGHT = { Light: 300, Regular: 400, Medium: 500, SemiBold: 600, Bold: 700 };

export function loadTokens(dir = new URL('../../tokens/', import.meta.url)) {
  const load = (n) => JSON.parse(readFileSync(new URL(`${n}.json`, dir), 'utf8'));
  // Keyed by collection: Figma names are unique per collection only
  // (Radius/Full is in Primitives and in Brand)
  const tokens = new Map();
  const walk = (col, node, path) => {
    for (const [k, v] of Object.entries(node)) {
      if (k.startsWith('$')) continue;
      const p = [...path, k];
      if (v.$type) tokens.set(`${col}:${p.join('.')}`, { col, path: p.join('.'), ...v });
      else walk(col, v, p);
    }
  };
  for (const c of COLLECTIONS) walk(c, load(c), []);
  return { tokens, styles: load('styles') };
}

export function buildCss({ tokens, styles } = loadTokens()) {
  const problems = [];
  // An alias names a variable, not its collection. Prefer Primitives.
  const find = (p) =>
    tokens.get('primitives:' + p) ?? [...tokens.values()].find((t) => t.path === p);
  const name = (t) => t.$extensions.eds.css;

  // Names come from Figma; a duplicate would silently overwrite a variable
  const seen = new Map();
  for (const t of tokens.values()) {
    if (!name(t)) continue;
    if (seen.has(name(t))) problems.push(`duplicate CSS name ${name(t)}: ${seen.get(name(t))} and ${t.path}`);
    seen.set(name(t), t.path);
  }

  const ref = (dtcg) => {
    const target = find(dtcg.slice(1, -1));
    if (!target) {
      problems.push(`unresolved alias ${dtcg}`);
      return 'unset';
    }
    return `var(${name(target)})`;
  };
  const css = (v, t = {}) => {
    if (v && typeof v === 'object' && v.$ref)
      return `color-mix(in srgb, ${ref(v.$ref)} ${v.alpha}%, transparent)`;
    if (typeof v === 'string' && v.startsWith('{')) return ref(v);
    if (t.$type === 'fontFamily') return `"${v}", ${name(t) === '--font-code' ? MONO : FALLBACK}`;
    if (t.$type === 'number' && name(t).startsWith('--opacity')) return String(v / 100);
    return String(v);
  };

  const of = (col) => [...tokens.values()].filter((t) => t.col === col && t.$type !== 'boolean' && name(t));
  // full: every variable, the default where the mode has no value of its own
  const decls = (col, mode, full = false) =>
    of(col)
      .map((t) => {
        const own = mode ? t.$extensions.eds.modes?.[mode] : t.$value;
        const v = own ?? t.$value;
        if (mode && !full && (own === undefined || JSON.stringify(v) === JSON.stringify(t.$value)))
          return null;
        return `  ${name(t)}: ${css(v, t)};`;
      })
      .filter(Boolean)
      .join('\n');
  const block = (sel, body, indent = '') =>
    body ? `${indent}${sel} {\n${body.replace(/^/gm, indent)}\n${indent}}\n` : '';
  const media = (query, inner) => (inner ? `\n@media ${query} {\n${inner}}\n` : '');

  // Responsive's default mode is Desktop in Figma; CSS is mobile first
  const responsive = (mode) => (t) =>
    mode === 'Desktop' ? t.$value : (t.$extensions.eds.modes?.[mode] ?? t.$value);
  const respond = (mode, base) =>
    of('responsive')
      .map((t) => {
        const v = responsive(mode)(t);
        return JSON.stringify(v) === JSON.stringify(responsive(base)(t))
          ? null
          : `  ${name(t)}: ${css(v, t)};`;
      })
      .filter(Boolean)
      .join('\n');

  let out = '/* EDS tokens. Generated from tokens/*.json by scripts/tokens/build-css.mjs. Do not edit. */\n\n';
  // Defaults: Size M, Color Light, Brand Instrument, Motion Default, Responsive Mobile
  out += block(
    ':root',
    [
      decls('primitives'),
      decls('size'),
      decls('color'),
      decls('brand'),
      decls('motion'),
      of('responsive')
        .map((t) => `  ${name(t)}: ${css(responsive('Mobile')(t), t)};`)
        .join('\n')
    ].join('\n')
  );
  // D4a Color: the system preference, then [data-theme] overrides (also on nested regions)
  out += media('(prefers-color-scheme: dark)', block(':root:not([data-theme="light"])', decls('color', 'Dark'), '  '));
  out += block('[data-theme="dark"]', decls('color', 'Dark'));
  out += block('[data-theme="light"]', decls('color'));
  // D4b Brand
  out += block('[data-brand="timeless"]', decls('brand', 'Timeless'));
  // D4c Motion
  out += media('(prefers-reduced-motion: reduce)', block(':root', decls('motion', 'Reduced'), '  '));
  // D4d Size: M on :root; a component or region with an explicit size
  // re-declares every Size variable, so an S control inside an L region
  // doesn't keep L's strokes
  out += block('[data-size="s"]', decls('size', 'S', true));
  out += block('[data-size="m"]', decls('size'));
  out += block('[data-size="l"]', decls('size', 'L', true));
  // D4e Responsive: Tablet from 600, Desktop from 1024 (only what differs)
  out += media('(min-width: 600px)', block(':root', respond('Tablet', 'Mobile'), '  '));
  out += media('(min-width: 1024px)', block(':root', respond('Desktop', 'Tablet'), '  '));

  // D5b Shadows
  const shadows = Object.entries(styles.Shadow).map(
    ([n, s]) =>
      `  --shadow-${n.toLowerCase()}: ${s.$value
        .map((l) => `${l.offsetX} ${l.offsetY} ${l.blur} ${l.spread} ${css(l.color)}`)
        .join(', ')};`
  );
  out += '\n' + block(':root', shadows.join('\n'));

  // D5a Text styles as utility classes
  const lh = (v) => (v.endsWith('%') ? String(parseFloat(v) / 100) : v);
  for (const [group, items] of Object.entries(styles.Text))
    for (const [n, { $value: s }] of Object.entries(items)) {
      const cls = `.eds-text-${group}-${n}`.toLowerCase().replace(/ /g, '-');
      const lines = [
        `font-family: ${css(s.fontFamily)};`,
        `font-weight: ${WEIGHT[s.fontWeight] ?? problems.push(`unknown weight ${s.fontWeight}`)};`,
        `font-size: ${css(s.fontSize)};`,
        `line-height: ${lh(s.lineHeight)};`,
        s.letterSpacing !== '0' && `letter-spacing: ${s.letterSpacing};`,
        s.textCase === 'UPPER' && 'text-transform: uppercase;',
        s.textDecoration === 'UNDERLINE' && 'text-decoration: underline; text-decoration-thickness: 1px;',
        s.textDecoration === 'STRIKETHROUGH' && 'text-decoration: line-through;'
      ].filter(Boolean);
      out += `${cls} {\n${lines.map((l) => '  ' + l).join('\n')}\n}\n`;
    }

  return { css: out, problems };
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const { css, problems } = buildCss();
  if (problems.length) {
    console.error('Not written. Fix these in Figma (or the export) first:\n  ' + problems.join('\n  '));
    process.exit(1);
  }
  writeFileSync(OUT, css);
  console.log(`src/lib/styles/tokens.css: ${css.length} bytes`);
}
