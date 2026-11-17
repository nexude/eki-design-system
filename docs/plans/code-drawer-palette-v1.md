# Drawer and CommandPalette (Figma check + code), v1

**Status:** Built, 2026-11-17. On `feat/overlays`. Code PRD step 6, Next group (D12): Drawer and CommandPalette, the two overlays left after Dialog. Eki: "Plan Drawer and CommandPalette next", then "proceed with the recommendations", F4 "yes, add", and for C15 "design it for me in Figma first" (the phone layout is drawn for review before it's coded).

**Goal:** ship `Drawer` and `CommandPalette` in `@nexude/eds` 0.7.0 (still unreleased), on the overlay base that Dialog started, with demo pages and tests. Second Brain can then replace its custom slide-in navigation (Drawer Start) and `SearchModal` (CommandPalette), as the redesign draws them.

## 1. What I inspected

- **Figma, read live** (EDS Components).
  - **`Drawer`** (`17565:15827`), 5 variants: `Placement` End / Start × `Width` M 400 / L 560 (720 tall in the drawing), and Bottom (M, 390 wide, hugs). Properties: `Title`, `Show close`, `Show secondary action`, `Show footer`, `Body` (slot).
    - Root: `Surface/Raised`, Shadow L, a 1 px `Border/Subtle` edge on the inner side only (End: left, Start: right, Bottom: top).
    - Header, body and footer are Dialog's: header `Component/Height`, `Space/16` start, `Component/Padding-X` end, title `UI/M` SemiBold, close IconButton S; body `Space/24`, gap `Space/16`; footer 64, `Space/24` / `Space/12`, Tertiary secondary + Primary Brand.
    - Bottom: a `Space/16` handle area with a 32 × 4 line, then the header; the footer is one full-width Primary (`Space/16` both sides), no secondary.
    - Usage: End for filters and details, Start for navigation on small screens, Bottom for mobile actions and short forms. Modal by default; Escape and a scrim click close it unless it holds unsaved input; the handle drags a Bottom sheet down but is never the only way to close. Start / End mirror in RTL.
  - **`CommandPalette`** (`17568:16193`), 6 variants: `Size` M 560 / L 720 × `Content` Results / Empty / Loading. Properties: `Placeholder`, `Value`, `Show value`, `Show placeholder`, `Show footer`, `Results` (slot).
    - Root: `Surface/Raised`, 1 px `Border/Subtle`, Shadow L.
    - Input row: search icon › query (`UI/L`) › an `Esc` key (Tag S Informative); a divider; Results of `.Menu/Heading`, `.Menu/Item` (Hover = the active result), `.Menu/Divider`, `Space/8` above and below; a divider; a footer of key hints (Tags S + `UI/XS` labels: ↑ ↓ Navigate, ↵ Select, Esc Close), `Space/8` padding, `Space/16` between hints.
    - Empty: `search-off` icon, "No results" (`UI/M`), a hint (`UI/S` Secondary), `Space/24` padding. Loading: `loader-2` + "Searching…".
    - Usage: top centre, about 15 % from the top; a dialog with a combobox input and a listbox; arrows move the active option (wrapping), Enter runs it, Escape clears the query, then closes; the first result is active; results update as you type; recent items show for an empty query.
- **Conventions §6h** (one overlay standard; Drawer M 400 / L 560) and the motion table: Drawer enters Slower, sliding from its edge (Reduced: fade), exits Slow; CommandPalette enters Slow, fade + `Scale/Enter`, exits Medium, fade (as Dialog).
- **Open issues:** none for either (D14 gate clear). #28 (dense Accordion S) is the redesign's fix for double insets inside the nav Drawer (R20); it doesn't block Drawer.
- **Second Brain:**
  - Navigation on phones and tablets: a custom slide-in drawer in `+layout.svelte` with its own scrim and Escape. The redesign draws Drawer Start, **288 wide** (the 240 sidebar + the body's 2 × 24), leaving 87 px of scrim at 375.
  - Search: `SearchModal.svelte` (428 lines): recent searches for an empty query, debounced full-text search, arrows and Enter, focus return. States: loading, **failed**, empty. On phones it's full screen with the input docked at the bottom.
  - The redesign's search frame: CommandPalette M (Results), `Space/120` from the top, groups Pages / Commands. R19: page titles shouldn't shout in uppercase.
- **Code:**
  - `Dialog` already does the modal work: `showModal()`, focus in and back to the opener, Escape vs Alert, a scrim click that needs both ends on the scrim, `dirty`. Its header, body and footer classes were written for reuse (Dialog plan C13).
  - Menu has the result rows (`menu.css`: items, headings, dividers, shortcuts, the `loader-2` spinner with `status` loading / empty / error) and **`labelCase`** (`uppercase` / `asTyped`), which answers R19.
  - Select's private `listbox.ts` has the active-option helpers (next / previous enabled option, first / last).

## 2. Figma; each change needs its own "proceed"

| # | Found | Fix | Why |
|---|---|---|---|
| F1 | **Drawer footer overhangs by 1 px:** End and Start have a 1 px inner edge, the header fills the 399 inside, but the footer is a fixed 400 / 560, so it covers the edge | Footer to **Fill** on the 4 End / Start variants | Dialog had the same slip (its F2) |
| F2 | **The handle's colour:** the line is `Border/Input`, the Usage frame says `Border/Strong` | **Keep `Border/Input`** and fix the Usage text. Or switch the line to `Border/Strong` if a stronger handle was meant | The drawing is the source of truth; `Border/Input` is what field borders use for a 3:1 edge |
| F3 | **CommandPalette M input row differs by content:** Results is 40 tall with `Component/Padding-X` and `Component/Gap` (the icon 8 from every edge), Empty and Loading are 48 with `Space/16` / `Space/12` (icon 12 from the top, 16 from the side). L is 64 with `Space/16` in all three | Empty and Loading M take the Results row | The edge rule from the inputs review: the icon as far from the side as from the top and bottom |
| F4 | **No error state:** Content is Results / Empty / Loading; Second Brain's search can fail, and Menu has an `error` status | Add `Content=Error` at M and L: Empty's layout with `alert-circle`, "Search failed" and a hint ("Check your connection and try again.") | So the code's error state has a drawing. **Your call:** skip it, and code shows the error in the Empty layout |
| F5 | **Descriptions:** Drawer has no Code line; CommandPalette's describes the pattern, not the names | Add "Code: `Drawer` (`placement`, `width`), `drawer.css`" and "Code: `CommandPalette`, `command-palette.css`" | Same as the other components |

## 3. Code decisions

### Shared

| # | Question | Recommendation | Why |
|---|---|---|---|
| C1 | One overlay base | Move Dialog's modal work (open / close with `showModal()`, focus in and back, Escape, the two-ended scrim click, `dirty`) into a private helper that Dialog, Drawer and CommandPalette use, and the header / body / footer styles into **`overlay.css`** (`.eds-overlay__header`, `__title`, `__close`, `__body`, `__footer`, `__actions`). Dialog keeps its `.eds-dialog` root | One behaviour to test; 0.7.0 isn't released, so renaming Dialog's part classes costs nothing |
| C2 | Branch and PR | One branch `feat/overlays`: commit 1 the shared base (Dialog unchanged on screen, its tests still green), commit 2 Drawer, commit 3 CommandPalette. **One PR** at the end, as with the inputs | They share C1; a reviewer sees the base move once |

### Drawer

| # | Question | Recommendation | Why |
|---|---|---|---|
| C3 | Element and props | A native `<dialog>` with `showModal()`. Props: `open` (bindable), `title`, `placement` `end` / `start` / `bottom` (**default `end`**, Figma's default), `width` `m` / `l` (End / Start only), `children`, `primary`, `secondary`, `showClose` (default true), `dirty`, `onclose(reason)`, `closeLabel` | Dialog's props, so the two read alike. Actions behave as in Dialog: secondary closes, primary only runs |
| C4 | Modal only | **Modal only in v1.** The Usage frame allows a non-modal End drawer for persistent detail panels; that's a later option | Second Brain needs only the modal cases; non-modal changes focus and scrim rules |
| C5 | Sizes | End / Start: full viewport height, width M 400 / L 560, at most the screen minus `Space/48` so some scrim stays tappable. A `--eds-drawer-width` custom property overrides the width (Second Brain's 288 nav drawer). Bottom: full width, hugs its content up to 90 % of the screen height; the body scrolls in every placement | Figma's widths, plus the redesign's 288 without a new prop |
| C6 | Bottom's footer | The primary only, full width (Figma). A `secondary` is ignored at Bottom; the close button and a scrim tap cancel | Figma draws one action; the sheet is for short mobile tasks |
| C7 | The handle | Bottom only. Dragging the handle or the header down moves the sheet; it closes past a third of its height or on a quick flick (reason `drag`), else springs back. Not while `dirty`. The handle is decorative to screen readers (the close button is the accessible way) | The Usage frame; never the only way to close |
| C8 | Motion | Enter Slower: slide in from its edge plus a scrim fade; exit Slow. Reduced motion: fade only. Logical properties, so Start / End mirror in RTL | Conventions motion table; same `@starting-style` approach as Dialog |
| C9 | Focus and dismissal | As Dialog: an `autofocus` element, else the title; back to the opener on close. Close button, Escape, scrim click (not while `dirty`) | §6h; shared through C1 |

### CommandPalette

| # | Question | Recommendation | Why |
|---|---|---|---|
| C10 | Element and roles | A native `<dialog>` (`showModal()`) labelled by a visually hidden title (`label` prop, default "Command palette"). Inside: an `<input role="combobox">` with `aria-expanded`, `aria-controls` and `aria-activedescendant`, and a `role="listbox"`; headings make `role="group"` sections labelled by the heading | Figma's "In code" note; WAI-ARIA combobox. Focus stays in the input the whole time |
| C11 | Props | `open` (bindable), `value` (the query, bindable), `items` (Menu's entry shape: items with `label`, `icon`, `shortcut`, `disabled`, `onclick`; headings; dividers), `size` `m` / `l` (default `m`), `status` `loading` / `empty` / `error`, `placeholder`, `labelCase` (as Menu: `uppercase` default, `asTyped`), `showFooter` (default true), texts for Empty, Error and the hints, `onclose(reason)` | Apps learn one item shape (Menu's). `labelCase="asTyped"` keeps page titles in sentence case (R19) |
| C12 | Who filters | **The app.** The palette shows the `items` it's given and reports the query (`bind:value` / `oninput`); the app filters, searches (async) and debounces. Recent items for an empty query are just what the app passes | Second Brain's search is a server query; a built-in filter would only fit static command lists. The demo shows a few-line filter |
| C13 | Keys | ↑ / ↓ move the active option, **wrapping**, skipping disabled; Home / End in the input stay text keys; Enter runs the active option and closes (reason `select`); Escape clears a non-empty query, else closes. The first option is active whenever the items change. Hover makes an option active; a click runs it | The Usage frame. Home / End belong to the text field |
| C14 | Opening | **No built-in ⌘K.** The app binds its own shortcut and sets `open`; the README shows the few lines | The palette can't know the app's other shortcuts or whether to listen globally |
| C15 | Placement and narrow screens | Top centre, `15vh` from the top (`Space/120` at 800 tall, the redesign's value), width M 560 / L 720, at most the screen minus `Space/16` each side; the result list scrolls with the input and footer in place. **No bottom-docked input on phones** in v1 | Figma's Usage. Second Brain's phone search docks its input at the bottom for thumbs; **your call** if that should be a palette option now |
| C16 | The `Esc` key in the input row and the footer | Decorative hints (`aria-hidden`), Tags S Informative as in Figma; hint labels are props so they can be translated. `showFooter={false}` hides the footer (apps can do that on touch screens) | Keys aren't buttons; a scrim tap closes on touch |
| C17 | States | `loading`: Menu's spinner + "Searching…"; `empty`: `search-off`, "No results" and a hint; `error`: as F4 (or the Empty layout if F4 is skipped), and the results area is a live region so the change is read out | Figma's Content, Menu's statuses, Second Brain's failed state |
| C18 | Motion | As Dialog: enter Slow, fade + `Scale/Enter`; exit Medium, fade | Conventions motion table |
| C19 | Not in v1 | No nested pages ("> Settings > Theme"), no built-in fuzzy filter, no non-modal mode, no bottom-docked phone layout | Keeps v1 to what Figma and Second Brain need |

## 4. Docs and tests

- **Docs:** README ("Overlays": Dialog, Drawer, CommandPalette, plus the ⌘K snippet); Conventions §6h code notes for Drawer and CommandPalette; skill draft lines; the code PRD log.
- **Unit (Vitest, jsdom, the `showModal()` stub):** Drawer roles and labels, footer rules per placement, secondary closes; CommandPalette's combobox wiring, active option wrapping and skipping disabled, Enter runs and closes, Escape clears then closes, statuses render their texts, groups labelled by headings.
- **E2e (Playwright), light and dark:** Drawer widths, edges, full height, the 288 override, the bottom sheet's hug and 90 % cap, the drag-to-close and spring back, RTL mirroring, focus in and back, Escape and scrim, `dirty`. CommandPalette sizes and position, input row and footer sizes as Figma, keys, hover, scrolling results, the states, focus return. Dialog's suite stays green after C1. Screenshots.

## 5. Order

1. Figma F1–F5, each after its "proceed".
2. C1 (shared base; Dialog's tests prove nothing moved), then Drawer and `/drawer`, then CommandPalette and `/command-palette`, each gated and committed.
3. Gates (`lint`, `check`, `test`, `e2e`) and docs. Still 0.7.0. No PR until Eki asks.

## 6. Log

- **2026-11-17:** plan written. Inputs on PR #52. Figma read: Drawer's 5 and CommandPalette's 6 variants, both Usage frames; found F1–F5. Second Brain: the custom nav drawer and `SearchModal` (loading, failed, empty, recent).
- **2026-11-17, Figma (EDS Components):**
  - **F1:** the 4 End / Start footers fill (399 / 559 inside the edge).
  - **F2:** the Drawer Usage frame now says the handle is `Border/Input`.
  - **F3:** CommandPalette M Empty and Loading input rows take Results' row: 40 tall, `Component/Padding-X`, `Component/Gap`, the icon 8 from every edge.
  - **F4:** `Content=Error` at M and L (`17834:16877`, `17834:16928`): Empty's layout, `alert-circle`, "Search failed", "Check your connection and try again."; the description lists it.
  - **F5:** Drawer and CommandPalette descriptions name the code.
  - **C15, for review:** "CommandPalette · Phone layout (proposal)" (`17835:16837`) beside the set: full screen, no scrim; results above, stacking from the bottom; the input row docked above the keyboard with Clear and a Tertiary Cancel; no Esc key or hint footer; an empty query shows Recent. Not built until Eki reviews it.
  - **Found, not changed:** the L Empty / Loading / Error footers pad `Space/16` at the start, L Results `Space/8`; code uses `Space/8` everywhere.
  - **For Eki:** publish EDS Components.
- **2026-11-17, code** (each step gated and committed):
  1. **Base:** `createModal()` (private) and `overlay.css` from Dialog; Dialog's tests and screenshots unchanged.
  2. **Drawer** and `/drawer`.
  3. **CommandPalette** and `/command-palette` (Ctrl / ⌘ K in the demo).
  - **Checked in the browser (Playwright, light / dark):** Drawer widths 400 / 560 at full height, the inner-edge border, 40 header and 64 footer, Space/48 on narrow screens, the 288 override, RTL, the scrim, focus back, `dirty`, a scrolling body, the sheet's hug, handle, full-width primary and drag (a short pull springs back, a long one closes). CommandPalette at M 560 and L 720, 15 % from the top; input rows 40 / 64 with the icon 8 / 16 in; rows 40 / 56; footer 40; the keys, hover, click, scrim; Loading / Empty / Error; 16 px gutters at 375.
  - **Note:** Menu's divider is 8 tall where Figma's `.Menu/Divider` is 9, so a palette with a divider is 1 px shorter than the drawing (Menu's, not new).
- **2026-11-17, Eki's review:**
  - **Figma (Eki):** CommandPalette's header is now a SearchInput (label hidden) and a Tertiary close IconButton the field's size (M / L), the field's padding all round and between (`Component/Padding-X` and `-Y` at M, `Space/16` at L), no Esc key. The phone layout became a variant (`17837:86776`, 375 wide): a bottom sheet like Drawer's Bottom with the handle, a "Search" header with close, the results with a bottom border, then the search row at the bottom; no footer. `.Menu/Divider` is 8 tall again, as in code. Replaces my phone proposal.
  - **Code:** the header uses the code `SearchInput` (it carries the combobox attributes, and its Escape clears the query first) and a close button (reason `close`). Below 600 px the palette is the bottom sheet: it slides up, the handle and header drag it down (reason `drag`), the search moves to the bottom and the hints go. The drag moved out of Drawer into a shared helper. `label` now defaults to "Search" (the sheet's title).
  - **Fixed on the way:** the shared modal base let a late `close` event from the previous close shut a palette reopened at once (Ctrl+K right after Escape) and move focus away; it now ignores its own close events and restores focus when it closes.
  - **Dialog's page screenshot** was updated: the footer buttons now sit `Space/12` below the divider's top, as the footer CSS intends; the old baseline had them 1 px lower (the checkbox row was taller then). No code change.
  - **Checked in the browser:** M field 494 × 40 at 8 / 8, close 40, 8 from the field and the end; L 612 × 56 at 16, close 56; the phone sheet full width at the bottom, handle + header 56, the field 359 wide in the bottom row, no close there, no hints, drag to close.
