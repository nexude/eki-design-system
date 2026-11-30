// Export every icon from EDS Icons as SVG through the Figma REST API,
// normalised, into icons/ (code PRD D6, Icon plan I4).
//
//   npm run icons:export        (needs FIGMA_TOKEN, never printed, and
//                                FIGMA_ICONS_FILE, the EDS Icons file key)
//
// - Components inside the "Tabler" frame are icons; a component set (the 4
//   S / M sets) writes <name>.svg for M and <name>.s.svg for S.
// - Normalised: no width / height, colour as currentColor (Figma exports
//   white), clip-path ids made unique per icon. Stroke width is CSS's job
//   (icon.css, D6b).
// - Files for icons no longer in Figma are deleted, so the PR diff shows
//   every added, changed and removed drawing.
import { mkdirSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const BATCH = 100;
const OUT = fileURLToPath(new URL('../../icons/', import.meta.url));

const token = process.env.FIGMA_TOKEN;
if (!token) {
  console.error('FIGMA_TOKEN is not set (a Figma personal access token with file read access).');
  process.exit(1);
}
// The file key lives on the machine, not in this public repo
const FILE = process.env.FIGMA_ICONS_FILE;
if (!FILE) {
  console.error('FIGMA_ICONS_FILE is not set (the file key of EDS Icons).');
  process.exit(1);
}

let rateLimited = 0;
async function api(path) {
  for (;;) {
    const res = await fetch(`https://api.figma.com${path}`, { headers: { 'X-Figma-Token': token } });
    if (res.status === 429) {
      rateLimited++;
      const wait = Number(res.headers.get('retry-after') ?? 30);
      console.log(`rate limited, waiting ${wait}s`);
      await new Promise((r) => setTimeout(r, wait * 1000));
      continue;
    }
    if (!res.ok) throw new Error(`${res.status} ${path.split('?')[0]}: ${await res.text()}`);
    return res.json();
  }
}

export function normalise(svg, name) {
  const tag = svg.match(/<svg\b[^>]*>/)[0];
  const viewBox = tag.match(/viewBox="([^"]+)"/)[1];
  const body = svg
    .slice(svg.indexOf(tag) + tag.length, svg.lastIndexOf('</svg>'))
    .replace(/(stroke|fill)="(?:white|#fff|#ffffff|#FFF|#FFFFFF)"/g, '$1="currentColor"')
    .replace(/\s(?:stroke-width)="[^"]*"/g, '')
    .replace(/\bid="([^"]+)"/g, `id="eds-${name}-$1"`)
    .replace(/url\(#([^)]+)\)/g, `url(#eds-${name}-$1)`)
    .trim();
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${viewBox}" fill="none">\n${body}\n</svg>\n`;
}

async function main() {
  const t0 = Date.now();
  // The file endpoint's component maps cover only the nodes it walks, so no depth limit
  const file = await api(`/v1/files/${FILE}`);
  const icons = []; // { id, file }
  (function walk(n, inTabler) {
    const here = inTabler || (n.type === 'FRAME' && n.name === 'Tabler');
    if (here && n.type === 'COMPONENT_SET') {
      for (const v of n.children) {
        const size = v.name.match(/Size=(\w+)/i)?.[1].toLowerCase();
        if (size !== 'm' && size !== 's') throw new Error(`${n.name}: unexpected variant ${v.name}`);
        if (v.visible === false) throw new Error(`${n.name} ${v.name} is hidden in Figma`);
        icons.push({ id: v.id, file: size === 'm' ? `${n.name}.svg` : `${n.name}.s.svg` });
      }
      return;
    }
    if (here && n.type === 'COMPONENT') {
      icons.push({ id: n.id, file: `${n.name}.svg` });
      return;
    }
    for (const c of n.children ?? []) walk(c, here);
  })(file.document, false);

  const names = icons.map((i) => i.file);
  const dupes = names.filter((n, i) => names.indexOf(n) !== i);
  const bad = names.filter((n) => !/^[a-z0-9]+(?:-[a-z0-9]+)*(?:\.s)?\.svg$/.test(n));
  if (dupes.length || bad.length) throw new Error(`names: duplicates ${dupes} / invalid ${bad}`);

  const svgs = new Map();
  for (let i = 0; i < icons.length; i += BATCH) {
    const batch = icons.slice(i, i + BATCH);
    const ids = encodeURIComponent(batch.map((b) => b.id).join(','));
    const { images, err } = await api(
      `/v1/images/${FILE}?ids=${ids}&format=svg&svg_include_id=false&svg_simplify_stroke=true&svg_outline_text=true`
    );
    if (err) throw new Error(err);
    await Promise.all(
      batch.map(async (b) => {
        if (!images[b.id]) return;
        const res = await fetch(images[b.id]);
        if (res.ok) svgs.set(b.file, await res.text());
      })
    );
    process.stdout.write(`\r${Math.min(i + BATCH, icons.length)} / ${icons.length}`);
  }
  console.log();
  const missing = icons.filter((b) => !svgs.has(b.file)).map((b) => b.file);
  if (missing.length) throw new Error(`no image for: ${missing.join(', ')}`);

  mkdirSync(OUT, { recursive: true });
  const keep = new Set(names);
  const removed = readdirSync(OUT).filter((f) => f.endsWith('.svg') && !keep.has(f));
  for (const f of removed) rmSync(OUT + f);
  for (const [f, svg] of svgs) writeFileSync(OUT + f, normalise(svg, f.replace(/(\.s)?\.svg$/, '')));
  console.log(
    `${svgs.size} SVGs in icons/ (${removed.length} removed), ${rateLimited} rate limits, ${Math.round((Date.now() - t0) / 1000)} s`
  );
}

if (process.argv[1] === fileURLToPath(import.meta.url)) await main();
