# Checkbox + RadioButton v1: plan

**Status:** signed off 2026-11-05 (C2 = B, C9 updated, C11 added, all else as recommended). Steps 1–6 done, plus Eki's simplification (no error, no Row). **Published by Eki 2026-11-05** · **Scope:** `Checkbox` (`164:2477`, Checkbox page) and `RadioButton` (`374:6448`, RadioButton page) in EDS Components, plus the `SelectionGroup` (`904:9513`) that groups them · **Date:** 2026-11-05
**Eki's direction:** do both together so they stay consistent; sizes S and M where **only the text and the component container grow, not the box**; uppercase labels; selection styles that reflect what Tag, SegmentedControl and the inputs already use.
**Audit:** Phase 4 items 7 (Checkbox) and 8 (Radio). Item 9 (Toggle) should follow the same rules afterwards.

## Current state (read 2026-11-05)

| | Checkbox | RadioButton |
|---|---|---|
| Variants | 9: `Type` Unselected / Selected / Indeterminate × `State` Enabled / Hover / Disabled (the old `Type=Done` is already gone) | 8: `Type` Unselected / Selected × `State` Enabled / Hover / **Focus** / Disabled |
| Box | 24 px, `Surface/Background` fill, 2 px `Border/Input` | 24 px circle (raw radius 20), 2 px `Border/Strong` |
| Selected | `Surface/Brand` fill + `check` on `Graphic/Inverse`; Indeterminate = `minus` | 2 px `Graphic/Brand` ring + 12 px `Surface/Brand` dot |
| Hover | retired `Border/BrandHover`, `Surface/BrandHover` | Unselected: no change. Selected: retired `*/BrandHover` |
| Disabled | `Surface/DisabledSubtle` fill, no border (≈ invisible) | `Surface/DisabledStrong`, `Border/Disabled` |
| Focus | `Focus` boolean, **4 px** ring | a `State` value, 2 px ring |
| Label | `UI/M Regular`, `Text/Primary`, + `RequiredIndicator` | `UI/M Regular`, no required |
| Extras | `AssistiveText`, an `Error message` block (`Show Error`) | `AssistiveText` |
| Size | none (one size) | none |
| Local instances | **214**, mostly nested: Menu / `.Select menu` / `.Menu item` (54), Table (34), CookieConsent (97), Select, SelectionGroup (11), docs | **36**: SelectionGroup (12), docs |

The two disagree on almost everything (border colour, selected colour, focus, properties). Both use brand teal for selected, which the Tag work moved away from.

## Success criteria
- [ ] One shared look and rule set for both, documented once in Conventions.
- [ ] Sizes S / M: row height `Component/Height` (24 / 40), label text grows, **box stays the same size**.
- [ ] Uppercase `Label/*` styles for the option label.
- [ ] Selection, hover, focus and disabled built from tokens already in use (no new tokens).
- [ ] Contrast: box border and indicator ≥ 3:1 against every surface (WCAG 1.4.11; the box is the only boundary of the control), labels ≥ 4.5:1, Light and Dark.
- [ ] Existing instances keep working (keys kept, overrides survive); the nested uses in Menu, Select, Table and CookieConsent checked visually.
- [ ] Properties follow Conventions §1 (`Show label`, `Description`, `Focus` boolean, no `Focus` state).

## Out of scope
- `SelectionGroup` redesign (only re-pointed at the new sizes and checked). The shared field parts (`.Field/Label`, `.Field/Message`, audit item 10) come later.
- Toggle (item 9), which follows these rules in its own pass.
- Menu / Select / Table internals beyond checking that the nested checkboxes still look right.

## Decisions needed

