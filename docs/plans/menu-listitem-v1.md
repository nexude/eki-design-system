# Menu + ListItem v1: plan

**Status:** signed off 2026-11-07 (all as recommended; **one Menu for everything**; **ListItem gets `Tone=Danger` too**; Eki marked the old menus OLD in Figma); step 1 done · **Scope:** the Menu family on the Menu page (EDS Components) and a new public `ListItem`; one shared row anatomy for both · **Date:** 2026-11-07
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
| L4 | **States** | `State` Enabled / Hover / Pressed / Disabled + `Focus` for interactive rows (the whole row is the target: tapping a Toggle row toggles it, a Chevron row navigates). **`State=Static`** (Eki, 2026-11-07) for **informational rows**: only with `Trailing` None or Value (the value **without** a chevron), Neutral, M / L; no state layer, no focus ring. | One large hit area is the point of a list row; a static row must not look or behave tappable. Code renders Static as plain content (a `dl` pair or `li`), not focusable. |
| L5 | **Selected** (current item in a navigation list, master-detail settings) | ✅ **A `Selected` variant axis** (Eki, 2026-11-07): the 2 px leading bar **and** the label in the Medium / heavier style. | A boolean can't swap the text style, so it's an axis. |
| L6 | Sizes and height | `Size` M / L (S is too small for touch rows). Min height `Component/Height`; `Padding-Y` around wrapped text. | Lists are touch targets; the density token handles two-line rows. |
| L7 | Dividers | `Show divider` (1 px `Border/Subtle` at the bottom, inset by the leading padding). | Grouped settings lists use dividers; plain lists don't. |
| L8 | Group heading | Reuse the `.Menu/Heading` style as a public **`ListHeading`** later; for v1 the docs show it with a text style. | Keeps v1 to the row. |

**Variant counts (estimate):** `.Menu/Item` 3 sizes × 4 states × 2 tones × 2 types ≈ 40 (Checkbox type Neutral only → ~32). `Menu` 3 sizes × 4 content states = 12. `ListItem` 2 sizes × 6 trailing × 4 states = 48 (`Selected`, `Show divider`, `Show description` as booleans).

## Out of scope
- SideNavigation (its own pass); only its `.Menu item` is renamed **`.SideNavigation/Item`** to end the duplicate name.
- Header dropdowns (`.Dropdown.link`, `.Header.Actionbar.Dropdown`), `.Multiselect.Tags` (Select tags), Context menu triggers.

## Steps (each needs a "proceed")
1. ✅ **Spike in the Playground:** the row anatomy as `.Menu/Item` and `ListItem` side by side (states, Danger, selected, checkbox type, two-line list rows, each trailing control), a Menu surface with heading / divider / search, a small settings view built from ListItems, Light / Dark. Eki tests and adjusts.
2. ✅ **`.Menu/Item`, `.Menu/Heading`, `.Menu/Divider`** in the library (build page).
3. ✅ **`Menu`** (merged, content states); swap Select's 7 open menus; check Select.
4. ✅ **`ListItem`.**
5. ✅ **Swap + delete** (destructive, listed first): the old Menu ×2, `.Select menu`, `.Menu item`, heading, divider, orphans; rename SideNavigation's `.Menu item`.
6. ✅ **Verify + docs:** verifier, contrast, override tests; Menu and ListItem pages; Conventions (§4 menu items / list rows, a row-anatomy section), audit item 12, skill.
7. ✅ **Eki publishes** (2026-11-07).

## Risks
- Select is in use: its open variants get the new Menu (look changes, keys stay).
- The orphaned `.Select menu/Default` (7 instances) stays until step 3.
- 90+ variants across three sets: the spike settles the look first, so the library build is mechanical.

## Open questions
- L3: variants or a slot for ListItem's trailing control?
- M2: is one Menu with a `Content` axis right, or should Select keep a private `.Select menu`?
- Anything else the settings view needs (avatar / image leading, badges, a destructive "Delete account" row → `Tone=Danger` on ListItem too?).

