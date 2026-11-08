# `.Multiselect.Tags` v1: plan

**Status:** published 2026-11-08 · **Scope:** `.Multiselect.Tags` (`13082:59191`, Select page, EDS Components) · **Date:** 2026-11-08

## Current state (read 2026-11-08)
- **Variants:** 4. `Show all` true / false × `Disabled` false / true. Both are lowercase booleans as variant values, against §2.
- **Instances:** 22. One inside each Select variant (shown by Select's `Show tags`), plus 1 on EDS Overview. **Convert in place** so the keys stay.
- **Anatomy:**
  - A wrapping row of **Tag S Selectable** chips with an `x`, "OPTION" × 8.
  - A button row: **"SHOW ALL (8)" Secondary Brand** + **"CLEAR ALL" Primary Danger**. Disabled variants have no Clear.
- **Problems:**
  - The buttons shout. A Primary Danger "Clear all" is the loudest thing on the form, and it's under every multiselect.
  - Brand on a secondary action.
  - The remove target is the whole Tag (Selectable) instead of a separate remove button.
  - No Size: the tags are S and the buttons M whatever the field size.
  - Raw `Font/*` sizes, `Component/Radius`.
  - The name isn't `.Parent/Part` (§1).

## Astryx
- **`MultiSelector`:** a combobox trigger opens a listbox (or a bottom sheet). Options toggle without closing. Search with announced counts; optional select-all and create. The trigger shows a summary / count; there is no list of chips under the field.
- **`Token`:** an inline chip (`label`, `size`, optional `icon`). **`onRemove` adds a separate remove button beside the label, never inside it**, so keyboard and screen-reader users get the chip and its remove as two named controls.

## Decisions needed

| # | Question | Recommendation | Why |
|---|---|---|---|
| T1 | Keep a selected-values list under the field at all? | **Yes, but quieter.** The EDS Select already shows a `+N` overflow inside the field; the list below is where people review and remove picks, which matters for long multi-selects (filters). Make it optional (Select `Show tags`, as today). | Astryx skips it, but reviewing 8+ picks inside a one-line trigger is poor; this is the HDS pattern Eki's Select already has. |
| T2 | Name and conversion | Rename to **`.Select/Tags`** (§1) and **convert in place** (keys kept, 22 instances). | Select nests it in every variant. |
| T3 | Axes | **`Size` M / L** (tags S in M fields, M in L fields; buttons S / M) × **`Expanded` False / True** (was `Show all`) × **`State` Enabled / Disabled** (was `Disabled`) → **8**. | §2 naming; matches the Select sizes. |
| T4 | The chips | **Informative Tag + a separate remove IconButton** (Astryx Token: the remove is its own control, named "Remove Option"). If the Tag can't take a trailing IconButton cleanly, a Tag variant `Removable` (label + an `x` IconButton inside the tag frame). | Accessible remove; the chip itself isn't a toggle here. |
| T5 | Collapsed state | Show **two rows**, then **"Show all (8)"**; Expanded shows everything + **"Show less"**. | As today, explicit. |
| T6 | Buttons | **Tertiary Neutral**: "Show all (8)" with `chevron-down` / "Show less" with `chevron-up`, and **"Clear all"** (Tertiary Neutral, not Danger: clearing a filter isn't destructive). One row under the tags, aligned to the start. | Calm; matches Card / Notification actions. |
| T7 | Disabled | Tags in their disabled look, no remove buttons, no Clear all. | As today. |

## Out of scope
- A full MultiSelector rework (the Select pass covered the trigger and menu).
- Create-on-type.
- Select-all (a Menu item pattern).

## Steps (each needs a "proceed")
1. **Spike** in the Playground: chip options (Tag + separate remove vs a `Removable` Tag variant), M / L, collapsed / expanded, disabled; under a Select; Light / Dark.
2. **Build:** add the chip (a Tag variant or part), then convert `.Multiselect.Tags` in place → `.Select/Tags` (8 variants). Check the 22 Select instances.
3. **Verify + docs:** the Select page section and Usage; Conventions §6 (Select row); audit; skill.
4. **Eki publishes.**

## Log
- **2026-11-08 · Inspection.** 4 variants, 22 instances (21 in Select variants, 1 on EDS Overview). Astryx MultiSelector + Token read.
- **2026-11-08 · Decisions (Eki):**
  - The chip is a **removable Tag variant**.
  - **Keep the list under the field, calmer, with Tertiary buttons.**
  - **New scope: SegmentedControl** should support Eki's screenshot: a label over a wrapping area that mixes **joined segment groups** (pick one: Work | Free; 0 / 1 / 2–4 / 5+ drinks), **standalone toggles** (on / off each: Travel, Sick, 7 AM, Strength…) and **add buttons** ("+" under Topic / Tags). Probably via a slot.
- **2026-11-08 · Step 1 (spike)**, Playground page "Tags + Segments spike" (Light / Dark):
  - **Removable tag:**
    - **R1:** one chip, the Informative Tag look, with a Tertiary IconButton `x` inside at the end (S and M).
    - **R2:** a Tag + a separate IconButton beside it.
    - **Disabled:** text in `Text/Disabled`, no remove.
  - **`.Select/Tags`:** a Select (`Show value` "Design, Research, +6") + a wrapping list of R1 chips (S in M fields, M in L fields) + **Tertiary Neutral "Show all (8)" (`chevron-down`) / "Show less" (`chevron-up`) and "Clear all"**. Shown M collapsed / expanded, L collapsed, and Disabled (no actions).
  - **Mixed SegmentedControl** (M, `.Segment` instances):
    - **Day:** a joined group [Work (briefcase, selected) | Free (plant)] + standalone Travel (route), Sick (virus).
    - **Habits:** standalone 7 AM / Strength / Cardio / **Social media post** (selected) / No sweets + a joined group [0 drinks | **1 drink** | 2–4 | 5+].
    - **Topic / Tags:** label + IconButton Secondary M `plus`.
    - Joined = first segment `Show start border`, the rest `Show divider`; standalone = `Show start border`.
  - **Open:**
    - **Structure:** SegmentedControl gets an **`Items` slot** (wrapping, gap `Space/8`), replacing `Show segment 3–5`. It accepts a new **`.SegmentedControl/Group`** (joined `.Segment`s, one choice), standalone `.Segment`s (toggles) and an IconButton (add).
    - **Size L (56)** is needed (Eki's screenshot is L; `.Segment` has S / M only).
    - **Naming:** with independent toggles mixed in, the container is no longer strictly a "segmented control" (single choice). Alternatives: keep the name, or a `ChoiceGroup` / `ToggleGroup` container with SegmentedControl = one joined group.
- **2026-11-08 · Decisions (Eki), structure:**
  - The container is **SelectionGroup** (the existing set, `17456:19006`), not a new SegmentedControl.
  - SegmentedControl becomes a private **`.Choice`** subcomponent on the SelectionGroup page.
  - **No size L:** the screenshot is M.
- **2026-11-08 · Step 2 (build)**, EDS Components:
  - **Tag** (`369:6342`): new `Variant=Removable` (State Enabled / Disabled × Size S / M). Enabled has a Tertiary IconButton `x` ("Remove", S / M); Disabled has `Text/Disabled` text and no remove. 32 variants.
  - **`.Multiselect.Tags` → `.Select/Tags`** (`13082:59191`, converted in place, keys kept):
    - `Size` M / L × `Expanded` False / True × `State` Enabled / Disabled = 8 variants.
    - Removable Tags: S in M, M in L. Collapsed shows 5 (M) / 4 (L) of 8.
    - Actions: Tertiary Neutral "Show all (8)" (`chevron-down`) / "Show less" (`chevron-up`), and "Clear all". Disabled has no actions.
    - Select L variants use Size=L tags; Select M Disabled uses State=Disabled tags.
  - **SegmentedControl → `.Choice`** (`17382:18037`, converted in place, keys kept; moved to the SelectionGroup page):
    - Label, Show label, Required and Show segment 3–5 removed.
    - `Segments` is now a **SLOT** (preferred `.Choice/Segment`).
    - Kept: Focus (absolute ring), Size S / M, Width Hug / Fill.
    - Several segments = a joined pick-one group; one segment = a standalone toggle.
  - **`.Segment` → `.Choice/Segment`** (`17381:17063`), moved to the SelectionGroup page.
    - Every segment shows `Show divider` (its end edge; the last one closes the group). Only the first shows `Show start border`. The segment before a selected one turns `Show divider` off (no double line).
  - **SelectionGroup** gains **`Type=Choice`** (Direction Horizontal / Vertical × Status None / Danger, so 12 variants and no gaps in the matrix):
    - `Items` SLOT (preferred `.Choice`): wraps in Horizontal (gap and row gap `Space/8`), stacks in Vertical.
    - Label / Required / Description / Message are kept.
    - Show option 3–5 are no-ops for Choice (noted in the description).
    - The description is merged with the old one (Beta, Code notes kept).
  - **Verify:**
    - "Verify · Choice (temp)" (`17578:16509`, SelectionGroup page) recreates Eki's screenshot: Day / Habits / Topic, Light.
    - Token audit on the new variants and `.Choice`: 0 unbound fills, strokes or spacings.
    - The SegmentedControl page has **no live instances left**, only the docs frames: Usage `17385:18395`, SegmentedControl `17386:53393` and Subcomponents `17386:54027`. Their "In code" / "In Figma" notes (radiogroup, roving tabindex, divider-before-selected) move to the SelectionGroup docs in step 3.
  - **Pitfall:** cloning a variant turns its SLOT back into a FRAME. Re-bind `slotContentId` on the clone.
- **2026-11-08 · Eki's adjustments after step 2:**
  - `.Choice` `Width` dropped (Size S / M only).
  - SelectionGroup: `Type=Choice` → **`Type=Tag`** (Horizontal, Size M / S). Single toggles are **Tag Selectable**, not one-segment `.Choice`s; the add button is a **Tertiary** IconButton.
  - SelectionGroup's `Status` axis → a **`Danger` boolean**, plus a `Size` axis (Checkbox / Radio M only). 6 variants; 7 instances, all Checkbox / Radio.
  - The temporary verify frame is deleted.
- **2026-11-08 · Step 3 (docs):**
  - **SelectionGroup page:**
    - Header Definition now covers tags.
    - Specifications gets a **Tag** row (M: Day / Habits / Topic; S: Filters; Danger) and a **Subcomponents** row (`.Choice`, `.Choice/Segment`).
    - Usage: When to use, Anatomy and States rewritten; new **In Figma** section; In code adds aria-pressed / radiogroup / add label.
  - **Component descriptions:**
    - SelectionGroup and `.Choice` descriptions rewritten.
    - Items slot preferred values: `.Choice`, Tag, IconButton.
  - **SegmentedControl page deleted** (3 docs frames, 0 components, 0 live instances).
  - **Tag page:** a Removable row in the state table (Enabled / Disabled).
  - **Select page:** the `.Select/Tags` docs frame and header renamed, with a new definition.
  - **Stale "SegmentedControl" text** fixed in the Checkbox, RadioButton, Menu, Select, TextField and Toggle Usage text, and in the Conventions page note and Tabs section.
  - **Conventions:** new §6i Selection (Figma + `docs/conventions.md`). Also updated §4 Segments, the §6 SelectionGroup and Select rows, and the migration notes.
  - **Audit item 18; skill updated.**
  - **Decided (Eki):** the SelectionGroup `Danger` boolean stays (fewer variants); it is recorded as an exception in §2. Status-as-boolean for every input is on the backlog (audit item 18).
  - **Open:**
    - Tag S labels in `.Select/Tags` M are `Label/XXS` (10 px on mobile, N4).
- **2026-11-08 · Published by Eki.**
