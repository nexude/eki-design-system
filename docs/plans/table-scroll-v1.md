# Table scrolling and the Second Brain font bug, v1

**Status:** Shipped, 2026-11-23: merged in #62 and #63, published in 0.9.0. Eki: "proceed as recommended, fonts fix first" (T4 as drawn here; no Figma drawing of a scrolling table). Two issues Eki found taking EDS 0.8.0 into Second Brain: the brand fonts load only on the PC the work was done on, and the Table keeps an empty scrollbar column although the view scrolls, not the table.

**Goal:** say which repo owns each bug, fix the fonts in Second Brain, and give the Table a scroll mode set per table, with a scrollbar that reads as part of the table when the table does scroll.

## 1. What I inspected

### Fonts: a Second Brain bug

- **EDS is fine.** `@nexude/eds/fonts.css` imports the `@fontsource` files, and the `@fontsource` packages are `dependencies`, so they install with EDS. Second Brain doesn't use `fonts.css` anyway: it imports `@fontsource` itself, in `src/app.css`.
- **The cause:** in Second Brain's `src/app.css`, the `@fontsource` `@import`s come **after** the `:root { --scroll-gutter }` block and its `@media` block (added with the scrollbars, #354). CSS ignores an `@import` that follows any other rule. The file's own comment says so ("@import has to precede every other rule"), for the EDS imports above it.
- **Checked:** a Vite 8 build of a file with one `@fontsource` import before a rule and one after. The first is bundled (6 `@font-face` rules and the `.woff2` files); the second is dropped without a trace: no `@font-face`, no `@import` left.
- **Why it works on Eki's PC:** IBM Plex is most likely installed there (Figma work), so `font-family: "IBM Plex Sans"` finds the local copy. Everywhere else falls back to `system-ui`. Not verified on the PC itself; Eki can confirm by checking the PC's installed fonts, or by opening the app in a private window with DevTools' Network tab filtered to "Font" (no Plex files means they aren't loaded from the app).

### Table: an EDS bug, as built

- `Table.svelte` always puts `eds-scroll` on its wrapper, and `.eds-table` has `overflow: auto`. `.eds-scroll` sets `scrollbar-gutter: stable`, so **every Table keeps 16 px for a vertical scrollbar, scrolling or not**.
- **Measured** on the `/table` demo (Chromium, 1100 px wide): every table is 1036 px outside and 1020 px inside, including the ones that never scroll vertically. The header band and the row rules stop 16 px short of the right edge.
- **The Table plan already said otherwise:** C7 of `table-v1.md` asks for `data-scroll="x"` "when only wide", which turns the gutter off (scrollbar plan). The component never sets it.
- **A second effect Eki didn't mention:** because the wrapper is a scroll container, the sticky header sticks to the wrapper, never to the page. In Second Brain's Library (no `maxHeight`, the view scrolls, infinite scroll) the header scrolls away with the rows. A header can stick to the page only if the table isn't a scroll container at all, so "sideways scrolling" and "header sticks to the page" are an either-or per table.
- **When the table does scroll (`maxHeight`):** the scrollbar runs the full height beside the header, the thumb can sit over the header row, and the header band doesn't reach the edge.
- **Second Brain's Library** (`PageTableBody.svelte`) draws a border around `.eds-table` and an S-height header (24 px) at M as local stand-ins ("EDS's coded Table draws neither yet"). Anything in EDS that depends on the header's height must follow that override.

## 2. Decisions

