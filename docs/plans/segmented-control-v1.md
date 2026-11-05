# SegmentedControl v1: plan

**Status:** signed off 2026-11-04 (G1–G8 as recommended). Steps 1–5 done. **Published by Eki 2026-11-05** · **Scope:** a new public `SegmentedControl` and a private `.SegmentedControl/Segment` in EDS Components (new page) · **Date:** 2026-11-04
**Origin:** Eki, Tag redesign (scratch boards 2–3, `919:6033` and `928:6504` in the Design System Playground). Audit Phase 4, item 5b.

## Problem
Products need a compact "pick one of a few" control that switches **how the same content is shown or filtered**: List / Grid / Map, Day / Week / Month, All / Open / Closed. Today designers would fake it with Tags, Tabs or a row of Buttons:
- **Tags** are for many independent selections, and they wrap. They don't say "exactly one".
- **Tabs** switch between different content panels (`tablist` / `tabpanel`). Using them for a view mode gives screen readers the wrong model.
- **Buttons** in a row have no selected state.

## What already exists (checked 2026-11-04)
| Component | Why it isn't this |
|---|---|
| `Tabs` / `.Tab` | Content navigation, underline look, own rework pending (item 13). |
| `ToggleButton` | A single on/off switch, not a group. |
| `SelectionGroup` | Groups checkboxes or radios as a form field. |
| `Tag` (Selectable) | Multi-select, separate chips. SegmentedControl **reuses its look**, not its component. |

## Success criteria
- [ ] Looks like the board-3 version: joined segments in the Selectable tag style, square, uppercase.
- [ ] Exactly-one semantics documented: `role="radiogroup"`, arrow keys move the selection, one Tab stop.
- [ ] Sizes S / M, matching Tag. Same tokens as Tag; no new tokens.
- [ ] 2–5 segments, text and / or start icon, icon-only possible with a kept accessible name.
- [ ] Hug or equal-width (Fill) layout.
- [ ] Contrast passes in Light and Dark on Background / Foreground / Raised (same numbers as Tag; checked anyway).
- [ ] Verifier passes; Conventions, audit and skill updated.

