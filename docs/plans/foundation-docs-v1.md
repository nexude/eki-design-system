# Foundation docs v1: plan

**Status:** plan; decisions needed · **Scope:** the "Foundation" page in EDS Components: the documentation of colour, type, size and spacing, elevation, interaction and grids · **Date:** 2026-11-09 · **From:** the Foundations pass (`foundations-v1.md`, `foundations-move-v1.md`, `focus-ring-v1.md`)

## Current state (read 2026-11-09)

| Section (frame) | What it shows | State |
|---|---|---|
| **Colours › Brand colors** | The 7 primitive ramps (raw swatches, fine: primitives are hidden) | 🟡 Mostly current. Mentions `Surface/Selected`. |
| **Colours › Semantic colors** | Step rule, Family rule, Pairing rules, Links, Token reference (264 bound swatches) | 🟠 **20 stale names:** `*/BrandHover` / `BrandActive`, `Surface/NeutralHover`, `Surface/Failure*` / `Text/Failure` / `Graphic/Failure` / `Border/Failure` (now Danger), `Persistent/Shadow*` (now `Shadow/Ambient` / `Key`), `Surface/Selected`. **Missing:** `Surface/SelectedHover`, `Border/Disabled` (merged), `Border/FocusHalo`, `Shadow/*`. |
| **Colours › Status colors** | Status scales (OKLCH hues), how the scales are built, using status colours | 🟡 Says "Failure" (now Danger) in 3 places. Otherwise current. |
| **Accessibility › Focus styles** | Spec table for the focus ring | 🟠 Describes the **single** ring. Two-tone, `.Focus`, outset / inset and the new tokens are missing. |
| **Grids and breakpoints** | 12-column grid, `breakpoint-xs…xl` "tokens" with px, max width, columns, margin; layout columns, column stacking | 🟠 The values match the 5 grid styles, but the "tokens" don't exist in EDS. It doesn't mention the Responsive modes (Desktop / Tablet / Mobile) that actually drive type and layout. HDS wording. |
| **Shadow** | Principles, a table, Toast / Dialog examples | 🔴 **HDS legacy** ("Shadows are not officially part of City of Helsinki brand"). Old S / M / L, no Light / Dark, no variables. |
| **Spacing** | "Spacing component", `spacing-4xs…xl` (rem / px), layout spacing | 🔴 **HDS token names** that don't exist in EDS. Nothing on `Space/*`, Size (`Component/*`), `Layout/*` or radius. |
| **Typography** (5 frames) | Heading size tokens, `Heading/64 XXL…16 XXS`, heading scales, body text "14 S Regular", `lineheight-s…` | 🔴 **HDS names and values.** The real system is 58 styles in 5 families (UI, Label, Body, Link, Heading), Responsive sizes per breakpoint and Brand fonts. None of that is shown. |
| *(missing)* | – | **Size** (the control height model, icon size, strokes), **Interaction** (state layer, opacity, disabled), **Fonts and Brand modes**, **Radius** |
| `.Focus` | the new private component set | Lives on this page. Fine. |

Every section header is the shared `.Documentation header` (Tags off, Links on).

## Proposed page structure

