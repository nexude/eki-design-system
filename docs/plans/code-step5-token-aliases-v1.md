# Step 5: Second Brain on EDS tokens (alias layer), v1

**Status:** **Done, 2026-11-15.** A1–A9 accepted as recommended (Eki). Built as planned: `nexude/second-brain` #345, PR #346 (squash `7092ee0`). Not run on staging before merge. Code PRD step 5 (`code-prd-v1.md` §10, D13a).

**Goal:** Second Brain loads `@nexude/eds@0.1.0` and redefines its own variables as aliases of EDS ones. No component markup changes. Every value difference is listed here and reviewed once, before anything is applied. Views are rebuilt later, one at a time (D13b). This step only switches where the values come from.

## 1. What I inspected

Second Brain `main` @ `64b9bb9`:
- **`src/app.css` declares 86 variables on `:root`,** plus one `max-width: 640px` block for 3 heading sizes. They're dark only, with `color-scheme: dark`.
- **9 more variables are local:** `--heading-size` and the callout colours in the editor, `--bottom-nav-space`, `--app-height` and others. They stay as they are.
- **`tests/design-tokens.test.ts`** bans hex, `rgb()`, px font sizes and px radii outside `app.css`, and fails on any `var(--x)` that nothing declares.
- **The app already loads its own `@fontsource` files,** including Plex Sans 400 italic and Mono 500, which EDS's `fonts.css` doesn't have.

Usage counts below are `var(--name)` occurrences in `src/`.

## 2. Two things that break if we only add aliases

1. **Name collisions.** 9 Second Brain names also exist in EDS:
   - `--space-2`, `--space-4`
   - `--font-ui`, `--font-body`, `--font-heading`
   - `--text-size-heading-m`, `-s`, `-xs`
   - `--shadow-l`
   
   The worst are the spaces. Second Brain's scale is numbered by position (`--space-2` = 8 px), EDS's by pixels (`--space-2` = 2 px). Whichever declaration comes last wins on `:root`, and EDS's own aliases resolve against it, so `--layout-gap-s: var(--space-4)` would become 24 px instead of 4. The scale has to be renamed in the app (A2), not aliased.
2. **Light mode switches on by itself.** Once the colours alias the EDS semantic tokens, anyone whose system is in Light gets the Light theme, which the redesign hasn't checked yet (redesign I5: "Light ships later as app issue #60"). See A1.

## 3. The mapping table

The app values are Second Brain's today (Dark). "EDS Dark" is what the alias resolves to in the Dark theme.

**Legend:**
- **=** identical, or a change you'd only notice side by side.
- **Δ** visible.
- **ΔΔ** clearly different.

### Colour

