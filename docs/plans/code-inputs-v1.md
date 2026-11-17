# Inputs (Figma check + code), v1

**Status:** Built, 2026-11-17. On `feat/inputs`, five commits. Code PRD step 6: TextField and Select lead the Next group (D12, D12b). Eki: "all the input fields next, all of them (except fieldset) in the same go, to keep the consistency", then "Proceed" (all as recommended, one PR at the end), and two calls during the build (§6). No PR yet.

**Goal:** ship every input on the shared field anatomy (Conventions §6) in `@nexude/eds`, built together so they share one field layer, one set of prop names and one look: TextField, TextArea, SearchInput, PasswordInput, NumberInput, PhoneInput, DateInput (with Calendar), Select (with its tags), SelectionGroup and FileInput. FieldSet stays out. Second Brain's `PropertyField`, `DateField`, `SelectMenu`, `Checkbox` and `Radio` can then retire, view by view (D13b).

## 1. What I inspected

- **Figma, read live** (EDS Components, one page per input). Every set defaults to Size M, enabled and valid, so the defaults agree.

  | Set | Id | Variants | Its own properties (besides the shared ones) |
  |---|---|---|---|
  | TextField | `366:4066` | 14 | none: the reference |
  | TextArea | `17450:16386` | 14 | `Show counter`, `Counter` |
  | SearchInput | `17453:16783` | 8 (no `Invalid`, `Success`) | `Show clear`; `Show label` off by default |
  | PasswordInput | `17453:17083` | 14 | (show / hide button, value dots by default) |
  | NumberInput | `17454:17183` | 14 | `Show unit`, `Unit`, `Show steppers` |
  | PhoneInput | `17456:18630` | 14 | `Country code`, `Focus country code` |
  | DateInput | `17454:17875` | 14 | placeholder `d.m.yyyy` (no open variant) |
  | Calendar | `17512:17509` | 12 | `Size` × `Surface` None / Raised × `View` Days / Months / Years; `Show week numbers`, `Show footer` |
  | `.Calendar/Day` | `17509:15576` | 42 | `State` (incl. Blank), `Selection` None / Selected / In range, `Today`, `Marker` |
  | Select | `13082:58266` | 14 (`State` Open instead of Editing) | `Show overflow`, `Show clear`, `Show tags`, `Show menu`; the open menu is a `Menu` instance |
  | `.Select/Tags` | `13082:59191` | 8 | `Size` × `Expanded` × `State` |
  | SelectionGroup | `17456:19006` | 6 | `Type` Checkbox / Radio / Tag, `Direction`, `Show option 3–5`, `Items` slot, `Invalid` boolean |
  | FileInput | `17480:18194` | 20 | `Type` Button / Dropzone, `State` incl. Hover / Drag over, `Selection`, `Prompt`, `Show files` |
  | `.FileItem` | `17479:16186` | 6 | `Status` Uploaded / Uploading / Error |

  - **Shared properties:** `Label`, `Show label`, `Required`, `Placeholder` / `Show placeholder`, `Value` / `Show value`, `Description` / `Show description`, `Focus`, `Invalid`, `Success`; `Size` M / L; `State` Enabled / Hover / Editing / Disabled.
  - **TextField M, Editing, Invalid** (the reference):
    - A vertical stack with gap `Space/4`: Label › Field › Message › Description.
    - **Label:** `Label/S Medium` (M) / `Label/M Medium` (L) with a hidden `*`.
    - **Field:** `Component/Height`, padding `Space/12` (M) / `Component/Padding-X` (L). Editing = `Border/Contrast` on `Component/Stroke-Selected`, no fill. A `.Focus` Outset ring.
    - **Value:** `UI/M` / `UI/L` Regular.
    - **Message:** the Notification Inline (M) instance.
    - **Description:** `UI/S` / `UI/M` Regular, `Text/Secondary`.
  - **Select L, Open** (a split field):
    - The `Input` has its own border, gap `Component/Gap`, and holds the value, a `+N` Tag S overflow and the chevron.
    - `Clear` is a separate IconButton with its own border.
    - The open menu is an absolute `Menu` instance (L, Items: `.Menu/Item` rows with a `Check`) right below the field.
