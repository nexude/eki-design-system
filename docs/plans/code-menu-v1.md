# Menu (Figma check + code, no library), v1

**Status:** Built, 2026-11-16. On `feat/menu`. Code PRD step 6, Menu is next in D12b. Eki: "proceed as recommended" (F1–F4 and C1–C15); the menu sizes have their own default widths (F3). No PR yet.

**Eki's answers so far (2026-11-16):**

- **No dependency:** build Menu without Bits UI. This reverses D2 and D2b (decision row in the code PRD, §7b).
- **Menu items and ListItem stay two components**, as signed off in `menu-listitem-v1.md`.
- Eki adjusted the menu item layout in Figma: check it before coding (§2).

**Goal:** ship `Menu` in `@nexude/eds` 0.7.0, built on Second Brain's tested Menu (its keyboard model, placement and tests), with `menu.css` (D1), a demo page and tests. Second Brain's `Menu.svelte` and `menu.ts` can then retire, view by view (D13b).

## 1. What I inspected

- **Figma, read live** (EDS Components, Menu page):
  - **`.Menu/Item`** (`17491:17464`): 32 variants, `Size` S / M / L × `Type` Default (× `Tone`) / Checkbox × `State` Enabled / Hover / Pressed / Disabled. Properties `Label`, `Show icon`, `Icon`, `Show shortcut`, `Shortcut`, `Selected`, `Submenu`, `Focus`, and a new **`Level 2`**.
  - **`.Menu/Heading`** (`17491:17471`): S / M / L, padding-x 12 / 16 / 24.
  - **`.Menu/Divider`**, and a new **`.Menu/Spacer`** (8 px, `Space/4` above and below, no line).
  - **`Menu`** (`17493:17550`): 12 variants, `Size` × `Content` Items / Loading / Empty / Error. Width 240 / 320 / 400 by size. The root has no padding; the `Items` slot has `Component/Padding-Y` top and bottom. `Show search` uses a SearchInput.
- **Issue #25** (open, the D14 gate for Menu): sentence-case labels and a leading emoji or other content, for CommandPalette results that are page titles. Also: shortcut hints show ⌘ only.
- **Second Brain's Menu**:
  - `src/lib/menu/menu.ts` (164 lines), pure functions: `nextIndex`, `typeahead`, `keyAction`, `placeMenu`.
  - `src/lib/components/shared/Menu.svelte` (331 lines): roving focus, one submenu level, single select as `menuitemradio`, checkbox items, links, a click-away backdrop, closing on page scroll and on resize, and focus back to the trigger. 6 components use it.
  - `tests/menu.test.ts`: 17 unit tests, 7 of them on `placeMenu`.
  - The editor's plain-DOM menus (`menu-dom.ts`) share only the CSS, so this step doesn't affect them.
- **The spike** (`../eki-design-system-spike/spike`, §10c of the code PRD): `menu.css` and 12 DOM tests on Bits UI. The DOM tests describe behaviour, not Bits UI, so they can be reused.
- **Code:** Field, TextField and SearchInput aren't coded yet. `ControlBox` (private) is the checkbox drawing that Checkbox and ListItem share.

## 2. Eki's layout changes, checked

| # | What changed | Check | Code |
|---|---|---|---|
| E1 | Default items: root gap 0; the spacing is now on a padded `Label` block that holds the label and shortcut (as ListItem got on 2026-11-07) | ✅ The label now starts where the heading's text starts: S 12, M 16, L 24 (with no icon) | Same structure in CSS: row padding, then a padded label block |
| E2 | L items use `Space/12` for the row and label padding, not `Component/Padding-X` | ✅ Matches ListItem L (Eki, 2026-11-16) | A `--eds-menu-item-padding-x` variable, `Space/12` at L, as in `list-item.css` |
| E3 | The S Checkbox variants are gone | ✅ Multi select is M and L only | A checkbox item in an S menu draws as M's box and warns in dev (C9) |
| E4 | New `Level 2` on Checkbox items: a 16 px indent with a vertical `Border/Subtle` line | ✅ Reads as options nested under a parent option | `level: 2` on checkbox entries (C9) |
| E5 | New `.Menu/Spacer` | ✅ Separates groups without a line | `{ kind: 'spacer' }` |
| E6 | Menu: padding moved onto the slot (`Component/Padding-Y`); width 240 / 320 / 400 by size | ✅ | Padding as in Figma; width in C7 |

## 3. Figma fixes; each needs its own "proceed"