| # | Section | Content | Source of truth it documents |
|---|---|---|---|
| 1 | **Colour** | Patch the three existing frames. Semantic: remove the 20 stale rows, rename Failure → Danger, add `Surface/SelectedHover`, `Border/Disabled`, `Border/FocusHalo`, `Shadow/Ambient` / `Key`. Status: Failure → Danger. Brand: drop the `Surface/Selected` mention. | Foundations Color + Primitives |
| 2 | **Typography** | **Rebuild:**<br>• **Fonts:** Brand `Font/*` × Instrument / Timeless, with a specimen per font.<br>• **Type scale:** `Text/Size/*` × Desktop / Tablet / Mobile, with px.<br>• **The 5 families:** UI (sentence case, controls), Label (uppercase: buttons, tags, tabs), Body (running text, 150 %), Link (underline), Heading. Each with a live specimen per size and weight, and when to use it.<br>• **Line height:** 120 / 150 / 100 %.<br>• The N4 floor (≥ 12 px; input values ≥ 16 px). | Foundations Brand, Responsive, text styles |
| 3 | **Size and spacing** | **Rebuild:**<br>• **Space** primitives (the scale).<br>• **Size** collection: `Component/Height`, `Padding-X` / `Y`, `Gap`, `Stroke`, `Stroke-Selected`, `Icon/Size`, `Icon/Stroke`, `Radius` per S / M / L / XL, with a diagram (a Button M with the bindings labelled).<br>• **Layout/*** per breakpoint.<br>• **Radius.**<br>• The control height model (Conventions §5). | Foundations Size, Primitives, Responsive |
| 4 | **Elevation** (was Shadow) | **Rebuild:**<br>• S / M / L in Light and Dark, each as ambient + key with values.<br>• What uses which level (M: menus, Select menu, popovers, Toast; L: Dialog, Drawer, CommandPalette; S: hover lift).<br>• "Overlays also carry a 1 px `Border/Subtle`".<br>• The CSS. | Foundations `Shadow/*`, effect styles |
| 5 | **Interaction** (new, absorbs Accessibility › Focus) | • **State layer** (`Opacity/Hover` 8, `Opacity/Pressed` 12; the content-colour rule).<br>• **The border model** for inputs, tags and segments.<br>• **Disabled.**<br>• **Focus:** the two-tone ring, outset vs inset, with live `.Focus` examples on Brand / Inverse fills, the tokens and the CSS. | Conventions §4, `.Focus` |
| 6 | **Grids and breakpoints** | **Refresh:**<br>• The 5 grid styles (they exist) with values.<br>• How the Responsive modes map to breakpoints (XL / L → Desktop, M → Tablet, S / XS → Mobile).<br>• Drop the non-existent `breakpoint-*` tokens (see FD5).<br>• Keep the column-stacking examples, rewritten in EDS wording. | Foundations grid styles, Responsive modes |

## Decisions needed

| # | Question | Recommendation | Why |
|---|---|---|---|
| FD1 | Where the docs live | **Keep them on the Foundation page in EDS Components.** Foundations keeps its Cover; add one line there pointing to the page. | The docs use EDS components (`.Documentation header`, Notification, Tag, Button examples). In Foundations they'd need the Components library, a circular dependency. Components is where people read docs anyway. |
| FD2 | Patch or rebuild | **Patch** Colours (×3) and Grids. **Rebuild** Typography, Spacing → Size and spacing, Shadow → Elevation, and Focus → Interaction. | The Colours pages are recent and well structured. The rebuilt ones are HDS leftovers where almost every line is wrong. |
| FD3 | Live or static specimens | **Live:** swatches bound to the variables, specimens using the real styles, Light / Dark columns via explicit modes, and token tables generated from the published variables by script. A token rename shows up in the docs automatically, and a value change shows in the swatches. | Static tables are how today's page went stale. |
| FD4 | Show code names | **Yes:** a `CSS` column with each token's code syntax (`--color-surface-raised`, `--text-size-body-m`, `--focus-width` …). | The tokens already have code syntax; the code library will need this table. |
| FD5 | Breakpoint values as tokens? | **Not now.** Document the breakpoints as the grid styles' thresholds (≥ 320 / 576 / 768 / 992 / 1248) and say that code uses them as media queries. If you want, add `Breakpoint/*` number variables later, code-first. | No component needs them in Figma; the grid styles already carry them. |
| FD6 | `.Documentation header` boilerplate | **Keep** Tags off. The Links ("See EDS guidelines" / "Back to overview") point nowhere yet, so **turn Links off** on the Foundation headers until the guidelines exist. | Dead links read as broken. |
| FD7 | Remove the HDS leftovers | **Delete** the old Shadow, Spacing and Typography frames once the rebuilds are in (destructive; listed and confirmed before). Their contents are wrong, not just old. | Clean page. |

## Out of scope
- **Motion tokens** (F13, not built yet). The Interaction section gets a placeholder line.
- **Size XL rules** (F12).
- **A docs page in Foundations** beyond the pointer (FD1).

## Steps (each needs a "proceed")
1. **Colour patch:**
   - Semantic, Status and Brand text and rows.
   - Run a script check that every token name on the page exists in the published library.
2. **Typography rebuild:** fonts, type scale, families and line height, all live.
3. **Size and spacing rebuild:** Space, Size with the Button M diagram, Layout and Radius.
4. **Elevation rebuild:** S / M / L in Light and Dark, with usage.
5. **Interaction:**
   - state layer, border model, disabled;
   - Focus with live `.Focus` examples;
   - absorbs the old Focus styles frame.
6. **Grids and breakpoints refresh.**
7. **Delete the old frames (FD7)** after a listed confirmation; reorder the page; turn off the dead header Links.
8. **Check and log:**
   - A script check: every token or style name in text exists; no swatch is bound to a missing variable.
   - Light / Dark screenshots.
   - Log in the audit and the skill.

Eki publishes Components after step 7, or after each step if preferred.

## Log
- **2026-11-09 · Inspection.**
  - 7 sections read: texts, token names checked against the published library, swatch fills (bound vs raw), header properties.
  - **Stale names:** 20 in Semantic colours, 3 in Status, 8 HDS heading names in Typography, plus the HDS spacing, line-height and breakpoint "tokens".
  - **Shadow:** City of Helsinki text.
