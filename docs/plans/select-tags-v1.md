# `.Multiselect.Tags` v1: plan

**Status:** draft, needs sign-off · **Scope:** `.Multiselect.Tags` (`13082:59191`, Select page, EDS Components) · **Date:** 2026-11-08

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