| # | Found | Fix | Why |
|---|---|---|---|
| F1 | The 8 **S Default variants are named `Tone=Item`** instead of `Neutral`, so `Tone` has 3 options and the set's default is now `S … Tone=Item` | Rename them to `Tone=Neutral`. Make `M, Default, Enabled, Neutral` the default variant again | Looks like a rename by accident. Code has no `Item` tone |
| F2 | **Checkbox items didn't get E1/E2:** the label is a direct child (no padded block), and L uses `Component/Padding-X` 16 with gap 12, so its label starts at 52 px (an L icon item's starts at 56) | Give Checkbox items Default's structure: row padding `Component/Padding-X` at M, `Space/12` at L; gap 0; the label and shortcut in the padded `Label` block | One row anatomy. Code gets one set of rules instead of two |
| F3 | **The Menu description is out of date:** it says "Default width 248", and an apostrophe was saved as `&#39;` | Rewrite it: width by size, the slot's padding, Spacer, Level 2; no apostrophes | The description is where the anatomy lives |
| F4 | The second heading in Menu M's default content has its left padding set by hand (16, not bound) | Re-bind it to the heading's own padding (reset the override) | Small; it would drift if the heading changes |

Not in Figma: **#25 is fixed in code only**, as ListItem's label case was (#24, 2026-11-16): `labelCase` and a `start` snippet (C10). Figma keeps uppercase items with an icon.

## 4. Code decisions

| # | Question | Recommendation | Why |
|---|---|---|---|
| C1 | Where the behaviour comes from | **Port Second Brain's `menu.ts` and its 17 tests** into `src/lib/menu/menu.ts`, and use the spike's 12 DOM tests as the component's tests. No Bits UI | Code that works and is tested already; we own it either way. Copying Bits UI's internals would mean code nobody here designed |
| C2 | Scope of this step | **Menu only:** dropdown, context menu, one submenu level. **Select moves to its own step after TextField**, with `Show search` | Select is a field (label, status, description), and Field, TextField and SearchInput aren't coded. This splits D12b's "Menu, Select" pair. **Alternative:** build Field first, then Menu and Select together (one bigger step) |
| C3 | API | **Data-driven:** `items: MenuEntry[]` (item, checkbox, heading, divider, spacer), as in Second Brain. Opened by a **`trigger` snippet** that gets the props to spread on its button (`aria-haspopup`, `aria-expanded`, `aria-controls`, click, ↓ opens). A context menu passes **`at={{ x, y }}`** instead. `open` is bindable | The keyboard code needs the whole list; Second Brain's 6 users port directly. A trigger snippet keeps the ARIA wiring in one place. **Alternative:** compound parts (`<Menu.Item>`), more flexible but more code |
| C4 | Layering | **Popover API** (`popover="manual"`): the menu is in the top layer, so no `z-index` and no clipping by `overflow`. Placement stays Second Brain's `placeMenu` (fixed position, flip, clamp, 8 px from the edges). Close on a click outside (a document listener, no backdrop button) | Top layer is what libraries portal for. CSS anchor positioning isn't in every browser yet. Without a backdrop, the click that closes the menu also reaches what was clicked, as Bits UI does. **Alternative:** Second Brain's backdrop (the first outside click only closes) |
| C5 | Page scroll and window resize | **Close the menu, as Second Brain does.** This reverses S1 | S1 kept Bits UI's "follow the trigger"; without it, following needs scroll tracking. Closing is what native menus do |
| C6 | Tall menus | **As Second Brain:** cap at the viewport minus 16 px and scroll; open above when there's no room below | Its tests cover it |
| C7 | Width | `min-width` = the size's Figma width (240 / 320 / 400) or the trigger's width, whichever is larger; content can make it wider, up to the viewport | Matches E6 and M3 ("at least the trigger") |
| C8 | Roles | `menu`; items `menuitem` (a link is `<a role="menuitem">`), `menuitemradio` when any item has `selected` (single select), `menuitemcheckbox` for checkbox entries; headings `presentation`, dividers and spacers `separator`. Disabled: `aria-disabled`, skipped by arrows and typeahead | As Second Brain, and checked in the spike |
| C9 | Checkbox items | `ControlBox` S, as Checkbox and ListItem. `level: 2` adds the indent and line (E4). In an S menu: drawn at M's box and a dev warning (E3) | Reuses the shared drawing |
| C10 | #25 | `labelCase: 'uppercase' \| 'asTyped'` on the Menu (default uppercase) and per entry; a `start` snippet on an entry replaces its icon (emoji, avatar). Shortcuts show the text given; the demo uses Ctrl on Windows and Linux, ⌘ on Mac | The same props as ListItem (L1, C9 there). Closes #25 |
| C11 | Row CSS shared with ListItem? | **No shared component.** `menu.css` repeats the row variables' pattern (`--eds-menu-item-*`); the shared parts are `ControlBox`, `Icon`, the state layer and the inset focus ring rules | I said earlier the two could share a private row part. Looking at the code, ListItem's row is built around its target (`a`, `button`, `label`) and trailing parts; a shared part would tie the two together for little gain. Conventions §6b stays the single description of the anatomy |
| C12 | States | Hover and keyboard focus are the same item (roving focus: hovering focuses it). State layer at `Opacity/Hover`, pressed at `Opacity/Pressed`; the inset focus ring only on `:focus-visible` (the keyboard); Danger tone. Danger, disabled and selected as in Figma | Conventions §4 |
| C13 | Content states | `status?: 'loading' \| 'empty' \| 'error'` with Figma's content (spinner + "Loading…", "No options", message + Retry → `onretry`) | Figma has them; Select will need them |
| C14 | Motion | Enter: Medium, fade + Nudge from the trigger's side; exit: Fast, fade. None with reduced motion | Conventions motion table |
| C15 | Second Brain | Moves view by view (D13b); its `menu.ts` and `Menu.svelte` retire when nothing uses them. The editor's menus get `menu.css` classes later, separately | Same as D2b, minus the library |