| # | Question | Recommendation | Why |
|---|---|---|---|
| S1 | Fonts (Second Brain) | Move the `@fontsource` `@import`s up with the EDS imports, before any rule. Ship now, separately from EDS | One-line move, no EDS release needed. **Alternative:** import `@nexude/eds/fonts.css` instead (one home for the font list), but it lacks two files Second Brain uses (Plex Sans 400 italic, Plex Mono 500), so EDS would need them first |
| S2 | Keep it from coming back | A Second Brain unit test that fails when `app.css` has an `@import` after another rule | The comment didn't stop it; a test does, and the bug is silent in the browser and in the build |
| T1 | Scroll mode | A **`scroll`** prop on Table: `'both'` (the table scrolls both ways, header sticks inside it), `'x'` (sideways only, no gutter), `'none'` (the table doesn't scroll; the header sticks to whatever scrolls around it). Default: `'both'` with `maxHeight`, else `'x'`. Plain markup: `data-scroll` on `.eds-table` | Eki asked for control per table. The default fixes every existing table without a change in the app. `'none'` is the only way to get a page-sticky header |
| T2 | Sticky offset in `'none'` | `--eds-table-sticky-top` (default 0) for the header's `top` | An app bar above the scroll area would otherwise cover the header |
| T3 | Header height | `--eds-table-header-height` (default `Component/Height`); the header cells use it | T4 needs the header's height, and Second Brain sets its header to 24; it then sets the variable instead of overriding the cells |
| T4 | The scrollbar in `'both'` (Chromium and Safari) | The **track starts below the header** (`::-webkit-scrollbar-track` margin of the header height), and the **header band continues over the gutter** (the scrollbar's background is `Surface/Raised` for the header's height, with the header's bottom rule) | The scrollbar then belongs to the body rows and the header reads as one band edge to edge. **Firefox** can't style this; it keeps its thin scrollbar beside the header |
| T5 | Not in scope | An overlay scrollbar drawn in JS; the border around the table and an S header in EDS (Second Brain's stand-ins) | A JS scrollbar is a lot of code for 16 px. The border and S header are Figma-vs-code gaps worth their own issue; I'll open one if you want |
| T6 | Release | EDS **0.9.0** (a new prop). Second Brain then bumps EDS, sets `scroll="none"` on the Library table and uses `--eds-table-header-height` | Additive change; the version tag goes out only on your say |

**Open question:** is T4 what you meant by "integrated more cleanly", or do you have a Figma drawing of a scrolling table? If there is one, I'll read it and match it instead.

## 3. Docs and tests

- **Docs:** README's Tables paragraph (`scroll`, the two variables); the comment block in `table.css`; Conventions only if it describes Table scrolling; this plan's log.
- **Unit:** `data-scroll` per `scroll` value and the `maxHeight` default.
- **E2e (Chromium):** no gutter in `'x'` and `'none'` (outside width equals inside width); in `'none'` the header sticks when the page scrolls, at `--eds-table-sticky-top`; in `'both'` the thumb stays below the header and the header band reaches the edge; screenshots light and dark.
- **Second Brain:** the S2 test; a build check that the Plex `@font-face` rules are in the output CSS.

## 4. Order

1. Second Brain: S1 and S2, on a branch there (no EDS change needed).
2. EDS: T1 to T4, docs, tests, demo examples for each mode.
3. On your say: tag 0.9.0, then the Second Brain bump (T6).

## Log

- **2026-11-23:** plan written. Second Brain cloned to read `app.css` and `PageTableBody.svelte`; the font bug reproduced with a Vite 8 build; the Table's gutter measured on the `/table` demo.
- **2026-11-23, built.**
  - **Second Brain (S1, S2):** the `@fontsource` imports moved above the first rule; `tests/css-imports.test.ts` fails on any late `@import` (it lists all 10 font imports against the old file). Production build before: no Plex `@font-face` and no `.woff2` at all; after: 52 faces, 49 files. On `claude/optimistic-cori-8nive8` there.
  - **EDS (T1 to T4):** `scroll` prop and `data-scroll` (`TableScroll` exported); `--eds-table-sticky-top`; `--eds-table-header-height`; the scrollbar's header band and track margin. `scrollbar.css` sets only `background-color` on the scrollbar now, so the Table can paint its band over it. A demo of `scroll="none"` in a scrolling view with an app bar. Version 0.9.0.
  - **Checked (Chromium):** gutter 0 on every `x` and `none` table, 16 on the `both` one; the `none` header sits 40 below the view's top after scrolling; the scrollbar's pixels under the header are Surface/Raised and Border/Subtle, and the thumb starts below the header. With the band rules switched off, the pixel under the header is the thumb (the old look), so the test catches it.
  - **Not updated:** the Windows screenshot baselines (`table-*.png`, `scrollbar-*.png`). The tables are 16 px wider inside now, so they'll differ; CI skips image comparison.
- **2026-11-23, matched to Figma's Table.** Eki: "Doesn't look right, see how I drew the scrollbar into the Table component in Figma" (EDS Components, Table, `Show scrollbar`). Figma read: the Table has a `Component/Stroke` `Border/Subtle` frame; the Scrollbar is a column of the body (below the header), with a `Border/Subtle` rule on its left, `Space/4` padding and the 8 px `Border/Input` thumb, no track fill; the last row has no rule. Eki chose to frame the coded Table too (replacing T5's "not in scope" for the frame).
  - **Built:** the frame on `.eds-table` (so Second Brain's stand-in border is no longer needed); no rule under the last row, column rules kept; the vertical scrollbar's rule below the header (on the right in RTL); the same rule along the horizontal scrollbar's top edge and both in the corner where they meet (Figma draws no horizontal scrollbar; this follows the vertical one).
  - **Checked (Chromium, light and dark):** e2e 386 passed; new tests for the frame and last row at S / M / L, and the scrollbar column's rule by pixel (fails with the rule switched off). The sticky header and first column now stick inside the frame.
- **2026-11-23, published:** 0.9.0 by the `v0.9.0` tag run (45261493648). Next: the Second Brain bump (T6).