- **Conventions §6** holds the anatomy, the split-field rule, the decorative icons and each input's own parts. §4 has the border model:
  - rest `Border/Input`, hover `Border/Strong`;
  - editing: no fill + `Border/Contrast` on `Stroke-Selected`;
  - Danger keeps `Border/Danger` on hover;
  - the keyboard-only focus ring tracks input modality, because `:focus-visible` matches text inputs on a mouse click.

  §6i covers `.Select/Tags`, and §6c covers Calendar.
- **Descriptions drift:** TextField and TextArea still call the message "the Notification Small inline component", and most input descriptions still say "Status: None, Danger, Success", from before the `Invalid` / `Success` booleans (2026-11-10).
- **Open issues:** none for the inputs, so the D14 gate is clear.
- **Second Brain:**
  - `PropertyField` (10 uses) is its labelled text field.
  - `DateField` wraps the native date input.
  - `SelectMenu` is its select.
  - It has its own `Checkbox` and `Radio`.
  - The redesign's settings and filters use TextField, Select (with tags) and SelectionGroup.
- **Code:**
  - Checkbox, RadioButton, Tag, IconTag, Choice, Button, IconButton, Menu (with `menu.ts`: roving focus, typeahead, `placeMenu`) and Notification exist.
  - **There's no input-modality tracker in code yet** (Conventions describes it; nothing implements it).

## 2. Figma; needs a "proceed"

| # | Found | Fix | Why |
|---|---|---|---|
| F1 | **Old wording in the descriptions:** "Notification Small inline", and "Status: None, Danger, Success" where the properties are now `Invalid` / `Success` | Rewrite the 10 input descriptions to the current names and add a "Code:" line naming the component and `field.css`, once the code exists | Descriptions are what people read in the Assets panel; one pass while we're in every set |

Nothing else needs changing: the sets agree on defaults, names and tokens.

## 3. Code decisions

### The shared layer

| # | Question | Recommendation | Why |
|---|---|---|---|
| C1 | One field layer | **`field.css`** holds the anatomy, sizes, states and the split-field parts (`.eds-field`, `__label`, `__required`, `__control`, `__input`, `__button`, `__message`, `__description`). **A private `Field.svelte`** renders the label, the `*`, the message and the description around each input and wires the ids. Every input is built on both | One place for the rules is the consistency Eki asked for. Plain markup (the editor) gets the look from `field.css` (D1) |
| C2 | Shared props | `label` (required), `hideLabel` (Figma's `Show label` off: visually hidden, still the name), `required`, `description`, **`error`** (a message: sets `aria-invalid` and shows the Danger message), **`success`** (a message: shows the Success message, the field doesn't change), `size` `m` / `l` (**default `m`, always set**), `disabled`, `bind:value` | Figma's properties as data. A message string instead of `Invalid` + edited text, so "invalid with no reason" can't happen |
| C3 | Attributes | `class` and `style` go on the wrapper; **every other attribute** (`name`, `autocomplete`, `placeholder`, `maxlength`, `oninput`…) goes on the `<input>` | Forms and autofill need the native attributes on the control |
| C4 | Width | **Fill the container** (`width: 100%`); the app sets the width or puts the field in a grid | Figma's 320 is a canvas default; in forms they fill (Conventions §6) |
| C5 | Message and description | The message is a `Notification` (Inline, M, no title, no dismiss). Both are linked with `aria-describedby`, the message first. **No live role:** on submit the app moves focus to the first invalid field | The same component as Figma's. Errors announced while typing are noise |
| C6 | Keyboard focus ring | A small **`modality`** helper sets `data-modality="keyboard"` / `"pointer"` on `<html>` (installed once by the first field). The ring shows on `[data-modality=keyboard] .eds-field__input:focus-within`; buttons in split fields use `:focus-visible` as usual | Conventions §4 already specifies it; this is its first code. Menu and Tag can adopt it later |
| C7 | No read-only | No `readonly` styling: a value the user can't change is text (Conventions §6). The attribute still passes through | Figma dropped Read-only on purpose |

### Each input

