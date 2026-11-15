# Tag, IconTag and Choice (code), v1

**Status:** Plan, 2026-11-15. **T1–T15 accepted as recommended (Eki, 2026-11-15).** Built on `feat/tag`. Code PRD step 6, after Button / IconButton (D12b). Eki published EDS Components with IconTag and the `.Choice` rework on 2026-11-15 (`icontag-choice-v1.md`).

**Goal:** `@nexude/eds` 0.4.0 ships `Tag`, `IconTag` and `Choice` (the joined pick-one group) as Svelte components on a class-based CSS layer (`tag.css`, D1), with a demo page and tests. It also closes code issue #26 (icon-only selectable Tag). Second Brain adopts them view by view later, as with Button (B12).

## 1. What I inspected

- **Figma, read live** (EDS Components, Tag page):
  - **`Tag`** (`369:6342`) has 32 variants: `Variant` Informative / Link / Selectable / Removable × `State` × `Size` S / M × `Selected` × `Status`.
    - **Tokens per variant** (read 2026-11-15):

      | Variant | Fill | Border (on `Component/Stroke`) | Label | Icon | Hover / Pressed |
      |---|---|---|---|---|---|
      | Informative | `Surface/Raised` | none | `Text/Secondary` | `Graphic/Secondary` | n/a (static) |
      | Informative + Status | `Surface/{Status}Subtle` | none | `Text/{Status}` | `Graphic/{Status}`, fixed icon | n/a |
      | Link | none | `Border/Brand` | `Text/Brand` | `Graphic/Brand` | state layer `Graphic/Brand` × `Opacity/Hover` / `Pressed` |
      | Link Disabled | none | `Border/Disabled` | `Text/Disabled` | `Graphic/Disabled` | none |
      | Selectable | `Surface/Raised` | `Border/Input` → hover `Border/Strong` | `Text/Primary` | `Graphic/Primary` | border only, no pressed |
      | Selectable Disabled | none | `Border/Disabled` | `Text/Disabled` | `Graphic/Disabled` | none |
      | Selectable, Selected | `Surface/Inverse` | none | **Bold** `Text/Inverse` | `Graphic/Inverse` | state layer `Graphic/Inverse` × `Opacity/Hover` |
      | Selected Disabled | `Surface/DisabledSubtle` | none | Bold `Text/Disabled` | `Graphic/Disabled` | none |
      | Removable | Informative look + a Tertiary Neutral IconButton `x` (same size) at the end, no end padding; Disabled = `Surface/DisabledSubtle`, `Text/Disabled`, no button | | | | |

    - **Label:** uppercase `Label/XXS` (S) / `Label/S` (M), Medium, or Bold when selected. Code has these as `--text-size-body-xxs` / `-s`.
    - **Padding:** the same as Button. The root and the label each take `Component/Padding-X`.
    - **Height:** `Component/Height`.
    - **Focus:** the outset ring on Link and Selectable.
    - **Status icons:** `circle-check`, `alert-triangle`, `alert-octagon`.
  - **`IconTag`** (`17728:16940`) has 28 variants (Tag minus Removable): a `Component/Height` square, an `Icon`, and a hidden `Label` as the accessible name.
  - **`.Choice`** (`17382:18037`, private) is Size S / M with an `Items` slot of Tag / IconTag Selectable. Every item but the first turns `Show start border` off. Each item has its own focus.
- **Conventions:**
  - §1–2: props, `Selected` → `isSelected`, `Status` → `status`.
  - §4: the tag rows, the border model, the state layer recipe, and the new **"Bold selected labels keep their width"**.
  - §4 Joined groups and §6i: `role="radiogroup"`, roving tabindex.
  - §5: the 44 px hit area at S.
- **Issues:**
  - **#26** (icon-only selectable Tag): code should use `aria-current="page"` for navigation and `aria-pressed` for toggles. Figma is now done (IconTag); this step closes it.
  - **#27** (publish SegmentedControl): `.Choice` is still private in Figma, so consumer files can't place it directly.
  - **#33** (icon colour after a swap): partly fixed in Figma today. Not a code gate (B10).
