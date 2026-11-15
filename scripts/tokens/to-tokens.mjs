// Turn the Plugin API export (tokens/.figma-export.json, from
// scripts/figma/export-variables.js) into W3C design token files, one per
// Figma collection (tokens/<collection>.json), plus tokens/styles.json.
// Modes other than the default go in $extensions.eds.modes; the Figma code
// syntax goes in $extensions.eds.css. Aliases use the DTCG "{Group.name}" form.
import { readFileSync, writeFileSync } from 'node:fs';

const dir = new URL('../../tokens/', import.meta.url);
const src = JSON.parse(readFileSync(new URL('.figma-export.json', dir), 'utf8'));

const unit = (name) =>
  name.startsWith('Duration/') ? 'ms'
  : name.startsWith('Opacity/') ? '%'
  : name.startsWith('Scale/') ? ''
  : 'px';
const type = (t, name) =>
  t === 'C' ? 'color'
  : t === 'B' ? 'boolean'
  : name.startsWith('Font/') ? 'fontFamily'
  : name.startsWith('Easing/') ? 'cubicBezier'
  : name.startsWith('Duration/') ? 'duration'
  : name.startsWith('Opacity/') || name.startsWith('Scale/') ? 'number'
  : t === 'F' ? 'dimension'
  : 'string';

// "@Color/Monochrome/000 40%" → { ref: "{Color.Monochrome.000}", alpha: 40 }
function value(v, t, name) {
  if (typeof v === 'string' && v.startsWith('@')) {
    const [ref, alpha] = v.slice(1).split(' ');
    const dtcg = `{${ref.replaceAll('/', '.')}}`;
    return alpha ? { $ref: dtcg, alpha: parseFloat(alpha) } : dtcg;
  }
  if (t === 'F') return unit(name) && unit(name) !== '%' ? `${v}${unit(name)}` : v;
  return v;
}

const files = {};
for (const c of src.collections) files[c.name] = { $description: `EDS Foundations / ${c.name}. Default mode: ${c.default}; modes: ${c.modes.join(', ')}` };

for (const [col, name, t, css, modes] of src.vars) {
  const c = src.collections.find((x) => x.name === col);
  const path = name.split('/');
  let node = files[col];
  for (const p of path.slice(0, -1)) node = node[p] ??= {};
  const token = { $type: type(t, name), $value: value(modes[c.default], t, name) };
  const other = Object.fromEntries(
    c.modes.filter((m) => m !== c.default).map((m) => [m, value(modes[m], t, name)])
  );
  token.$extensions = { eds: { css: css.replace(/^var\((--[\w-]+)\)$/, '$1') || null } };
  if (Object.keys(other).length) token.$extensions.eds.modes = other;
  node[path.at(-1)] = token;
}

// Figma stores 120% as 120.00000476837158% and -0.4px as -0.4000000059604645px
const round = (v) => (typeof v === 'string' ? v.replace(/-?\d+\.\d+/g, (n) => String(Math.round(parseFloat(n) * 100) / 100)) : v);

const styles = { $description: 'EDS Foundations text and effect styles' };
styles.Text = {};
for (const [name, family, weight, size, lh, ls, kase, deco] of src.text) {
  const [group, rest] = name.split('/');
  (styles.Text[group] ??= {})[rest] = {
    $type: 'typography',
    $value: {
      fontFamily: value(family), fontWeight: weight, fontSize: value(size),
      lineHeight: round(lh), letterSpacing: round(ls), textCase: kase, textDecoration: deco
    }
  };
}
styles.Shadow = {};
for (const [name, layers] of src.effects) {
  styles.Shadow[name.split(' ')[1]] = {
    $type: 'shadow',
    $value: layers.map(([x, y, blur, spread, color]) => ({
      offsetX: `${x}px`, offsetY: `${y}px`, blur: `${blur}px`, spread: `${spread}px`, color: value(color)
    }))
  };
}
files.Styles = styles;

for (const [name, body] of Object.entries(files))
  writeFileSync(new URL(`${name.toLowerCase()}.json`, dir), JSON.stringify(body, null, 2) + '\n');
console.log('wrote', Object.keys(files).map((n) => `tokens/${n.toLowerCase()}.json`).join(', '));
