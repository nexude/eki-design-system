# ListItem (Figma #24 + code), v1

**Status:** Plan, 2026-11-16. On `feat/listitem`. Code PRD step 6, after Tag (D12b). D14 gates this step on issue #24, so the Figma half comes first.

**Eki's answers (2026-11-16):**
- **F1 dropped:** no `Case` property in the Figma component for now. The label case is a code prop (L1), noted in Conventions §6b only. Figma rows stay uppercase; a designer needing an as-typed row overrides the text case.
- **F2–F4 and L1–L16 accepted as recommended**, except **L6 reversed:** Checkbox, RadioButton and Switch are planned and built in this step too, with ListItem's trailing controls (§7, C1–C…). This reverses D12's "Not Switch".
- **L7 (the `start` snippet)** confirmed as a good addition.

**Goal:** fix #24 in EDS Components (a label case switch, a chevron-less Value, a trailing action), then ship `ListItem` in `@nexude/eds` 0.5.0 on a class-based CSS layer (`list-item.css`, D1), with a demo page and tests. Second Brain's local `PageRow` and `TabRow` can then retire, view by view (D13b).

Eki's ask (2026-11-16): the code version gets a prop that switches the label from uppercase to "as typed". That is #24 item 1.

## 1. What I inspected

- **Figma, read live** (EDS Components, ListItem page, `17494:18076`, read 2026-11-16):
  - 82 variants: `Size` M / L × `Trailing` None / Chevron / Value / Switch / Checkbox / Radio / Tag × `State` Enabled / Hover / Pressed / Disabled / Static × `Tone` Neutral / Danger × `Selected`. Sparse: Danger on None / Chevron only; Selected on None / Chevron, Enabled / Hover / Pressed only; Static on None / Value / Tag only.
  - Properties: `Label`, `Show icon` + `Icon`, `Description` + `Show description` (off), `Value`, `Show divider`, `Focus`.
  - Anatomy: `State layer` (`Graphic/Primary`, Danger `Graphic/Danger`) › `Selected bar` (`Surface/Inverse`) › `Icon` (`Icon/Size`) › `Text` (own `Component/Padding-X`; `Label` + `Description`) › `Trailing` (gap `Space/4`) › `Divider` (`Border/Subtle`) › `.Focus` Inset.
  - Root: horizontal auto layout, gap 0, `Component/Padding-X` / `Padding-Y`, min height `Component/Height`.
  - Label: `Label/S Medium` (M) / `Label/M Medium` (L), `Label/* Bold` when Selected; `Text/Primary`, Danger `Text/Danger`, Static `Text/Secondary`. Description and Value: `UI/S Regular` / `UI/M Regular`, `Text/Secondary`.
  - `Trailing = Value` always has a `chevron-right`; there is no property to hide it (#24 item 2).
  - Trailing controls are S instances: Switch S, Checkbox S, RadioButton S; Tag Informative S (Success in the default).
- **Foundations text styles:** `Label/S Medium` and `UI/S Medium` are the same font, size, line height and letter spacing; only the text case differs (`UPPER` vs `ORIGINAL`). The same goes for M. There is a `Label/* Bold`, but no `UI/* Bold`: UI stops at `SemiBold`.
- **Issue #24** (open): sentence-case label, Value without chevron, a trailing action. Suggested: `Label case` Legend / Content, `Show chevron` on Value, `Trailing = Action` (IconButton S Tertiary Neutral; in code two sibling targets).
- **Second Brain UI Specs** (EDS Redesign page): 58 ListItem instances, all Size M: 49 Chevron, 7 Chevron Selected, 1 Value, 1 None. 35 instances of the local `PageRow` (`582:9001`: emoji + `UI/S Medium` label, `UI/S SemiBold` when Selected, Trailing None / Value without chevron / Close). `TabRow` for open tabs (P2).
- **Code:** Tag (`src/lib/tag/`, `tag.css`) and Button are the patterns: CSS custom properties per variant, a `::before` state layer, `:focus-visible` ring, `...rest` passed through. Checkbox, RadioButton and Switch aren't in code yet; Switch isn't in v1 at all (D12).
- **Conventions:** §1 names (`Show <thing>` → `has<Thing>`), §4 Selected row (2 px bar + Bold), the Bold-width rule, the inset focus ring, §6b row anatomy.

## 2. Figma changes (#24); each needs its own "proceed"

| # | Change | Recommendation | Why |
|---|---|---|---|
| F1 | Label case | A new variant property **`Case` = Uppercase / As typed** on every variant (82 → 164). As typed uses `UI/S Medium` / `UI/M Medium`; Selected uses a new **`UI/S Bold` / `UI/M Bold`** in Foundations (2 styles). | A text style change needs a variant (a boolean only shows or hides a layer). Bold, not SemiBold, so Selected reads the same in both cases and matches code (700). **Alternative:** Selected As typed uses the existing `UI/* SemiBold` (no Foundations change, but Figma and code differ by one weight) |
| F2 | Value without chevron | A boolean **`Show chevron`** (default on) on the `Chevron` instance in `Trailing = Value` | #24 item 2 |
| F3 | Trailing action | **`Trailing = Action`**: an IconButton Tertiary Neutral (S in M rows, M in L rows) with its icon exposed (default `x`) and its label as the property `Action label` ("Close tab"). States Enabled / Hover / Pressed / Disabled, Neutral, Selected False / True (open tabs are selected) | #24 item 3; the IconButton's own hover shows over the row's |
| F4 | Descriptions | Update the ListItem description and the Conventions page (row anatomy) for F1–F3 | One home per fact: the Figma description is the anatomy's home |

Order: F1 → F2 → F3 in one Figma pass, verified with screenshots; then Eki saves a version and publishes. Existing instances keep `Case = Uppercase`, so nothing changes in Second Brain until a row is switched.

## 3. Code API

```svelte
<ListItem label="Notifications" icon={bell} href="/settings/notifications" hasChevron />
<ListItem label="Language" value="English" hasChevron onclick={open} />
<ListItem label="My videography style" labelCase="asTyped" href="/p/12" isSelected />
<ListItem label="Inbox" labelCase="asTyped" value="3" action={{ icon: x, label: 'Close tab', onclick: close }} href="/inbox" />
<ListItem label="Status" tag={{ label: 'Synced', status: 'success' }} />   <!-- Static -->
```

| Figma | Code | Notes |
|---|---|---|
| `Label` | `label: string` (required) | |
| `Case` (F1) | **`labelCase?: 'uppercase' \| 'asTyped'`**, default `'uppercase'` | L1 |
| `Icon` + `Show icon` | `icon?: EdsIcon`; `start?: Snippet` for other leading content (an emoji) | Given = shown (L7) |
| `Description` + `Show description` | `description?: string` | |
| `Trailing` | inferred from what's given (L4): `value`, `hasChevron`, `tag`, `action` | |
| `Value` | `value?: string` | |
| `Show chevron` (F2) / `Trailing = Chevron` | `hasChevron?: boolean` | |
| `Trailing = Tag` | `tag?: { label, status? }` (Static rows) | Renders `Tag` S / M |
| `Trailing = Action` (F3) | `action?: { icon, label, onclick, disabled? }` | Renders `IconButton`, a sibling of the row target (L5) |
| `State` Static | no `href` and no `onclick` | L3 |
| `State` Disabled | `disabled?: boolean` | |
| `Tone` | `tone?: 'neutral' \| 'danger'` | |
| `Selected` | `isSelected?: boolean` | `aria-current` (L8) |
| `Show divider` | `hasDivider?: boolean` | |
| `Size` | `size?: 'm' \| 'l'`, default `'m'` | L2 |
| (code only) | other attributes and events pass through to the target | |

CSS layer: `<div class="eds-list-item" data-size="m">` › `<a class="eds-list-item__target">` (or `button`, or `div` when Static) › icon, `.eds-list-item__label`, `.eds-list-item__description`, trailing; the action button sits after the target, inside the root. `data-case="as-typed"`, `data-selected`, `data-tone="danger"`, `data-disabled`, `data-divider`.

## 4. Decisions

| # | Question | Recommendation | Why |
|---|---|---|---|
| L1 | The case prop | `labelCase?: 'uppercase' \| 'asTyped'`, default `'uppercase'`; `asTyped` drops `text-transform`, nothing else changes (same size, weights 500 / 700) | Eki's ask; an enum names both cases, where a boolean (`isUppercase`) would hide the default. Mirrors F1. **Alternative:** `hasUppercaseLabel` boolean, per §1's `has<Thing>` |
| L2 | Size | `'m' \| 'l'`, default `'m'`, always sets `data-size` | ListItem has no S, so inheriting an S context would draw an undefined 24 px row (the Tag T2 reasoning) |
| L3 | Element | `href` → `<a>`; `onclick` → `<button type="button">`; neither → a plain `div` (Static: no states, no focus, `Text/Secondary` label) | Static is "informational" in Figma, so it shouldn't be a target. Lists wrap rows in `<ul><li>` themselves; ListItem doesn't assume the list markup |
| L4 | Trailing | No `trailing` enum; the parts given are shown: `value`, `hasChevron`, `tag`, `action` (Tag only on Static, Action only on interactive rows; anything else warns in dev and isn't drawn) | Matches Tag's "given = shown" icons; an enum plus content props could disagree |
| L5 | Action | Root `div` holds two siblings: the row target (stretched to the whole row) and the IconButton, raised above it with `z-index`. Hovering the action hovers only the action | #24: never a button inside a link or button. Both stay separate Tab stops |
| L6 | Trailing controls (Switch / Checkbox / Radio) | **Not in this step.** Add them in the Checkbox step (step after Card), when Checkbox and RadioButton exist in code; Switch stays out (D12) | Second Brain uses none; building them now means building Checkbox inside ListItem |
| L7 | Leading content | `icon?: EdsIcon` (`Graphic/Primary`, Static `Graphic/Secondary`, Danger `Graphic/Danger`); `start?: Snippet` replaces it with any content | PageRow / TabRow lead with an emoji; Figma's `Icon` swap can take Second Brain's local emoji component, so Figma needs no change |
| L8 | Selected | `isSelected` draws the 2 px `Surface/Inverse` start bar + Bold label; sets `aria-current="page"` on a link, `aria-current="true"` on a button | Conventions §4 "Selected (ListItem, navigation lists)" |
| L9 | Bold width | Apply the Conventions §4 reserve (`data-label` + hidden Bold copy) | The rule names ListItem; it also keeps a Value or action from shifting when a row is selected |
| L10 | Label wrapping | Label and description wrap (the row hugs, min `Component/Height`); description clamps at two lines, one next to a Value or Tag (§6b) | §6b. No truncation on the label, as in Figma |
| L11 | States | Hover / Pressed: `::before` state layer (`Graphic/Primary`, Danger `Graphic/Danger`) × `Opacity/Hover` / `Pressed`, hover inside `@media (hover: hover)`. Disabled: `Text/Disabled` / `Graphic/Disabled`, no state layer, not focusable | §4 state layer recipe |
| L12 | Focus | The inset two-tone ring (two inset box-shadows) on `:focus-visible` of the target, drawn over the whole row | §4 Inset: list rows sit edge to edge |
| L13 | Divider | `hasDivider`: a full-width 1 px `Border/Subtle` line at the bottom, inside the row | Figma `Divider` |
| L14 | Hit area | None needed: M rows are already ≥ 40 px and the IconButton S brings its own 44 px area | §5 |
| L15 | Tests | Unit: element choice, case, trailing inference, `aria-current`, action is a sibling. e2e: heights 40 / 56, colours per state from tokens, the case switch (computed `text-transform`), selected width unchanged, focus ring, action click doesn't follow the link, screenshots Light / Dark | Same coverage as Tag |
| L16 | Release | `@nexude/eds` 0.5.0 (new component); demo at `/list-item`; README section; Second Brain swaps later, view by view | As 0.4.0 |

## 5. Steps

1. Figma F1–F4 (each on its "proceed"), screenshots, Eki saves a version and publishes.
2. Code: `list-item.css`, `ListItem.svelte`, types, exports, demo, unit + e2e tests.
3. Docs: Conventions §6b (case and action rows), README, skill draft, PRD log; close #24.
4. Gates, PR on Eki's ask, release on Eki's tag.

## 7. Checkbox, RadioButton and Switch (added 2026-11-16, Eki reversed L6)

### What I inspected (Figma, read live 2026-11-16)

- **`Checkbox`** (`164:2477`), 33 variants: `Size` M / S × `Format` Short / Long / To-do (Long and To-do M only) × `Checked` False / True / Indeterminate (To-do: no Indeterminate) × `State` Enabled / Hover / Disabled. Properties `Label`, `Show label`, `Description` + `Show description`, `Required`, `Focus`.
  - Box: a fixed 24 px square at both sizes, `Surface/Raised` + `Border/Input` on `Component/Stroke`. Checked: `Surface/Inverse` + `check`; Indeterminate: `minus`. Hover on checked: a `Graphic/Inverse` state layer. Disabled checked: `Surface/DisabledStrong`.
  - Row: gap `Component/Gap`, `Component/Padding-Y` above and below (M 40 px, S 24 px).
  - Label: Short = uppercase `Label/S Medium` (M) / `Label/XS` (S); Long = `Body/S Regular`, wraps, 320 wide; To-do = `Body/S Regular`, checked struck through in `Text/Secondary`.
- **`RadioButton`** (`374:6448`), 12 variants: `Size` M / S × `Checked` × `State` Enabled / Hover / Disabled. A 24 px circle, `Border/Input`; checked: 2 px `Border/Contrast` + a 12 px `Surface/Inverse` dot, hover a `Graphic/Primary` state layer. Same label and description as Checkbox Short. No `Required` (on the group).
  - **Spec mismatch:** Disabled unchecked uses `Border/Disabled`; Conventions §4 says `Border/DisabledStrong`. Code follows Figma unless Eki says otherwise.
- **`Switch`** (`400:6060`), 12 variants: `Size` S / M × `Checked` × `State`. Label above the track (`Label/S` / `Label/XS Medium`, gap `Space/4`); track `Component/Height` high, M 80 / S 48 wide; a half-width thumb with `x` (off) or `check` (on); on fills the other half `Surface/Inverse` with `Border/Contrast`; hover on: a `Graphic/Primary` state layer over the track.
- **ListItem's trailing controls** are always the **S** instances with `Show label` off, in M and L rows; the row's Hover state doesn't change the control.
- **`SelectionGroup`** (`17456:19006`): the labelled group (fieldset + legend, required, error). Not asked for; see C1.

### Code API

```svelte
<Checkbox label="Remember me" bind:checked />
<Checkbox label="I accept the terms and conditions…" format="long" required bind:checked />
<Checkbox label="Buy milk" format="todo" bind:checked />
<RadioButton label="Daily" name="freq" value="daily" bind:group />
<Switch label="Dark mode" bind:checked onchange={save} />
<ListItem label="Notifications" control="switch" bind:checked />
<ListItem label="English" control="radio" name="lang" value="en" bind:group />
```

### Decisions

| # | Question | Recommendation | Why |
|---|---|---|---|
| C1 | Scope | `Checkbox`, `RadioButton`, `Switch`, and ListItem's `control`. **`SelectionGroup` stays out** (its own step, with TextField, since it shares the field anatomy); until then a radio set sits in the consumer's `fieldset` + `legend` | Eki asked for the three controls; the group is the form-field anatomy |
| C2 | Markup | A real `<input>` (checkbox / radio; Switch: `type="checkbox" role="switch"`) with `appearance: none`, drawn as the box / circle / track, inside a `<label>` with the text; the check / minus / dot / thumb icons sit on top with `pointer-events: none` | Native semantics, form submission, keyboard (Space; arrows between same-`name` radios) and label clicks for free |
| C3 | Size | `size?: 'm' \| 's'`, default `'m'`, always sets `data-size` | No L in Figma, so not inherited (as L2, Tag T2) |
| C4 | Checkbox props | `label` (required), `hasLabel` (default true; off = visually hidden, still the name), `description`, `checked` + `indeterminate` (`$bindable`; indeterminate set through the DOM property), `format?: 'short' \| 'long' \| 'todo'`, `required`, `disabled`, `name`, `value`, `onchange`; rest passes to the input | Figma properties, §1 names. Long and To-do are M only: they ignore `size` |
| C5 | RadioButton props | `label`, `hasLabel`, `description`, `name` (required), `value` (required), `group` (`$bindable`: checked when `group === value`), `disabled`, `onchange` | `bind:group` doesn't pass through a component, so a bindable `group` does the same |
| C6 | Switch props | `label` (required, above the track), `hasLabel`, `checked` (`$bindable`), `size`, `disabled`, `onchange`. No required, error or description, as Figma | |
| C7 | States | Hover: unchecked border `Border/Input` → `Border/Strong`; checked / on adds the state layer (box `Graphic/Inverse`, radio and track `Graphic/Primary`). No pressed. Disabled per Figma | Conventions §4 (Checkbox, RadioButton, Switch row) |
| C8 | Focus | The outset two-tone ring around the box / circle / track on `:focus-visible` of the input | §4 Outset |
| C9 | Motion | Box, dot and borders: Fast · Standard. Switch thumb: Medium · Standard; under reduced motion it jumps (no slide) | §4 Motion table |
| C10 | Hit area | S rows (24 px): the label grows to 44 px tall with an `::after` (as Tag S); M rows are 40 px with the whole label clickable | §5 |
| C11 | ListItem `control` | `control?: 'switch' \| 'checkbox' \| 'radio'` + `checked` / `group`, `name`, `value`. The whole row is a `<label>` holding the control (S, no own label): the row label names it, the description describes it (`aria-describedby`), clicking anywhere toggles it. Row hover = the row's state layer; focus = the row's inset ring (`:focus-within` + `:has(:focus-visible)`), not the control's ring | Figma ListItem description ("a Switch / Checkbox / Radio row is the control's label"); no nested targets |
| C12 | Files | `checkbox.css`, `radio-button.css`, `switch.css`, `list-item.css`, each component in its own folder under `src/lib/` | Matches `button.css` / `tag.css` |
| C13 | PR and release | One branch and PR (`feat/listitem`) for all four, since ListItem uses the controls; `@nexude/eds` 0.5.0; demos at `/checkbox`, `/radio-button`, `/switch`, `/list-item` | One PR per component (step 6) would make the ListItem PR depend on three others |
| C14 | D12 | Record the reversal in the PRD decision table: Switch moves into v1 | Eki, 2026-11-16 |

**F3 deviation to flag:** the plan said "IconButton S in M rows, M in L rows". Built with **S in both**: an M IconButton (40 px) would grow L rows to 64 px, and the trailing controls in L rows are S too. Eki can ask for M.

## 6. Log

- 2026-11-16: inspected Figma, Foundations, Second Brain and #24; wrote this plan.
- 2026-11-16: Eki dropped F1 (label case stays code-only, noted in Conventions), accepted the rest, and asked for Checkbox, RadioButton and Switch in this step (§7).
- 2026-11-16, Figma (EDS Components):
  - **F2:** `Show chevron#17752:0` (boolean, default on) linked to the `Chevron` in the 8 interactive `Trailing = Value` variants. Existing instances unchanged.
  - **F3:** 14 `Trailing = Action` variants (`17752:16562` … `17752:16900`) in a new column at x 1800: M and L × Enabled / Hover / Pressed / Disabled, plus Selected Enabled / Hover / Pressed. Cloned from the `None` variants (property references restored by type + name), with a `Trailing` frame holding an **exposed** IconButton Tertiary Neutral S (`Action`, icon `x`, label "Close"; Disabled rows use its Disabled state). Verified: heights 40 / 56, Label linked, `x` in `Graphic/Primary` / `Graphic/Disabled`, screenshot of the whole set.
  - **F4:** ListItem description rewritten (Show chevron, Action, emoji in the Icon swap, the code label case); the ListItem page's Usage texts and the Conventions page's §6b text updated to match.
  - Inspected Checkbox, RadioButton, Switch and SelectionGroup for §7.
- 2026-11-16: Eki adjusted the L Action rows: **IconButton M**, the `Trailing` frame absolute (8 px from the end, centred), root `padding-right` `Space/48`. Code follows it in both sizes: the action is absolute 8 px from the end, the row reserves the action's size + 8 px (M 32, L 48). Eki: the Conventions radio rule was wrong, Disabled uses `Border/Disabled` (fixed in §4; `Border/DisabledStrong` doesn't exist in code). C1–C14 accepted, "proceed". The F4 texts now say IconButton S in M rows, M in L rows.
- 2026-11-16, built on `feat/listitem`:
  - `ListItem` (`src/lib/list-item/`, `list-item.css`); `Checkbox`, `RadioButton` and the private `ControlBox` (`src/lib/checkbox/`, one `checkbox.css` for both, since they share every rule); `Switch` and the private `SwitchTrack` (`src/lib/switch/`, `switch.css`). ListItem's control rows reuse the private parts.
  - **Small calls made while building:** ListItem's input value for control rows is `inputValue`, because `value` is Figma's trailing Value text. Demos: `/checkbox` holds Checkbox and RadioButton, plus `/switch` and `/list-item` (C13 planned a separate `/radio-button`). Misplaced trailing parts (a Tag on an interactive row, an action on a Static row) aren't drawn, without a dev warning (L4). The peer dependency is now `svelte ^5.20.0` (`$props.id()` for the description ids).
  - **Fixed in tokens:** `[data-size="s"]` / `"l"` only re-declared values that differ from M, so an S control inside an L row kept L's 2 px strokes. The generator now writes every Size variable for each size; a test checks it.
  - **Found in testing:** a label's `::after` hit area painted over its input and text; it now sits under the content (`isolation` + `z-index: -1`). The indeterminate state is a DOM property, so it shows only after hydration.
  - Tests: 26 new unit tests (83 in all); new Playwright specs `checkbox`, `switch`, `list-item` (92 checks in all in Light and Dark), with baselines.
- 2026-11-16, Eki's Figma fixes before the PR: chevrons on interactive rows use `Graphic/Primary` (was `Graphic/Secondary`; Danger and Disabled unchanged), and L rows use `Space/12` Padding-X on the row and the label block (was `Component/Padding-X`, 16). Code: the chevron takes the row's Graphic colour; `--eds-list-item-padding-x` is `Component/Padding-X` at M and `Space/12` at L. A Playwright check covers both; ListItem baselines updated.
- 2026-11-16: the odd end paddings in Figma are intended (Eki): Switch / Checkbox / Radio rows at L end on `Space/16`; Static Value rows end on `Space/12` at M and `Space/16` at L. Code matches through `data-control` and `data-value` on the root; a Playwright check covers each case. (Figma binds the L control rows' 16 to `Component/Padding-X` in Enabled / Hover and to `Space/16` in Disabled: same value, different variables.)