- **Second Brain:** tags today are local pieces: `ChipGroup`, `ToggleChip`, `RemovableChip`, `PropertyChip`, `MetadataChips`, `TagFilter`, `type-pill`, `badge`, and the sidebar's `ViewCell`. The redesign uses:
  - Tag Informative (Today, type labels)
  - Warning tags ("No type" in Inbox)
  - count tags
  - `.Choice` scales (Mood, Energy, Work / Free, Drinks, All / Pinned, Board / Table; W2)
  - IconTag for the view grid (#26)
- **Button code** (`src/lib/button/`, `button.css`) is the pattern: CSS custom properties per variant × tone, a `::before` state layer, an `::after` hit area, `:focus-visible` ring, `...rest` passed through, a `click()` guard.

## 2. API

| Figma | `Tag` | `IconTag` | Notes |
|---|---|---|---|
| `Label` | `label: string` (required, visible) | `label: string` (required): the accessible name (`aria-label`) | Conventions §1 |
| `Variant` | `variant?: 'informative' \| 'link' \| 'selectable' \| 'removable'` | same, minus `removable` | Default `informative`, as in Figma |
| `Size` | `size?: 's' \| 'm'` | same | T2 |
| `Status` | `status?: 'success' \| 'warning' \| 'danger'` | same | Informative only; shows the fixed status icon (IconTag: in place of `icon`) |
| `Start icon` / `End icon` | `startIcon?`, `endIcon?: EdsIcon` | — | Given = shown |
| `Icon` | — | `icon: EdsIcon` (required unless `status`) | |
| `Selected` | `isSelected?: boolean`, `$bindable` | same | Selectable only (T4) |
| `State=Disabled` | `disabled?: boolean` | same | |
| (Link) | `href: string` (required for `link`) | same | Renders `<a>` |
| (Removable) | `onremove: () => void` (required for `removable`) | — | The `x` button is "Remove {label}" |
| `Show start border` | none: `Choice` handles joining | same | T7 |
| (code only) | other attributes and events pass through | same | |

**`Choice`** (the joined pick-one group):
```svelte
<Choice label="Mood" bind:value options={[{ value: '1', label: '1' }, …]} size="m" />
<Choice label="View" bind:value options={[{ value: 'list', label: 'List', icon: layoutList }, …]} />
```
- `label` (required, its accessible name), `value` (`$bindable`), `options: { value, label, icon?, disabled? }[]`, `size`, `disabled`, `onchange`.
- `iconOnly` (group-wide): every item draws as an IconTag, each option's `icon` is required, and its `label` becomes the item's accessible name. Without it, items are Tags (an optional `icon` is the start icon). See T9.

CSS layer (D1): `<span class="eds-tag" data-variant="informative">`, `<button class="eds-tag" data-variant="selectable" aria-pressed="true">`, `eds-tag--icon` for IconTag, and `eds-choice` for the group. Plain DOM can use them with `@nexude/eds/tag.css`.

## 3. Decisions

| # | Question | Recommendation | Why |
|---|---|---|---|
| T1 | Defaults | `variant="informative"`, as Figma | One source for defaults (as B1) |
| T2 | **Size** | **`size` defaults to `'s'` (Figma's default) and is always written as `data-size`; Tag doesn't inherit.** | Tag has only S / M, and its size usually differs from its context (S in M fields, M in L fields; `.Select/Tags`). Inheriting would draw an L tag in an L region. **Alternative:** inherit like Button and clamp L to M in CSS (more CSS, surprises in fields). |
| T3 | Which element | Informative / Removable: `<span>` (not interactive; Removable's button is its own focus stop). Link: `<a href>`. Selectable: `<button type="button">`. | Native semantics, no ARIA needed for the basics |
| T4 | **Selectable semantics** | Three cases, chosen by context: **toggle** `<button aria-pressed>` (the default); **navigation**: `href` + `isSelected` → `<a aria-current="page">` with the selected look (the view grid, #26); **inside `Choice`**: `role="radio"` + `aria-checked` (Choice renders those itself). | #26 asked for `aria-current` for navigation and `aria-pressed` for toggles. A radio group's items are radios. **Flag:** navigation with the Selectable look is a code-only combination (Figma's Link variant has no Selected). |
| T5 | **Bold selected width** | As Conventions §4: the label holds a hidden Bold copy (`::after { content: attr(data-label) }`), so a Selectable tag is always as wide as its selected state. Applied to Selectable only (Informative / Link never turn Bold). | Eki's convention (2026-11-15). Tested in Playwright: the width is identical selected and unselected. |
| T6 | Hover, pressed, focus | Selectable unselected: border `Border/Input` → `Border/Strong` on hover, no pressed (no state layer). Selected and Link: the `::before` state layer (hover inside `@media (hover: hover)`, pressed on `:active` for Link only). `:focus-visible` outset two-tone ring (B5). | Figma and Conventions §4 |
| T7 | **Joining in `Choice`** | **No `showStartBorder` prop.** Every item keeps its full border; `Choice` overlaps neighbours by `Component/Stroke` (negative start margin) and raises the hovered, focused and selected item (`z-index`). Hover and focus then go around the whole item, which Figma can't draw. | Code can do what Figma approximates (C4). One less prop to get wrong. |
| T8 | **Hit area at S** | Standalone Selectable and Link S get the 44 × 44 `::after` (as Button). **In a `Choice`, the S hit area grows only vertically** (to 44 px tall), because horizontal growth would overlap the neighbours (an S IconTag is 24 px wide). | §5 asks for 44 × 44. Overlapping targets make the click land on the wrong item. **Flag:** S `Choice` items are 24 px wide targets; prefer M on touch. |
| T9 | `Choice` API | **Data-driven** (`options` + `bind:value`), not child Tags | Roving tabindex and arrow keys need the group to own its items. Child components would need a context protocol for little gain. |
| T10 | `Choice` keyboard | `role="radiogroup"` + `aria-label`. One Tab stop: the checked item (or the first enabled one). Arrow keys move focus **and** selection, wrapping (skipping disabled); Home / End go to the ends. Space / Enter select (already selected by arrows). | WAI-ARIA radio group pattern; Conventions §4 |
| T11 | **The `Choice` name** (issue #27) | Export it as **`Choice`**. **Figma follow-up (separate "proceed"):** publish `.Choice` as public `Choice`, which closes #27. | Conventions §1: the code export matches the Figma name. #27 suggested "SegmentedControl", but Eki retired that name (2026-11-08). |
| T12 | `Removable` | `<span class="eds-tag">` + the existing **`IconButton`** (Tertiary Neutral, same size, `x`, `label="Remove {label}"`, calls `onremove`). Disabled: no button, `Surface/DisabledSubtle`. | Reuses IconButton (focus, hit area, state layer). Matches Figma. |
| T13 | Tests | **Vitest:** elements and roles per variant; `aria-pressed` / `aria-current` / `aria-checked`; `bind:isSelected` toggles; disabled; Removable calls `onremove` with its label; IconTag `aria-label`; Choice keyboard (arrows, Home / End, wrap, skip disabled, one Tab stop) and `bind:value`. **Playwright, Light / Dark:** heights 24 / 40 and IconTag squares; fill / border / label / icon tokens per variant (the table in §1); hover border vs state layer; focus ring on Tab only; **the same width selected and unselected** (T5); in Choice, the borders don't double and a hovered middle item shows its full border; the hit area rules (T8); a demo screenshot. | As B11, plus the new rules |
| T14 | Second Brain | **No swap in this step.** Tags arrive view by view with the rebuilds (D13b). The sidebar's `ViewCell` → IconTag navigation and the W2 scales → `Choice` come with their views. | Same reasoning as B12 |
| T15 | Release | **0.4.0** (new components, no breaking change), through the tag workflow once Eki says | `README.md`, "Releasing" |

## 4. Small Figma findings (not gates)

- **Removable Disabled:** the hidden start icon is still `Graphic/Secondary` (it should be `Graphic/Disabled`). It only shows if someone turns the icon on. A one-line fix; needs a "proceed".
- **`.Choice/Segment`:** Second Brain's UI Specs uses it 0 times (checked 2026-11-15) and Eki has published, so it can be deleted from Deprecated Components (separate "proceed", plan `icontag-choice-v1.md` C8).
- **#27:** T11's Figma rename of `.Choice` → `Choice`.

## 5. Build order

On the EDS branch `feat/tag`:
1. **`tag.css`**:
   - variant × status × selected custom properties, sizes, the label and its Bold reserve
   - state layer, focus, hit area, disabled
   - IconTag (`eds-tag--icon`) and `eds-choice` (overlap, `z-index`, the vertical-only hit area)
   - export `./tag.css`
2. **`Tag.svelte`, `IconTag.svelte`, `Choice.svelte`**, plus `types.ts`; export from `index.ts`.
3. **Unit tests** (T13).
4. **Demo page `/tag`**: every variant × size × state, statuses, IconTag, Choice (text, icon-only, with a disabled option, inside a `data-size` region), plus plain markup.
5. **Playwright** (T13), Light and Dark.
6. **Docs:**
   - README "Tags".
   - Conventions §6i code bullet: `Choice`, and the T8 hit-area exception.
   - Skill draft: code status.
   - PRD log.
7. Gates: lint, check, test, e2e. Then a PR, only when Eki asks.

## Log
- **2026-11-15, built** on `feat/tag` (Eki: "Proceed as recommended").
  - **`tag.css`:**
    - Variant, status and selected custom properties.
    - The label's Bold reserve (`::after` with `attr(data-label)`, Selectable only).
    - Border-model hover vs the state layer.
    - The hit area, focus and disabled styles.
    - `eds-tag--icon`, `eds-tag--removable`, and `eds-choice` (−1 stroke overlap, `z-index` 1 selected / 2 hover and focus, vertical-only hit area).
  - **`Tag`, `IconTag`, `Choice`, `types.ts`, `status.ts`**, exported from `index.ts`, plus `./tag.css` in `package.json`. Version 0.4.0.
  - **Implementation notes:**
    - The static `<span>` gets a span-typed view of the pass-through props, so svelte-check accepts it.
    - Icons carry no name attribute, so the unit tests compare drawn markup with the icon module's.
    - Static IconTag is `role="img"` + `aria-label` (a span with only `aria-label` isn't announced).
  - **Tests:** 19 unit tests (`tests/tag.test.ts`). **Playwright** (`e2e/tag.spec.ts`): 10 checks × Light / Dark, all green:
    - heights and squares, and the Size switch not affecting tags
    - token colours per variant
    - hover border vs state layer
    - **equal width selected / unselected**, also across a Choice
    - Choice overlap and z-index
    - the keyboard focus ring
    - Choice keyboard, with one Tab stop
    - the T8 hit areas
    - remove
    - a demo screenshot (Windows baselines committed)
  - **Docs:** README "Tags", Conventions §6i code bullet (incl. the T8 hit-area note), skill draft Tag line, PRD log (also the 0.3.0 release entry carried over).
- **2026-11-15, Figma (Eki):**
  - `.Choice` is renamed to public **`Choice`** and moved to the Tag page (key unchanged, so instances stay linked). This is T11's Figma side and closes issue #27.
  - Eki also added a **`Type` Tag / IconTag** variant. It maps to code's `iconOnly` (kept as a boolean: the code reads better, and Conventions §1 maps two-value choices to booleans where they read as on / off). Mapping noted in Conventions §6i.
  - Docs updated from `.Choice` to `Choice` in Conventions and the skill draft (dated plans keep `.Choice`).
  - **Figma texts updated (Eki: "Yes, update them"):**
    - 7 doc texts (Conventions §6e, §6i; SelectionGroup Usage and accessibility) now say `Choice` instead of `.Choice`, with styles kept.
    - The descriptions of SelectionGroup, its `Items` slot and IconTag are updated the same way.
    - `Choice`'s own description is rewritten as a public component: `Status: Beta.`, `Type` / `Size`, on its own or in SelectionGroup, and the code mapping `iconOnly`.
    - 0 `.Choice` left in those pages' texts. `.Choice/Segment`'s deprecation note keeps the old name (history).
