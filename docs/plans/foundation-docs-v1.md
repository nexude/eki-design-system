# Foundation docs v1: plan

**Status:** done (2026-11-09); Eki publishes EDS Components · **Scope:** the "Foundation" page in EDS Components: the documentation of colour, type, size and spacing, elevation, interaction and grids · **Date:** 2026-11-09 · **From:** the Foundations pass (`foundations-v1.md`, `foundations-move-v1.md`, `focus-ring-v1.md`)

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
- **2026-11-09 · Decisions (Eki):** all as recommended except:
  - **FD5:** Eki wants breakpoints that cover phone, tablet, laptop / regular monitor and ultrawide.
  - **FD6:** Eki is thinking of the Figma libraries as the single source for guidelines, with **Figma Sites** as the readable front end.
- **FD5b · Breakpoint proposal (Claude, needs Eki's call):**

  | Breakpoint | From | Devices | Columns | Margin | Gutter | Responsive mode |
  |---|---|---|---|---|---|---|
  | Phone | 0 (designed at 360) | phones in portrait | 4 | 16 | 16 | Mobile |
  | Tablet | 600 | tablets, big phones in landscape | 8 | 24 | 24 | Tablet |
  | Laptop | 1024 | laptops and regular monitors up to 1920 | 12 | 32 | 24 | Desktop |
  | Wide | 2400 | ultrawides (2560 / 3440) | 12 | 48, content capped ~1600 except dashboards | 32 | Desktop |

  - It replaces the 5 HDS grid styles (320 / 576 / 768 / 992 / 1248). Hero is the only user (42) and gets remapped in its rework.
  - Pair it with the Tablet type-size backlog.
  - Not built yet.
- **FD6 note (Claude):** Figma as the visual source plus Sites as the front end is viable. Suggested split: Figma for the visual spec and token values; the repo (`conventions.md`) for rules text, which is diffable and what agents read; later, the code library's demos for behaviour. Proposed a one-section Sites test. The header Links stay off until a destination is chosen.
- **2026-11-09 · Step 1 done (Colour):**
  - **Prose fixed** (31 texts + 7 labels):
    - Brand in UI and its table now use the real steps (text / icons / fills 30 · 60, borders 40 · 50), with contrast from the current values. The hover / active steps are replaced by the state-layer rule.
    - Status in UI and its table: the same, and Failure → Danger everywhere (scale label, examples, rules).
    - Family table: no BrandHover / BrandActive / NeutralHover; the Raised note is corrected; the Disabled note is updated for the merged `Border/Disabled`.
    - Links bullet: state layer, no colour change.
  - **Token reference regenerated** from the published Color collection: 57 colour tokens in 7 groups (Surface 19, Text 8, Graphic 8, Border 11, Persistent 2, the new Shadow group 2, Graph/Diverging 7).
    - Each row: Light / Dark swatches bound to the token, alias values per mode, CSS name.
    - The old hand-typed value column was wrong in at least 6 rows (e.g. `Surface/Background`, `Surface/Brand`, `Surface/Inverse`, `Border/Input`, `Border/Disabled`).
    - One alpha swatch (`Surface/ActiveOverlay`) didn't apply the variable's opacity; it's set explicitly now.
  - **Check:** 0 unknown token names left in the three Colour frames.
  - **Note:** `Surface/Selected`, `Surface/HoverOverlay`, `Surface/ActiveOverlay` and `Surface/PrimaryTransparent` still exist in Foundations (0 component uses), so they're listed. Delete them in Foundations and they'll drop out on the next regeneration.
- **2026-11-09 · Step 2 done (Typography)**, new frame `Typography (v1)` (`17634:15553`) below the old Typography frames, which are deleted in step 7:
  - **Header:** Name and Definition set; Links off.
  - **Fonts:** the 5 Brand `Font/*` variables × Instrument / Timeless, each with a live specimen bound to the variable inside a frame set to that Brand mode, plus what it's used by and the CSS name. HWT Artz (Timeless Hero) isn't available in this editor, so it shows as a note.
  - **Type scale:** the 14 `Text/Size/*` variables with Desktop / Tablet / Mobile px read from the published variables, what uses them, and the CSS name. Sorted Hero → Heading → Body, XL → XXS.
  - **Style families:** UI, Label, Body, Link, Heading. Each has a when-to-use note and one row per style (all 58 Foundations styles): a live specimen in that style and a spec generated from the style (weight, size / line height, tracking, case, decoration). Sorted by size, then weight.
  - **Rules:** text styles only; the 12 px / 16 px floors (with the Tag S exception); UI vs Label; line heights; colour is separate from the style.
  - **Check:** all 58 styles used on the frame are the remote Foundations styles.
- **2026-11-09 · Step 3 done (Size and spacing)**, new frame `Size and spacing (v1)` (`17637:15553`) to the right of Typography (v1); the old Spacing frame is deleted in step 7:
  - **Header:** Links off.
  - **Space scale:** the 15 `Space/*` primitives sorted by value, each with a bar whose width is bound to the token, its px value and the CSS name. The intro says role tokens come first; container padding uses `Space/16` / `24` today.
  - **Size collection:** all 11 Size tokens (including `Focus/Width` / `Offset`) with S / M / L / XL values read from the published aliases, what each one is for, and the CSS name. Sorted by role.
  - **One mode sizes the whole control:** Secondary Buttons S / M / L with a start icon, each captioned with its Height, Padding-X, Gap, Icon size and Stroke values from the Size collection.
  - **Layout spacing:** the 10 Responsive `Layout/*` tokens × Desktop / Tablet / Mobile, with what uses them (only Gap S and PaddingHorizontal M today; the rest say "not used yet") and the CSS name.
  - **Radius:** `Component/Radius` (0 everywhere, the theming hook), the Radius primitives, and the Brand radii (prepared for Timeless, not bound).
  - **Rules:** the control height model, Padding-Y as density, the Size mode on the component, container padding today, and no raw numbers.
- **2026-11-09 · Step 4 done (Elevation)**, new frame `Elevation (v1)` (`17639:15553`) to the right of Size and spacing (v1); the old Shadow frame is deleted in step 7:
  - **Header:** Links off.
  - **Levels:** Light and Dark panels, stacked, each set to its Color mode.
    - Raised cards with a 1 px `Border/Subtle`, using the live Foundations Shadow S / M / L styles.
    - Real `Menu` (M) and `Dialog` (L) instances for context.
  - **How each level is built:** ambient and key values read from the published effect styles, what uses each level, and the CSS for each (`--shadow-s/m/l`).
  - **Shadow colours:** `Shadow/Ambient` and `Shadow/Key` per mode (aliases and opacities read from the variables), with CSS names.
  - **Rules:** shadows only for floating layers; overlays pair the shadow with Raised + `Border/Subtle`; one level per layer; modal layers add the scrim; Shadow S is reserved for the hover lift and isn't adopted yet.
- **2026-11-09 · Step 5 done (Interaction)**, new frame `Interaction (v1)` (`17640:15553`) to the right of Elevation (v1); it replaces the old Accessibility › Focus styles frame (deleted in step 7):
  - **State layer:** live Buttons (Primary Brand, Secondary, Tertiary) × Enabled / Hover / Pressed; `Opacity/Hover` / `Pressed` generated from the variables with CSS; the content-colour rule and the code pattern.
  - **Border model:** live TextField Enabled / Hover / Editing and Tag Selectable Enabled / Hover / Selected; the rest → hover → selected / editing → focus table.
  - **Disabled:** live disabled Button Primary and Secondary, TextField and Tag; the 5 disabled tokens with Light / Dark aliases and CSS, generated.
  - **Keyboard focus:** live focused components:
    - outset Primary Button on the page and a Secondary Button on a Brand surface;
    - outset TextField;
    - an inset ListItem;
    - an outset selected Calendar day on its Inverse fill.

    Plus `Border/Focus`, `Border/FocusHalo`, `Focus/Width` and `Focus/Offset`, generated with CSS, the outset / inset CSS, and the `.Focus` usage rule.
  - **Rules:** no hover colours; neutral selection; focus is keyboard-only; disabled vs loading; a motion placeholder (≈ 100–200 ms, reduced motion) until motion tokens exist.
- **2026-11-09 · Breakpoints approved (Eki):** Phone 0 · Tablet 600 · Laptop 1024 · Wide 2400.
- **2026-11-09 · Step 6 done (Grids and breakpoints):**
  - **Foundations:** new grid styles, each with a description; waiting for Eki to publish.
    - `Phone (≥ 0)`: 4 columns, 16 / 16.
    - `Tablet (≥ 600)`: 8 columns, 24 / 24.
    - `Laptop (≥ 1024)`: 12 columns, 24 gutter / 32 margin.
    - `Wide (≥ 2400)`: 12 centred columns of 104, 32 gutter, i.e. 1600 of content.
    - The 5 HDS grids are renamed `Legacy/…` and marked "Hero only until its rework". Hero's 42 layers still point at them.
  - **EDS Components:** new frame `Grids and breakpoints (v1)` (`17641:15553`):
    - a breakpoint table (width, devices, columns, gutter, margin, max content, mode, grid style);
    - a proportional range bar 0–3440 with device ticks;
    - column examples for Phone 360, Tablet 768 and Laptop 1280 at real width, and Wide 2560 at 50 %. The columns are drawn from the same numbers; the new styles can't be imported until Foundations is published;
    - the breakpoint → Responsive mode table;
    - code (mobile-first media queries, container queries preferred);
    - rules.
  - **Docs:** Conventions §2 `Breakpoint` row and the skill updated.
  - **Breakpoint variables:** not added. CSS custom properties can't be used in media queries, so code keeps the widths as constants.
- **2026-11-09 · Step 7 done (cleanup, Eki said proceed and to delete the old Grids frame too):**
  - **Found before deleting:** the old Spacing frame held two legacy HDS components (`xx Parts xx/Spacing`, `xx Parts xx/Layout spacing`) with 30 instances on EDS Overview. They were **detached** there (Overview keeps its look), then the frames were deleted.
  - **Deleted:** the old Typography (5 frames), Spacing, Shadow, Accessibility (Focus styles) and Grids and breakpoints frames. Undo only through version history.
  - **Page now** (left to right): Colours · Typography · Size and spacing · Elevation · Interaction · Grids and breakpoints · `.Focus`. The "(v1)" suffixes are removed.
  - **Header Links** turned off on the remaining 3 Colours headers (FD6).
  - **Final check:** 1,613 text layers, 0 unknown token names (14 "Text/Size" hits are a regex false positive: `Text/Size/*` exist); 0 bindings to missing variables; 0 local text styles in the file.
