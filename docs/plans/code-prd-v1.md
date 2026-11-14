# Code PRD v1: the EDS code library

**Status:** **Signed off by Eki, 2026-11-14.** Decisions in §7 (as revised) and §7b. Next: step 2 (icon check), then step 3 (spike), each with a "proceed".
**Written:** 2026-11-10 · **Handover:** `docs/plans/code-prd-handover.md`
**Runs alongside:** `hover-model-v1.md` (B) and `input-status-v1.md` (C), which change the API described here.

---

## 1. Problem

EDS exists only in Figma and in text (`conventions.md`). Second Brain, the first consumer, hand-rolls every control and carries its own token layer named after the old UI Specs variables. So:

- every new app would re-implement buttons, menus and fields from scratch;
- Second Brain and EDS have already drifted apart (selection colour, hover, breakpoints, token names);
- there's no way to check that a Figma component can be built as specified.

## 2. Success criteria

1. Second Brain runs on EDS tokens exported from Figma, with no token values of its own left in `app.css`.
2. The v1 components (§7, D12) are used in Second Brain in place of its hand-rolled ones, with no loss of keyboard or screen reader behaviour.
3. A token change in Figma reaches the app with one export, one PR and one version bump: no hand-copied values.
4. A second app (portfolio or the next personal app) can install the library and get a themed button on screen in under 10 minutes.
5. Every v1 component passes WCAG 2.1 AA checks (contrast in Light and Dark, keyboard, focus ring, names and roles).

## 3. Current state (inspected 2026-11-10)

### Second Brain (`nexude/second-brain` @ `89ef549`)

| Area | Finding |
|---|---|
| Stack | SvelteKit 2, **Svelte 5**, TypeScript, Vite 6, adapter-node, SQLite + Drizzle, Tiptap |
| Deploy | Docker (`npm ci` + build in the image) + Tailscale sidecar; a staging stack beside prod; PWA |
| Styling | Plain CSS. `src/app.css` (585 lines) holds 90 custom properties and the global classes `.btn`, `.pchip`, `.menu*`. Scoped `<style>` elsewhere. No Tailwind, no UI library |
| Token guard | `tests/design-tokens.test.ts` fails on hex, rgb, px font size or px radius outside `app.css` |
| Token names | Old UI Specs names (`--surface-primary`), not EDS code syntax (`--color-surface-*`). Dark only |
| Components | 91 `.svelte` files, ~15k lines. Shared: Menu (+ SelectMenu, OverflowMenu, ContextMenu), Checkbox, Radio, TextField, PropertyField, DateField (native date input), 4 chip components, SectionCard, SortableList, SearchModal, 2 toasts |
| Not components | Buttons: `.btn` class (22 uses) and 84 raw `<button>` elements |
| Missing | Switch (formerly Toggle; not used anywhere), Dialog (6 native `confirm()`, 1 `prompt()`), Tooltip (50 `title=` attributes) |
| Plain-DOM UI | The editor's node views and menus are plain DOM (17 `iconElement()` calls, shared `.menu` classes). They can't use Svelte components |
| Icons | 72 Tabler paths copied by hand into `src/lib/icons.ts` |
| Layout | Sidebar 240, header 80, writing column 720 + 64 gutters, card columns from 1024 with 24 gaps |
| Breakpoints | `max-width: 640px` × 30, `min-width: 1024px` × 1 |
| Hover | 67 `:hover` rules: 23 overlay (5% white), the rest colour swaps. No `(hover: hover)` gating |
| Tests | Vitest + jsdom, 98 files. No Storybook, no visual tests |

### Figma

| Item | Finding |
|---|---|
| Plan | **Pro** (Personal team). The Variables REST API needs Enterprise, so no CI sync |
| Variables | Primitives 99 · Size 11 · Color 56 · Responsive 26 · Brand 7 · Motion 11 = 210. All have web code syntax except 2 Responsive booleans |
| Styles | 58 text styles (IBM Plex Sans and Sans Condensed), 3 effect styles |
| Brand fonts | Instrument: Doto, IBM Plex Sans, IBM Plex Sans Condensed, IBM Plex Mono. Timeless: HWT Artz, PT Serif, Rajdhani, Fira Mono |
| Icons | 3426 components = the full Tabler set by name. Known EDS changes: `icon-placeholder` (added), `grip-vertical` (Size M / S variants), `loader-2` (motion built in). Geometry not yet compared with Tabler |

