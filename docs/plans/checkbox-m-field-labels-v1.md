# Checkbox / Radio M box, and secondary field labels, v1

**Status:** Committed on `feat/checkbox-m-field-labels`, no PR yet; Figma changes not published. Eki, 2026-11-29: "proceed"; Long / To-do on S and the bigger M box are intended · **Date:** 2026-11-29 · **Scope:** EDS Components (seven input components, the Checkbox and RadioButton descriptions, the Conventions page); `@nexude/eds` `checkbox.css`, `Checkbox.svelte`, `field.css`; `docs/conventions.md`.

**Goal:** follow two changes Eki made in Figma (2026-11-29):

1. Checkbox and RadioButton M look bigger: the box / circle is now `Component/Height`.
2. Field labels use `Text/Secondary`. Eki changed Select; the other inputs follow.

## 1. What I inspected

### Figma: Checkbox (`164:2477`) and RadioButton (`374:6448`)

| | M (was) | M (now) | S |
|---|---|---|---|
| Box / circle | fixed 24, `Component/Padding-Y` around it | `Component/Height` (40 at M) | `Component/Height` (24 at S), unchanged |
| Gap to the text | `Space/8` | `Space/16` | `Space/8` |
| Check / minus icon | M icon (24) | `Icon/Size` with the icon pinned to Size = L (32) | Size = M (24) |
| Radio dot | 12 | 24 | 12 |
| Text alignment | top | centred on the row | top |

- The row is still 40 at M and 24 at S, so layouts using these controls keep their height.
- **Long and To-do moved to S.** The variants are now `Size=S, Format=Long` and `Size=S, Format=Long, Checked=Done` (no M Long left). The label is still `Body/S Regular` (16), so it's an S box with an M-sized label.
- **Stale in Figma:** the Checkbox description still says "the 24 px box never changes" and "Long … M only", "To-do … M only". The RadioButton description and the Conventions page likely say the same.

### Figma: field labels (`Label` › `Text label`)

| Component | Label now | Required `*` |
|---|---|---|
| Select, TextField, SelectionGroup, FieldSet | `Text/Secondary` | `Text/Primary` |
| TextArea, SearchInput, NumberInput, PasswordInput, PhoneInput, DateInput, FileInput | `Text/Primary` | `Text/Primary` |

Disabled variants are `Text/Disabled` for both everywhere, and stay so. Select's own `.Select/Tags`, option and tag labels aren't field labels and aren't touched.

### Code