## Log
- **Eki, 2026-11-07:** all as recommended; one Menu for everything; a Danger variant for ListItems too; the old menus are marked OLD in Figma. Proceed step 1.
- **Step 1, spike (2026-11-07):** Design System Playground, page **`Menu + ListItem spike`** (`955:4795`).
  - **`.Menu/Item (spike)`** (`955:5595`), 28 variants: `Size` S / M / L × `Type` Default × `State` Enabled / Hover / Pressed / Disabled × `Tone` Neutral / Danger, plus `Type=Checkbox` at M (4 states). Row = height `Component/Height`, padding `Component/Padding-X`, gap `Component/Gap`, no fill; **state layer** (`Graphic/Primary`, `Graphic/Danger` for Danger, opacity `Opacity/Hover` / `Opacity/Pressed`); leading icon on `Icon/Size` (16 / 24 / 32); label `UI/S` / `UI/M` / `UI/L` (truncates), `Text/Danger` for Danger; shortcut `Text/Secondary`; trailing `check` (`Selected`) and `chevron-right` (`Submenu`); **inset** 2 px `Border/Focus` ring. Properties `Label`, `Show icon`, `Icon`, `Show shortcut`, `Shortcut`, `Selected`, `Submenu`, `Focus`. Checkbox type: a leading Checkbox S, box only.
  - **`ListItem (spike)`** (`955:6222`), 40 variants: `Size` M (all states) / L (Enabled) × `Trailing` None / Chevron / Value / Toggle / Checkbox / Radio × `State` × `Tone` (Danger with None / Chevron). Row = min height `Component/Height`, padding `Component/Padding-Y` / `Padding-X`, gap `Component/Gap`; state layer; icon; `Text` (label + optional description `UI/S` / `UI/M`, wraps); trailing: Value text + chevron, chevron, Toggle (S in M rows, M in L rows, label off), Checkbox S, RadioButton S; `Selected` = a 2 px `Surface/Inverse` bar on the leading edge; `Show divider` = 1 px `Border/Subtle`, inset by the leading padding; inset focus ring.
  - **Spike board** (`957:6054`), Light / Dark on `Surface/Background`: menus (actions with shortcut / submenu / hover / focus / divider / Danger / disabled; single select with a heading and a check; multi select with SearchInput + checkboxes; loading; empty) and a **settings view** (Notifications toggles with descriptions, Language value, Dark mode toggle, a Theme radio group, Account chevrons with Profile selected, Log out, Danger Delete account).
  - Built with: menu surface `Surface/Raised` + 1 px `Border/Input` + **Shadow M**, padding `Space/4`; heading `Label/XS Medium` `Text/Secondary`; divider 1 px `Border/Subtle` with `Space/4` around it.
  - Found: `resize()` on new auto-layout frames resets hug (the menus collapsed until set back); nested checkbox labels need `Show label` off per instance too.