| # | Question | Recommendation | Why |
|---|---|---|---|
| C1 | **Box size** | **24 px at both sizes** (today's size), the check / minus / dot fixed inside it. | Your rule (only text and container grow). 24 is today's size, so nothing shifts in the 250 existing instances, and it's a comfortable target. At S the row is 24 tall, so the box fills it; at M it sits in a 40 px row. |
| C2 | **Selected look.** Two ways to "reflect what we have": **A (border model)**: no fill, 2 px `Border/Contrast`, `Graphic/Primary` check / dot, exactly like a selected tag or segment. **B (filled contrast)**: `Surface/Inverse` box (black in Light, white in Dark) with a `Graphic/Inverse` check; radio = 2 px `Border/Contrast` ring + `Graphic/Primary` dot. | ✅ **B (Eki, 2026-11-05).** | A is the purest match, but a 24 px box with a thin check and a slightly thicker border is hard to scan in dense lists (Table rows, multi-select menus), where checkboxes mostly live here. B uses the same neutral contrast colour, just filled, so it still reads as the same family, and it matches Button Primary Neutral (same fill, same state layer). Both drop brand teal for selection, consistent with Tag. |
| C3 | **Hover** | Unchecked: box border → `Border/Strong` (the border model). Checked (B): the state layer on the box (`Graphic/Inverse` × `Opacity/Hover`), as on Button Primary Neutral. Radio the same. | Uses both existing mechanisms where each fits. Conventions §4 currently lists checkbox and radio under the state-layer "halo"; that row gets updated. |
| C4 | **Rest border** | 1 px `Border/Input` on `Component/Stroke` (today 2 px). | The border model, same as tags and inputs. `Border/Input` is 3.45–4.47:1, so it passes 1.4.11. 1 px on a 24 px box is lighter than today; the spike shows whether it's enough. Fallback: keep 2 px at rest. |
| C5 | **Focus** | `Focus` boolean on both (radio's `State=Focus` goes), the standard 2 px `Border/Focus` ring with 2 px outset **around the box**, keyboard only. | Conventions. The ring around the box is the common pattern; around the whole row is noisier in long lists. |
| C6 | **Disabled** | G7b again: box keeps its outline (`Border/Input`), label and indicator dim (`Text/Disabled`, `Graphic/Disabled`), no fill. Checked disabled (B): `Surface/DisabledStrong` fill + `Graphic/Disabled` check, checked in the spike. | Today's disabled checkbox box is ≈ invisible (1.08–1.12:1). A disabled checkbox still has to read as a checkbox. |
| C7 | **Labels** | Option label in `Label/XS Medium` (S) / `Label/S Medium` (M), uppercase, `Text/Primary`. `Description` stays sentence case (`UI/XS` / `UI/S Regular`, `Text/Secondary`). | Your call on uppercase. **Pushback:** checkbox labels are often sentences ("I agree to the terms of use and the privacy policy"), especially in CookieConsent here. Multi-line uppercase is hard to read. Rule: keep the label short and put the sentence in `Description`. |
| C8 | **Multi-line labels** | The row hugs its content with a minimum height of `Component/Height`; the box aligns with the **first text line**, not the centre. | The height model is for single-line controls; a wrapping label must not stretch or re-centre the box. |
| C9 | **Names and field parts** (updated after Eki's question) | `Checked` = False / True / Indeterminate (Checkbox), False / True (Radio), replacing `Type`. `Show label`, `Label`, `Description` + `Show description` (was `AssistiveText`), `Focus`. **Checkbox** keeps `Required` and its own error (`Show error`, `Error`) for the **standalone** case (a consent checkbox is a whole field). **Radio** gets neither: a radio never stands alone, so required and errors belong to the group (SelectionGroup label / message, `fieldset` / `role="radiogroup"` in code). Checkboxes inside a group also use the group's error. Radio radius on `Radius/Full`. | Conventions §1 and §2. Renaming keeps IDs, so overrides survive. A per-radio error would repeat the same message under every option and be announced for each. |
| C10 | **What existing instances become** | Every existing instance maps to **M**. | Same box, same row height as today's 24 px box + `UI/M` label; S is new. |

| C11 | **Short and long labels** (Eki's idea, mapping revised 2026-11-05) | A variant property **`Format` = Short / Long.** Short: uppercase `Label/XS` / `Label/S Medium`, hugs its content. Long: sentence case `UI/S` / `UI/M Regular`, **fixed width (default 320 px, resizable)**, the label wraps, box on the first line (C8). Same box, states and tokens in both. **Existing variants become Short M**; Long variants are new. One format per group. | Figma can't hug short labels and wrap long ones past a max width (tested: a max width makes the text fill it even for one word), so Long has to be fixed width. Of the 214 existing instances, 141 hide their label and 73 show 1–3 words, none long; mapping them to Short keeps every instance's size. Cost: those 73 labels turn uppercase, incl. ~36 option labels in Select / its menu / multiselect until the Menu / Select rework (item 12). |

**Variant count (with C11):** Checkbox: Size 2 × Format 2 × Checked 3 × State 3 (Enabled / Hover / Disabled) = **36** (from 9). Radio: Size 2 × Format 2 × Checked 2 × State 3 = **24** (from 8).

## Risks
- **73 visible labels turn uppercase** (C11 maps existing instances to Short): SelectionGroup, Select / `.Select menu` / multiselect options and docs. All are 1–3 words. The Select / Menu rework (item 12) decides the final option-label style.
- **The selected colour changes from teal to black / white** in every table, menu and consent dialog. That's the intent, but it's the most visible change of the batch.
- 214 checkbox instances sit in many nested and some orphaned components ("no page" definitions). Edits flow through instances; orphaned ones can't be edited, only checked.
- Library edits are undoable only through version history: **Eki names a Figma version before step 1.**

## Steps (each needs a "proceed")
1. ✅ **Spike** in the Playground: A vs B for checkbox and radio, S and M rows, rest / hover / checked / indeterminate / disabled / focus, 1 px vs 2 px rest border, a multi-line uppercase label vs a short label + description, in Light / Dark × Background / Foreground / Raised, plus the contrast numbers. Eki picks.
2. ✅ **Checkbox:** convert the 9 variants in place to the M references (renames, tokens, `Component/Height` row, box alignment, focus ring, properties), then add S and fill the matrix (18). Override test.
3. ✅ **RadioButton:** the same (12), `State=Focus` folded into the `Focus` boolean (the 2 Focus variants become Enabled or are removed after checking their instances).
4. ✅ **Instances:** SelectionGroup re-checked; screenshots of the Menu, Select, Table and CookieConsent spots before / after; fix nested overrides that break.
5. ✅ **Verify:** verifier, contrast table, review grid.
6. ✅ **Docs:** Conventions (§2 `Checked`, §4 a Checkbox / Radio row replacing the halo mention), Checkbox and RadioButton descriptions and spec tables, audit items 7–8, skill.
7. **Eki publishes.**

## Log
- **Step 1, spike (2026-11-05):** board `Checkbox + Radio spike · scratch` (`945:9477`) on the Playground Scratch page, below the SegmentedControl spike. Light / Dark × Background / Foreground / Raised. Sections: Checkbox M Short (8 states incl. checked hover, indeterminate, disabled, disabled checked, focus), Radio M Short (7), S Short (both), Long M / Long S (wrapping, box on the first line), Short + Description, and the 2 px rest-border fallback.
  - Built from plain frames with library tokens and text styles (`Label/S|XS Medium`, `UI/M|S Regular`), `check` / `minus` icons.
  - Row: M = 8 px above and below the 24 px box (40 px), S = the box itself (24 px); the text column gets top padding so a single line centres on the box and further lines wrap below.
  - **Contrast** (per surface, Light / Dark): checked box (`Surface/Inverse`) 13.30–17.72 / 13.66–17.72, check on Inverse 18.75 / 19.84, radio ring and dot 14.46–19.84, labels 14.46–19.84, disabled labels 4.89–6.83, disabled checked fill 1.95–2.72 (exempt), focus 4.22–6.92.
  - **Finding: `Border/Input` on Light `Surface/Background` is now 2.97:1** (under 3:1). Light `Surface/Background` resolves to `#cfdcd9` (darker than when Tag was verified on 2026-11-04: Text/Primary on it was 19.84, now 14.89), and `Surface/Raised` to `#f6f9f9`. This affects every outlined control on the Background surface (inputs, tags, segments, checkboxes), not just this component. Raised to Eki.
  - Same pitfall as before: the 8 % state-layer opacity didn't stick on creation; patched afterwards (12 layers).
- **Eki, 2026-11-05 (spike adjustments, `945:10023`):** a disabled unchecked box and the ring of a disabled radio (unselected and selected) use the new Foundations token **`Border/DisabledStrong`** (Light `#9c9c9c`, Dark `#5a5a5a`) instead of `Border/Input`. The checked-hover state layer's 8 % sits on the layer opacity (built as the `Opacity/Hover` binding). **Rest border 1 px.**
- **Eki:** the `Border/Input` vs Light `Surface/Background` contrast (2.97:1) is left for Eki to adjust in Foundations later.
- **Instance survey (2026-11-05):** 214 Checkbox instances; 141 hide the label (all CookieConsent, Table, most Menu uses), 73 show 1–3 words. That revised the C11 mapping (see the table).
- **Step 2, Checkbox (2026-11-05):** `Checkbox` (`164:2477`) has **36 variants**: `Size` S / M × `Format` Short / Long × `Checked` False / True / Indeterminate × `State` Enabled / Hover / Disabled. Default = M / Short / False / Enabled.
  - **The 9 existing variants were converted in place into Short M** (keys and text layers kept, so label overrides on the 214 instances survive):
    - `Row` (horizontal, top-aligned, gap `Component/Gap`, padding top / bottom `Component/Padding-Y` at M = 8, so 40 px; S = 0, so 24 px) → `Box` + `Text` (`Label` row with min height 24 so a single line centres on the box, then `Description`); `Error message` below the row; root gap `Component/Gap`, explicit Size mode.
    - `Box` 24 × 24 at both sizes. Unchecked: `Surface/Raised` + 1 px `Border/Input` (all four sides on `Component/Stroke`), hover `Border/Strong`, disabled no fill + `Border/DisabledStrong`. Checked / Indeterminate: `Surface/Inverse` + `check` / `minus` on `Graphic/Inverse`, disabled `Surface/DisabledStrong` + `Graphic/Disabled`. The icon is pinned to Size mode M so it stays 24 px at S (C1).
    - `State layer` in checked / indeterminate boxes (`Graphic/Inverse`, opacity on `Opacity/Hover`, visible in Hover). `Focus`: 2 px `Border/Focus` ring, 2 px outset, linked to `Focus`, absent in Disabled.
    - Label + required: `Label/S Medium` (Short M), `Label/XS Medium` (Short S), `UI/M Regular` (Long M), `UI/S Regular` (Long S); `Text/Primary`, `Text/Disabled` when disabled. Description: `UI/S Regular` (M) / `UI/XS Regular` (S), `Text/Secondary`.
    - Properties renamed (IDs kept): `Show Label` → `Show label`, `AssistiveText` → `Description`, `Show Assistive text` → `Show description`, `ErrorText` → `Error`, `Show Error` → `Show error`. `Type` → `Checked` (Unselected → False, Selected → True, Indeterminate).
  - **27 new variants** cloned (Short S, Long M, Long S), 7 property links restored on each (matched by type + name). Long: root fixed 320 px, `Row` / `Text` / `Label` / label text / description set to Fill, text wraps (`HEIGHT`), the required `*` sits top-right of a wrapped label.
  - **Text styles per variant** set with the unlink → style → relink sequence (text bound to a text property shares its style across variants otherwise); all 36 checked afterwards.
  - **Verifier 36 / 36** (after binding all four stroke sides of the 12 unchecked boxes: Figma stores width bindings per side). **Override test:** "Subscribe" + a description + Focus kept through Checked True → Size S → Format Long → M Indeterminate.
  - **Review:** `TEMP Checkbox review` on the Checkbox page: all states, S and M, Long with and without description, focus; Light / Dark × three surfaces. Checked hover in Light is subtle (8 % white over black), as on Button Primary Neutral.
  - Set layout: a free-form grid (Short M, Short S, Long M, Long S blocks; rows Checked, columns State), 3500 × 296.
- **Step 3, RadioButton (2026-11-05):** `RadioButton` (`374:6448`) has **24 variants**: `Size` S / M × `Format` Short / Long × `Checked` False / True × `State` Enabled / Hover / Disabled. Default = M / Short / False / Enabled. The set changed from a horizontal auto-layout row to a free-form grid (as Checkbox).
  - **`State=Focus` removed:** a `Focus` boolean was added first, and the 5 instances on the Focus variants (4 in the RadioButton docs, 1 in a SelectionGroup example on EDS Overview) were switched to Enabled + Focus on. The 2 Focus variants were then converted into **Short S Enabled** (unchecked / checked), so their keys are reused, not deleted. A consumer file that still has an instance on one of them will see it become Short S Enabled.
  - **The 6 Enabled / Hover / Disabled variants converted in place into Short M** (text layers kept). Same anatomy as Checkbox: `Row` (gap `Component/Gap`, padding `Component/Padding-Y` at M, 0 at S) → `Circle` + `Text` (`Label` row min 24, `Description`). No `Required`, no error (C9).
  - `Circle` 24 × 24, corners on `Radius/Full` (was a raw 20). Unselected: `Surface/Raised` + 1 px `Border/Input` (`Component/Stroke`), hover `Border/Strong`, disabled no fill + `Border/DisabledStrong`. Selected: no fill, 2 px `Border/Contrast` on `Component/Stroke-Selected` + a 12 px `Graphic/Primary` `Dot`; disabled `Border/DisabledStrong` + `Graphic/Disabled`. `State layer` (ellipse, `Graphic/Primary`, `Opacity/Hover`, visible in Hover) and `Focus` (2 px ring, 2 px outset, linked to `Focus`, absent in Disabled) inside the circle.
  - Properties: `AssistiveText` → `Description`, `Show Assistive text` → `Show description` (IDs kept); `Type` → `Checked` (Unselected → False, Selected → True); new `Focus`.
  - **16 clones** (S Short Hover / Disabled, M Long, S Long), links restored (4 each, 3 for Disabled). Styles via unlink → style → relink, all 24 checked.
  - **Verifier 24 / 24. Override test:** "Express delivery" + "Arrives tomorrow." + Focus kept through Checked True → Size S → Long M.
  - **Review:** `TEMP RadioButton review` on the RadioButton page (Light / Dark × three surfaces).
- **Step 4, instances (2026-11-05, in progress):**
  - **Correction:** the old Checkbox and RadioButton were **24 px tall** (box + label side by side), not 40. Mapping existing instances to M made them all 40 px tall, and every parent that hugs them grew (table cells, CookieConsent rows, menu headings). The step 2 note "no instance changes size" was wrong.
  - **Fixed: label-hidden checkboxes → Size S** (the exact old 24 × 24 footprint): direct instances in `.Table.Cell`, `.Menu item`, `.CookieConsent.Selection`, `.xx_Dropdown.Option` and the orphaned `.Menu heading/Heading/*` and `.Multiselect.Option/Heading/Enabled` (orphans accepted the edit), then the remaining nested overrides on EDS Overview (9) and CookieConsent (10). All label-hidden instances are now 24 px and their parents are back to 24 px.
  - **Override scan:** 36 `fills` overrides point at the removed inner rectangle (dead, harmless); 4 check-icon stroke overrides on EDS Overview were reset to the main colour (Figma still lists them as overrides, but the value is identical); the orphaned menu / multiselect option labels override the label font (left for the Menu rework); prototype reactions and `.Menu item` positioning are expected.
  - **SelectionGroup:** the first item of the horizontal checkbox group was an instance of the orphaned **`Checkbox/Selected/Focus/Bussi`** (audit Phase 3.1) and showed the old teal + a focus ring. Swapped to Checkbox M Short checked, label kept, Focus off. The radio group's selected option had a focus ring baked in (the moved `State=Focus` instance): Focus turned off. Two more `Bussi` instances remain, in the Checkbox page's Specifications and Examples (rebuilt in step 6).
  - **Eki, 2026-11-05:** label-shown instances stay **M**, including Select / menu rows, and **the rows follow the sizing system**.
    - **SelectionGroup:** the vertical `Container` gap 16 → 0 (both vertical variants), so options sit 40 px apart (the M row includes its own 8 px top / bottom). Horizontal gap 20 unchanged.
    - **Menu option rows:** the orphaned `.Menu heading/Default/*` and `.Multiselect.Option/Default/*` definitions had a raw 12 px top / bottom padding around the checkbox (64 px rows); padding set to 0, so a row is the 40 px M checkbox (`Component/Height` M). Select and `.Select menu` follow (all their rows are 40 px).
  - **Second pass with every page loaded:** the earlier counts missed unloaded pages; the file has **547** Checkbox instances. 95 more label-hidden ones were still M (CookieConsent Usage, InputField Examples, Menu, the orphaned `.Select.OptionGroup/True/Multiselect`): set to S, least nested first, until none were left. **Final: 341 label-hidden at S (24 × 24), 206 label-shown at M; RadioButton 43, all label-shown at M.** No failures, no overflow left.
- **Step 5, verify (2026-11-05):**
  - **Verifiers: Checkbox 36 / 36, RadioButton 24 / 24.** Anatomy, indicator fill / stroke per state, per-side stroke-weight bindings (`Component/Stroke`; radio selected `Component/Stroke-Selected`), state layer (colour, `Opacity/Hover`, visible in Hover only), check / minus (24 px, colour) and dot, Focus (absent in Disabled), label style per Size × Format and colour, description style and colour, property links, Size modes, row padding, Long width, and no raw / local / missing / retired colours anywhere in either set.
  - **Contrast** (ranges over Background / Foreground / Raised):

    | Pair | Light | Dark | Rule |
    |---|---|---|---|
    | Unchecked border (`Border/Input`) vs surface | **2.97**–3.96 | 3.45–4.47 | 3:1 (1.4.11) |
    | Hover border (`Border/Strong`) | 10.26–13.66 | 10.26–13.30 | 3:1 |
    | Checked box (`Surface/Inverse`) vs surface | 13.30–17.72 | 13.66–17.72 | 3:1 |
    | Check on Inverse / with the 8 % hover | 18.75 / 15.40 | 19.84 / 16.59 | 3:1 |
    | Radio ring and dot vs surface / dot with hover | 14.89–19.84 / 12.52–16.59 | 14.46–18.75 / 11.35–15.40 | 3:1 |
    | Label (`Text/Primary`) | 14.89–19.84 | 14.46–18.75 | 4.5:1 |
    | Description (`Text/Secondary`) | 4.81–6.41 | 5.35–6.94 | 4.5:1 |
    | Focus ring vs surface | 4.22–5.62 | 5.34–6.92 | 3:1 |
    | Disabled border / checked fill (`*/DisabledStrong`) | 1.95–2.59 | 2.10–2.72 | exempt |
    | Disabled check on its fill / disabled dot / disabled label | 2.51 / 4.89–6.52 / 4.89–6.52 | 2.51 / 5.27–6.83 / 5.27–6.83 | exempt |

    Everything passes except **`Border/Input` on Light `Surface/Background` (2.97)**, the known Foundations issue Eki will adjust (it affects every outlined control). The unchecked box's Raised fill is 1.00–1.33 against the surface, so the 1 px border is what defines it there.
  - **Review:** `TEMP Checkbox review` (Checkbox page) and `TEMP RadioButton review` (RadioButton page), Light / Dark × three surfaces; SelectionGroup and `.Select menu` rendered and checked in step 4.
- **Step 6, docs (2026-11-05):**
  - **Checkbox page spec table:** the Focus and Error columns used 6 orphaned `Checkbox/{Unselected,Selected,Indeterminate}/{Focus,Error}/Bussi` instances; swapped to Checkbox M Short Enabled with `Focus` / `Show error` on, labels kept. Row headers Unselected / Selected → Unchecked / Checked. No orphan checkbox instances left on the page. The RadioButton spec table was already right (its Focus column uses Enabled + `Focus`).
  - **Descriptions:** Checkbox and RadioButton `Status: Beta` with purpose, Short / Long, the size rule (box-only = S), the standalone required / error rule, and the code note.
  - **Conventions (md and Figma page):** §2 `Checked` and `Format` rows; §3 "selection is neutral" (BrandTeal is for clickable / current, not selected); §4 Controls row no longer lists checkbox / radio, a new Checkbox / RadioButton row, and a bullet with the full rules.
  - **Audit:** items 7–8 done, handoff line, the `Bussi` orphan note. **Skill:** a Checkbox / Radio paragraph and three pitfalls (load all pages before instance surveys, check the old height before converting in place, swap top-level instances only).
  - `TEMP Checkbox review` and `TEMP RadioButton review` stay on their pages for Eki to delete before publishing.
- **Eki, 2026-11-05: simplification after step 6.**
  - **No error message on Checkbox** ("complicates them too much"): the `Error message` block and the `Show error` / `Error` properties are deleted. **C9 revised:** errors always live on the group (SelectionGroup, also around a single consent checkbox) or in the form; `Required` stays on Checkbox for the standalone case.
  - **No `Row` layer** on either component: with the error gone, the root *is* the row. In all variants `Box` / `Circle` and `Text` moved into the root (IDs kept, so overrides survive), the root became horizontal (gap `Component/Gap`, padding `Component/Padding-Y` at M / 0 at S, top-aligned; Long = fixed 320 with `Text` and `Description` on Fill), `Row` deleted. `Text` had kept a fixed 86 px height from inside the old row and was set to Hug (it made Long M 102 px tall for a moment).
  - The Checkbox spec table's Error column was removed.
  - **Found: the 9 `Size=S, Format=Long` Checkbox variants were no longer in the set** before this change (their nodes exist detached, renamed `Checkbox/S/Long/…`, no parent, no instances). Not recreated; asked Eki. Checkbox has 27 variants, RadioButton 24 (incl. S Long).
  - **Instances after the restructure:** 21 instances (5 radios and 16 checkboxes in SelectionGroup and the orphaned menu / multiselect option definitions) had **no child layers** until re-synced; the radios also kept an old fixed 26 px height. `swapComponent` to their own main didn't rebuild them; `resetOverrides()` + restoring their component properties did. The orphaned option definitions lost their label font override and prototype reactions in the process (Menu rework).
  - **Verifier: Checkbox 27 / 27, RadioButton 24 / 24** with the flat anatomy (root = indicator + Text, layout bindings, heights 40 / 24, no leftover layers). Override test (label, description, Focus through Checked / Size / Format) passed. No child-less instances remain.
  - A loose label-hidden M Checkbox instance sits at the top level of the Checkbox page (`17405:65377`, at −1434, −1355), not inside any component: left for Eki.
  - Descriptions: the Checkbox one now carries the new error rule; the code notes in both were rewritten without angle brackets (Figma had escaped them into `&amp;lt;input…`).
- **Eki, 2026-11-05 (manual adjustments + decisions):**
  - **No S Long Checkbox** (Eki removed the 9 variants; confirmed intentional) and **no Long format on RadioButton at all** (Eki removed the Long radios; the now-empty `Format` axis was dropped by renaming the variants). **Checkbox: 27 variants** (Short S / M, Long M). **RadioButton: 12 variants** (`Size` × `Checked` × `State`, no `Format` property). No instances used the removed variants.
  - **Checkbox Long label → `Body/S Regular`** (was `UI/M Regular`).
  - **Gap at S → 8 px** on Checkbox and RadioButton (was `Component/Gap` S = 4). It's a **raw 8** in the S variants (M is still `Component/Gap` = 8). Raised with Eki: there's no Size token that's 8 at S.
  - Both grids re-laid out without gaps (Checkbox 2330 × 296, RadioButton 1160 × 224); descriptions and Conventions (md + Figma) `Format` row updated.
  - **Correction:** the "child-less instances" were not a defect. 21 instances report no child layers through the API while their size matches the main component: their layers just weren't loaded. Only the 5 radios squeezed to 26 px by an old height override needed fixing; the `resetOverrides()` on the other 16 was unnecessary (it cost the orphaned menu options their label font override). The skill note is corrected.
- **Eki, 2026-11-05 (more adjustments):**
  - **Gap at S → the `Space/8` primitive** (Eki bound the RadioButton S variants; the 9 Checkbox S variants were still raw 8 and were bound to the same variable).
  - **New `Checked=Done`** (Eki): a markdown-style to-do item for his projects, not a typical UI checkbox. Checkbox Long M only (3 variants: Enabled / Hover / Disabled); checked box (`Surface/Inverse` + check, `Surface/DisabledStrong` when disabled) and a struck-through `Body/S Regular` label in `Text/Secondary`. Checkbox now has **30 variants**. The audit's old "remove `Type=Done`" note is superseded.
  - **Open issues in the Done variants (not changed, proposed to Eki):** the label text isn't linked to the `Label` property (instances can't change the text), and Done has no `Description` or `RequiredIndicator` layers (so `Show label` / `Show description` / `Required` do nothing there). The strikethrough is set on the layer; linking the label would expose it to text-property style propagation, so the robust fix is a `Body/S Regular Strikethrough` text style (the Link underline pattern).
- **Docs (2026-11-05):**
  - **Usage frames** on the Checkbox and RadioButton pages (right of Specifications): when to use, format and size, states, labels / required / errors, code.
  - Checkbox description: a Done line. Conventions (md + Figma page): `Checked` row with Done. Audit item 7 (30 variants, Done decision), skill (Done, `Space/8` at S).
- **Eki, 2026-11-05: "Format To-do, fix Done".**
  - New text style **`Body/S Regular Strikethrough`** (copy of `Body/S Regular` incl. its font variable bindings, plus strikethrough), the same pattern as the Link underline styles: text bound to a text property can't carry its own decoration.
  - **`Format=To-do`**: 6 variants cloned from Long M (Checked False / True × Enabled / Hover / Disabled), property links restored (label, description, required, show label / description, focus). Unchecked: `Body/S Regular`, `Text/Primary`. Checked: `Body/S Regular Strikethrough`, `Text/Secondary` (disabled `Text/Disabled`); the `*` stays without strikethrough. Set via unlink → style → relink; no other variant picked up the strikethrough.
  - The 3 `Checked=Done` variants were deleted (no instances); `Checked` is False / True / Indeterminate again. **Checkbox: 33 variants.**
  - **Found and fixed:** in the Long variants (and so in the To-do copies) the label text had reverted to hug width (`WIDTH_AND_HEIGHT`), the description was fixed size and `Text` clipped, so long labels were cut off instead of wrapping. Now label and description Fill + `HEIGHT`, no clipping: long consent text and long to-dos wrap with the box on the first line (checked visually, Light / Dark).
  - Override test: a custom to-do text + description survived Checked False → True (strikethrough appears) → Disabled → Long.
  - Docs: description (To-do in the Format line), Usage frame, Conventions (md + Figma: `Checked` without Done, `Format` with To-do), audit, skill.
- **Published by Eki, 2026-11-05.**
- **Eki, 2026-11-06 (after publish): hover without state layers.** Checked / indeterminate checkbox hover → `Surface/Strong` box; selected radio hover → Raised fill, `Border/Strong` ring, `Surface/Strong` dot; the resting radio dot is now `Surface/Inverse`. The state layers are gone from both sets. See `toggle-v1.md` for the token and contrast; Conventions, Usage frames and skill updated.