## 5. Docs and tests

- **Docs:** README (Menu section and the trigger snippet), Conventions §6b (code notes: roles, roving focus, closing), skill draft (Menu line), code PRD (§7b row for D2 / D2b / S1, log), close #25.
- **Unit (Vitest):** the 17 ported `menu.ts` tests (keyboard model, typeahead, placement); DOM tests for the spike's 12 cases, plus link items, single select, `level`, `labelCase`, `start`, `status`, and focus back to the trigger. jsdom has no Popover API, so the test setup stubs `showPopover` / `hidePopover`.
- **E2e (Playwright), light and dark:** heights per size, label start equal to the heading's (E1), state layer and focus ring, danger, real placement (flip above, right edge, submenu flips left, tall menu scrolls), closing on an outside click, scroll and Esc, focus back to the trigger, and a screenshot.

## 6. Order

1. Figma fixes F1–F4, each after its "proceed", checked with screenshots. Then Eki publishes.
2. `menu.ts` and its tests, then `Menu.svelte` and `menu.css`, then the demo page `/menu`.
3. Gates (`npm run lint`, `check`, `test`, `e2e`), docs, version 0.7.0. No PR until Eki asks.

## 7. Log

- **2026-11-16:** plan written. Figma read: Eki's layout changes E1–E6 are fine; found F1–F4.
- **2026-11-16, Figma (EDS Components, `.Menu/Item` `17491:17464`, `Menu` `17493:17550`):**
  - **F1:** the 4 `S … Tone=Item` variants renamed `Tone=Neutral`; `Tone` is Neutral / Danger again. The default variant stays `S, Default, Enabled, Neutral`: Figma takes the top-left variant of the grid, and Eki's grid has S on top. Moving M up would rearrange the grid, so it's left as is.
  - **F2:** the 8 Checkbox variants got Default's structure: row padding bound like Default's (`Component/Padding-X` at M, `Space/12` at L), gap 0, label and shortcut in a padded `Label` block (`17799:18617` … `17799:18643`). `Level 2` widened by the gap it lost (24 / 28), so the indent stays. Label start: M 40, L 48 (L's box is 24 and its icon 32, so an L checkbox label starts 8 px before an L icon label).
  - **F3:** Menu description rewritten (widths by size, slot padding, Spacer, Level 2; no apostrophes). The `.Menu/Item` description mentions Checkbox M / L, Level 2 and the label block.
  - **F4:** the second heading in `Size=M, Content=Items` (`17495:106956`) has its left padding bound again (`Space/16`).
  - **For Eki:** publish EDS Components.
- **2026-11-16, code:** `Menu` (public), `MenuList` (private, the open list, recursive for the submenu), `menu.ts` (ported), `menu.css`, the demo `/menu`; version 0.7.0. Changes from §4 while building:
  - **C9:** checkbox items draw their box in `menu.css` (Checkbox's look), not with `ControlBox`: `ControlBox` holds a real `<input>`, and an input can't sit inside a menu item. So the shared parts are `Icon`, the state layer and the focus ring rules.
  - **C14:** only the enter animation is built. The exit fade isn't: the menu unmounts at once. Adding it needs an outro that waits before focus returns; left for later.
  - **Submenus:** the submenu's first item lines up with its parent item (shifted up by the border and padding), and the parent keeps its state layer while the submenu is open. Hovering a submenu item opens the submenu and moves focus into it, as Second Brain's does.
  - **Tests:** 18 unit tests from Second Brain (`tests/menu-logic.test.ts`, plus a spacer case), 20 DOM tests (`tests/menu.test.ts`: the spike's 12 cases plus single select, links, label case, Level 2, content states, outside click), 9 browser checks × light / dark (`e2e/menu.spec.ts`).
  - **Gates:** `check` clean, 138 unit tests, 140 e2e checks, ESLint and Prettier on the touched files, `npm run package` (publint) clean.
  - **#25** is covered (`labelCase`, `start`); it closes with the PR.
- **2026-11-17, Eki's demo feedback:**
  - **Nested options:** a Level 1 checkbox directly followed by Level 2 ones is their parent. It shows checked (all), unchecked (none) or indeterminate (some; `aria-checked="mixed"`, the minus mark), and toggling it checks the rest, or clears all when all are checked; disabled options keep their state. The parent's own `checked` is ignored then. Pure helpers in `menu.ts` (`childrenOf`, `checkState`, `toggleCheckbox`) with unit tests, plus a DOM test and an e2e step.
  - **Status contents centred**, as in Figma (Loading, Empty, Error; Retry stays full width). An e2e check measures it.
