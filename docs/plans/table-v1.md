# Table (Figma overhaul + code), v1

**Status:** Done, 2026-11-22: merged in #61 and published in 0.8.0. Scrolling follow-up: `table-scroll-v1.md` (0.9.0). Still open: rebuild CookieConsent and the EDS Overview cover on the new Table, then delete the `xx_` parts. Figma done (Eki reviewed and adjusted the cells; F9 done; the page organised like Select). Eki on §3: "Yes, as recommended" (C2: `columns` + `rows`). Eki: "overhaul the table component in EDS Figma and then build it in code after that". Issue #29 (Table: rebuild on the `.TableCell` proposal). Eki on §2: proceed as recommended, except **vertical lines as a toggle** (F2), **no zebra rows** (F2) and **a Size L for two-line cells** (F3). A review of the drawn Table comes before §3 (code).

**Goal:** replace the HDS-era Table in EDS Components with a row-based Table on EDS tokens, drawn from the `.TableCell` proposal Second Brain already uses, then ship it in `@nexude/eds` with a CSS layer and a Svelte component, so Second Brain's Library, type tables, Inbox, Trash and Journal tables can move to it.

## 1. What I inspected

- **Figma, EDS Components, Table page (read live).**
  - **`Table`** (`919:27460`), 4 variants: `Size` Desktop (≥ 768) / Mobile (≥ 320) × `Row type` Default / Zebra rows. Properties `Title` ("Table 1: Description"), `Show actions`, `Show status`, `Show description`, a `Table columns` slot. Description still says "HDS Tables".
  - Built **in columns, not rows**: the slot holds `Table column` instances (18 variants: `Data type` Text / Number / Checkbox / Status / Actions / Expand × Size × Row type), each a stack of `.Table.Header` + `.Table.Cell`s. A row's hover or selection can't be drawn, and a row can't be added in one place.
  - **`.Table.Header`** (`906:9985`): 48 tall, `Space/24` / `Space/12` padding, **`Surface/BrandSubtle` fill** (the teal header band), uppercase title, an optional `arrows-sort` icon at `Icon/Size`.
  - **`.Table.Cell`** (`906:10081`, 12 variants: `Data type` Text / Number / Checkbox / Tags / Expand / Actions × Size): 48 tall, `Space/24` / `Space/12`, `Surface/Background` fill, a `Border/Subtle` stroke, **text not on text styles** (raw / mixed), two optional `circle-check-filled` icons. Actions = edit, delete, ⋯ IconButtons.
  - Instances in this file: Table 10, `Table column` 138, `.Table.Header` 108, `.Table.Cell` 1 285, nearly all on the Table page's own Examples and Subcomponents frames.