## Out of scope
- Multi-select (that's Tag Selectable).
- L / XL sizes (no L tags either; easy to add later via `Component/Stroke-Selected` 4 px).
- Overflow / scrolling with many segments (more than 5 → use Select or Tabs).
- Code Connect.

## Look (from the locked Tag decisions)

| Part | Rest | Hover | Selected | Disabled |
|---|---|---|---|---|
| Segment fill | `Surface/Raised` | `Surface/Raised` | none | none |
| Segment border | `Border/Input` on `Component/Stroke` | `Border/Strong` | `Border/Contrast` on `Component/Stroke-Selected`, all four sides | `Border/Disabled` |
| Label / icon | `Text/Primary` / `Graphic/Primary` | same | same | `Text/Disabled` / `Graphic/Disabled` |
| Selected + hover | | | adds `Surface/Raised` fill (T9) | |

Height `Component/Height`, padding `Component/Padding-X`, label style as Tag (`Label/XXS Medium` at S, `Label/S Medium` at M).

## Decisions needed

| # | Question | Recommendation | Why |
|---|---|---|---|
| G1 | **How dividers work** next to the 2 px selected border. Board 3 showed the problem: the neighbour's 1 px divider sits next to the selected segment's 2 px border and reads as a 3 px double line. Overlapping by −1 px doesn't fix it in Figma: auto-layout always draws later children on top, so one side of the selected border gets covered. | **Segments sit edge to edge (gap 0, no overlap) and each segment draws its own top, bottom and right border; the first also draws its left.** The selected segment draws all four sides at 2 px. The segment **before** the selected one turns its right divider off with a `Show divider` boolean (default on). | No z-order tricks, so it renders the same everywhere. It costs the designer one toggle per mockup. Code does it automatically (`:has(+ [aria-checked="true"])`). The alternative, one variant per selected position (`Items` × `Selected` = 14 × 2 sizes), is exact but rigid and hard to edit. |
| G2 | **Where the keyboard focus ring goes.** A ring around one segment gets covered by its right neighbour (same z-order problem). | **Around the whole control** (`Focus` boolean on `SegmentedControl`, the standard 2 px `Border/Focus` ring, 2 px outset). | In a radio group, keyboard focus sits on the selected segment, which the 2 px border already marks. The ring then says "this control has focus". It's visible on every side and needs no per-segment logic. |
| G3 | Hover in Figma | **Hover recolours the segment's own borders** (top, bottom, right). The left edge belongs to the previous segment, so it stays `Border/Input`. Accepted in Figma; code colours all four. | Showing hover on a mockup is rare. Fixing it would need the same toggle as G1 on the previous segment. |
| G4 | Segment count | **5 nested segment instances, with `Show segment 3` / `Show segment 4` / `Show segment 5` booleans** (minimum 2). | One component instead of an `Items` variant axis. Labels and selection are set on the nested segments, which are exposed as nested instances in the properties panel. |
| G5 | Width | **`Width` variant: Hug / Fill.** Fill gives equal-width segments. | The same as `Tabs`. Equal widths are common in toolbars and mobile. |
| G6 | Icon-only segments | **Yes.** The segment keeps its `Label` text property; `Show label` = False hides it visually (the IconButton pattern). | View switchers (list / grid / map) are a main use case. The hidden label is the accessible name. |
| G7 | Disabled | **Per segment** (`State=Disabled`). A fully disabled control = all segments disabled. | One mechanism. Code: `aria-disabled` on the radio, or `disabled` on the fieldset. |
| G8 | Names | Public `SegmentedControl` (code `SegmentedControl`), private `.SegmentedControl/Segment`. Segment properties: `Label`, `Show label`, `Show start icon`, `Start icon`, `Show divider`, plus `Size`, `State`, `Selected`. | Conventions §1. |

**Variant count (as recommended):**

| Component | Axes | Variants |
|---|---|---|
| `.SegmentedControl/Segment` | Size 2 × State 3 (Enabled / Hover / Disabled) × Selected 2 | 12 |
| `SegmentedControl` | Size 2 × Width 2 | 4 |

## Steps (each needs a "proceed")
1. ✅ **Spike in the Playground:** build G1 + G2 from real tokens next to board 3, in Light / Dark on the three surfaces, with a selected segment at the start, middle and end, a hovered segment, icon-only, Fill width and the focus ring. Eki confirms the construction before anything goes into the library.
2. ✅ **`.SegmentedControl/Segment`** (12 variants) on a new `SegmentedControl` page in EDS Components: tokens per the Look table, height model, label wrapper like Tag, `iconStart` on `Icon/Size`, icons on the `Graphic/*` counterpart, `Show divider` linked to the right-border layer. Override test.
3. ✅ **`SegmentedControl`** (4 variants): auto-layout of 5 segment instances, segment 1 selected by default, `Show segment 3–5` booleans, `Focus` ring layer, nested instances exposed, explicit Size mode per variant, Fill = segments set to Fill. Test: change labels, select segment 3, turn off segment 2's divider, switch Size, all survive.
4. ✅ **Verify:** structure, tokens, bindings, no local / raw / retired colours, contrast table, review grid (Light / Dark × surfaces).
5. ✅ **Docs:**
   - Conventions §4: SegmentedControl in the "Selectable tags, segments" row, plus the divider rule and the control-level focus ring.
   - Component description (status Beta, when to use vs Tabs and Tag, the radio-group code note).
   - A short usage section on the new page.
   - Audit item 5b, skill draft.
6. **Eki publishes.**

## Code notes (for the code PRD)
- `<div role="radiogroup" aria-label="…">` with `<button role="radio" aria-checked>` segments, or native `<input type="radio">` in a `<fieldset>`. Roving tabindex; arrow keys move focus **and** selection.
- The divider before the selected segment is hidden with `:has(+ [aria-checked="true"])`.
- **Eki, 2026-11-05: in code, the hover border and the keyboard focus ring encircle the individual segment** (all four sides; the segment raises its `z-index` so neighbours don't cover it). G2 / G3 are Figma-only compromises, because auto-layout can't do this.

## Risks
- **The `Show divider` toggle is manual in Figma.** A forgotten toggle shows a double line next to the selected segment. It only affects mockups, and the description says so. If it bothers in use, G1's per-position variants are the fallback.
- **Confusion with Tabs.** The description and Conventions need a clear "use Tabs for content panels, SegmentedControl for view modes and filters of the same content".
- New component, so nothing breaks for consumers.

## Log
- **Step 1, spike (2026-11-04):** board `SegmentedControl spike · scratch` (`940:7259`) on the Playground Scratch page, below board 3. Light and Dark × Background / Foreground / Raised, 14 cases each: selected first / middle / last, the "forgot the toggle" double line, hover (G3), selected hover, the control-level focus ring (G2), icon-only, Fill 360 px, Size S, a disabled segment (two versions), 2 segments, 5 text-only segments.
  - Segments are Tag instances with **every** token overridden (fill, per-side border weights bound to `Component/Stroke` / `Component/Stroke-Selected`, label and icon colours), because the Playground still holds the pre-publish Tag (16 variants, `Action`). Eki: accept the EDS Components update in the Playground when convenient. **Pitfall for the skill:** `importComponentSetByKeyAsync` returns the file's existing copy of a library component, not necessarily the latest publish, until the file accepts the update.
  - **G1 works:** selected first / middle / last read clean with one `Show divider` off; the forgotten toggle shows the double line as expected.
  - **G2 works:** the ring around the whole control is visible on every side and surface.
  - **G3** is acceptable: the hovered segment's left edge stays `Border/Input`; in Light the 3-sided `Border/Strong` is clearly readable.
  - **Finding, disabled segment:** with Tag's Disabled look (`Border/Disabled`, 1.00–1.20:1), a disabled segment loses its outline and the control looks like it ends one segment early. **Proposed G7b:** inside a SegmentedControl a disabled segment keeps `Border/Input` borders (the control's structure) and only its label and icon go `Text/Disabled` / `Graphic/Disabled`, no fill. Shown as the "Alternative" row.
- **Eki, 2026-11-05:**
  - **G7b accepted:** inside a SegmentedControl a disabled segment keeps `Border/Input` borders; only label and icon dim, no fill.
  - **G2 / G3 accepted for Figma only.** In the code library, hover borders and focus rings go around the individual segment.
- **Step 2 (2026-11-05):** `.SegmentedControl/Segment` (`17381:17063`, key `aa603358…`) on a new **SegmentedControl** page (after Tag). 12 variants: `Size` S / M × `State` Enabled / Hover / Disabled × `Selected` False / True.
  - **Built from copies of Tag's 12 Selectable variants**, so height, padding, label wrapper, text styles (`Label/XXS Medium` / `Label/S Medium`), icon slot and Size modes match Tag exactly. `Focus` and `iconEnd` removed (focus lives on the control, G2).
  - **Borders (G1):** a boolean can only show or hide a layer, not change a stroke width, so the side borders of an unselected segment are layers:
    - root stroke: top and bottom only, on `Component/Stroke`
    - `Divider`: right edge, width on `Component/Stroke`, Stretch vertically, linked to `Show divider` (default on)
    - `Start border`: left edge, linked to **`Show start border`** (default off; the control turns it on for segment 1). This is one property more than G8 listed.
    - Selected segments keep the root stroke on all four sides at `Component/Stroke-Selected` and have no side layers.
  - **Colours:** Enabled `Border/Input`, Hover `Border/Strong` (root stroke and side layers), Selected `Border/Contrast`, selected hover adds `Surface/Raised`. **Disabled (G7b): `Border/Input`**, no fill, `Text/Disabled` / `Graphic/Disabled`. A selected disabled segment keeps the 2 px weight in `Border/Input` (my reading of G7b; Tag uses `Border/Disabled` there).
  - **Properties:** `Label` (text), `Show label` (hides the label wrapper for icon-only; the text stays as the accessible name), `Show start icon`, `Start icon` (default `check`, as Tag), `Show divider`, `Show start border`.
  - **Verifier 12 / 12:** fills, root stroke colour, per-side weight bindings, side-layer colour / width binding / position / constraints / links, label colour and style per size, icon colours, icon size binding and links, height / padding bindings, Size modes.
  - **Override test:** an instance with "Grid", the `layout-grid` icon and the divider off kept all three through Selected → Hover → Size S. Deleted afterwards.
  - **Review:** `TEMP Segment review` on the page: controls hand-assembled from segment instances (selected first / middle / last, hover, disabled G7b, icon-only 40 × 40, Size S) in Light / Dark × Background / Foreground / Raised.
  - No Figma version was named for this step (Eki said "proceed"); it only adds new nodes on a new page, nothing existing was touched.
- **Step 3 (2026-11-05):** `SegmentedControl` (`17382:18037`, key `fb0cfac2…`) under the Segment set on the SegmentedControl page. 4 variants: `Size` S / M × `Width` Hug / Fill.
  - Each variant: a horizontal auto-layout, gap 0, no fill, no clipping, explicit Size mode (copied from the matching segment). Children `Segment 1`–`Segment 5` (segment instances, all **exposed as nested instances**) and an absolute `Focus` ring (`Border/Focus`, 2 px outside, 2 px outset, Stretch / Stretch).
  - Defaults: labels "Option 1"–"Option 5", segment 1 Selected with `Show start border` on, 3 segments shown.
  - **Properties:** `Focus` (default off), `Show segment 3` (on), `Show segment 4` (off), `Show segment 5` (off). Size and Width are variants.
  - Fill variants are fixed width (S 280, M 400) with segments set to Fill and content centred; designers resize the control.
  - Description (status Draft): when to use vs Tabs and Tag, how to select a segment and turn off the divider before it, the radio-group code note.
  - **Override test:** an M Hug instance with segment 4 shown, labels Day / Week / Month / Year, Month selected via the nested instance, Week's divider off and Focus on kept all of it through Size S and Width Fill; the focus ring followed the control's size each time (288 × 44 → 187 × 28 → 284 × 28). Deleted afterwards.
  - **Review:** `TEMP SegmentedControl review` (replaces the step 2 one): default, selected middle with icons, selected last + Focus, icon-only, 4 options with the 4th disabled, Fill 400, Size S, in Light / Dark × Background / Foreground / Raised.
- **Eki, 2026-11-05 (manual, before step 4):** added a group label to `SegmentedControl`, following Text field: a `Label` frame (`Text label` + `RequiredIndicator` "*", `Label/XS Medium` at S, `Label/S Medium` at M, `Text/Primary`) above a new `Segments` frame, with `Show Label` and `Required` (default true, as Text field) properties. Root is now vertical, gap 4 (raw, as Text field).
- **Step 4 (2026-11-05):**
  - **Found and fixed after Eki's edit:**
    - Segments 4 and 5 had become **absolutely positioned** (in the Fill variants, segment 4 fixed width and 5 absolute), so turning them on would have stacked them on top of the others. Back in the auto-layout flow: Hug in Hug variants, Fill + centred in Fill variants. Figma ignores a Fill setting on a hidden layer, so they were shown briefly while setting it.
    - The **focus ring** was still a child of the root, so it stretched around the label too. Moved into `Segments` (absolute, Stretch / Stretch), so it wraps the segments only (G2).
    - The group label text wasn't linked to a property. New **`Label`** text property (as Text field; in code it's the group's accessible name, `aria-labelledby` or `<legend>`).
    - `Show Label` → **`Show label`** (sentence case, ID kept).
  - **Verifier:** SegmentedControl 4 / 4 (layer order, Size modes, label / required / show-label links, label styles and colours per size, segment main components match the variant size, all 5 segments in the flow with the right sizing and exposed, segment 1 selected with its start border, visibility links for segments 3–5, the focus ring layer, no raw / local / missing colours). Segment set 12 / 12 from step 2 (unchanged since).
  - **Override test:** an M Hug instance with label "View", Required off, Focus on, all 5 segments, segment 4 renamed "Year" and selected, segment 3's divider off: no overlaps, everything kept through Size S and Width Fill, and the ring followed the segments each time (469 × 44 → 312 × 28 → 284 × 28). In Fill, segments share the width equally; one whose label doesn't fit its share keeps its text width.
  - **Contrast:** the same tokens as Tag (see `tag-v1.md`, step 4). The group label is `Text/Primary` on the surface: 17.84–21 (Light) / 14.46–18.75 (Dark). The disabled segment (G7b) keeps `Border/Input` (3.45–4.47), and its label is `Text/Disabled` (5.27–6.90).
  - **Review:** `TEMP SegmentedControl review` now shows the group label in every case (the instances follow the component).
- **Step 5 (2026-11-05):**
  - `Required` default → **false** (Eki: a segmented control always has a selection).
  - Descriptions: `SegmentedControl` **Status: Beta** (purpose, when to use vs Tabs / Tag / Select, how to select and the divider rule, the code note); `.SegmentedControl/Segment` Beta, private.
  - **Usage** frame on the SegmentedControl page: when to use, anatomy, in Figma (the divider toggle, focus / hover compromises, G7b, the Neutral Secondary rule), in code (radio group, roving tabindex, `:has` divider, per-segment hover and focus).
  - Conventions (md and Figma page): a SegmentedControl bullet in §4; §2 `Variant` row notes Tag's values.
  - Audit item 5b done; skill draft: a SegmentedControl paragraph and three pitfalls (booleans can't toggle stroke sides, Fill on hidden children doesn't stick / moved hidden layers can turn absolute, hidden instance children are unreadable).
  - `TEMP SegmentedControl review` is kept on the page, right of the Usage frame, for Eki to delete before publishing.
- **Published by Eki, 2026-11-05.**
