# Fixes for 0.9.0: palette navigation, ListItem truncation, plain-DOM toasts, italic

**Status:** Shipped, 2026-11-23: merged in #64, published in 0.9.0, except #58 (not reproduced; held for Eki, see the log). Eki: "proceed, truncate code-only". Eki: "Put these fixes in 0.9.0" (#58, #59, #60, and the italic font found while checking Second Brain). Each one replaces a workaround in Second Brain. Figma isn't touched.

**Goal:** ship the four in the unreleased 0.9.0, next to the Table scroll work (`table-scroll-v1.md`), so Second Brain can delete its workarounds when it updates.

## 1. What I inspected

### #58 CommandPalette: a navigation started in `onselect` is dropped

- `CommandPalette.svelte` `run()`: calls `entry.onselect()`, **then** `dismiss('select')`. That sets `open = false` and calls `onclose`. The modal helper (`overlay/modal.ts`) closes the `<dialog>` and returns focus to the element that opened it.
- EDS doesn't touch browser history anywhere, so the cause is somewhere in the close step after `onselect`. Second Brain's report: no error, and the code before `goto()` runs. Its workaround is to remember the destination and call `goto()` from `onclose`.
- Not reproduced yet. The demo is a SvelteKit app, so a `goto()` from a result can be reproduced in an e2e test before the fix, and checked after it.

### #59 ListItem: a one-line label with an ellipsis

- `.eds-list-item__label` is an `inline-flex` column that wraps (`overflow-wrap: anywhere`). Its `::after` is a hidden bold copy of the label, which reserves the width of the selected state (Conventions §4, L9).
- Second Brain overrides this in two places (sidebar, dashboard rows): the label becomes `display: block` with `nowrap` and `ellipsis`, and `min-width: 0` goes on the text block. Its `::after` must sit on its own line with `display: block`. Left inline, the copy counts towards the ellipsis, so labels that fit still end in "…".
- The description already clamps to two lines in CSS.

### #60 `toast()` from `@nexude/eds/dom`

- `dom.ts` exports only `iconElement` and the icon types. `toast` and `dismissToast` come from the root entry, which pulls in every Svelte component.
- The store (`notification/toast.svelte.ts`) uses `$state` but no component. `svelte-package` compiles it to plain JS that imports `svelte` at runtime. `svelte` is a peer dependency, so it's always installed, but the Svelte compiler or plugin isn't needed. `tests/dom-entry.test.ts` checks that the entry reaches no `.svelte` file; this one is `.svelte.ts`.
- Both entries import the same module file, so a toast from `/dom` appears in the `<Toaster />` the app renders from the root entry.

### Italic in `fonts.css`

- `fonts.css` loads Plex Sans 400, 600 and 700, with no italic. Emphasis in body text then gets a slanted copy faked by the browser. Second Brain imports `@fontsource/ibm-plex-sans/400-italic.css` itself.
- `@fontsource/ibm-plex-sans` ships `400-italic.css`.

## 2. Decisions

| # | Question | Recommendation | Why |
|---|---|---|---|
| P1 | #58: the fix | **Run `onselect` after the palette has closed** and focus has gone back, then `onclose('select')`. First reproduce it in an e2e test with `goto()` from a result, find the actual cause, and fix that if it differs | The issue's first option. App code no longer has to know the `onclose` workaround. **Alternatives:** allow `href` on results (a second way to navigate, and Menu's `href` rules come with it), or only document the workaround |
| P2 | #58: the changed order | Document it in the README: `onselect` runs once the palette is closed | Code that expected the palette to be open during `onselect` changes behaviour. Nothing in EDS or Second Brain relies on that |
| L1 | #59: the API | A **`truncate`** boolean on ListItem (default off): one line, an ellipsis, and the full label in a `title`. Plain markup: `data-truncate` on `.eds-list-item` | Names what it does. `lines={1}` suggests N-line support, which nobody needs (the description already clamps at 2) |
| L2 | #59: in Figma? | **Code only.** In Figma, truncation is a setting on the text layer, not a component property | Adding a component property just for this would only mirror a text setting. **Your call** if you want it in Figma too |
| L3 | #59: the bold copy | With `truncate`, the hidden bold copy sits on its own line, so it no longer counts towards the ellipsis. The width-keeping of L9 still holds | This is the fiddly part of Second Brain's workaround, so EDS owns it |
| D1 | #60 | Export `toast`, `dismissToast` and the `ToastOptions` and `NotificationStatus` types from `@nexude/eds/dom`. The `<Toaster />` is still needed on the page | As the issue proposes |
| D2 | #60: test | Extend `dom-entry.test.ts`: the entry reaches the toast store and still no `.svelte` file. Add one check that loads the **built** `dist/dom.js` in Node without the Svelte plugin and calls `toast()` | The promise is about the built package, so the check should use it |
| F1 | Italic | Add `ibm-plex-sans/400-italic.css` to `fonts.css` (Font/Body Regular). No other italics | Emphasis in body text is the only italic EDS text styles produce. Second Brain can then use `@nexude/eds/fonts.css` for everything but Plex Mono 500, which isn't an EDS weight |

## 3. Docs and tests

- **README:** CommandPalette (when `onselect` runs), ListItem (`truncate`), `@nexude/eds/dom` (toasts), fonts (italic).
- **Unit:** ListItem `truncate` attributes and `title`; the palette's `onselect` runs after it has closed and before `onclose`; `/dom` exports.
- **E2e:** a `goto()` from a palette result lands on the target page (fails before the fix); a truncated ListItem shows one line with "…", and a short selected label shows no "…"; italic body text uses the Plex italic face.
- The PR closes #58, #59 and #60. Version stays 0.9.0.

## Log

- **2026-11-23:** plan written. Inspected `CommandPalette.svelte`, `overlay/modal.ts`, `list-item.css` and its types, `dom.ts`, `toast.svelte.ts`, `fonts.css`, and the three issues.
- **2026-11-23, built.** Eki: "proceed, truncate code-only".
  - **#58 not reproduced, so P1 is held.** A demo result calling SvelteKit's `goto()` in `onselect` lands on its page (Enter and click, light and dark; now an e2e regression test). In Second Brain itself, with its workaround reverted locally (not committed) and its dev vault, `goto()` in `onselect` navigated every time: opened by Ctrl+K, by a click on the sidebar field and by typing into it; from home and from a page; by Enter and by click (Chromium). Reordering `onselect` and `onclose` would change behaviour without a known cause, so it isn't in this change. The README now says a result can navigate.
  - **#59:** `truncate` as planned. The e2e uses a selected label that fits only without its bold copy: it ends in "…" with the copy left inline (Second Brain's bug) and passes with the copy on its own line.
  - **#60, plan corrected:** `svelte-package` doesn't compile runes in `.svelte.ts` (it only strips the TypeScript), so the store still needed the Svelte compiler; loading the built `dist/dom.js` in Node failed with `$state is not defined`. The store is now plain TypeScript (`notification/toast.ts`): reads go through `createSubscriber` from `svelte/reactivity`, and every change makes a new array and new item objects. `scripts/check-dom-entry.mjs` loads the built entry in plain Node and shows a toast; CI runs it after `npm run package`.
  - **Italic:** `400-italic.css` in `fonts.css`; `e2e/fonts.spec.ts` checks the face loads (fails without the import).
- **2026-11-23, published:** 0.9.0 by the `v0.9.0` tag run (45261493648). Second Brain can drop its workarounds when it updates.
