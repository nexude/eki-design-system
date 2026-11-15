// icons/*.svg → src/lib/icons/<name>.js + .d.ts, one module per icon (S4,
// Icon plan I3). Generated, not committed: runs before dev, check, test and
// package (npm pre-scripts).
//
// A module: export default { name, svg, s?, spin? }
//   svg   the 24 px drawing's inner markup
//   s     the 16 px S drawing, for the sets drawn twice in Figma (I7)
//   spin  icons with Motion/Loader in Figma (I8). The REST export can't see
//         prototype motion, so the list is kept here.
import { mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

export const SRC = fileURLToPath(new URL('../../icons/', import.meta.url));
const OUT = fileURLToPath(new URL('../../src/lib/icons/', import.meta.url));
// Every icon in one file for the demo's grid (/icons), so it loads in one request
const DEMO = fileURLToPath(new URL('../../src/routes/icons/icons.gen.json', import.meta.url));
export const SPIN = new Set(['loader-2']);

/** The inner markup of a normalised SVG and its viewBox */
export function parse(svg) {
  const tag = svg.match(/<svg\b[^>]*>/)[0];
  return {
    viewBox: tag.match(/viewBox="([^"]+)"/)[1],
    body: svg
      .slice(svg.indexOf(tag) + tag.length, svg.lastIndexOf('</svg>'))
      // A Windows checkout has CRLF: drop every line break, or the \r
      // becomes a text node inside the icon (and in textContent)
      .replace(/\r?\n\s*/g, '')
      .trim()
  };
}

export function loadIcons(dir = SRC) {
  const files = readdirSync(dir).filter((f) => f.endsWith('.svg'));
  const icons = new Map();
  for (const f of files.filter((f) => !f.endsWith('.s.svg'))) {
    const name = f.slice(0, -4);
    const m = parse(readFileSync(dir + f, 'utf8'));
    const icon = { name, svg: m.body, viewBox: m.viewBox };
    if (files.includes(`${name}.s.svg`)) {
      const s = parse(readFileSync(dir + `${name}.s.svg`, 'utf8'));
      icon.s = s.body;
      icon.sViewBox = s.viewBox;
    }
    if (SPIN.has(name)) icon.spin = true;
    icons.set(name, icon);
  }
  return icons;
}

function main() {
  const icons = loadIcons();
  rmSync(OUT, { recursive: true, force: true });
  mkdirSync(OUT, { recursive: true });
  const dts =
    "import type { EdsIcon } from '../icon/types.js';\ndeclare const icon: EdsIcon;\nexport default icon;\n";
  for (const icon of icons.values()) {
    const data = { name: icon.name, svg: icon.svg };
    if (icon.s) data.s = icon.s;
    if (icon.spin) data.spin = true;
    writeFileSync(`${OUT}${icon.name}.js`, `export default ${JSON.stringify(data)};\n`);
    writeFileSync(`${OUT}${icon.name}.d.ts`, dts);
  }
  writeFileSync(
    DEMO,
    JSON.stringify([...icons.values()].map(({ name, svg, s, spin }) => ({ name, svg, s, spin })))
  );
  console.log(`src/lib/icons: ${icons.size} modules`);
}

if (process.argv[1] === fileURLToPath(import.meta.url)) main();
