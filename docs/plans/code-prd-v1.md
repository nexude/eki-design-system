# Code PRD v1: the EDS code library

**Status:** **Signed off by Eki, 2026-11-14.** Decisions in §7 (as revised) and §7b. Steps 2–5 done: `@nexude/eds@0.1.0` published, and Second Brain is on EDS tokens (second-brain #346, 2026-11-15). Breakpoint moved to 600 px (second-brain #348). Step 6 in progress: Icon done (0.2.1, Second Brain on EDS icons); Button / IconButton in progress (`code-button-v1.md`, B1–B12 accepted).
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
| D6 | Icons | **`@tabler/icons` (the SVG source package), pinned to the version EDS Icons was built from; same names.** An `Icon` component plus an `iconElement()` helper for plain DOM. EDS-only icons live in the library | Replaces 72 hand-copied paths. The Svelte-only package can't serve the editor's plain DOM. Stroke width binds to `Icon/Stroke`. **Revised after step 2 (§10b):** EDS Icons is Tabler 2.5.0 under current names, so the icons are generated from 2.5.0 plus a rename map, not taken from the current package. Waiting for your decision |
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
| D12, D12b | **Revised 2026-11-16 (Eki):** Checkbox, RadioButton and **Switch** are built with ListItem (its trailing controls), so Switch joins v1 and reverses D12's "Not Switch"; Checkbox moves up from after Card (`code-listitem-v1.md` §7) |
| D12 | **Revised 2026-11-16 (Eki):** **Panel** joins v1 core next to Card: in Figma it's now its own component (it was `Card Type = Panel`), and both are built in one step (`code-card-panel-v1.md`) |
| D13a, D13b | **Option B: view by view** after the token alias layer (2026-11-14) |
| D14 | **A gate per component** for EDS issues #24–#34 (as recommended) |
| D6 | **Revised after step 2 (2026-11-14): icons are exported from EDS Icons** via the REST images endpoint with a personal access token, not taken from `@tabler/icons` (§10b) |
| D6b, D6c, D6d | **As recommended** (2026-11-14): non-scaling stroke from `--icon-stroke`; stay on the 2.5 drawings; leave the 3 name flags |
| Rest of §7 | **As recommended** (2026-11-14): D1, D2, D2b, D3, D3b, D4a–c, D5a–c, D6, D8, D9b, D9c, D10, D11, D11b. D9b's name `@nexude/eds` still needs an npm availability check before step 4 |
| D2, D2b, D3, D3b, D6 | **Go after the spike** (2026-11-15); D2b = replace Second Brain's Menu (§10c) |
| S1 | **As recommended** (2026-11-15): the menu doesn't close on scroll or resize |
| S2 | **Fixed in Figma** by Eki (2026-11-15): `Space/72` → `var(--space-72)` |
| S3 | **S variants kept and extended** (2026-11-15): Eki adjusted the dotted icons; `dots`, `dots-vertical`, `grip-horizontal` and `grip-vertical` are now sets with `Size=M` / `Size=S`, all visible (3429 components). Normal scaling doesn't work well for them, so the S drawing is used at S |
| S4 | **As recommended** (2026-11-15): one ES module per icon; the shape is in §10d |
| D2, D2b | **Reversed 2026-11-16 (Eki):** no Bits UI. Menu is built on Second Brain's own Menu code (`menu.ts` and its tests) ported into EDS. Dialog and Tooltip are decided in their own plans, native elements first (`<dialog>`, the Popover API). Reverses the "Go after the spike" row above (`code-menu-v1.md`) |
| S1 | **Reversed 2026-11-16 (Eki, as recommended):** the menu closes on page scroll and resize, as Second Brain's does. Reverses the S1 row above (`code-menu-v1.md` C5) |
| Inputs | **2026-11-17 (Eki):** every input in one go on a shared field layer (`code-inputs-v1.md`). Buttons sit inside the field, one size down, no borders of their own; this reverses the split-field rule of 2026-11-07 (Conventions §6). Code takes `error` / `success` message strings where Figma has the `Invalid` / `Success` booleans |
| Notification | **Revised 2026-11-17 (Eki, as recommended):** one `Notification` in code too (`type` inline / banner / toast) plus `Toaster` + `toast()`. Reverses the "three in code" note in `notification-v1.md` (2026-11-08) (`code-notification-v1.md` C1) |
| D12b | **Revised 2026-11-16 (Eki, as recommended):** Select leaves the "Menu, Select" pair and gets its own step after TextField, since it's a field and Field isn't coded (`code-menu-v1.md` C2) |

**Signed off 2026-11-14.**

## 8. Open questions

1. **D1b:** what are the portfolio and the next apps built in?
2. **D9:** is a public npm package acceptable?
3. **D7:** how is HWT Artz licensed?
4. ~~**Icons:** which Tabler version matches EDS Icons, and were any glyphs redrawn?~~ Answered in §10b: Tabler 2.5.0, none redrawn. New questions D6 (revised), D6b–D6d there.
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
| 2 ✅ | Icon check: find the Tabler version, compare geometry on a sample, list changed icons | §10b (2026-11-14); D6 revised, waiting for your decision |
| 3 ✅ | Spike (§10c, 2026-11-14): token export script + build, and one overlay (Menu) on Bits UI, in a throwaway branch. **Plus an icon export check** (added 2026-11-14, D6): with your personal access token, export a batch of EDS Icons through the REST images endpoint (SVG), measure batch size, rate limits and time for all 3425, normalise the output (stroke → `currentColor`, D6b stroke handling) and render a few at S / M / L next to Figma screenshots | A go / no-go on D2, D2b, D3b and the D6 export route |
| 4 | Package scaffold, token export, CSS build, demo app, test setup. Plan in §10d | First release with tokens only |
| 5 ✅ | Second Brain stage 1: mapping table, then the alias layer. Plan and mapping table: `code-step5-token-aliases-v1.md` (A1–A9) | App on EDS tokens, light mode available |
| 6 | Components in D12b order, one plan and one PR each (D14 gate per component); then Second Brain view by view (D13b), dashboard first | v1 complete |
| 7 | Docs: Conventions (code sections), skill, audit | – |

## 10b. Step 2 result: the icon check (2026-11-14)

**Method.** Read every component name in EDS Icons (Plugin API, read-only) and matched it against every `@tabler/icons` release. Measured each icon's geometry in Figma (vector paths → length, centroid and spread at 0.1 px) and compared that with the same measure from the Tabler source (`tabler-nodes.json`). Separately compared all of Tabler 2.5.0 with today's 3.52.0. Scripts and data are in the session scratchpad, not committed.

**Answer: EDS Icons is unmodified Tabler 2.5.0 (released 2023), renamed to current Tabler names, plus 8 later or EDS-own icons.** No glyph was redrawn.

| What | Count | Detail |
|---|---|---|
| Components in EDS Icons | 3425 | 3424 icons + the `grip-vertical` set (Size M / S) |
| Same name as in Tabler 2.5.0 | 3366 | The marker icons of 2.0–2.5 are all present, none from 2.6 or later. 2.5.0 has 3419 icons |
| Renamed to the current Tabler name | 52 | Tabler fixed typos and renamed these after 2.5: `24-hours` → `hours-24`, `2fa` → `auth-2fa`, `3d-*` → `cube-3d-*` / `rotate-3d`, `123` → `number-123`, `building-hospital` → `hospital`, `code-asterix` → `code-asterisk`, `currency-rubel` → `currency-ruble`, `discount-2(-off)` / `discount-check(-filled)` → `rosette-discount*`, `hand-rock` → `hand-love-you`, `kering` → `kerning`, `mood-confuzed` / `mood-suprised` → `mood-confused` / `mood-surprised`, `physotherapist` → `physiotherapist`, `question-circle` → `help-circle`, `seeding(-off)` → `seedling(-off)`, `sport-billard` → `sport-billiard`, `{circle,hexagon,square}-N-filled` → `*-number-N-filled` (29), `arrow-top-circle` → `arrow-up-circle` |
| Dropped from 2.5.0 | 2 | `box-seam` (a duplicate of `package`); 2.5's old `arrow-up-circle` drawing (the same glyph lives on as `circle-arrow-up`) |
| Added later from newer Tabler | 7 | `clock-plus` (2.8), `calendar-sad`, `calendar-smile` (2.40), `calendar-week`, `calendar-month` (2.41), `tabs`, `vault` (3.46). Geometry matches the current Tabler drawings |
| EDS-own | 3 | `icon-placeholder` (not Tabler); `grip-vertical` `Size=S` (hand-drawn 16 px: 1 px dots on a 4 px grid); `loader-2` (Tabler geometry plus `Motion/Loader`) |
| `Custom` frame | 6 | `360`, `360-view`, `droplet-filled-2`, `gender-trasvesti`, `message-circle-2(-filled)`: in 2.5.0, removed from Tabler since |
| Geometry sample | 130 icons, 0 edits | Every Core icon that comes from Tabler, every rename type, all 7 later additions, all 6 Custom, about 30 icons Tabler later redrew and about 20 it didn't, plus common ones (`bell`, `bookmark`, `filter`…). 3 false alarms (`number-123`, `squares-filled`, `droplet-filled-2`): Tabler paths that run out and back over themselves import into Figma as one line |
| **Tabler redrew since 2.5.0** | **385 of 3409 (11 %)** | 337 of them by more than 1 px. **10 are Core icons:** `copy`, `calendar`, `alert-triangle`, `alert-triangle-filled`, `logout`, `login`, `external-link`, `eye`, `info-circle`, `info-circle-filled`; `alert-octagon(-filled)` differ by ≤ 0.25 px |

**What this means for D6.** "Pin `@tabler/icons` to the version EDS was built from, same names" doesn't work as written:
- **2.5.0** has the right drawings, but 59 EDS names don't exist in it (the 52 renames and the 7 later icons).
- **The current 3.x** has the names, but 385 drawings differ from Figma, 10 of them in components (the calendar loses its day mark, `copy` and `eye` are redrawn).

**Other things the code has to handle:**
- **Stroke.** Tabler draws at 2 px; EDS strokes are 1 / 1 / 2 px at S / M / L, in screen pixels. Scaling a 24 px viewBox down to 16 px also scales the stroke (1 px becomes 0.67), so the paths need `vector-effect: non-scaling-stroke` and `stroke-width: var(--icon-stroke)`.
- **Names that no longer match current Tabler** (flags, not fixed): `accessible-off-filled` and `align-justified` aren't in Tabler 3 any more but sit outside `Custom`. `squares-filled` is a hatched outline in 2.5 and a solid shape in 3.x. Nothing in the components uses them.

### Decisions (step 2)

| # | Question | Recommendation | Why |
|---|---|---|---|
| D6 (revised) | Where the code icons come from | **Generate them at build time from `@tabler/icons@2.5.0` (exact pin, devDependency only) under EDS names:** a committed rename map (52 rows) plus 9 vendored SVGs (the 7 later Tabler icons, `icon-placeholder`, `grip-vertical` S). The package ships its own icon modules and keeps Tabler's MIT notice | Matches Figma exactly with no credentials or Figma access in the build. The map is the record of every difference. **This changes D6, so it's yours to accept.** Alternatives: **(a) export all 3425 SVGs from Figma** through the REST images endpoint with your personal access token (it works on Pro, unlike Variables). Figma stays the only source, but it needs a token, converts arcs to curves, and the export script has to normalise the white `stroke`. Worth it only if EDS starts redrawing glyphs. **(b) Current Tabler 3.x**: simplest, but 385 icons, 10 of them in components, wouldn't match Figma |
| D6b | Stroke in code | `vector-effect: non-scaling-stroke` on every path, `stroke-width: var(--icon-stroke)`, size from `var(--icon-size)` | Matches Figma's absolute 1 / 1 / 2 px. Without it, S icons render at 0.67 px |
| D6c | Move EDS Icons to Tabler 3.x? | **Not now.** Stay on 2.5 drawings in Figma and code; revisit as its own plan if you want the newer glyphs | It's a Figma-side redraw of 385 icons (10 in components) with visual changes. Code follows whatever Figma has |
| D6d | The 3 name flags (`accessible-off-filled`, `align-justified`, `squares-filled`) | **Leave them;** code uses the EDS names as they are | Unused, and renaming is a library edit. Moving the first two into `Custom` is a 2-icon tidy-up for whenever you next publish Icons |
| **D6 decided** (Eki, 2026-11-14) | | **Option (a): export every icon from EDS Icons** through the Figma REST images endpoint (SVG) with Eki's personal access token. Figma is the only source; EDS accepts drifting further from Tabler over time | The library's organisation is worth keeping as the source. Consequences: the token lives in a local env var (`FIGMA_TOKEN`), never committed or in CI; an export is run by hand like the token export (D3) and the SVG diff is reviewed in the PR; the export normalises Figma's output (the white `stroke` → `currentColor`, the stroke width → D6b) and keeps component names as icon names; `grip-vertical` exports both variants. Tabler's MIT notice still ships, since the drawings are Tabler-derived |
| D9b (check) | Is `@nexude/eds` free? | **The name is free** (registry 404; no packages under `@nexude`). Whether the `nexude` scope can be yours I couldn't tell without logging in: create the npm user or org `nexude` (or check you already have it) before step 4 | A scope belongs to the npm user or org of the same name |

---

## 10c. Step 3 result: the spike (2026-11-14)

Throwaway branch `spike/step3` (worktree `../eki-design-system-spike`, folder `spike/`, uncommitted). Svelte 5.57, Vite 6, Vitest 3 + jsdom 25 (Second Brain's test stack), Bits UI 2.21.0.

### Tokens (D3, D3b): go

| Check | Result |
|---|---|
| Export | One read-only Plugin API call returns all 210 variables (6 collections, every mode, aliases, code syntax), the 58 text styles and the 3 shadows: about 25 kB in a compact form. A small converter writes 7 W3C token files (`tokens/<collection>.json` + `styles.json`); other modes sit in `$extensions.eds.modes`, the CSS name in `$extensions.eds.css` |
| Build | Own script, ~170 lines, no Style Dictionary: 210 variables → 28.7 kB of CSS. Aliases stay `var(--target)`, so every mode keeps working. The script fails on duplicate CSS names |
| D4 in the browser | Checked on computed values: Light / Dark from the system setting, and `data-theme` overriding it, also on a nested region; `data-size="s"` / `"l"` (24 / 56 px heights, 2 px stroke at L); `data-brand="timeless"` (Rajdhani, radius 40); 375 px gives the Mobile text sizes (Body/M 16), 1024 the Desktop ones (18). Reduced motion is emitted but wasn't emulated |
| Text styles and shadows (D5a, D5b) | 58 utility classes (`.eds-text-label-s-medium` = Plex Sans Condensed 500, Body/S size, uppercase); `--shadow-s/m/l` from the two shadow colours, theme-aware |

**Found in the Foundations data:**
- **`Space/72` has the code syntax `var(--space-64)`**, a duplicate of `Space/64`. The build stops on it. **Fix in Figma** (yours: one field on one variable).
- **Variable names are unique per collection only:** `Radius/Full` exists in Primitives and in Brand. Aliases are resolved Primitives first. Fine, but worth knowing.
- **3 colours are an alias plus an opacity** (`Surface/ModalOverlay`, `Shadow/Ambient`, `Shadow/Key`). They become `color-mix(in srgb, var(--color-…) 40%, transparent)`.
- `Opacity/Hover` / `Pressed` are stored as 8 / 12 and become 0.08 / 0.12. The 2 Responsive booleans have no code syntax and are skipped.
- Responsive's Tablet values all equal Mobile today, so the 600 px block is empty. It costs nothing and picks up any later Tablet value.
- **The export passes through the agent's context:** the Plugin API result is relayed into `tokens/figma-export.json`. That's fine at 25 kB and is what D3 describes. Variables over REST still need Enterprise.

### Menu on Bits UI (D2, D2b): go

| Check | Result |
|---|---|
| Keyboard model vs Second Brain's `tests/menu.test.ts` | Same behaviour on every point. 12 DOM tests pass in jsdom (open on the first enabled item; ↑ / ↓ skip headings, dividers and disabled items and wrap; Home / End; typeahead that skips disabled items; Enter activates, closes and returns focus; Space toggles a checkbox and keeps the menu open; → opens a submenu only where there is one, ← goes back; a disabled item never activates; Esc closes and returns focus; roles, `aria-label`, `aria-disabled`, `aria-haspopup`, `aria-expanded`). Also checked with real key presses in the browser |
| Placement (Second Brain's 7 `placeMenu` tests) | Can't run in jsdom (no layout); checked in the browser: end-aligned at the right edge, inside the viewport; submenu flips left at the edge; flips above at the bottom (4 px gap); a long menu caps 8 px from the screen edge and scrolls |
| Styling | All EDS: one `menu.css` on the tokens (state layer, keyboard-only inset two-tone ring via `data-modality`, Shadow M). Bits UI adds no styles |
| Test setup | jsdom needs small shims: `ResizeObserver`, and Testing Library told to include the floating layer (jsdom's empty accessible names there mean items are found by text) |

**Differences from Second Brain's Menu** (decisions below): it doesn't close when the page scrolls or the window resizes; a menu taller than the space below shrinks and scrolls instead of moving to the top of the screen. Not built in the spike: single select (Bits UI `RadioGroup`), the context menu (`ContextMenu`).

**The editor's plain-DOM menus** (`menu-dom.ts`, `block-menu.ts`) don't use Second Brain's `menu.ts` at all; they share only the `.menu*` CSS. They're unaffected by D2 and need only the CSS layer (D1).

### Icon export (D6): go

| Check | Result |
|---|---|
| Access | Your token's file-content scope is enough: the file endpoint lists the components, the images endpoint renders SVG. (The `/components` endpoint wants another scope; not needed) |
| Full run | **All 3425 icons in 87 s**: 1 file call + 35 image calls of 100 ids, then the SVG downloads. A second run straight after hit 14 rate limits (`429`); waiting the 1–3 s Figma asks for finished it cleanly |
| Output | Uniform: every SVG 24 × 24, colour only as `stroke="white"` / `fill="white"`, no stroke widths, 12,466 paths, one `clipPath` (`icon-placeholder`). Normalising is three replacements. 3.3 MB in total (959 B on average), so the package must ship one module per icon, not a bundle |
| Rendering | 16 / 24 / 32 px with 1 / 1 / 2 px lines (`vector-effect: non-scaling-stroke`, D6b), colour from `currentColor` |
| Found | **`grip-vertical` `Size=S` is hidden on the canvas** (the variant has `visible: false`), so Figma renders nothing for it. Library question for you |

### Decisions (step 3)

| # | Question | Recommendation | Why |
|---|---|---|---|
| D2 | Bits UI under Menu, Select, Dialog, Tooltip? | **Go** | It matches the tested keyboard model and placement with no EDS-specific behaviour code, works under Svelte 5 and in Second Brain's test stack |
| D2b | Port Second Brain's Menu or replace it? | **Replace it** with the EDS Menu on Bits UI as each view moves (D13b); retire `menu.ts` and `Menu.svelte` when nothing uses them. Its unit tests become the DOM tests above | Porting would mean keeping a second keyboard implementation beside the library's. The editor's menus aren't affected |
| D3, D3b | Plugin API export + own build script | **Go** | Works end to end; the mode → selector mapping is the only real logic and it's ~60 of the ~170 lines |
| D6 | Figma REST export with your token | **Go** | Full set in under 2 minutes, uniform output |
| S1 | Close the menu when the page scrolls or the window resizes, like today? | **No:** keep Bits UI's behaviour (the menu follows its trigger) | Less custom code; a menu that stays put on scroll is the common web pattern. Say if the app's behaviour matters to you |
| S2 | `Space/72`'s code syntax | **You fix it in Figma** (`var(--space-72)`) before the first real export | The build refuses duplicates |
| S3 | `grip-vertical` `Size=S` is hidden | **Check in Figma:** unhide it if it's meant to be used, or remove the variant | Code can't export a hidden variant |
| S4 | Icon packaging | **One ES module per icon** (plus an `iconElement(name)` helper for plain DOM that imports by name), decided in the step 4 plan | 3.3 MB can't ship as one file; Second Brain uses ~72 icons |

---

## 10d. Step 4 plan: the package scaffold (2026-11-15)

**Goal:** this repo becomes the `@nexude/eds` package with tokens only, plus a demo app and the test and lint setup every later component uses. Built from the spike, which has already shown each piece working. The output is a PR and a package ready to publish. **Publishing is yours** (P10).

**Inspected for this plan:**
- **Second Brain's tooling:** SvelteKit 2, Vite 6, TS 5, Vitest 3 + jsdom 25, Prettier + ESLint 9 + `svelte-check`. CI runs lint, check and test on Node 22.
- **SvelteKit 3 is out** (3.0 on 2026-10-01, 3.2 on 11-10), but it needs Vite 8 and TS 6. The latest 2.x is 2.70.4.
- **EDS Icons now has 3429 components.** 4 sets have `Size=M` and `Size=S` (`dots`, `dots-vertical`, `grip-horizontal`, `grip-vertical`), all visible.

| # | Question | Recommendation | Why |
|---|---|---|---|
| P1 | Where the package lives | **The repo root:** `package.json` at the top, `src/lib` (the library), `src/routes` (the demo, D10), `tokens/`, `scripts/`. `docs/` stays as it is. Branch `feat/package-scaffold` off `main` | One package (D9), so a `packages/` folder only adds a level |
| P2 | Stack versions | **SvelteKit 2.70 + Vite 6 + `@sveltejs/package`, TS 5, Vitest 3 + jsdom 25**, the same as Second Brain. The package's only peer dependency is `svelte ^5` | The demo and the tests run on the stack the consumer runs. **Flag:** Kit 3 is newer. Moving to it means Vite 8 and TS 6 in both repos, so it's its own plan, for both at once |
| P3 | Lint and format | Copy Second Brain's setup: Prettier (single quotes) + ESLint 9 flat config + `svelte-check`. Commands: `npm run check`, `npm test`, `npm run lint`, `npm run format` | One house style across both repos |
| P4 | Token export | The Plugin API code is committed as `scripts/figma/export-variables.js`. On request, the agent runs it in Foundations (read-only) and saves the result to `tokens/.figma-export.json`, which is gitignored. `npm run tokens` turns that into `tokens/*.json` (W3C format, committed: the truth for code, D3) and then builds the CSS | The PR diff shows the token JSON, not Figma's raw dump. One command after the export |
| P5 | The built CSS | **Commit `src/lib/styles/tokens.css`**: the 210 variables, the D4 mode blocks, `--shadow-*` and the 58 `.eds-text-*` classes. A test fails if the committed CSS differs from a fresh build | You can review the CSS change in the PR, and it can't go stale |
| P6 | Package exports in 0.1.0 | `@nexude/eds/tokens.css` and `@nexude/eds/fonts.css` (Instrument via `@fontsource`: Plex Sans, Sans Condensed, Mono, plus Doto, D7). `fonts.css` is kept separate so an app that already loads its fonts doesn't load them twice. No Svelte components yet | Second Brain already loads Plex from `@fontsource`. "Tokens only" as step 4 says |
| P7 | Demo app | `/` (index) and `/tokens`: colour swatches resolved live, spacing, radius, size, type classes and shadows, with switches for theme, size and brand that set the D4 attributes. Local only (`npm run dev`), not deployed | The visual check for every export. A public docs site is out of scope (§5) |
| P8 | Tests in step 4 | Vitest on the build: no duplicate CSS names; every Figma variable emitted; every `var()` resolves to a declared variable; each D4 block exists with the right selector; the committed CSS is current. jsdom setup (with the spike's shims) ready for components. **Playwright screenshots (D11b) come with the first component** (Icon) | Tests for what exists. Screenshots of a token page alone would add a browser download to CI for little gain. **Flag:** D11b listed screenshots per component, so this is only about timing |
| P9 | CI | A GitHub Actions workflow on PRs and `main`: `npm ci`, lint, check, test on Node 22. **No Figma token in CI:** exports run on your machine | Same gate as Second Brain. Keeps the token rule from the brief |
| P10 | The first release | **I prepare it, you publish it:** version `0.1.0`, `"license": "UNLICENSED"` (D9), `publishConfig.access: public`, and `npm pack --dry-run` shows exactly which files go in. You create the `nexude` npm user or org (still unconfirmed, §10b) and run `npm publish` yourself | Publishing is public and can't be undone, and nothing gets published under your name without you. Second Brain's step 5 can start with a local link before it's published |

**Icon module shape (S4), built in the Icon PR (step 6, first in D12b), not in step 4:**
- **Generated modules.** `npm run icons` (needs `FIGMA_TOKEN`) writes normalised SVGs to `icons/*.svg`, committed so the diff is reviewable. At build time each one becomes `@nexude/eds/icons/<name>`, which exports the SVG markup.
- **Static imports, not names.** You write `import check from '@nexude/eds/icons/check'`, then `<Icon icon={check} />` in Svelte, and `iconElement(check)` for plain DOM. **Flag, differs from S4 as written:** S4 said "imports by name". A by-name lookup either bundles all 3429 icons or needs an async import with a blank frame before the icon shows. Static imports are tree-shaken and synchronous. Second Brain's 72 icons become 72 import lines, much like its hand-copied paths today.
- **The four S/M sets** (S3). `dots.js` exports the M drawing as its default and the S drawing as `s`. ~~**Flag, a limit:** an icon that only inherits S from a dense region gets the M drawing.~~ **Corrected 2026-11-15: no limit, and nothing to change in Figma.** Custom properties inherit from the nearest ancestor, which is exactly how the Size modes already work. So the token build can add two code-only variables to each Size block, `--icon-m-display` and `--icon-s-display` (`none` or `inline`). `<Icon>` renders both drawings and each one takes `display: var(--icon-…-display)`. The nearest `data-size` wins, with or without a `size` prop, in every browser. The cost is a few hundred bytes of extra markup on 4 icons. To build in the Icon PR.

### Result (2026-11-15)

Built as planned on `feat/package-scaffold`. Nothing is committed or published.

| What | Where | Checked |
|---|---|---|
| Package | `package.json` (`@nexude/eds` 0.1.0, `UNLICENSED`, public access, exports `./tokens.css` and `./fonts.css`), `svelte.config.js`, `vite.config.ts`, `tsconfig.json`, Prettier and ESLint from Second Brain | `npm run package`: `svelte-package` + `publint` "All good". `npm pack --dry-run`: 6 files, 5.5 kB (README, `package.json`, `dist/index.*`, `dist/styles/{tokens,fonts}.css`) |
| Token export | `scripts/figma/export-variables.js`, run once against Foundations (read-only) | 210 variables, 58 text styles, 3 shadows. **`Space/72` is fixed** (S2) |
| Token build | `scripts/tokens/to-tokens.mjs` → `tokens/*.json` (7 files); `scripts/tokens/build-css.mjs` → `src/lib/styles/tokens.css` (28.7 kB). New: Figma's float noise is rounded (`120.00000476837158%` → `1.2`); empty media blocks are skipped; the build refuses to write on any problem | Identical to the spike's CSS apart from the empty 600 px block |
| Fonts | `src/lib/styles/fonts.css`: Plex Sans Condensed 300–700, Plex Sans 400/600/700, Plex Mono 400, Doto 400/700 | All Plex weights load in the demo |
| Demo | `/` and `/tokens`: every colour (53) and palette ramp, size / space / radius, 58 text styles, shadows, brand / responsive / motion, values read back live; switches for theme, size, brand | In the browser: Light / Dark / system (`#cfdcd9` / `#081413`), size S 24 px and L 56 px with a 2 px stroke, Timeless gives Rajdhani and radius 40. Body/M is 16 px below 1024 and 18 px above, and the readout follows a resize. No horizontal scroll at the narrowest width the pane allowed (538 px) |
| Tests | `tests/tokens.test.ts` (11): no build problems; committed CSS current; unique valid names; every variable on `:root`; every `var()` declared; dark via system and `data-theme`; size, brand, reduced motion, breakpoints; shadows; 58 text classes. `tests/setup.ts` holds the jsdom shims for components | 11 pass. Changing one value in `tokens.css` fails the "current" test |
| Gates | `npm run lint`, `npm run check`, `npm test` | All green |
| CI | `.github/workflows/ci.yml`: lint, check, test, package on Node 22; no Figma token | Runs once pushed |

**Found:**
- **`npm audit`** reports advisories only in dev tools: Vitest 3 (critical, via `tinypool`), SvelteKit 2 (low), typescript-eslint (moderate). Second Brain has the same set. None of it ships: the package's only runtime dependencies are the 4 `@fontsource` packages. The fixes are Vitest 4 and Kit 3, so they belong in the Kit 3 plan (P2), for both repos.
- `@types/node` was added as a dev dependency, which `svelte-check` needs for the scripts and tests.

**Before 0.1.0 can be published (P10):** you create the `nexude` npm user or org, then run `npm publish` in the repo. `prepublishOnly` builds `dist/` first.

---

## 11. Log

- **2026-11-29:** 0.10.0 published by the `v0.10.0` tag run (46262450789) from `05e9f9a` (release PR #71). It holds Choice `deselectable`, the `stacked` layout and `ChoiceOption.emoji` (`choice-deselect-stacked-v1.md`, #70, closing #68 and #69). Figma is on hold (D7).
- **2026-11-23:** 0.9.0 published by the `v0.9.0` tag run (45261493648) from `9b3c838`; npm served it about 5 minutes later. It holds the Table scroll modes (`table-scroll-v1.md`, #62, #63) and the fixes for Second Brain (`fixes-0.9.0-v1.md`, #64).
- **2026-11-22:** 0.8.0 published by the `v0.8.0` tag run (45037156722); npm served it about 3 minutes later. Table merged (#61, `78772cf`), closing #29.
- **2026-11-22:** Table step: plan `table-v1.md` (F1–F10, C1–C10; Eki: vertical lines as a toggle, no zebra rows, L for two-line cells, the rest as recommended). Figma first: a new `Table`, `.Table/Row` and `.Table/Cell` (Eki adjusted the cells), the old parts deprecated, the page organised like Select. Code on `feat/table`: `Table`, `table.css`, demo `/table`; version 0.8.0, not yet released.
- **2026-11-17:** Scrollbar step: plan `code-scrollbar-v1.md` (F1–F4, C1–C8; Eki: proceed as recommended). Figma: the thumb `Border/Input`, the arrows gone, a set `Orientation` × `State`, a description. Code on `feat/scrollbar`: `scrollbar.css` and `.eds-scroll`, used by the overlays, Menu and Select's list. Overlays merged (#53).
- **2026-11-17:** Overlays step: plan `code-drawer-palette-v1.md` (F1–F5, C1–C19; Eki: as recommended, F4 yes, the phone layout drawn first). Figma: Drawer footers fill, the handle's Usage text, CommandPalette M input rows on the edge rule, a new `Content=Error`, Code lines; a phone layout proposal for review. Code on `feat/overlays`: the shared modal base and `overlay.css`, Drawer, CommandPalette. Still 0.7.0, not yet released. Inputs merged (#52).
- **2026-11-17:** Inputs step: plan `code-inputs-v1.md` (F1, C1–C24; Eki: as recommended, then buttons inside the field). Figma: NumberInput, PasswordInput, DateInput, SearchInput and Select restructured (buttons inside, one size down; icons one size down, PhoneInput's chevron too); the input descriptions rewritten. Code on `feat/inputs` in five commits: the field layer and TextField; TextArea, SearchInput, PasswordInput, NumberInput; Select and PhoneInput; Calendar and DateInput; SelectionGroup and FileInput. Still 0.7.0, not yet released. Dialog merged (#51).
- **2026-11-17:** Dialog step: plan `code-dialog-v1.md` (F1–F3, C1–C14; Eki: as recommended, no `confirm()` function yet). Figma: the title stays SemiBold (Usage text fixed), the footer fills, the description. Code on `feat/dialog`: `Dialog` on the native `<dialog>`, `dialog.css`, demo `/dialog`; in 0.7.0 with Menu and Notification, not yet released. Notification merged (#50).
- **2026-11-17:** Notification step: plan `code-notification-v1.md` (F1–F3, C1–C13; Eki: as recommended, the title stays SemiBold). Figma: L content padding and the description. Code on `feat/notification`: `Notification`, `Toaster`, `toast()` / `dismissToast()`, `notification.css`, demo `/notification`; in 0.7.0 with Menu, not yet released. CI for the Menu merge (#49) passed.
- **2026-11-16:** Menu step: plan `code-menu-v1.md` (E1–E6 checked, F1–F4, C1–C15; Eki: as recommended). D2 and D2b reversed (Eki): no Bits UI. Figma fixes F1–F4 done in EDS Components. Code on `feat/menu`: `Menu`, `menu.css`, `menu.ts` ported from Second Brain with its tests, demo `/menu`; version 0.7.0, not yet released. Select moves to its own step after TextField (C2), and S1 is reversed: the menu closes on page scroll and resize (C5).
- **2026-11-16:** 0.6.0 published by the `v0.6.0` tag run (43932562093); npm served it about 5 minutes later.
- **2026-11-16:** Card and Panel step: plan `code-card-panel-v1.md` (F1–F8, C1–C15; Eki: as recommended, the Panel title stays Bold). Figma fixes done in EDS Components (Panel split clean-up, Card border rule, Usage frames). Code on `feat/card-panel`: `Card`, `Panel`, `card.css`, `panel.css`, demos `/card`, `/panel`; version 0.6.0, not yet released.
- **2026-11-16:** 0.5.0 published by the `v0.5.0` tag run (43873042708); npm served it about 5 minutes later.
- **2026-11-16:** ListItem step: plan `code-listitem-v1.md` (F2–F4, L1–L16, C1–C14; Eki: as recommended, plus Checkbox, RadioButton and Switch in the same step, D12 revised). Figma: ListItem got `Show chevron` and `Trailing = Action` (issue #24; the label case stays code-only). Code on `feat/listitem`: `ListItem`, `Checkbox`, `RadioButton`, `Switch`, `list-item.css`, `checkbox.css`, `switch.css`, demos `/list-item`, `/checkbox`, `/switch`; version 0.5.0, not yet released. Also fixed `tokens.css`: `[data-size="s"]` and `"l"` now re-declare every Size variable, so an S control inside an L region no longer keeps L's strokes.
- **2026-11-16:** `@nexude/eds@0.4.0` published by the `v0.4.0` tag run (43748012943), about 6 minutes until npm served it.
- **2026-11-15:** Tag step: plan `code-tag-v1.md` (T1–T15, Eki: as recommended). `Tag`, `IconTag` and `Choice` built on `feat/tag` with `tag.css`, demo `/tag`, 19 unit tests and 10 Playwright checks × Light / Dark; version 0.4.0, not yet released. Before that, the Figma side: IconTag, tags joined in `.Choice`, `.Choice/Segment` deprecated (`icontag-choice-v1.md`, PR #45, published by Eki).
- **2026-11-15:** `@nexude/eds@0.3.0` published by the first tag-triggered workflow run (`v0.3.0`, run 43725914059): every gate on Linux, npm trusted publishing. npm records no provenance because the repo is private.
- **2026-11-15:** Icon done end to end: 0.2.1 published, Second Brain on EDS icons (second-brain #350, `913a822`). Button / IconButton plan written (`code-button-v1.md`, B1–B12); Eki: as recommended, "proceed".

- **2026-11-15:** Releases move to GitHub Actions (`publish.yml`): pushing a `vX.Y.Z` tag on `main` runs every gate, builds on Linux and publishes with npm trusted publishing (no stored token, provenance). Eki turns on the trusted publisher on npmjs.com once. Reason: 0.2.0, built on a Windows checkout, shipped stray carriage returns in its icon modules.

- **2026-11-15:** `@nexude/eds@0.2.0` published (Eki), tagged `v0.2.0`. Second Brain icon swap started (#349). Found that 0.2.0's `iconElement` can't be imported without Svelte; 0.2.1 adds `@nexude/eds/dom` (branch `fix/dom-entry`).

- **2026-11-15, Icon built** (`feat/icon`): 3429 icons exported from Figma, one module each, `Icon` + `iconElement()` + `icon.css`, demo pages, 28 unit tests and 12 Playwright checks in Light and Dark. Conventions §2 sizes are now `s | m | l` (I1). Package 0.2.0, not published.

- **2026-11-15:** Second Brain breakpoint 640 → 600 px merged (#347 → PR #348, `b4bd337`), A9 done. Step 6 started: Icon plan written (`code-icon-v1.md`, I1–I12). Found: Conventions §2 says `size="sm|md|lg"` while `tokens.css` uses `data-size="s|m|l"` (I1). Eki: I1–I12 as recommended, "proceed".

- **2026-11-15, step 5 done.** Second Brain #345 → PR #346, squash `7092ee0`. Space scale renamed (389 uses), 53 aliases, 22 app-local, Dark locked with `data-theme`; check, 926 tests and build green; computed styles show no layout change. Merged on Eki's go without a staging run.

- **2026-11-15:** `@nexude/eds@0.1.0` published by Eki; tagged `v0.1.0`. Step 5 plan and mapping table written (`code-step5-token-aliases-v1.md`). Found: 9 Second Brain names collide with EDS (the space scale breaks EDS's aliases, so it gets renamed), and aliasing the colours would switch on Light mode. Eki: A1–A9 as recommended, "proceed".
- **2026-11-15, step 4 built.** Eki said "proceed" on P1–P10. Package scaffold, fresh token export (Space/72 fixed), CSS build, fonts, demo, 11 tests, CI; lint, check and test green; checked in the browser (§10d). Corrected the S-drawing flag: CSS can pick the drawing through inherited custom properties, so no Figma change is needed. Uncommitted, not published.
- **2026-11-15:** Eki: S1 and S4 as recommended; S2 fixed in Figma; S3: S variants kept and extended to `dots`, `dots-vertical`, `grip-horizontal` and `grip-vertical`. "Proceed" for step 4. Its plan (P1–P10) is in §10d, waiting for a "proceed".
- **2026-11-14, step 3 done.** Spike on `spike/step3`: tokens, Menu on Bits UI and the icon export all go (§10c). Found `Space/72`'s duplicate code syntax and the hidden `grip-vertical` S variant. New questions S1–S4.
- **2026-11-14:** Eki: D6b, D6c, D6d as recommended; "proceed" for step 3.
- **2026-11-14:** Icon export check added to step 3 (Eki).
- **2026-11-14:** Eki chose D6 option (a): export the icons from Figma with a personal access token, accepting drift from Tabler. D6b–D6d still open.
- **2026-11-14, step 2 done.** EDS Icons = Tabler 2.5.0 under current Tabler names (52 renames), 7 icons from later Tabler, 3 EDS-own; 0 glyph edits in a 130-icon geometry sample. Tabler redrew 385 icons since 2.5.0, so D6 is revised (§10b). `@nexude/eds` is free on npm; scope ownership to confirm.
- **2026-11-14:** Eki decided D12 (revised list), D13 option B (view by view), the rest as recommended; D14 added (EDS issues as a per-component gate). **PRD signed off.**

- **2026-11-10:** Eki decided D4d, D4e, D7, D13c; D1b unknown; D9 open (§7b).
- **2026-11-10:** Inspected Second Brain and Figma (plan, variables, styles, Brand fonts, icon count). Draft written. Hover interview held; notes in `hover-model-v1.md`.