| Second Brain | Uses | Today | → EDS | EDS Dark | |
|---|---|---|---|---|---|
| `--surface-primary` | 19 | `#031515` | `--color-surface-background` | `#081413` | = |
| `--surface-secondary` | 21 | `#0a2c2c` | `--color-surface-foreground` | `#091e1c` | Δ darker panels |
| `--surface-brand` | 7 | `#003333` | `--color-surface-brand-subtle` | `#003c37` | = |
| `--surface-inverse` | 3 | `#f5f9f9` | `--color-surface-inverse` | `#ffffff` | = |
| `--surface-contrast` | 12 | `#000000` | *none in EDS:* stays app-local (A5) | `#000000` | = |
| `--surface-neutral-input` | 2 | `#0a2c2c` | `--color-surface-raised` | `#132e2a` | Δ |
| `--surface-neutral-input-hover` | 9 | `#174343` | `color-mix(--color-graphic-primary at Opacity/Hover over --color-surface-raised)` (A4) | `#263f3b` | Δ |
| `--surface-neutral-input-selected` | 2 | `#295b5b` | same mix at Opacity/Pressed (A4) | `#2f4744` | Δ |
| `--surface-brand-input` | 17 | `#009999` | `--color-surface-brand` | `#10bdaf` | **ΔΔ** brighter teal fill |
| `--surface-brand-input-hover` | 8 | `#00d1d1` | mix: `--color-graphic-inverse` at Opacity/Hover over `--color-surface-brand` (A4) | `#0faea1` | **ΔΔ** hover darkens instead of lightening |
| `--surface-brand-input-selected` | 0 | `#76efef` | *unused:* delete | | |
| `--surface-hover-overlay` | 25 | white 5 % | `--color-graphic-primary` at Opacity/Hover (8 %) | white 8 % | Δ a bit stronger |
| `--surface-modal-overlay` | 2 | black 50 % | `--color-surface-modal-overlay` | black 40 % | = |
| `--surface-success-subtle` | 2 | `#012d22` | `--color-surface-success-subtle` | `#062919` | = |
| `--surface-failure-subtle` | 5 | `#500a00` | `--color-surface-danger-subtle` | `#430705` | = |
| `--surface-warning-subtle` | 1 | `#441906` | `--color-surface-warning-subtle` | `#331b01` | = |
| `--text-primary` | 64 | `#f2f2f2` | `--color-text-primary` | `#ffffff` | = |
| `--text-secondary` | 68 | `#cee1e1` | `--color-text-secondary` (A3) | `#87a39f` | **ΔΔ** much dimmer |
| `--text-tertiary` | 22 | `#7da9a9` | `--color-text-secondary` | `#87a39f` | = |
| `--text-inverse` | 11 | `#000000` | `--color-text-inverse` | `#000000` | = |
| `--text-input` | 14 | `#00d1d1` | `--color-text-brand` | `#10bdaf` | Δ |
| `--text-input-hover` | 10 | `#76efef` | `--color-text-brand` (EDS hover is the state layer, not a text colour) | `#10bdaf` | Δ no hover tint |
| `--text-disabled` | 5 | `#808080` | `--color-text-disabled` | `#7a7a7a` | = |
| `--text-on-brand` | 12 | `#ffffff` | `--color-text-inverse` (EDS's label on Surface/Brand) | `#000000` | **ΔΔ** white → black on brand fills |
| `--border-primary` | 19 | `#295b5b` | `--color-border-subtle` | `#254541` | Δ |
| `--border-default` | 38 | `#5c8e8e` | `--color-border-input` | `#62827d` | = |
| `--border-strong` | 2 | `#e6f0f0` | `--color-border-strong` | `#cfdcd9` | = |
| `--border-brand` | 21 | `#009999` | `--color-border-brand` | `#009c8f` | = |
| `--border-focus` | 20 | `#ff6b8f` | `--color-border-focus` | `#ff6b8f` | = |
| `--graphic-primary` | 3 | `#ffffff` | `--color-graphic-primary` | `#ffffff` | = |
| `--graphic-brand` | 6 | `#00d1d1` | `--color-graphic-brand` | `#10bdaf` | Δ |
| `--graphic-active` | 3 | `#a4f4f4` | `--color-graphic-brand` (EDS has no Graphic/Active any more) | `#10bdaf` | Δ drag indicator |
| `--graphic-enabled` | 2 | `#00d1d1` | `--color-graphic-brand` | `#10bdaf` | Δ |
| `--graphic-secondary` | 2 | `#a3c5c5` | `--color-graphic-secondary` | `#87a39f` | Δ |
| `--graphic-informational` | 0 | | *unused:* delete | | |
| `--graphic-success` | 5 | `#2fd898` | `--color-graphic-success` | `#2fc183` | = |
| `--graphic-warning` | 11 | `#ffc368` | `--color-graphic-warning` | `#e68c1e` | **ΔΔ** yellow → orange |
| `--graphic-failure` | 18 | `#ff6b57` | `--color-graphic-danger` | `#fb7666` | = |
| `--graph-diverging-below3` | 1 | `#a21c14` | `--color-graph-diverging-below3` | `#ff9f91` | **ΔΔ** (A6) |
| `--graph-diverging-below1` | 1 | `#ff9f91` | `--color-graph-diverging-below1` | `#a21c14` | **ΔΔ** (A6) |
| `--graph-diverging-neutral` | 1 | `#e6e6e6` | `--color-graph-diverging-neutral` | `#282828` | **ΔΔ** (A6) |
| `--graph-diverging-above1` | 1 | `#63d89f` | `--color-graph-diverging-above1` | `#006943` | **ΔΔ** (A6) |
| `--graph-diverging-above3` | 1 | `#006943` | `--color-graph-diverging-above3` | `#63d89f` | **ΔΔ** (A6) |
| `--pixel-empty` | 1 | `#ffffff` | *none in EDS:* stays app-local | | = |
| `--pixel-future` | 1 | `#e6e6e6` | `--color-surface-disabled-subtle` (A6) | `#1a1a1a` | **ΔΔ** (A6) |

### Type, space, shape, shadow

| Second Brain | Uses | Today | → EDS | EDS value | |
|---|---|---|---|---|---|
| `--font-ui`, `--font-body`, `--font-heading` | 72, 7, 10 | Plex Sans Condensed / Plex Sans | *delete:* EDS declares the same names and fonts, brand-aware | same fonts | = (loses the `Arial Narrow` fallback) |
| `--font-mono` | 11 | Plex Mono | `--font-code` | Plex Mono | = |
| `--text-size-xxs` … `-xl` (6) | 129 | 12–24 px, fixed | **stay app-local in stage 1** (A7) | | = |
| `--text-size-xxxs`, `-h1`, `-h2`, `-h3` | 8 | 10, 48, 40, 32 px | stay app-local; `-h2` (0 uses) deleted | | = |
| `--text-size-heading-m`, `-s`, `-xs` | 7 | 32 / 24 / 18 px, smaller below 640 px | *delete:* EDS declares the same names and values, smaller below 1024 px | | Δ editor headings are smaller from 640 to 1024 px wide |
| `--font-weight-*`, `--line-height-*`, `--letter-spacing-*` | 136 | | stay app-local (EDS carries these in text styles, not variables); `--letter-spacing-h2` (0 uses) deleted | | = |
| `--space-1` … `--space-6` | 388 | 4, 8, 16, 24, 32, 40 px | **rename in the app** to `--space-4`, `-8`, `-16`, `-24`, `-32`, `-40` (A2) | same px | = |
| `--editor-gutter` | 2 | 64 px | `--space-64` | 64 px | = |
| `--radius-none` | 7 | 0 | `--radius-0` | 0 | = |
| `--radius-sm` | 9 | 6 px | stays app-local (A8) | | = |
| `--radius-pill` | 6 | 999 px | `--radius-full` | 9999 px | = |
| `--shadow-sm` | 0 | | *unused:* delete | | |
| `--shadow-md` | 7 | `0 4px 16px` black 50 % | `--shadow-m` | Shadow M (2 layers, teal-black 6 / 10 % Light, black 32 / 48 % Dark) | Δ softer, tighter |
| `--shadow-l` | 1 | `0 2px 20px` black 20 % | *delete:* EDS's `--shadow-l` takes over | Shadow L | Δ bottom bar |

**Totals:** 86 variables:
- 53 become aliases or give way to EDS's own declaration.
- 6 space variables are renamed in the app.
- 22 stay app-local.
- 5 are deleted because nothing uses them.

**Visible changes:** 8 large (ΔΔ), and 6 of them come straight from EDS's own design: brand fills with black labels, dimmer secondary text, orange warning, the inverted Dark diverging ramp, the darker future pixel, hover darkening a brand fill. That is D13c ("Second Brain adopts EDS") showing up early. Accept them here (A3, A6), or pin individual ones to today's value until their view is rebuilt.

## 4. How it's wired

- **Install.** `npm i @nexude/eds@0.1.0` as a dependency with an exact pin. It's public, so Docker's `npm ci` needs no credentials.
- **Load order.** `app.css` starts with `@import '@nexude/eds/tokens.css';`, then the app's own `@fontsource` imports. The app keeps its own fonts, because EDS's `fonts.css` lacks the italic and Mono 500. Then comes `:root` with the aliases.
- **Aliases** are plain `--surface-primary: var(--color-surface-background);`. They resolve at use, so EDS's modes flow through. When A1 is lifted, light mode works with no app change.
- **Tests:**
  - `design-tokens.test.ts` must count EDS's `tokens.css` (read from `node_modules/@nexude/eds/dist/styles/tokens.css`) as declared. Otherwise it fails on the deleted font and heading names.
  - A new test checks that every alias in `app.css` points to a name EDS declares, and that the app declares none of EDS's names (the collision guard behind A2).
- **Order of work:** one PR on Second Brain (`feat/eds-tokens`) with an issue on the board (named exception), in three commits:
  1. The space rename, a mechanical codemod (A2).
  2. The aliases and deletions.
  3. The tests.
  
  Then: verify on the dev server in Dark (screenshots before and after of the dashboard, a page with the editor, search, library, Year in pixels, and the mobile bottom bar), then staging, then merge. `features.md` and `decisions.md` are updated in the same PR.

## 5. Decisions

| # | Question | Recommendation | Why |
|---|---|---|---|
| A1 | Light mode in stage 1 | **Keep the app Dark:** `data-theme="dark"` on `<html>` in `app.html`, `color-scheme: dark` stays. Lifting it is app issue #60 (a toggle, or follow the system) | The redesign checks Light later (I5). Without this, every phone set to Light flips to an unreviewed theme the day this ships |
| A2 | The space scale collision | **Rename in the app:** a codemod replaces `var(--space-1…6)` with `var(--space-4/8/16/24/32/40)` in 57 files (388 uses; the file list goes in the PR) and drops the app's 6 declarations | Aliasing can't work: the app's `--space-2: 8px` would overwrite EDS's `--space-2` and break EDS's own aliases. Same px, so nothing moves |
| A3 | `--text-secondary` (68 uses, `#cee1e1`): EDS has two text levels, the app has three | **`--color-text-secondary`** (with tertiary). Secondary text gets much dimmer | EDS's model and the redesign use Text/Secondary for values and empty lines. Alternative: `--color-text-primary` (brighter, loses the hierarchy). Or pin `#cee1e1` app-local until the views are rebuilt |
| A4 | The app's hover and selected fills (5 variables) | **Derive them from EDS:** the state layer as a `color-mix()` of the label's Graphic colour at `--opacity-hover` / `--opacity-pressed` over the surface | Matches the EDS hover model (Conventions §4) and stays theme-aware. The alternative, keeping today's hex values, breaks in Light later |
| A5 | `--surface-contrast` (12 uses, black) and `--pixel-empty` (white) | **Stay app-local** with today's values | No EDS counterpart: `Persistent/Black` would stay black in Light. Answers open question 6 for these two; the view rebuild decides their EDS replacement |
| A6 | Year in pixels | **Take EDS Dark as it is:** in Dark the diverging ramp inverts (the extremes are the light tints) and future days get dark (`#1a1a1a`) | The app uses EDS's **Light** values today in a dark UI. EDS Dark was designed for dark surfaces. Alternative: pin the 7 to today's values until the view is rebuilt |
| A7 | Text sizes `xxs`–`xl` | **Stay fixed and app-local in stage 1.** Views take `.eds-text-*` classes as they're rebuilt | The EDS sizes are responsive (2 px smaller below 1024), and the app's size names don't line up with EDS's roles, so aliasing by px would shrink phone text across the whole app at once |
| A8 | `--radius-sm` (6 px, list rows) | **Stays app-local** | EDS has 4 and 8, not 6; and EDS rows are square. The view rebuild removes it |
| A9 | Second Brain's 640 → 600 px breakpoint (D4e, 31 files) | **A separate small PR right after this one** | Keeps this PR to values only; the move changes layout at 600–640 px and is easier to check alone |

## 6. Not in this step

The view rebuilds (D13b), EDS components, `.eds-text-*` classes in views, Light mode (#60), the breakpoint move (A9), and the Kit 3 / Vitest 4 upgrade.
