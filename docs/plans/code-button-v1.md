# Button and IconButton (code), v1

**Status:** Plan, 2026-11-15. **B1–B12 accepted as recommended and "proceed" (Eki, 2026-11-15).** Code PRD step 6, after Icon (D12b).

**Goal:** `@nexude/eds` 0.3.0 ships `Button` and `IconButton` as Svelte components on a class-based CSS layer (`button.css`, D1), with a demo page and tests. This is the first release through the tag workflow (`README.md`, "Releasing"). Second Brain adopts them view by view later (B12).

## 1. What I inspected

- **Figma, read live** (EDS Components: `Button` `218:5916`, `Icon button` `17105:62653`). Both are 180 variants: `Variant` × `Size` × `State` × `Color`.
  - **Tokens:** the per-variant fill, border, label, icon and state-layer tokens follow Conventions §3–4 with no exceptions. Primary fills with `Surface/{Brand|Inverse|Success|Danger}` and a `Text/Inverse` label; Secondary has a border, Tertiary has none. The state layer uses the label's `Graphic/*`. Disabled and Loading take the disabled look.
  - **Button padding:** the root and the label frame both take `Component/Padding-X`, with no gap between them. So a label without icons is inset by two paddings, and an icon by one (the earlier Figma plan `button-v1.md`, D4).
  - **Button label:** uppercase, from a text style that steps down with the size: S `Label/XS Medium`, M `Label/S Medium`, L `Label/M Medium`.
  - **Loading:** shows `loader-2` in the start icon, or in place of the icon on IconButton, and keeps the label.
  - **Focus:** the outset `.Focus` ring.
  - **IconButton:** a `Component/Height` square. Its hidden `Label` is the accessible name.
- **Conventions** §1–2 (props), §3 (colour), §4 (states, state layer, focus ring, loading) and §5 (sizing, the 44 px hit area at S).
- **EDS issues:** only #33 touches Buttons. It's a Figma check: whether swapped icons keep their colour (B10).
- **Second Brain:** 83 `<button>`s in 39 files, with about 15 local styles (`btn`, `btn-primary`, `tool-btn`, `icon-btn`, `nav-btn`…), tied into each view's layout.

## 2. API