| # | Input | Recommendation | Why |
|---|---|---|---|
| C8 | **TextField** | `<input>` (`type` passes through: `text`, `email`, `url`, `tel`). Time is a TextField with the `hh:mm` placeholder and `inputmode="numeric"` (no TimeInput) | Conventions §6 |
| C9 | **TextArea** | `<textarea>`, field 120 / 160 tall, `resize: vertical`. `counter` shows `n / maxlength` in the footer row next to the description, linked with `aria-describedby`; it turns `Text/Danger` past the limit only when `maxlength` isn't enforced | Figma's `Show counter` |
| C10 | **SearchInput** | `type="search"`, the search icon at the end, a separate **Clear** button only when there's a value. Escape clears. `hideLabel` is on by default, so `label` is the accessible name. No `error` / `success`. The app wraps it in `role="search"` where it is the page's search | Figma's description; search doesn't validate |
| C11 | **PasswordInput** | A separate show / hide button (`eye` / `eye-off`, "Show password" with `aria-pressed`) switches `type`. `autocomplete` passes through (`current-password` / `new-password`) | Figma's description |
| C12 | **NumberInput** | `type="text"`, `inputmode="decimal"`, a **`number \| null` value**. Typing accepts a comma or a dot; on blur the value is shown with the page's decimal separator (`Intl.NumberFormat` from `lang`). `min`, `max`, `step`; ↑ / ↓ step. − / + buttons ("Decrease" / "Increase") are disabled at the limits (`steppers`, default on). `unit` is a suffix inside the input, `aria-hidden`, and goes into the accessible name ("Price (€)") | Finnish decimals use a comma, and native number inputs handle that badly. Figma's `Show steppers` is on by default |
| C13 | **PhoneInput** | A country-code segment (a select-only combobox, C15's listbox) + a `type="tel"` input (`autocomplete="tel-national"`). **The value is E.164** (`+358401234567`). Country names come from `Intl.DisplayNames` and the dial codes from a small owned table (about 250 entries, no dependency). `country` default `FI`; `countries` narrows the list | No data package, names in the page's language, and E.164 is what servers store |
| C14 | **DateInput** | A text input that accepts typing (`d.m.yyyy`, also `d.m.` for this year and ISO) + a **calendar button**; both open a **Calendar** in a non-modal popover (`role="dialog"`, `popover="manual"`, `placeMenu` below the field, Escape and an outside click close it). **The value is an ISO date string** (`2026-11-17`) or `''`. `min` / `max` disable days outside the range | Figma: "both open the calendar". ISO is what `<input type=date>` and Second Brain's data use |
| C15 | **Select** | A **select-only combobox** (WAI-ARIA): the trigger is a button with `role="combobox"`, the list a `role="listbox"` in the top layer, **focus stays on the trigger** with `aria-activedescendant`. ↑ ↓ Home End move, Enter / Space choose, typeahead works open or closed, Escape closes. The list reuses `menu.css` rows and `menu.ts` (typeahead, `nextIndex`, `placeMenu`), not `Menu` itself, because a menu's semantics differ. `options: { value, label, disabled? }[]`, `bind:value` | Figma's description ("listbox; arrow keys, Enter, Escape, type-ahead"). Reusing the Menu pieces keeps the rows identical to Figma's `.Menu/Item` |
| C16 | **Select, multiple** | `multiple`: the value is an array, the list is `aria-multiselectable` and stays open while toggling. The trigger shows the labels joined, then a `+N` Tag S when they don't fit. `clearable` adds the separate Clear button. `showTags` puts **`.Select/Tags`** under the field: removable Tags ("Remove *label*"), "Show all (N)" / "Show less" past two rows, "Clear all", which returns focus to the trigger | Figma's `Show overflow`, `Show clear`, `Show tags`; Conventions §6i |
| C17 | **Calendar** (public) | Inline (`surface="none"`) or in DateInput's popover (`raised`). Days, Months and Years views (the title switches views). Monday first, `weekNumbers` (ISO weeks), `markers` (dates with a dot), `min` / `max`, Today. A grid with arrow-key navigation (WAI-ARIA date grid). **Single date only in v1** | Figma's Calendar. Range and multiple need a range input to use them, and none exists |
| C18 | **SelectionGroup** | A `<fieldset>` + `<legend>` with the field anatomy around **any children**: Checkboxes, RadioButtons, or Tags and `Choice` groups (`type` checkbox / radio / tag only sets the layout: vertical or horizontal list, or a wrapping row with `Space/8`). `error` puts `aria-invalid` and the message on the group | Figma's `Items` slot. The options already exist as components, so the group only adds the anatomy |
| C19 | **FileInput** | A visually hidden `<input type="file">` named by the label; `type="button"` (Button Secondary "Choose file" + the selection text) or `"dropzone"` (a dashed area that is also a button, with Drag over). `accept`, `multiple`, `onfiles(files)`. **`items`** (the app's list: name, size, `status` uploaded / uploading / error, progress, error text) draws the `.FileItem` rows with Remove, Cancel and Retry callbacks. A polite live region reports changes | Uploading is the app's job; the component shows the state it's given (out of scope in `fileinput-v1.md` too) |

### How it's built and shipped

| # | Question | Recommendation | Why |
|---|---|---|---|
| C20 | Order | In stages on this branch, each one gated and committed: **1.** `field.css`, `Field`, `modality`, TextField. **2.** TextArea, SearchInput, PasswordInput, NumberInput. **3.** Select (+ tags), then PhoneInput on its listbox. **4.** Calendar, then DateInput. **5.** SelectionGroup and FileInput. Then F1 and the docs | TextField proves the shared layer before nine inputs copy it. Select comes before PhoneInput and Calendar before DateInput, because each depends on the other |
| C21 | Review | **One PR at the end** with a commit per stage. Or, if you'd rather review as it goes: one PR per stage, stacked | You asked for one go for consistency, and one review of the set shows it. **Your call** |
| C22 | Demo | **`/inputs`**: every simple input side by side at M and L, in each state (the consistency check). **`/select`**, **`/date`** (DateInput and Calendar) and **`/file-input`** for the ones with more behaviour. The SelectionGroup examples go on `/inputs` | One page makes drift visible; the complex ones need room |
| C23 | Version | Still **0.7.0** (unreleased), like Menu, Notification and Dialog | Nothing has been released since 0.6.0 |
| C24 | Not in v1 | Calendar ranges and multiple dates; a searchable Select (filtering inside the list); a date range input; Time as its own input; upload logic and previews | Nothing needs them yet; each can be its own step |

## 4. Docs and tests

- **Docs:**
  - README "Inputs" section.
  - Conventions §6: a "Code" note (C1–C7) and one line per input.
  - §6c (Calendar) and §6i (Select tags) code notes.
  - Skill draft.
  - Code PRD: the log, and a decision row for C2's `error` / `success` strings in place of Figma's booleans.
- **Unit (Vitest):**
  - **Shared:** label, `*`, hidden label, `aria-describedby` order, `aria-invalid`, attributes on the input.
  - **Per input:** NumberInput parsing and stepping, DateInput parsing (`d.m.yyyy`, `d.m.`, ISO, invalid), E.164 building, Calendar dates (weeks, ISO week numbers, month edges, min / max), Select keyboard and multiple, the tags, FileInput items and callbacks.
- **E2e (Playwright), light and dark:**
  - **Every input:** the same heights, paddings, borders per state (rest, hover, editing, Danger, Danger hover, disabled), label and text sizes at M and L. **One shared test loops over all of them**, so drift fails.
  - **The keyboard ring:** shows for keyboard focus, not for a click.
  - **Split fields:** each button 40 / 56 square, with its own focus.
  - **Behaviour:** Select keyboard, the listbox in the top layer, and tags; Calendar grid keys and views; DateInput typing and the popover; PhoneInput's country list; NumberInput steppers and limits; FileInput dropzone and Drag over.
  - Screenshots per page.

## 5. Order

1. The stages in C20, each with its gates (`npm run lint`, `check`, `test`, `e2e`).
2. F1 in Figma after its "proceed" (once the code names exist).
3. Docs. No PR until Eki asks.

## 6. Log

- **2026-11-17:** plan written. Dialog merged (#51). Figma read: 11 input sets (+ `.Calendar/Day`, `.Select/Tags`, `.FileItem`), all default to M / Enabled / valid; found F1. No modality tracker in code yet.
- **2026-11-17, found while building:**
  - **Buttons in split fields had two sizes in Figma:** Password, Number and Date used IconButton M / L (24 / 32 icons), Search's and Select's Clear used S / M (16 / 24), as Conventions §6 says. **Eki: one size down**, and Eki moved NumberInput M's steppers inside the field (Enabled and Hover) and asked for the same everywhere. Asked about Search and Select's Clear: **move them inside too.**
  - **Disabled fields use `Border/Disabled`** in Figma, not `Border/DisabledStrong` as Conventions said; Conventions fixed.
  - **The hidden-label prop is `hasLabel`** (Checkbox already uses it), not the planned `hideLabel`.
- **2026-11-17, Figma (EDS Components):**
  - **NumberInput** (`17454:17183`, all 14): `Input` fills the field; `Text` (placeholder, value, unit; `Space/4`) › `Buttons` (Decrease, Increase: IconButton S / M, no borders); padding `Space/12` / `Component/Padding-X` start, `Space/8` end. Eki's two variants normalised to the same layers (Enabled had 8 + 4 text padding, Hover 12; now 12 both).
  - **PasswordInput** (`17453:17083`), **DateInput** (`17454:17875`), **SearchInput** (`17453:16783`) and **Select** (`13082:58266`): the same, with the single button straight in the `Input`. The Search icon and Select's chevron are one size down; Select's Clear lost a fixed 40 / 56 size override.
  - **PhoneInput** (`17456:18630`): the country-code chevron one size down.
  - **F1:** the 10 input descriptions rewritten (`Invalid` / `Success`, Notification Inline, buttons inside) with a "Code:" line; Calendar got its Code line.
  - **For Eki:** publish EDS Components.
- **2026-11-17, code** (each stage gated and committed):
  1. `field.css`, `Field`, `modality.ts`, **TextField**; `/inputs`; `e2e/inputs.spec.ts` loops its shared checks over every input kind.
  2. **TextArea**, **SearchInput**, **PasswordInput**, **NumberInput** (`number.ts`); `field.css` switched to buttons inside (editing follows the text control's focus).
  3. **Select** (with tags) and **PhoneInput** (`phone.ts`: an owned dial-code table, names from `Intl.DisplayNames`, E.164) on a private `Listbox` (`listbox.ts`, Menu's rows and placement); `/select`.
  4. **Calendar** and **DateInput** (`dates.ts`); `/date` with today fixed to 2026-11-17. The calendar footer (`Show footer`, confirm-style) isn't in v1, like ranges (C24).
  5. **SelectionGroup** and **FileInput** (`bytes.ts`); `/file-input` with a fake upload.
  - **Checked in the browser (Playwright, light / dark):** every input at M and L: heights, paddings, strokes, label and text sizes, borders at rest / hover / editing / Danger / Danger hover / disabled, the keyboard-only ring, the Danger message; buttons 24 / 40, borderless, 8 from the end, their focus not editing. Select's keys, typeahead, list placement and width, multiple with +N and tags, Escape inside a dialog; PhoneInput's country typeahead and E.164; DateInput typing, the popover and its keys; the Calendar's views, paging and looks; FileInput's button, rows and dropzone states; SelectionGroup's spacing. Full suite: 302 checks.
  - **Tests:** 214 unit tests in all (field, inputs, number, select + phone + listbox, dates, group + file).
- **2026-11-17, Eki's review: edges.** Eki reworked the Enabled variants so whatever sits at a field's edge is as far from that border as from the top and bottom, asked for the rest to follow, and for the Clear buttons to come before the search icon and chevron.
  - **Figma:** the other 54 variants of NumberInput, PasswordInput, DateInput, SearchInput and Select now have the Enabled layers: the bordered `Field` (`Input` folded into it) › `Text` (with `Clear` at its end) › buttons › icon; `Buttons` renamed `Steppers`; Select's `Clear` is `circle-x` everywhere, like Search. Eki bound the Enabled strokes and did PhoneInput's chevron.
  - **Code:** the paddings take the stroke off (Figma strokes inside, CSS outside the padding), so text, buttons and icons sit where Figma has them; the gap between the text and what follows is `Space/8`; the end padding is `Space/8` before a button, the field's padding before an icon; Clear comes before the icon (`circle-x`). Select's chevron moved out of the trigger, so a press on it opens the list from the field. PhoneInput's segment pads its end like its start. The buttons were already `Graphic/Primary` in code and Figma.
  - **Checked:** text, end and icon positions per size and kind measured in Playwright; tests now check the edge rule, the button and icon colours, Clear's place, PhoneInput's chevron and the chevron press.
- **2026-11-17, Eki: the month view always has six weeks.** A month starting on a Monday gets an empty week first, empty weeks fill the end, and empty weeks keep their height and week number (February 2027: weeks 4-9). `monthWeeks` returns the six weeks with their Mondays.
- **2026-11-17, Eki: the month and year views.** They kept the header's width and shrank; now every view is seven days (and the week numbers) wide, so months (3 × 4) and years (2 × 5) fill the same body as in Figma, centred past half the week column when it's on. The title button shows the view's icon, as in Figma: `calendar-week`, `calendar-month`, `calendar-time`.
