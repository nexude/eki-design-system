# Menu + ListItem v1: plan

**Status:** draft, waiting for Eki · **Scope:** the Menu family on the Menu page (EDS Components) and a new public `ListItem`; one shared row anatomy for both · **Date:** 2026-11-07
**Brief (Eki):** inspect and plan the Menu rework (audit item 12, Select's menu). Add a **ListItem** for permanent lists and views (e.g. a settings view), with variants such as toggles, planned together with the menu items so the styling stays consistent.

## Current state (read 2026-11-07)

| Component | Variants | Instances | Notes |
|---|---|---|---|
| `.Menu item` (`16925:9758`) | 18: `Size` S / M / L × `State` Enabled / Hover / **Danger hover** / Disabled × `Type` Default / Checkbox × `Level` 1 / 2 (Checkbox only at M) | 81 (72 inside the Menu sets, 9 docs) | Label `UI/M` at M **and** L; raw label gap 10; min / max height + `Padding-Y` (old height model); booleans `Icon`, `Selected` (trailing check), `Submenu` (caret), `Show shortcut`; **`Focus` and `Focus 2`**; hover is a fill change, not a state layer |
| `.Menu heading` (`16930:55123`) | 1 | 18 | all 9 properties dead (copied from the item) |
| `.Menu divider` (`16930:55068`) | 1 | 6 | |
| `Menu` (`16925:10301`) | 16: `Size` **XS** / S / M / L × `Type` Actions / Single select / Multi select / Submenu | **0** | `Items` slot, `Persistent/ShadowM`, a baked-in focused item in every variant; XS uses orphaned `.Menu item/XS/*` |
| `Menu` (`13082:59168`), **duplicate name** | 3: `Type` Multiselect / Select / Submenu open | **0** | `Group` slot with a border, `Search`, `Scrollbar`; padding bound to a deleted radius variable |
| `.Select menu` (`13082:59053`) | 3 left: No options / Error / Loading | 0 | **Default and Groups were deleted**: Select's 6 open variants and 1 cover instance point at the orphaned `.Select menu/Default` (7). Uses the deprecated Loading spinner and 12 orphaned `.Menu heading/Default/Enabled` |
| `.Menu item` on SideNavigation (`1166:26099`) | 12 | (SideNavigation) | duplicate name; out of scope here except the rename |

Nothing in this family is used in projects except through **Select** (keys kept there).

## Why one row anatomy, two components

Menus and lists look alike but behave differently:
- A **menu** is transient: a raised popover, opened from a trigger, keyboard roving focus, closes on choice. Items are compact, one line, sometimes with a shortcut, a check mark or a submenu caret.
- A **list** is part of the page: a settings view, a navigation list, a list of options with toggles. Rows can be two lines, carry a value or a control (toggle, checkbox, radio, chevron) and have dividers.

One component for both would carry every option of both (shortcut, caret, check, description, value, five trailing controls) and invite misuse. **Recommendation: two components, one row anatomy** (the same rule as the field anatomy: built into each, checked by a verifier, no nested shared part).

### Shared row anatomy (both)

| Part | S | M | L | Notes |
|---|---|---|---|---|
| Height | 24 (min) | 40 (min) | 56 (min) | `Component/Height` as the minimum; `Component/Padding-Y` above and below when a row wraps (density token, §5) |
| Padding X / gap | `Component/Padding-X` / `Component/Gap` | | | |
| Leading icon | `Icon/Size` 16 | 24 | 32 | `Graphic/Primary` (Danger: `Graphic/Danger`) |
| Label | `UI/S Regular` | `UI/M Regular` | **`UI/L Regular`** | `Text/Primary`; L scales up (today it doesn't) |
| Description (ListItem only) | `UI/XS` | `UI/S` | `UI/M` | `Text/Secondary`, wraps |
| Hover / pressed | state layer `Graphic/Primary` × `Opacity/Hover` / `Opacity/Pressed` (§4 "Controls") | | | no fill change |
| Focus | **inset** 2 px `Border/Focus` ring (rows sit edge to edge, an outset ring would be clipped or overlap) | | | keyboard only |
| Disabled | `Text/Disabled`, `Graphic/Disabled`, no state layer | | | |
| Danger | `Tone=Danger`: `Text/Danger` label, `Graphic/Danger` icon, state layer tinted `Graphic/Danger` | | | replaces `State=Danger hover` |

## Decisions needed

### Menu

| # | Question | Recommendation | Why |
|---|---|---|---|
| M1 | Rebuild or convert | **Rebuild from scratch** (new keys), on a build page; swap Select's 7 open-menu instances to the new `Menu`; then delete both old `Menu` sets, `.Select menu`, `.Menu heading`, `.Menu divider`, the old `.Menu item` and the orphans. | Nothing but Select uses them, and Select keeps its own keys. |
| M2 | **One Menu** | Merge the two `Menu` sets and `.Select menu` into one **`Menu`**: `Size` S / M / L (**XS dropped**), the `Items` slot, `Show search` (SearchInput at the top, for filtering), `Max height` scroll (Scrollbar) and a `Content` axis: **Items / Loading / Empty / Error** (Loading = `loader-2` + "Loading…"; Empty = "No options"; Error = "Couldn't load options." + Retry). | One menu for actions, single / multi select and Select's dropdown; the old Select-only states become content states. |
| M3 | Menu surface | `Surface/Raised`, 1 px `Border/Input`, `Persistent/ShadowM`, sharp, vertical padding `Space/4`, min width = the trigger, default 248. | Matches the inputs' border; the shadow separates it from the page it covers. |
| M4 | **`.Menu/Item`** (private) | Row anatomy + `Size` S / M / L × `State` Enabled / Hover / Pressed / Disabled × `Tone` Neutral / Danger; booleans `Show icon` (+ `Icon` swap), `Selected` (trailing `check`, single select), `Show shortcut` (+ `Shortcut`), `Submenu` (`chevron-right`), `Focus`. Multi select: `Type` Default / **Checkbox** (a leading Checkbox S, `Checked` follows the checkbox). `Indent` for items under a heading. | Same options as today, minus `Focus 2` / `Danger hover`, with the selection model on the item. |
| M5 | **Single-select look** | A trailing **`check`** (`Graphic/Primary`) only; no selected fill. | Selection is neutral (§3); a fill would read as hover. |
| M6 | Heading and divider | **`.Menu/Heading`**: `Label/XS Medium` uppercase, `Text/Secondary`, one `Label` property. **`.Menu/Divider`**: 1 px `Border/Subtle`, `Space/4` above and below. | Fixes the 9 dead properties; names follow `.Parent/Part`. |
| M7 | Submenus | Not a variant: a second Menu placed next to the item (shown on the docs page). | "Submenu open" is composition. |

### ListItem (new, public)

| # | Question | Recommendation | Why |
|---|---|---|---|
| L1 | Purpose | Rows in **permanent** lists and views: settings, navigation lists ("Account ›"), option lists with toggles / checkboxes / radios, simple data lists. Not inside a Menu (use `.Menu/Item`) and not a table row. | Keeps the two apart. |
| L2 | **Anatomy** | Row anatomy: `Leading` (none / icon) › `Text` (`Label` + optional `Description`, wraps) › **`Trailing`**. | Settings rows are mostly "label, explanation, control". |
| L3 | **Trailing control: slot or variants?** | **A `Trailing` variant axis** with the common cases: **None / Chevron / Toggle / Checkbox / Radio / Value** (Value = `Text/Secondary` text, e.g. "English"). The control instances are the real Toggle (label off), Checkbox S and RadioButton S. Alternative: a **slot** (designers drop any component in, like Menu's `Items`) with fewer variants but no guaranteed alignment or states. | Variants keep spacing, alignment and the row's states predictable and documentable; slots are flexible but every row becomes custom. |
| L4 | **States** | `State` Enabled / Hover / Pressed / Disabled + `Focus` for interactive rows (the whole row is the target: tapping a Toggle row toggles it, a Chevron row navigates). Static display rows use Enabled only (docs). | One large hit area is the point of a list row. |
| L5 | **Selected** (current item in a navigation list, master-detail settings) | `Selected` boolean = a 2 px `Border/Contrast` bar on the leading edge + label `UI/* Medium`. | Neutral selection (§3), distinct from hover. |
| L6 | Sizes and height | `Size` M / L (S is too small for touch rows). Min height `Component/Height`; `Padding-Y` around wrapped text. | Lists are touch targets; the density token handles two-line rows. |
| L7 | Dividers | `Show divider` (1 px `Border/Subtle` at the bottom, inset by the leading padding). | Grouped settings lists use dividers; plain lists don't. |
| L8 | Group heading | Reuse the `.Menu/Heading` style as a public **`ListHeading`** later; for v1 the docs show it with a text style. | Keeps v1 to the row. |

**Variant counts (estimate):** `.Menu/Item` 3 sizes × 4 states × 2 tones × 2 types ≈ 40 (Checkbox type Neutral only → ~32). `Menu` 3 sizes × 4 content states = 12. `ListItem` 2 sizes × 6 trailing × 4 states = 48 (`Selected`, `Show divider`, `Show description` as booleans).

## Out of scope
- SideNavigation (its own pass); only its `.Menu item` is renamed **`.SideNavigation/Item`** to end the duplicate name.
- Header dropdowns (`.Dropdown.link`, `.Header.Actionbar.Dropdown`), `.Multiselect.Tags` (Select tags), Context menu triggers.

## Steps (each needs a "proceed")
1. **Spike in the Playground:** the row anatomy as `.Menu/Item` and `ListItem` side by side (states, Danger, selected, checkbox type, two-line list rows, each trailing control), a Menu surface with heading / divider / search, a small settings view built from ListItems, Light / Dark. Eki tests and adjusts.
2. **`.Menu/Item`, `.Menu/Heading`, `.Menu/Divider`** in the library (build page).
3. **`Menu`** (merged, content states); swap Select's 7 open menus; check Select.
4. **`ListItem`.**
5. **Swap + delete** (destructive, listed first): the old Menu ×2, `.Select menu`, `.Menu item`, heading, divider, orphans; rename SideNavigation's `.Menu item`.
6. **Verify + docs:** verifier, contrast, override tests; Menu and ListItem pages; Conventions (§4 menu items / list rows, a row-anatomy section), audit item 12, skill.
7. **Eki publishes.**

## Risks
- Select is in use: its open variants get the new Menu (look changes, keys stay).
- The orphaned `.Select menu/Default` (7 instances) stays until step 3.
- 90+ variants across three sets: the spike settles the look first, so the library build is mechanical.

## Open questions
- L3: variants or a slot for ListItem's trailing control?
- M2: is one Menu with a `Content` axis right, or should Select keep a private `.Select menu`?
- Anything else the settings view needs (avatar / image leading, badges, a destructive "Delete account" row → `Tone=Danger` on ListItem too?).

## Log