### Where this contradicts the handover

| # | Handover says | Reality | Effect |
|---|---|---|---|
| X1 | "React or web components"; React Aria / Base UI / Radix | The app is Svelte 5. All three libraries are React-only | D1 and D2 are reframed below |
| X2 | Likely list includes Toggle (now Switch) | Second Brain has no switch | Switch left out of v1 (D12) |
| X3 | Breakpoints 600 / 1024 / 2400 | The app's mobile cut is 640 | D4e |
| X4 | Migration "component by component" | It's also a visual change: the app uses teal for selection, EDS uses neutral; hover differs | D13 |
| X5 | Components only | The editor needs EDS styling in plain DOM | Drives the CSS-first recommendation in D1 |

---

## 4. Proposal in short

A **CSS-first library with thin Svelte 5 components**, in this repo, in three layers:

1. **Tokens:** JSON exported from Figma, built into CSS custom properties named by the Figma code syntax.
2. **Styles:** one class-based stylesheet per component (`.eds-button`, `.eds-menu`), usable from any framework and from the editor's plain DOM.
3. **Svelte components:** markup, props and behaviour on top of those classes, with a headless library under the complex ones.

Second Brain moves over in two stages: tokens first (an alias layer, so nothing breaks), then one component at a time.

---

## 5. Scope

**In (v1)**
- Token export and build (all six collections, text styles, shadows).
- The v1 components in D12, each with a demo page and tests.
- The icon setup.
- Migrating Second Brain to tokens and v1 components.
- Light and Dark themes (Second Brain gets its light mode from this).

**Out**
- Size XL, the Timeless brand's fonts, native apps, a Tauri / Electron shell.
- Components Second Brain doesn't use: Switch, Tabs, Accordion, Pagination, Calendar, DateInput, FileInput, Stepper, Header, Footer, Hero, SideNavigation, Drawer, CommandPalette.
- The app-specific components stay in the app: SortableList, SectionCard, YearInPixels, the editor.
- Storybook, Figma Code Connect, Figma Sites, a public docs site.
- Automatic Figma sync in CI.

## 6. Constraints

- Figma Pro: token export goes through the Plugin API, started by hand.
- Second Brain is in daily use: no big-bang rewrite, every step shippable, verified in staging first.
- Second Brain's Docker build runs `npm ci` without credentials, which limits how a private package can be installed (D9).
- The Figma fixes B (hover), C (input status) and E (housekeeping) land **before the first token export**, because they rename or remove tokens and change component APIs.
- Conventions §1–2 is the API contract: prop names come from there, not from a headless library.

---

## 7. Decisions

`#` = the handover's question number. Each needs a yes, a no or an edit.