| Figma | `Button` | `IconButton` | Notes |
|---|---|---|---|
| `Label` | `label: string` (required) | `label: string` (required): the accessible name (`aria-label`) | Conventions §1: required on interactive components |
| `Variant` | `variant?: 'primary' \| 'secondary' \| 'tertiary'` | same | Default `primary` (Figma's default) |
| `Color` | `tone?: 'brand' \| 'neutral' \| 'success' \| 'danger'` | same | Conventions §2 names it `tone`. Default `brand` |
| `Size` | `size?: 's' \| 'm' \| 'l'` | same | Sets `data-size` only when given; otherwise it inherits (D4d) |
| `Start icon` + `Show start icon` | `startIcon?: EdsIcon` | — | Given = shown (no separate boolean) |
| `End icon` + `Show end icon` | `endIcon?: EdsIcon` | — | |
| `Icon` | — | `icon: EdsIcon` (required) | |
| `State=Disabled` | `disabled?: boolean` | same | The native attribute: not focusable (§4) |
| `State=Loading` | `isLoading?: boolean` | same | `aria-disabled` + `aria-busy`, clicks ignored, stays focusable, `loader-2` in the start icon or icon slot (§4) |
| `State=Hover` / `Pressed`, `Focus` | CSS `:hover` (inside `@media (hover: hover)`), `:active`, `:focus-visible` | same | |
| (code only) | `type?: 'button' \| 'submit' \| 'reset'`, default **`button`** | same | HTML's default is `submit`, which surprises inside forms |
| (code only) | `href?: string` renders an `<a>` with the same look | same | B3 |
| (code only) | other attributes and events (`onclick`, `aria-*`, `form`…) pass through to the element | same | |

CSS layer (D1): `<button class="eds-button" data-variant="primary" data-tone="brand">`, and `eds-icon-button` likewise. Plain DOM can use the classes with `@nexude/eds/button.css`; the Svelte components load it themselves.

## 3. Decisions

| # | Question | Recommendation | Why |
|---|---|---|---|
| B1 | Defaults | **`variant="primary"`, `tone="brand"`**, as in Figma. No default size (it inherits) | One source for defaults. The alternative, a quieter Secondary default, would make code and Figma disagree |
| B2 | How the label text style follows the size | **Inherited custom properties in `button.css`**, the same mechanism as the Icon's S / M drawings: `[data-size]` sets `--eds-button-text-size` to `--text-size-body-xs` / `-s` / `-m`, and the nearest one wins. Done in code, with no new Figma token | The Figma text style changes with Size, but the text size variables are responsive, not per size mode. **Flag:** that's a value per size held in code. Alternative: a Figma Size variable for the label (e.g. `Component/Text-Size`), which would make Figma the home. Conventions says to flag rather than add component tokens, so it's yours to decide |
| B3 | `href` | **Support it:** `<Button href>` renders an `<a>` with the same classes. Disabled and Loading set `aria-disabled` and drop the `href` | Navigation styled as a button is common. Without it, apps copy the styles onto their links |
| B4 | Loading | As Conventions §4: `aria-disabled="true"` + `aria-busy="true"`, activation ignored, still focusable with a keyboard ring. Button: `loader-2` replaces the start icon, or is added if there is none, and the label stays (the app passes "Saving…"). IconButton: `loader-2` replaces the icon | Matches Figma and §4 |
| B5 | Focus | `:focus-visible` with the outset two-tone ring from §4 | `:focus-visible` matches buttons only for keyboard focus, so no input-modality tracking is needed (that's for text inputs) |
| B6 | Hover and pressed | A `::before` state layer: `--state-layer-color` set per variant × tone to the label's `Graphic/*`, `Opacity/Hover` inside `@media (hover: hover)`, `Opacity/Pressed` on `:active`, with `Duration/Fast` · `Easing/Standard` | §4 recipe and motion pattern |
| B7 | Icon and label colours | The label takes `Text/*`; the icons take the matching `Graphic/*` through `color` on the icon (§3) | `Text` and `Graphic` differ for some tones in Light, so `currentColor` alone would be wrong |
| B8 | The S hit area | `::after` extends the clickable area to 44 × 44 px at S, centred; the drawn size stays | §5 |
| B9 | IconButton tooltip | **None in v1:** `label` goes to `aria-label`. A tooltip on hover or focus comes with the Tooltip component (D12 Next) | A `title` tooltip is slow, can't be styled and isn't shown on touch |
| B10 | Issue #33 (does a swapped icon keep its colour in Figma?) and D14 | **Not a gate for code:** in code an icon's colour comes from CSS whatever its number of paths. #33 stays open for the Figma check | D14 gates on issues that change a component's API; #33 doesn't |
| B11 | Tests | **Vitest + jsdom:** roles, the default `type`, `label` / `aria-label`, disabled vs loading (focusable, clicks ignored, `aria-*`), `href` → `<a>`, icons. **Playwright, Light and Dark:** height 24 / 40 / 56 and padding per size; fill, border and label colour per variant × tone against the tokens; the hover and pressed state layer; the two-tone focus ring on Tab and none on click; the 44 px hit area at S; and a screenshot of the demo matrix | The demo is a matrix of every Figma variant, so the screenshot covers what the tables in §1 describe |
| B12 | Second Brain | **No swap in this step.** Buttons come in view by view as each view is rebuilt (D13b), dashboard first. This step ships the components and 0.3.0 | Unlike the icons, buttons are part of each view's layout (15 local styles, different sizes and paddings). Swapping them into today's layouts and again in the rebuilds would mean doing each screen twice, which D13b rejected |

## 4. Build order

On the EDS branch `feat/button`:
1. **`button.css`:** shared by both components. It covers the variant × tone tokens, sizes, the state layer, focus, loading, the hit area and the label size.
2. **`Button.svelte` and `IconButton.svelte`,** plus their exports from `@nexude/eds`. DOM tests.
3. **The demo:** `/button` with the full matrix, a mode switcher and plain-DOM classes. Playwright checks and screenshots.
4. **Release prep:** README, version 0.3.0. Then you merge and push the tag `v0.3.0`, which is the first run of the publish workflow.

## 5. Not in this plan

- Tooltip, a split button, button groups, a toggle button (that's Tag Selectable).
- Second Brain adoption (B12).
- The Figma-side check for #33.