- **Eki, 2026-11-07:** needs a purely informational, non-interactive ListItem too. Added to the spike as **`State=Static`** (4 variants: M / L × `Trailing` None / Value, Neutral): cloned from Enabled with the state layer and focus ring removed and the Value's chevron dropped (property links re-applied after cloning). The settings views got an **About (static)** group: Version 1.4.2, Signed in as, Storage, and a two-line info row with an icon. `ListItem (spike)` now has 44 variants.
- **Eki's spike review (2026-11-07):** Static stays Neutral only (no Danger); **Static gets `Trailing=Tag`**; Toggle S in M rows confirmed; menu border + shadow confirmed; the selected-bar question left open. Eki **fixed the two-line row** on `Size=M, Trailing=None, State=Enabled` (`955:5596`): the row now **hugs its height** (it was fixed at 40 and clipped the text; the height doesn't need to follow the 8 px grid), the `Text` frame is centred with a 20 px min height, the divider is **full width**, labels are **`Label/S Medium`** (uppercase), `Show description` on by default.
- **Propagated to all ListItem variants (2026-11-07):** hug height, centred `Text` with the 20 px min height, full-width divider (Stretch / bottom), state layer / focus / selected bar re-fitted to the new heights. Label style **per size**: `Label/S Medium` (M) / **`Label/M Medium`** (L) (Eki's edit had pushed `Label/S` to every variant through the shared text property, so labels were unlinked, styled and re-linked), description `UI/S` / `UI/M`. Heights: M 54 with a description; L 68 (90 when the description wraps next to a wide trailing item).
  - **`Trailing=Tag`** for Static, M / L: an exposed Tag (Informative, Success, "Connected"; S in M rows, M in L rows). ListItem now has **46 variants**.
  - Board: the new default description hidden on rows without their own (24); a "Google Calendar · Connected" static Tag row added.
- **Eki, 2026-11-07:** ListItem gets a **`Selected` variant axis** (bar + label style, built in step 4); **uppercase labels for menu items too**. Proceed step 2.
- **Step 2, menu parts (2026-11-07):** in a new frame **`Menu (build)`** (`17491:17474`) on the Menu page of EDS Components (the old sets are marked OLD by Eki).
  - **`.Menu/Item`** (`17491:17464`), **36 variants**: `Size` S / M / L × `Type` Default (× `Tone` Neutral / Danger) / Checkbox (Neutral) × `State` Enabled / Hover / Pressed / Disabled. Height `Component/Height`, padding `Component/Padding-X`, gap `Component/Gap`, explicit Size modes, width 248 (Fill in a Menu), no fill. **State layer** (`Graphic/Primary` / `Graphic/Danger`, opacity `Opacity/Hover` / `Opacity/Pressed`, shown in Hover / Pressed). Leading `Icon` (`Icon/Size`; hidden in the Checkbox type, which has a leading **Checkbox S**, box only). **Label uppercase**: `Label/XS` / `Label/S` / `Label/M Medium` (truncates), `Text/Primary` / `Text/Danger` / `Text/Disabled`. `Shortcut` `UI/XS` / `UI/S` / `UI/M`, `Text/Secondary`. Trailing `Check` (`Selected`) and `Submenu` (`chevron-right`, `Graphic/Secondary`). **Inset** 2 px `Border/Focus` ring. Properties `Label`, `Show icon`, `Icon`, `Show shortcut`, `Shortcut`, `Selected`, `Submenu`, `Focus`. Default M Default Enabled Neutral.
  - **`.Menu/Heading`** (`17491:17471`): `Size` S / M / L, one size below the items (`Label/XXS` / `Label/XS` / `Label/S Medium`), `Text/Secondary`, padding `Component/Padding-X`, `Space/8` top / `Space/4` bottom; one `Label` property (fixes the 9 dead ones).
  - **`.Menu/Divider`** (`17491:17472`): a 1 px `Border/Subtle` line with `Space/4` above and below.
- **Step 3, Menu (2026-11-07):** **`Menu`** (`17493:17550`) in `Menu (build)`: **12 variants**, `Size` S / M / L × `Content` Items / Loading / Empty / Error.
  - Surface: `Surface/Raised`, `Border/Input` on `Component/Stroke` (1 / 1 / 2 px), **Shadow M**, sharp, padding `Space/4` top / bottom, width 248, clips content, explicit Size modes.
  - **`Items` slot** (a real SLOT property; preferred values `.Menu/Item`, `.Menu/Heading`, `.Menu/Divider`) with default content: a heading, three items (one with a shortcut), a divider and a Danger "Delete".
  - **`Show search`** (off): a `SearchInput` (M for S / M menus, L for L) inside `Space/4` padding at the top, placeholder "Filter".
  - Content states: **Loading** (`loader-2` + "Loading…"), **Empty** ("No options"), **Error** ("Couldn't load options." stacked above a Tertiary "Retry" button with `refresh`; side by side clipped at L); rows padded `Component/Padding-X` / `Padding-Y`, gap `Component/Gap`, text `UI/XS` / `UI/S` / `UI/M`, `Text/Secondary`.
  - **Select:** its 6 open variants and the cover instance (7, all on the orphaned `.Select menu/Default`) swapped to **Menu M / L Items**, width 320 / 288 kept, still absolute right under the field; slot filled with single-select options (Helsinki ✓, Tampere, Turku, Oulu, Jyväskylä; no icons). **0 instances left on the orphan.** In the Danger / Success open variants the menu covers the message, as designed.
- **Eki, 2026-11-07:** Selected label = **Bold**. Proceed step 4.
- **Step 4, ListItem (2026-11-07):** **`ListItem`** (`17494:18076`) in `Menu (build)`, **82 variants**, sparse: `Size` M / L × `Trailing` × `State` × `Tone` × `Selected`:
  - interactive: `Trailing` None / Chevron / Value (+ chevron) / Toggle / Checkbox / Radio × `State` Enabled / Hover / Pressed / Disabled (Neutral);
  - **Danger**: None / Chevron × the four states;
  - **Static**: None / Value (no chevron) / **Tag** (exposed Tag, Informative Success "Connected", S in M rows, M in L rows); no state layer, no focus;
  - **Selected=True**: None / Chevron × Enabled / Hover / Pressed: the 2 px `Surface/Inverse` leading bar + label **`Label/S Bold` / `Label/M Bold`**.
  - Structure per Eki's spike fix: width 400, **hug height** with min `Component/Height`, padding `Component/Padding-Y` / `Padding-X`, gap `Component/Gap`; `Text` centred with a 20 px min height (label `Label/S` / `Label/M Medium` uppercase, description `UI/S` / `UI/M` `Text/Secondary`, wraps); full-width `Divider` (`Border/Subtle`); state layer `Graphic/Primary` / `Graphic/Danger` × `Opacity/Hover` / `Pressed`; inset focus ring; Toggle S / M, Checkbox S, RadioButton S with labels off; Value `UI/S` / `UI/M` `Text/Secondary`. Explicit Size modes.
  - Properties: `Label`, `Show icon`, `Icon`, `Description`, `Show description` (**on**, per the spike), `Value`, `Show divider`, `Focus`. Default M None Enabled Neutral False.
  - **Override test:** label, description, divider and value kept through Chevron → Hover → Selected → L → Value → Static.
- **Sizing fix (Eki, 2026-11-07):** my ListItem build missed the hug height: `resize()` after setting Auto height reset every variant to a **fixed 40 / 56** (the known pitfall), clipping two-line rows. Eki corrected `Size=M, Trailing=None, State=Enabled, Tone=Neutral, Selected=False` (`17494:16939`): hug height and a **40 px max height on `Text`**. Propagated to all 82 variants (hug, `Text` min 20 / max **40 at M, 48 at L** (40 would cut the L label + description, 22 + 22 px)), absolute layers re-fitted, grid re-flowed. Heights now M 54, L 68 (72 where the L Tag row's description wraps and hits the max).
- **Eki, 2026-11-07:** truncate the description in Tag / Value rows; proceed step 5.
  - **Truncation:** the `Description` in the 12 `Trailing=Tag` / `Value` variants truncates to one line (unlinked, set, re-linked; the other 70 keep wrapping). Found: `Show description` now **defaults off** (changed with Eki's fix), so single-line rows are 40 / 56 and grow when a description is shown.
- **Step 5, delete (2026-11-07):** checked 0 live instances outside the old family, then deleted `OLD Menu` (`16925:10301`), the unmarked duplicate `Menu` (`13082:59168`), `OLD Select menu` (`13082:59053`, with its nested SearchInputs), `.Menu item` (`16925:9758`), `.Menu heading`, `.Menu divider`, and the old docs frames `Menu (work in progress)` and the two `Menu` frames. **Renamed** SideNavigation's `.Menu item` (`1166:26099`) → **`.SideNavigation/Item`** (key kept). The Menu page now holds only `Menu (build)`. The orphaned `.Select menu/Default` definition has no live instances.
- **Eki's `.Menu/Item` layout change (2026-11-07)** on `Size=M, Type=Default, State=Enabled, Tone=Neutral` (`17491:17049`): root gap **0**; `Label` + `Shortcut` wrapped in a **`Label` frame** (horizontal, gap `Component/Gap`, padding `Component/Padding-X` left / right, centred, Fill width) between the leading icon and the trailing check / submenu icons. Propagated to the other **23 `Type=Default` variants** (Checkbox type untouched, as asked); text property links kept (the text nodes were moved, not recreated). Checked S / M / L, Danger, shortcut, check and submenu on instances.
- **Eki, 2026-11-07:** keep the `.Menu/Item` Checkbox variants as they are. ListItem label padding from `Size=M, Trailing=None, State=Static, …` (`17494:17394`): **root gap 0**, the **`Text` frame padded `Component/Padding-X` left / right** (the spacing moves onto the label block, like `.Menu/Item`). Propagated to the other **81 ListItem variants**; absolute layers re-fitted. Noted: Static rows now use `Text/Secondary` labels and `Graphic/Secondary` icons (Eki's edit; kept).
- **Step 6, verify + docs (2026-11-07):**
  - **Verifier:** `.Menu/Item` 256 checks (8 "fails" = the Checkbox variants have no trailing `Check`: by design, Eki kept them as they are; they carry a hidden `Level 2` layer of Eki's), `.Menu/Heading` 6 / 0, `.Menu/Divider` 1 / 0, `Menu` 48 / 0, `ListItem` 760 (3 fails: the **L Static rows still had `Text/Primary` labels**; Eki's edit had changed only M → applied `Text/Secondary` + `Graphic/Secondary` to the L Static rows too). Checked: heights / padding / gaps, label styles and colours per size / tone / selection / static, state layers (colour, opacity variable, visibility per state), inset focus rings, trailing parts, label frame, heading styles, divider, Menu surface / stroke / shadow / slot / content rows, ListItem hug + Text min / max, divider fit, truncation, Value chevron only when interactive, no raw paints.
  - **Contrast** (Background / Foreground / Raised): `Text/Secondary` (static labels, shortcuts) Light 4.81 / 5.77 / 6.41, Dark 6.94 / 6.40 / 5.35; `Text/Danger` 5.49 / 6.58 / 7.31 and 7.04 / 6.49 / 5.43; `Graphic/Secondary` (chevrons, static icons) as `Text/Secondary`; selected bar (`Surface/Inverse`) 14.46–19.84; menu border on Light Background 2.97 (the known `Border/Input` case), Dark 4.47; `Border/Subtle` dividers 1.0–1.33 (decorative, not required).
  - **Override tests:** `.Menu/Item` label / shortcut / selected / submenu through M Enabled → L Hover Danger; `Menu` Show search + slot through M → L; ListItem (step 4).
  - **Pages:** the **Menu** page rebuilt (component frame with `Menu`; Specifications: Content (items, with search, loading, empty, error), Item states, Item options (Danger, Selected, Submenu, Checkbox), Size S / M / L; Usage; a **Menu parts** frame with `.Menu/Item`, `.Menu/Heading`, `.Menu/Divider`); a new **ListItem** page (component frame; Specifications: Trailing, States, Static, Tone and selection, Size; Usage). `Menu (build)` removed. Eki's richer default slot content (a "Turn into" heading group) kept.
  - **Docs:** set descriptions; Conventions §4 Selected rows (menu item check, ListItem bar + Bold) and a new **§6b Row anatomy**; audit item 12 done; skill (Menu / ListItem, slots via the API, nested instance positioning).
- **Eki published 2026-11-07.**