| # | Question | Recommendation | Why |
|---|---|---|---|
| D1 | Framework | **Svelte 5 components on a framework-free CSS layer.** Not React, not web components | The app is Svelte 5; React means rewriting 15k lines. The CSS layer covers the editor's plain DOM and any future non-Svelte app. Web components would work everywhere but cost SSR complexity (declarative shadow DOM), form participation and styling across shadow boundaries, for a benefit no current app needs |
| D1b | What will the portfolio and the other apps be built in? | **Assume Svelte / SvelteKit** unless you say otherwise | This is the one fact that could overturn D1. If you expect React or Astro apps, the CSS layer still serves them, but the component layer would need a second implementation |
| D2 | Behaviour layer | **Bits UI** (headless, Svelte 5) under Dialog, Tooltip, Select and Menu. Native elements for Button, Checkbox, RadioButton, TextField | Focus trapping, dismissal, typeahead, collision handling and ARIA wiring are where hand-rolled components go wrong. Alternatives: **Ark UI** (Zag state machines, multi-framework, a hedge if D1b isn't Svelte, but a thinner Svelte community); **native only** (`<dialog>`, Popover API, CSS anchor positioning: no dependency, but menus and selects still need hand-written keyboard logic); **Melt UI** (lower level, more assembly). Versions and Svelte 5 support get verified in the spike (step 3) before committing |
| D2b | Keep or replace Second Brain's Menu? | **Port its keyboard model into the EDS Menu on Bits UI; decide after the spike** | The existing Menu is tested and works (Carbon model, submenu, typeahead). Replacing working code is a risk; keeping it means EDS has one hand-rolled overlay beside library-backed ones. The spike builds the EDS Menu on Bits UI and compares behaviour against `tests/menu.test.ts` |
| D3 | Token pipeline | **Agent exports via the Plugin API on request → `tokens/*.json` (W3C design tokens format) committed here → a small build script writes the CSS.** The export script is committed too | Pro plan rules out the REST API. A committed script makes the export repeatable and the JSON diff reviewable in a PR. Figma → JSON is one-way; the JSON is the truth for code |
| D3b | Style Dictionary or an own build script? | **Own script (~150 lines)** | The names already exist as Figma code syntax, so there's nothing to transform. The hard part is the mode → selector mapping (D4), which needs custom code in Style Dictionary anyway. Tradeoff: we maintain it. Revisit if a second output (native, another format) appears |
| D4a | Color modes | `:root` = Light; `@media (prefers-color-scheme: dark)` on `:root:not([data-theme="light"])`; `[data-theme="dark"]` forces Dark | System preference by default, user override possible, no flash with SSR if the attribute is set server-side |
| D4b | Brand modes | `:root` = Instrument; `[data-brand="timeless"]` | One attribute on `<html>`. Timeless tokens ship, its fonts don't (D7) |
| D4c | Motion modes | Default on `:root`; Reduced under `@media (prefers-reduced-motion: reduce)` | As in Conventions §4 |
| D4d | Size modes | `:root` = M; `[data-size="s"]` / `[data-size="l"]` re-declare the 11 Size variables. A component sets the attribute **only when its `size` prop is given**; otherwise it inherits | Matches Figma's per-instance mode for explicit sizes, and lets a dense region (a table, a toolbar) set S once. **Deviation to accept or reject:** in Figma every variant sets its mode explicitly; here the default inherits. The alternative (every component always sets M) is stricter but makes dense regions verbose |
| D4e | Responsive modes | Mobile first; Tablet from **600**, Desktop from **1024**. Second Brain moves its 30 `640px` queries to 600 | One set of breakpoints. 600 vs 640 only affects windows 600–640 px wide (small tablets, split screen). Wide (2400) has no token mode, so it's layout-only |
| D5a | Text styles | **Generated utility classes** (`.eds-text-ui-m-medium`) for app code, built from the 58 styles. Component styles declare the same properties from the type variables | A `font:` shorthand variable can't carry letter-spacing, case or underline. Classes can. Responsive sizes come through the variables for free |
| D5b | Shadows | `--shadow-s` / `-m` / `-l` as full `box-shadow` values composed from `Shadow/Ambient` and `Shadow/Key` | One variable per effect style; theme-aware through the colour tokens |
| D5c | Grids | Documentation only, no code | As in the handover |
| D6 | Icons | **`@tabler/icons` (the SVG source package), pinned to the version EDS Icons was built from; same names.** An `Icon` component plus an `iconElement()` helper for plain DOM. EDS-only icons live in the library | Replaces 72 hand-copied paths. The Svelte-only package can't serve the editor's plain DOM. Stroke width binds to `Icon/Stroke`. **Open:** geometry comparison against Tabler and finding the matching version (step 2) |
| D7 | Fonts | **v1 ships Instrument only**, via `@fontsource` (IBM Plex ×3, Doto): all OFL. Timeless: PT Serif, Rajdhani and Fira Mono are OFL; **HWT Artz is a commercial face**, so web use needs a licence or an Adobe Fonts kit and it can't be bundled in the package | Second Brain only needs Plex. I haven't verified HWT Artz's terms beyond it not being open source: you'd need to check how you licensed it |
| D8 | Localisation | Dates through `Intl` with a `locale` prop (default from `<html lang>`); `fi-FI` gives d.m.yyyy and Monday first. No hardcoded strings in components: labels are props, default accessible names are overridable. Labels wrap or hug, never fixed width | Second Brain stores ISO dates and uses a native date input today, so v1 has no date component. The rule is set now so Calendar / DateInput follow it later |
| D9 | Packaging | **One package in this repo, published to public npm**, semver, consumed by Second Brain as a normal dependency | Second Brain's Docker build has no credentials: a private git dependency or GitHub Packages would need a token in the image build and CI. Public npm needs none. **Your call, and partly irreversible:** published versions can't be reused or fully withdrawn, and the design system becomes public. Fallback: GitHub Packages with a read token as a build secret |
| D9b | Package name | `@nexude/eds` | Needs the `nexude` scope to be free on npm or already yours: to check before step 4 |
| D9c | Where components are developed first | **In this repo from day one**, linked into Second Brain locally during development | The handover says "build what Second Brain needs and pull it into the library as you go". Building inside the app and extracting later means doing the packaging work twice |
| D10 | Code docs | **The package's own SvelteKit app as the demo site**: one route per component showing its states. No Storybook | A Svelte library project is already a SvelteKit app (`src/lib` = library, `src/routes` = playground), so this costs nothing extra and doubles as the visual-test target. Split: Figma = how it looks, `conventions.md` = the rules, demos = how it behaves. Demos link to the other two and repeat neither |
| D11 | Agent workflow | Per component: Figma spec + Conventions → `docs/plans/code-<component>-v1.md` (props table mapped from §1–2, decision table) → proceed → build with demo + tests → PR → you review the demo → release → a Second Brain PR that swaps the usages (counted) → skill and audit updated | Same inspect / plan / proceed loop as the Figma work |
| D11b | Tests per component | Vitest DOM tests for behaviour, axe for accessibility, Playwright screenshots of the demo in Light and Dark | Screenshots catch token regressions that unit tests can't |
| D12 | v1 components (**revised 2026-11-14** after the Second Brain redesign, `second-brain-redesign-v1.md`) | **Core:** Icon, Button, IconButton, Tag, ListItem, Card, Menu (+ Select), Checkbox, Notification (inline + toast), Dialog. **Next:** Accordion, Drawer, SegmentedControl, TextField, Tooltip, CommandPalette. **Later:** Table (after its library rebuild). Not Switch | The redesigned screens lean on ListItem, Card, Accordion, Drawer and segmented scales; the first list came from the current app's markup |
| D12b | Build order | Tokens → Icon → Button, IconButton → Tag → ListItem → Card → Checkbox → Menu, Select → Notification → Dialog, then the Next group as views need them | Simple and most-used first; each view in D13 needs its components first |
| D13a | Migration stage 1 | **Token alias layer:** Second Brain imports the EDS token CSS and redefines its 90 variables as aliases of EDS ones. A mapping table (old → new, with value differences) comes first | Nothing in the 91 components changes, and light mode starts working. Value differences show up here and get reviewed once |
| D13b | Migration stage 2 (**option B, decided 2026-11-14**) | **View by view:** once the core components exist, rebuild one view at a time to its redesigned layout (dashboard first, then the redesign's wave order), staging first; aliases are deleted when nothing uses them; the token test ends up allowing only EDS variables | Swapping components into today's layouts and then re-laying out every view would do each screen twice. Cost: bigger PRs than single-component swaps |
| D14 | EDS issues #24–#34 (from the redesign) | **A gate per component:** a component's open issue (e.g. ListItem #24) is fixed in Figma before that component is coded; the rest don't wait | They change component APIs, like the hover and input-status work did |
| D13c | The visual differences (X4) | **Second Brain adopts EDS** (neutral selection, the reworked hover) and its `DESIGN.md` is rewritten to match | One source of truth is the point of the exercise. The cost: the app's "Signal Rule" (teal = selected) goes away. If you'd rather keep teal selection in the app, that's a tone or theme decision to make in EDS first, not an app override |

---

## 7b. Eki's decisions so far (2026-11-10)

| # | Decision |
|---|---|
| D1b | **Not known yet** what the portfolio and next apps are built in. The recommendation stands (Svelte components on a framework-free CSS layer); the CSS layer is the hedge. Rust came up: it's used for back ends, tooling and desktop shells (Tauri), while the UI in those apps is still HTML and CSS, so it doesn't change this choice |
| D4d | **Accepted:** size inherits from context unless the prop is set |
| D4e | **Accepted:** Second Brain moves from 640 to 600 |
| D7 | **Accepted:** v1 ships Instrument fonts only |
| D9 | **Public npm, no licence** (visible, all rights reserved; `"license": "UNLICENSED"` in `package.json`) |
| D13c | **Yes:** Second Brain adopts EDS's look; its `DESIGN.md` gets rewritten |

| E (handover) | **Size XL removed** from Figma too (2026-11-11): `docs/plans/size-xl-removal-v1.md` |
| D (handover) | **Layout tokens parked** until Second Brain is redesigned on EDS: `docs/plans/second-brain-redesign-handover.md` |

| D12, D12b | **Revised list and order accepted** (2026-11-14) |
| D13a, D13b | **Option B: view by view** after the token alias layer (2026-11-14) |
| D14 | **A gate per component** for EDS issues #24–#34 (as recommended) |
| Rest of §7 | **As recommended** (2026-11-14): D1, D2, D2b, D3, D3b, D4a–c, D5a–c, D6, D8, D9b, D9c, D10, D11, D11b. D9b's name `@nexude/eds` still needs an npm availability check before step 4 |

**Signed off 2026-11-14.**

## 8. Open questions

1. **D1b:** what are the portfolio and the next apps built in?
2. **D9:** is a public npm package acceptable?
3. **D7:** how is HWT Artz licensed?
4. **Icons:** which Tabler version matches EDS Icons, and were any glyphs redrawn? (step 2)
5. **Token values:** how far do Second Brain's dark values differ from EDS Dark? (the D13a mapping table answers this)
6. **Second Brain's extra tokens:** `Graph/Diverging`, pixel colours and `--text-on-brand` have no EDS counterpart in the semantic Color collection as far as I've seen. Do they join EDS or stay app-local?
7. **Item E:** are the 3 unused colour tokens deleted and published? What happens to Size XL in Figma?

## 9. Risks

| Risk | Mitigation |
|---|---|
| Bits UI doesn't fit the EDS Menu model (submenu, typeahead, context menu) | Spike in step 3 before any component is built; fallback is native + the existing keyboard code |
| The token export drifts from Figma between exports | The export is one command; the PR diff shows every change; the Foundation docs page stays the visual check |
| Hover (B) or input status (C) changes after components are built | B, C and E are gates before step 4 |
| The alias layer hides broken mappings | The mapping table is reviewed before it's applied; staging screenshots before and after |
| Two apps pin different library versions | Semver, a changelog, and breaking token renames only in major versions |

## 10. Steps (each needs a "proceed")

| Step | What | Output |
|---|---|---|
| 0 ✅ | You decide D1–D14 | Recorded in §7b (2026-11-14) |
| 1 ✅ | Figma fixes B, C, E done and published; D parked until after the redesign | – |
| 2 | Icon check: find the Tabler version, compare geometry on a sample, list changed icons | A table in this plan |
| 3 | Spike: token export script + build, and one overlay (Menu) on Bits UI, in a throwaway branch | A go / no-go on D2, D2b, D3b |
| 4 | Package scaffold, token export, CSS build, demo app, test setup | First release with tokens only |
| 5 | Second Brain stage 1: mapping table, then the alias layer | App on EDS tokens, light mode available |
| 6 | Components in D12b order, one plan and one PR each (D14 gate per component); then Second Brain view by view (D13b), dashboard first | v1 complete |
| 7 | Docs: Conventions (code sections), skill, audit | – |

## 11. Log

- **2026-11-14:** Eki decided D12 (revised list), D13 option B (view by view), the rest as recommended; D14 added (EDS issues as a per-component gate). **PRD signed off.**

- **2026-11-10:** Eki decided D4d, D4e, D7, D13c; D1b unknown; D9 open (§7b).
- **2026-11-10:** Inspected Second Brain and Figma (plan, variables, styles, Brand fonts, icon count). Draft written. Hover interview held; notes in `hover-model-v1.md`.