- `field.css` `.eds-field__label` sets no colour, so labels inherit `Text/Primary`. Every input (TextField and its variants, TextArea, Select, FileInput, SelectionGroup's `legend`) renders through `Field.svelte`, so one rule covers them all.
- `checkbox.css`: the box is a fixed `--space-24`; M gets its 40 px row from `padding-block`; marks are M icons at both sizes; the radio dot is a fixed 12 px; the gap is `--space-8`; `align-items: flex-start`.
- `Checkbox.svelte` forces `data-size="m"` for Long and To-do, so with the new M box they'd get a 40 px box, unlike Figma.
- `docs/conventions.md` §2 (`Format`: Long / To-do "M only"), §6 Checkbox and RadioButton ("a fixed 24 px box / circle at both sizes") and the Field anatomy table (`Text label` = `Text/Primary`) are now wrong.

## 2. Decisions

| # | Question | Recommendation | Why |
|---|---|---|---|
| D1 | **Propagate the label colour in Figma** | Rebind `Text label` from `Text/Primary` to `Text/Secondary` in the non-disabled variants of the seven components in the table above (TextArea, SearchInput, NumberInput, PasswordInput, PhoneInput, DateInput, FileInput; 82 text nodes). Disabled and instance overrides untouched. Undoable with Figma's history until published. | What Eki asked for; matches Select and TextField. |
| D2 | **The required `*`** | Keep it `Text/Primary`, as in Select and TextField. In code `.eds-field__required` gets `Text/Primary` explicitly so it doesn't inherit the label's colour. | Matches what Eki left in Select. Flag: if the `*` should be secondary too, say so and it's one more rebind. |
| D3 | **Field label in code** | `.eds-field__label { color: var(--color-text-secondary) }`; the disabled rule keeps `Text/Disabled`. | One rule covers every input, Select and SelectionGroup's legend. |
| D4 | **Checkbox / Radio M box in code** | Box = `--component-height`, no `padding-block`; gap `--space-16` at M, `--space-8` at S; marks at the L icon size (32) at M; radio dot 24 at M, 12 at S; `align-items: center` at M. Values come from the size tokens, not new numbers. | Mirrors Figma's bindings. The row stays 40, so ListItem, Table, SelectionGroup keep their height. |
| D5 | **Long and To-do** | Follow Figma: they use the S box (24, top-aligned, `Space/8` gap) and keep the `Body/S` label. `Checkbox.svelte` sets `data-size="s"` for them instead of `"m"`, and `checkbox.css` keeps their text at `Body/S`. | A 40 px box beside wrapping body text would look odd, which is presumably why Eki moved them. |
| D6 | **Docs** | Repo: Conventions §2 `Format`, §6 Checkbox / RadioButton, the Field anatomy row. Figma (a separate write, each needs your "proceed"): the Checkbox and RadioButton descriptions, and the matching Conventions page text. | One home per fact; the Figma copies are where the stale text was found. |
| D7 | **Release** | One PR (`feat/checkbox-m-field-labels`); a minor release (0.11.0) only when you say so. | It's a visible change for Second Brain: labels lighter, M checkboxes bigger. |

## 3. Steps

1. Figma, after "proceed" on D1: rebind the seven components' labels; screenshot one variant of each.
2. Code: `field.css` (D2, D3), `checkbox.css` and `Checkbox.svelte` (D4, D5).
3. Docs: `docs/conventions.md` (D6); Figma descriptions after a separate "proceed".
4. Gates: `npm run lint`, `npm run check`, `npm test`, `npm run e2e` (update screenshots that change); check `/checkbox` and an input demo in the browser.

## 4. Log

- 2026-11-29: inspected Figma and code; plan written.
- 2026-11-29, Eki: Long and To-do on S are intended; **To-do is now a variant of Long in Figma** (`Format=Long, Checked=Done`), not a format of its own. Code keeps `format="todo"` (no breaking change); Conventions §2 now maps the two. "The checkbox groups use gaps to achieve the spacing."
- 2026-11-29: Figma D1 done: 82 `Text label` nodes rebound to `Text/Secondary` (TextArea 12, SearchInput 6, NumberInput 12, PasswordInput 12, PhoneInput 12, DateInput 12, FileInput 16). Not published.
- 2026-11-29: SelectionGroup in Figma: vertical checkbox groups use **S** checkboxes `Component/Gap` apart; horizontal groups M, `Space/16`; **vertical radio groups still M with no gap** (flagged to Eki). Code follows each: `data-type` on the options, a `Component/Gap` gap only for vertical checkbox groups; the `/inputs` demo groups use S checkboxes.
- 2026-11-29: Table's Figma checkboxes are S at every table size, so `Table` now always renders `Checkbox size="s"` (the box stays 24, 16 in S tables).
- 2026-11-29: code done (D2–D5), Conventions updated (D6, repo). Unit tests and a new e2e label-colour check added; screenshots refreshed for checkbox, inputs, file-input, dialog. Already stale on `main`, not touched: the CommandPalette phone, ListItem and Table win32 screenshots.
- 2026-11-29, Eki: "Yes, update them" (D6, Figma). Updated, not published: the Checkbox and RadioButton descriptions and their page usage bullets (box / circle = `Component/Height`, M 40 with a centred label and `Space/16`, S 24; Long on the S box; To-do = Long + `Checked=Done`; vertical checkbox groups S, `Component/Gap` apart); the Conventions page `Format` row, the Checkbox / RadioButton paragraph and the Field `Text label` row (`Text/Secondary`, the `*` `Text/Primary`). Fixed on contact in the same text: the old `Surface/Strong` hover and `Border/DisabledStrong` (now the state layer and `Border/Disabled`, as in the repo Conventions).
- 2026-11-29, Eki adjusted SelectionGroup by hand: checkbox and radio groups hold S options, vertical `Component/Gap` apart, horizontal `Space/24`. Code follows (one vertical gap for both types, horizontal `--space-24`; the `data-type` hook dropped), the `/inputs` radios are S, Conventions updated in the repo and on the Figma Conventions page. Flagged, not changed: the horizontal checkbox variant is now named `Size=S` (the others `Size=M`); two of the vertical checkbox variant's options are still M (probably the hidden options 4–5); the SelectionGroup description still says "Checkbox (Short, M) or Radio (M)" and "Horizontal (Space/16)".
- 2026-11-29, Eki: "Yes, fix them". SelectionGroup in Figma (not published): the horizontal checkbox variant renamed back to `Size=M`; the hidden options 4–5 of the vertical checkbox variant set to S; the description now says "2 to 5 S options" and "Vertical (Component/Gap) or Horizontal (Space/24)".