- **The `.TableCell` proposal** (UI Specs `601:15021`, local to Second Brain, issue #29): one cell, `Kind` Header / Page / Text / Meta. `Component/Height` (40 at M), `Space/12` side padding, `Space/8` gap, **a 1 px `Border/Subtle` rule under every cell, no vertical rules, no fills**. Header = `Label/XS Medium` uppercase `Text/Secondary` + an optional `arrow-down` sort (Size S); Page = Emoji M + `UI/S Medium`; Text = `UI/S Regular`; Meta = `UI/XS Regular` `Text/Secondary` (dates, counts). Tags in cells are Tag Informative S. Rows: the hover state layer, the selected bar "like PageRow".
- **In use in the redesign** (UI Specs): `Library · Laptop` (`606:16592`: Name with emoji, Type tag, Topic, Updated sorted ↓, full-width rows), `Trash · Laptop` (`610:18948`: Restore and Delete forever per row), `Journal · Front · Laptop` (`605:17329`), `Media · Table · Laptop` (`616:24345`, the type-table template), and the editor's table block (`625:31873`).
- **Conventions:** state layers for rows (§4: hover `Opacity/Hover`, pressed `Opacity/Pressed`); **Selected = a 2 px `Surface/Inverse` leading bar + Bold label** (ListItem, §4); selection is neutral, teal is only for actions; Checkbox has a label-less form "for tables" (§6). The redesign's R20 / issue #28 (dense Accordion) is the only other density work.
- **Second Brain code:** `PageTableBody.svelte` (a native `<table>`: emoji, Page name, Updated with `aria-sort` and a toggle, Type; loading / error / empty states; infinite scroll; property columns fitted to the width with `fitColumns`, Updated hidden below 600 px) and the Trash page's `<table>` with Restore / Delete per row. No grid keyboard model, no row selection yet.
- **Open issues:** #29 is this work. #28 (dense Accordion) doesn't block it.

## 2. Figma; each change needs its own "proceed"

The new Table is drawn **next to** the old one; the old parts move to Deprecated only once the new one is reviewed (F9).

| # | Question | Recommendation | Why |
|---|---|---|---|
| F1 | Structure | **Rows, not columns.** `.Table/Cell` (one cell, `Kind` below) › **`.Table/Row`** (`Type` Header / Body, a Cells slot) › **`Table`** (a header row and a Rows slot). Widths are set per cell instance (Fixed or Fill), so a column is the same width down the rows | A row is what gets hover, selection and focus; adding a row is one instance. Same naming as `.Menu/Item`, `.Calendar/Day` |
| F2 | Look | The proposal's: **no fills, a 1 px `Border/Subtle` rule under every row**; the header row has no band (the `Surface/BrandSubtle` fill goes) and its rule is the same. The table sits on whatever surface holds it. **Vertical lines are a toggle** (Eki): a `Column rule` boolean on `.Table/Cell` draws a 1 px `Border/Subtle` line at the cell's end, off by default (select the cells and switch it; in code, one `columnRules` prop). **No zebra rows** (Eki) | The Library frame already reads well this way; teal stays for actions (the Signal Rule) |
| F3 | Size | **`Size` S / M / L** (M default): rows on `Component/Height`; side padding `Space/8` / `Space/12` / `Space/16`; cell text one step down at S. **L is for two-line cells** (Eki): Lead, Text and Number cells get a `Show description` second line (`UI/XS Regular`, `Text/Secondary`: a description or secondary value) that fits the taller row. Replaces Desktop / Mobile | Sizes follow the Size collection like every other component; the redesign asks for a dense S (step 8); L carries a second line |
| F4 | Cell kinds | `.Table/Cell` `Kind`: **Header** (`Label/XS Medium` uppercase `Text/Secondary`; `Sort` None / Ascending / Descending with `arrow-up` / `arrow-down` S, Hover state); **Text** (`UI/S Regular`); **Lead** (the proposal's Page: an icon or emoji slot + `UI/S Medium`, the row's name); **Meta** (`UI/XS Regular` `Text/Secondary`); **Number** (`UI/S Regular`, **right-aligned**, tabular figures, the header right-aligned too); **Tag** (Tag Informative S); **Checkbox** (Checkbox without a label, for row selection); **Actions** (Tertiary IconButtons S or Buttons, right-aligned; a ⋯ Menu trigger) | The proposal's four plus what the old Table had and the redesign uses (numbers, tags, selection, Trash's actions). Expand rows go (nothing uses them) |
| F5 | Row states | `.Table/Row` Body: **`State` Enabled / Hover / Pressed** (the state layer over the row) × **`Selected`** (the 2 px `Surface/Inverse` leading bar, as ListItem) + a `Focus` ring (inset, keyboard only) | Conventions §4; the same selected look as navigation lists |
| F6 | Content states | `Table` `Content`: **Rows / Loading / Empty / Error**: below the header row, one full-width block like Menu's states (spinner + "Loading…", "No rows" + hint, "Couldn't load" + Retry) | Second Brain's tables have all four today; the overlays and Menu already have them |
| F7 | Title and description | **Gone from Table**: the old "Table 1: Description" title, `Show description`, `Show status`, `Show actions` | A table's title is the Card, Panel or page header around it; in code it becomes a caption (C9) |
| F8 | Phones | **No Mobile variant.** The Usage frame says: on narrow screens the table scrolls sideways inside its container (the first column can stay put), or the screen uses a ListItem list instead (as the redesign's phone Library does) | A table squeezed to 320 px helps nobody; the redesign already chose lists on phones |
| F9 | The old parts | After your review of the new Table: move `Table`, `Table column`, `.Table.Header` and `.Table.Cell` to the **Deprecated Components** page with `Status: Deprecated` in their descriptions, delete the Table page's old Examples / Subcomponents frames, and rebuild the page (examples from the Library and Trash frames, a Usage frame). Delete the deprecated sets once nothing uses them | UI Specs' 160 old `.Table.Cell` instances are already dead links (redesign F4), so nothing live breaks; deprecating first keeps a way back |
| F10 | Description and Status | `Status: Beta`, the anatomy and rules, and a Code line (after §3) | Same as the other components |

## 3. Code decisions (to confirm after the Figma review)

| # | Question | Recommendation | Why |
|---|---|---|---|
| C1 | Element | A native **`<table>`** (`thead` / `tbody` / `th scope="col"` / `td`), not `role="grid"`. Interactive things in cells (the row's link, checkboxes, action buttons) are ordinary Tab stops | A grid keyboard model is for spreadsheets; these tables are lists of records. Native tables get the right semantics in every screen reader |
| C2 | API | **`Table`** takes `columns` (`key`, `label`, `kind`, `align`, `width`, `sortable`) and `rows`, with a **`cell` snippet** to draw any column your own way; plus **`table.css`** classes for plain markup (`.eds-table`, `__row`, `__cell` with `data-kind`) | Data-driven covers the common case in a few lines; the snippet covers Second Brain's property columns; the classes work without Svelte. **Your call:** composable parts instead (`<Table><TableRow><TableCell>…`), more markup per table |
| C3 | Sorting | **Controlled:** `sort = { key, direction }` and `onsort`; the header cell is a button with `aria-sort`. The Table never sorts the rows itself | The app often sorts on the server (Second Brain does); same idea as CommandPalette's filtering |
| C4 | Row links | A row with an `href` links its Lead cell, and a stretched link makes the whole row clickable, with the hover state layer and the focus ring on the row | Keeps one link per row for screen readers while the row is the click target |
| C5 | Selection | Optional: a Checkbox column with select-all (indeterminate when some are selected), `bind:selected` (a set of row keys); selected rows get the bar | Bulk actions (Trash, Inbox) need it; neutral selection per the conventions |
| C6 | Widths and text | `table-layout: fixed`; `width` per column (px, `fr` share or auto); long text truncates with an ellipsis (the full text in a `title`); Number cells right-aligned with tabular figures | Predictable columns while data loads; numbers line up |
| C7 | Scrolling | The table sits in a scroll container with `.eds-scroll` (`data-scroll="x"` when only wide); **the header row sticks** to the top when the container scrolls vertically; an optional sticky first column | Long tables keep their header in view; wide ones scroll sideways (F8) |
| C8 | States | `status` loading / empty / error replaces the body with F6's block (a live region), `onretry` for Error | Same as Menu and CommandPalette |
| C9 | Caption | `caption` (required for a name; visually hidden by default) | A table needs a name; the visible title lives outside (F7) |
| C10 | Not in v1 | Column resizing or reordering, virtual scrolling, inline editing, expandable rows, a grid keyboard model, pagination (Pagination exists as its own component) | Keeps v1 to what Figma and Second Brain need |

## 4. Docs and tests

- **Docs:** Conventions (a Table section: anatomy, cell kinds, sizes, states, phones); skill draft; README (usage); DEVELOPMENT.md (the plan and demo row); the code PRD log; close #29 when the code ships.
- **Unit:** the semantics (caption, `scope`, `aria-sort`), sort events, selection and select-all, row links, cell snippets, statuses.
- **E2e (Playwright), light and dark:** sizes and paddings per Size, the rules (one under each row, none between columns), header and cell text styles, Number alignment, row hover / pressed / selected / focus, the sticky header and sideways scroll, statuses, keyboard (Tab through row links, sort buttons and checkboxes), screenshots.

## 5. Order

1. Figma F1–F8 and F10's description, each after its "proceed": the new parts and an example Table next to the old one.
2. **Your review** of the drawn Table; then F9 (deprecate the old parts, rebuild the page).
3. Confirm §3 against the final drawing, then the code: `table.css`, `Table`, the demo `/table`, tests, docs. No PR until you ask.

## 6. Log

- **2026-11-22:** plan written. Overlays (#53), scrollbar (#54), README split (#55), dev-dependency upgrade (#56) merged; 0.7.0 published. Figma read: the HDS-era Table (column-built, 48 px, teal header band, raw text styles) and the `.TableCell` proposal with its Library, Trash, Journal and Media frames; Second Brain's two `<table>`s.
- **2026-11-22, Figma (EDS Components, Table page, frame "Table (new)" `17875:19737`, next to the old Table):**
  - **`.Table/Cell`** (`17875:19738`), 24 variants: `Kind` Header / Lead / Text / Meta / Number / Tag / Checkbox / Actions × `Size` S / M / L (each sets the Size collection's mode: rows 24 / 40 / 56 on `Component/Height`, side padding `Space/8` / `12` / `16`). Properties: `Value`, `Description` + `Show description` (Lead, Text, Number), `Column rule` (F2's vertical-line toggle, off), `Align end` (Header, over Number and Actions columns), `Show sort` + `Sort icon` (Header; `arrow-down` / `arrow-up`, one size down), `Icon` (Lead: swap in an icon or an emoji), and an `Actions` slot (Tertiary IconButtons or Buttons). Text styles: Header `Label/XS Medium` `Text/Secondary`; Lead `UI/S Medium` (`UI/XS Medium` at S); Text and Number `UI/S Regular` (`UI/XS` at S); Meta and descriptions `UI/XS Regular` `Text/Secondary`. Tag Informative S (M at L), Checkbox S without its label.
  - **`.Table/Row`** (`17875:20530`), 21 variants: `Type` Header / Body × `State` Enabled / Hover / Pressed × `Selected` × `Size`; a `Cells` slot; the state layer (`Graphic/Primary` at `Opacity/Hover` / `Pressed`), the 2 px `Surface/Inverse` selected bar, a `Focus` boolean (`.Focus` Inset).
  - **`Table`** (`17876:21161`), 12 variants: `Content` Rows / Loading / Empty / Error × `Size`; a header row and a `Rows` slot; the states as one block under the header (`Space/24` padding, a Retry Tertiary Button on Error). Description with `Status: Beta` (F10; the Code line comes with §3).
  - **Examples (new)** (`17877:20840`): L with two-line cells, Number columns and column rules; M Trash-style with a select-all Checkbox in the header, a selected and a hovered row, Restore / Delete forever actions.
  - **Not done yet:** F9 (deprecating the old parts and rebuilding the page) waits for Eki's review. The header's own Hover state (sortable headers) isn't drawn: in code it's the standard state layer.
  - **Small calls made while drawing:** the 1 px rules aren't bound to `Component/Stroke` (it's 2 at L; the proposal's rule is 1 px at every size); there's no emoji component in EDS, so Lead holds an icon that UI Specs can swap for its Emoji; a header's select-all is a Checkbox cell in the header row.
- **2026-11-22, Eki's changes to `.Table/Cell`** (read back):
  - `Show description` is now **`Show secondary`**. At **S and M the secondary text sits on the same line** (a horizontal `Content`, baseline-aligned, `Space/8` apart; `UI/XXS Regular` at S, `UI/XS` at M); **only L stacks it** as a second line.
  - **Header:** a `Surface/Raised` fill (a neutral header band); `Label/S Medium` at M and L (`Label/XS` at S).
  - **The rule under each cell is bound to `Component/Stroke`** (2 px at L).
  - **Meta:** `UI/S Regular` at M and L; a second value (`Show secondary`).
  - **S is its own thing:** the **Tag cell holds no Tag component** (a text label, `Label/XXS Medium` `Text/Secondary`, no fill or border, as a Tag S doesn't fit a 24 px row cleanly), padding `Space/4`; the **Checkbox cell is a 16 px box** (not the Checkbox component), padding `Space/4`; the **Actions cell has no padding**.
  - **M / L:** Tag and Actions cells pad `Space/8`; Checkbox cells are 40 / 56 square; **Actions cells hug their content**.
  - **Found after the change:**
    1. **Meta's text isn't wired:** at S and M its first value has no link to `Value`, and at L the second value is linked to `Value` too (so it repeats the first) instead of `Description`. Instances can't set a Meta cell's text: the Trash example's Deleted column now reads "Value".
    2. **Hugging Actions cells break the column:** a header Actions cell and its body cells only line up if their content happens to be the same width; in the Trash example the rows' rules now stop 89 px short of the header.
    3. **The examples' widths drifted:** the L example's Number cells went back to the default 140 (the header kept 120).
  - **For code:** S needs a 16 px checkbox and a fill-less tag label of its own; nothing in Checkbox or Tag draws those today.
- **2026-11-22, fixed (Eki: "fix all three"):**
  1. **Meta:** at every size the first value is linked to `Value`, the second to `Description` and `Show secondary`.
  2. **Actions cells are fixed-width** (S and M 120, L 140 by default) with their content **end-aligned**, like Number cells, so a column lines up whatever the buttons; S keeps no padding.
  3. **Examples:** every body cell takes its header cell's width (L: 300 / 140 / 120 / 120; Trash: 40 / 280 / 140 / 140 / 300), and the Trash Deleted dates are set again.
- **2026-11-22, F9 (Eki: "Yes, deprecate them"):**
  - **Deprecated, not deleted:** the old parts are still used outside the Table page: **CookieConsent** and `.CookieConsent.Selection` (7 tables, 186 cells) and the **EDS Overview** cover. On the Deprecated Components page now, renamed so they don't clash with the new `Table`: `xx_Table` (with `.❌_DeprecatedIndicator` on its 4 variants, locked), `xx_Table column`, `.xx_Table.Header`, `.xx_Table.Cell`, each described `Status: Deprecated (2026-11-22)`, the replacement and why it's kept. Their documentation frames went with them (`xx_Table`, `xx_Table subcomponents`); every old instance is still linked.
  - **Deleted:** the old Examples frame (only examples).
  - **The Table page now:** the `.Documentation header` (status Beta, a new definition), a **Usage** frame (when to use, anatomy, sizes and states, in code; Drawer's layout), and **Components** (the new parts and the two examples).
  - **Still to do, later:** rebuild CookieConsent's table and the EDS Overview cover on the new Table, then delete the `xx_` parts. **For Eki:** publish EDS Components.
- **2026-11-22, the Table page organised like Select** (Eki): four frames side by side, 1600 wide on `Surface/Foreground`:
  - **Table** (`17885:17659`, Dark): the `.Documentation header` (Beta) and the `Table` set, its variants in one column by size (Rows, Loading, Empty, Error) so the set fits the frame.
  - **Subcomponents** (`17885:17661`, Dark): a header and the set for `.Table/Cell`, then for `.Table/Row`.
  - **Specifications** (`17885:17978`): Select's Specifications header, then `.Documentation subheading`s with labelled instances: Sizes (S, M, L), Row states (Enabled, Hover, Pressed, Selected, Focus), Content (Loading, Empty, Error), Options (the L two-line / column-rule table and the M selection-and-actions table).
  - **Usage** (`17882:25889`).
  - The interim "Components" frame is gone.
- **2026-11-22, §3 confirmed against the final drawing** (Eki: as recommended):
  - C2 `columns` + `rows`, with `kind` per column: `lead`, `text`, `meta`, `number`, `tag`, `actions` (an `actions` snippet per row) and `custom` (a `cell` snippet); selection adds the Checkbox column itself.
  - From the final cells: `size` S / M / L; the header on `Surface/Raised`, `Label/XS` at S and `Label/S` at M / L; one rule under every row on `Component/Stroke`; `columnRules` for vertical lines; a column's `secondary` value on the same line at S and M and on a second line at L; Meta at the body size from M up; S draws the tag as a plain label, the checkbox as a 16 px box (Checkbox, shrunk by `table.css`) and Actions without padding; Actions fixed-width and end-aligned.
- **2026-11-22, code built** on `feat/table` (version 0.8.0, not released):
  - `Table` (`src/lib/table/`), `table.css` (exported as `@nexude/eds/table.css`), demo `/table`, 10 unit tests (`tests/table.test.ts`) and 11 Playwright checks × Light / Dark with 4 screenshots (`e2e/table.spec.ts`).
  - Cell sizes read from `.Table/Cell`: padding `Space/8` / `12` / `16`; Tag and Actions padding `Space/4` / `0` at S; the sort arrow Icon S (M at L).
  - **Found while building:** the rule has to be painted inside the cell, not a CSS border, or an S row with a 24 px IconButton grows to 25 px (Figma's stroke is inside). An end-aligned sortable header puts its arrow before the text, so the text lines up with the numbers.
  - **Additions within C7:** `stickyFirstColumn` (the first column after the Checkbox column), `maxHeight`, and `--eds-table-surface` for what sticky cells paint.
  - Hover and Pressed show only on rows that link; a selectable row without a link toggles only through its checkbox.
- **2026-11-22, the sticky column kept** (Eki: keep the sticky header and first column, styled like the other columns): sticky cells now change only their fill (the table's surface under the state layer), so they keep the row rule, the column rules and, in the header, `Surface/Raised`. Before, they replaced the whole background and lost the rules, and the sticky header cells showed the page surface.
- **2026-11-22, Figma descriptions updated** (Eki: add the Code line, then update the out-of-date lines):
  - **`Table`:** a Code line in Drawer's form; the header is a `Surface/Raised` band with `Label/S` (`Label/XS` at S); the rule is on `Component/Stroke` (2 px at L); `Show secondary` stacks only at L.
  - **`.Table/Cell`:** the same header, rule and `Show secondary` facts, Meta at the body size, Actions fixed-width and end-aligned, and a paragraph on what S draws its own way.
  - `.Table/Row` was already right. **For Eki:** publish EDS Components.
- **2026-11-22, shipped:** merged in #61 (`78772cf`, closing #29) and published in 0.8.0 (the `v0.8.0` tag run).
