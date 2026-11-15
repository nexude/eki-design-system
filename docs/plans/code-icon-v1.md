# Icon (code), v1

**Status:** Plan, 2026-11-15. **I1–I12 accepted as recommended and "proceed" (Eki, 2026-11-15).** Code PRD step 6, first component in D12b. D14 gate: no open EDS issue blocks it (#33 is about Figma instance swaps, not code).

**Goal:** `@nexude/eds` 0.2.0 ships every EDS icon as code: one module per icon (S4), an `Icon` Svelte component, an `iconElement()` helper for plain DOM, `icon.css`, a demo page and tests. Second Brain swaps its 80 hand-copied icons for them in its own PR afterwards (I12).

## 1. What I inspected

- **EDS Icons** (Figma `Xn63fyX82s9iLM0vKOFLiG`): 3429 components.
  - 4 sets have `Size=M` / `Size=S` drawings, all visible: `dots`, `dots-vertical`, `grip-horizontal`, `grip-vertical`.
  - `loader-2` carries `Motion/Loader`.
  - The spike's export: every SVG is 24 × 24, colour only as `stroke="white"` / `fill="white"`, no stroke widths, about 1 kB each (§10c).
- **Conventions §1–2:**
  - `Size` S / M / L maps to code as `size="sm" | "md" | "lg"` (see I1).
  - The main text is `label`.
  - Icon colour is the `Graphic/*` counterpart of the label's `Text/*` (§3).
  - `loader-2` spins at `--duration-loader` and is `aria-hidden` (§4).
  - No local icon copies (§9).
- **Second Brain:**
  - **Icon data:** `src/lib/icons.ts` holds 80 hand-copied icons as path data, drawn at a 2 px stroke at every size.
  - **The Svelte `Icon`:** `name`, `size` (number), `filled`. 53 uses: sizes 16 (8×), 20 (5×), 24 (6×) and the 24 default; `filled` once.
  - **`iconElement(name, size, filled)`:** about 15 calls in the editor's plain-DOM node views, several with names taken from data (`def.icon`, `entry.icon`).
  - **`iconCssUrl()`:** draws an icon as a CSS `mask` for external links.
  - **A hand-drawn `GRIP_SVG`:** the editor's drag handle.

## 2. API

| Figma | Code | Notes |
|---|---|---|
| The icon component (`check`, `alert-triangle`…) | `icon` (required): an icon module, `import check from '@nexude/eds/icons/check'` | Static import, so only the icons used are bundled (S4, I2) |
| Size mode S / M / L (`Icon/Size` 16 / 24 / 32, `Icon/Stroke` 1 / 1 / 2) | `size?: 's' \| 'm' \| 'l'` (I1) | Sets `data-size` only when given; otherwise it inherits the size from its context (D4d) |
| Colour bound to `Graphic/*` | inherits `currentColor` | The parent sets `color` to the `Graphic/*` token (I5) |
| (no Figma equivalent) | `label?: string` | Given: `role="img"` + `aria-label`. Omitted: `aria-hidden="true"` (decorative, the default) |
| `Motion/Loader` on `loader-2` | automatic | The module says it spins; nothing to set (I8) |

Plain DOM: `iconElement(icon, { size?, label? }): SVGSVGElement` gives the same markup and classes. The styles come from `@nexude/eds/icon.css`, which the Svelte `Icon` imports itself.

## 3. Decisions

| # | Question | Recommendation | Why |
|---|---|---|---|
| I1 | Size values: Conventions §2 says `size="sm" \| "md" \| "lg"`; the published `tokens.css` (0.1.0, D4d) uses `data-size="s" \| "m" \| "l"` | **`'s' \| 'm' \| 'l'` everywhere, and Conventions §2 changes to match** | One vocabulary, the same letters as Figma's S / M / L and the attribute already on npm. Keeping `sm/md/lg` would mean every component maps one set of names onto the other. **This edits Conventions, so it's your call** |
| I2 | How apps import icons | **One module per icon, deep imports only:** `@nexude/eds/icons/<name>`. No barrel file that re-exports all 3429 | A barrel makes dev servers load every module, a known slowdown with large icon sets. An app that looks icons up by name (Second Brain's editor) keeps a small registry of the ones it uses (I12) |
| I3 | What a module holds | `export default { name, svg, s?, spin? }`: `svg` is the normalised inner markup (paths only, `currentColor`), `s` the S drawing for the 4 sets, `spin: true` on `loader-2` | Plain data: renders the same in Svelte (`{@html}`), plain DOM and a CSS url. About 1 kB each |
| I4 | Where the icons live in the repo | **Normalised SVGs committed in `icons/`** (3429 files, about 3.3 MB). `npm run icons:export` refreshes them from Figma (needs `FIGMA_TOKEN`, your machine only). The JS modules are generated from them at `npm run package` and in tests, and not committed | The PR diff shows exactly which drawings changed in Figma. Generated code stays out of git |
| I5 | Default colour | **`currentColor`** (the surrounding text colour). Components that hold an icon set `color` to the `Graphic/*` token (Conventions §3) | An icon on its own follows its text, which is right in most places. Hard-coding `Graphic/Primary` would fight every component |
| I6 | Stroke | `stroke-width: var(--icon-stroke)` with `vector-effect: non-scaling-stroke` in `icon.css` (D6b) | 1 / 1 / 2 px at S / M / L in screen pixels, as in Figma. Checked in the spike |
| I7 | The 4 S / M sets | **Render both drawings and let CSS pick:** `icon.css` declares two custom properties under `:root` / `[data-size]` (`--eds-icon-m`, `--eds-icon-s`: `inline` or `none`). Each drawing is a nested `<svg>` whose `display` reads one of them. The nearest `data-size` wins, in every browser | Custom properties inherit from the nearest ancestor, so a dense region with `data-size="s"` gets the S drawing even without a `size` prop. No token change needed: these live in `icon.css`, not `tokens.css` |
| I8 | `loader-2` | **Spins by itself** (`spin` in its module): `animation: eds-spin var(--duration-loader) var(--easing-linear) infinite`; the Reduced motion mode slows it to 3 s (token) | Mirrors Figma, where `Motion/Loader` is built into the icon, so Button, IconButton and FileItem get it for free |
| I9 | Licence | Ship Tabler's MIT notice as `ICONS-LICENSE.md` in the package; the README links it | D6: the drawings are Tabler-derived, and MIT requires the notice even though EDS itself is `UNLICENSED` |
| I10 | Tests | **Vitest:** the export (every SVG 24 × 24, only `currentColor`, no `width` / `height` / `stroke-width`, unique valid names, the 4 S drawings present, `loader-2` spins); `Icon` and `iconElement` in jsdom (markup, `aria-*`, `data-size` only when given). **Playwright (D11b):** screenshots of `/icons/demo` in Light and Dark, 16 / 24 / 32 px, the S / M switch in an `s` region, plus a computed check of the stroke widths | D11b planned screenshots per component, from Icon on (P8). jsdom can't compute inherited custom properties or render, so the S / M switch and the stroke are proven in a real browser |
| I11 | Demo | `/icons`: a searchable grid of all 3429 icons (name, S / M / L, theme switch). `/icons/demo`: the component's cases (sizes, inherited size, the S / M sets, `label`, colour, `loader-2`) | The grid doubles as the visual check after every export |
| I12 | Second Brain | **One Second Brain PR after 0.2.0 is published, app-wide rather than view by view:** `icons.ts` becomes a registry of EDS imports under the same names, so `iconElement(name)` callers don't change. `Icon.svelte` wraps EDS `Icon`. Sizes: 16 → `s`, 24 → `m`, and **20 → `m` (5 uses; EDS has no 20)**. `filled` → the `-filled` icons. `GRIP_SVG` → `grip-vertical` (its S drawing). `iconCssUrl()` stays in the app, built from the module's `svg` | It's one registry, not layout. View by view (D13b) would keep 80 hand-copied paths alive for months. **Visible change:** icons go from a 2 px stroke to EDS's 1 px at 16 / 24 px, thinner everywhere at once. That's D13c's EDS look, but it's the biggest single visual change so far |

## 4. Build order

On the EDS branch `feat/icon`:
1. **Export and normalisation:** `scripts/icons/export.mjs` (from the spike) writes `icons/*.svg`; `scripts/icons/build.mjs` generates the modules. Export tests.
2. **Code:** `icon.css`, `Icon.svelte`, `iconElement()`, DOM tests.
3. **Demo and screenshots:** `/icons`, `/icons/demo`, Playwright in CI.
4. **Release prep:** README, `ICONS-LICENSE.md`, version 0.2.0, `npm pack --dry-run`.
5. **One PR.** You publish 0.2.0. Then the Second Brain PR (I12) with its own issue.

## 5. Not in this plan

- `IconButton` and `Button`: the next components in D12b.
- Tabler 3.x drawings (D6c).
- An icon search API or a by-name runtime lookup in EDS.

## 6. Result (2026-11-15)

Built on `feat/icon` as planned. Package version 0.2.0; not published yet.

| What | Checked |
|---|---|
| Export (`npm run icons:export`): 3429 SVGs in 175 s, 0 rate limits; the 4 S drawings on a 16 px grid | Export tests: names, `currentColor` only, no own size or stroke width, viewBoxes, the 4 sets, unique clip ids |
| Modules: 3425, generated before `dev` / `check` / `test` / `package`; not committed | A packed tarball installed in a scratch app resolves `@nexude/eds/icons/check`, `icon.css` and the component |
| `Icon.svelte`, `iconElement()`, `icon.css` (shared markup, so Svelte and plain DOM match) | 10 jsdom tests: SVG namespace (Svelte's `{@html}` inside `<svg>` included), `aria-*`, `data-size` only when given, nested S / M drawings, spin |
| Demo `/icons` (search, 400 at a time) and `/icons/demo` | Browser: 12 Playwright checks in Light and Dark. S / M / L give 16 / 24 / 32 px with 1 / 1 / 2 px lines; an inherited size works; the S drawing shows at S, also when inherited; `loader-2` spins; colour follows `currentColor`. Screenshots compared strictly (every pixel), stable across 3 runs |
| CI: Playwright added | Screenshot comparison runs locally only (`ignoreSnapshots` on CI), because the committed baselines are Windows renders; the checks themselves run on CI |
| `ICONS-LICENSE.md` (Tabler 2.5.0's MIT text), README, Conventions §2 `size="s" \| "m" \| "l"` (I1) | `npm pack`: 6866 files, 710 kB packed, 3.7 MB unpacked; `publint` "All good" |

**Deviation from I10:** the screenshots aren't compared on CI (above). The alternative, Linux baselines produced by a CI job, can come later if a regression slips through.

**Next:** publish 0.2.0 (you), then the Second Brain icon PR (I12).

**Fix, 0.2.1 (2026-11-15):** 0.2.0 exported `iconElement` only from the root entry, which also loads `Icon.svelte`, so code that can't load `.svelte` files (Second Brain's DOM tests, plain Node) couldn't import it. 0.2.1 adds `@nexude/eds/dom` (`iconElement` and the types, no Svelte). A test checks that its import graph never reaches a `.svelte` file. Found while starting the Second Brain icon swap (I12).

**Also fixed in 0.2.1:** the icon build stripped `\n` but not `\r`. On a Windows checkout the SVGs have CRLF line endings, so every module in 0.2.0 carries stray `\r` text nodes between its paths. They draw nothing, but they show up in `textContent`, which broke Second Brain's callout menu tests. The build now drops every line break, and an export test checks that modules hold markup only.
