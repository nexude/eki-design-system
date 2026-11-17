# Dialog (Figma check + code), v1

**Status:** Built, 2026-11-17. On `feat/dialog`. Code PRD step 6, Dialog is the last of the Core group in D12b. Eki: "Proceed" (F1 keeps SemiBold; F2, F3 and C1–C14 as recommended, no `confirm()` function). No PR yet.

**Goal:** ship `Dialog` (Standard and Alert) in `@nexude/eds` 0.7.0, which isn't published yet, so Dialog joins Menu and Notification in that release. It comes with class-based CSS (`dialog.css`, D1), a demo page and tests. Second Brain's native `confirm()` and `prompt()` calls can then retire (redesign W16), and its delete confirm becomes Dialog Alert Danger. Drawer and CommandPalette stay in the Next group (D12), but the overlay parts are built so they can reuse them.

## 1. What I inspected

- **Figma, read live** (EDS Components, Dialog page). **`Dialog`** (`17564:16619`) has 10 variants:
  - `Type=Standard`: `Width` S 400 / M 560 / L 720 × `Overflow` False / True.
  - `Type=Alert`: `Width` S / M × `Tone` Neutral / Danger. No close button; Danger has an `alert-triangle-filled` icon before the title and a Primary **Danger** button.
  - Properties: `Title`, `Show footer start`, `Show secondary action`, `Show footer`, `Body` (slot).
  - **Root:** vertical, no padding, `Surface/Raised`, 1 px `Border/Subtle` on `Component/Stroke`, Shadow L, sharp.
  - **Header:** `Component/Height` bar, a bottom divider. Padding `Space/16` start, `Component/Padding-X` end; gap `Space/12`. Title **`UI/M` SemiBold** (`Text/Primary`), close = IconButton Tertiary Neutral S.
  - **Body:** slot, `Space/24` padding, gap `Space/16`, text `UI/M` Regular. Overflow fixes it at 240, clips it and puts the `Scrollbar` component on top (absolute).
  - **Footer:** 64 tall, a top divider, padding `Space/24` start / `Space/12` end, gap `Space/8`. Footer start = Checkbox M (hidden by default) › spacer › secondary = Button **Tertiary** Neutral M › primary = Button Primary **Brand** M (Danger in Alert Danger).
  - **Usage frame:**
    - Dismissal: Standard closes with the close button, Escape and a scrim click; a form with unsaved input ignores the scrim click; an Alert closes only through its actions, **and Escape = cancel**.
    - Focus moves to the title (or the first field) on open, stays inside, returns to the opener. `aria-labelledby` = the title. Alert = `alertdialog`; a Danger primary is never the default focus.
    - The scrim dims without blur; the page doesn't scroll behind it.
- **Conventions §6h** (overlays) and the motion table: Dialog enters Slow, fade + `Scale/Enter`; exits Medium, fade. Both §6h and the Figma Usage frame say the title is **Bold**.
- **Design plan** `dialog-v1.md` (2026-11-08): the rebuild, Eki's header and footer, Kbd dropped (Tag S), Drawer and CommandPalette built in Figma too.
- **Open issues:** none for Dialog, so the D14 gate is clear.
- **Second Brain:**
  - 6 native `confirm()` calls (delete page, delete forever in Trash, delete a shopping list, merge an option, merge a tag, and one more in `PageShell`) and 1 `prompt()` (rename).
  - `SearchModal` is its own `role="dialog"` (CommandPalette replaces it later).
  - The redesign draws "Delete confirm" as Dialog Alert Danger (`627:32691`) and "Move block to" as Dialog S with a search and no footer (`627:32443`).
- **Code:**
  - Button has no `loading` state; IconButton and Checkbox exist. There's no TextField yet, so the demo form uses a plain styled input.
  - Menu and Toaster use `popover="manual"` in the top layer. A Menu inside a Dialog renders inside the dialog's subtree, so it stays usable.
  - Playwright runs Chromium only (light and dark).

## 2. Figma; each change needs its own "proceed"

| # | Found | Fix | Why |
|---|---|---|---|
| F1 | **Title weight:** the text style is `UI/M` **SemiBold**; Conventions §6h, the skill and the Dialog Usage frame say **Bold** | **Keep SemiBold** and fix the three texts (the Usage frame is a Figma text edit). Or, if Bold was meant: switch the 10 titles to `UI/M Bold` | Same call as Notification yesterday: Card and Notification titles are SemiBold, and Figma holds the values |
| F2 | **Footer overhangs by 2 px:** the root includes its 1 px border in the layout, the Header fills the 398 inside, but the Footer is a fixed 400 / 560 / 720, so it sits over the side borders | Set the Footer to **Fill** on all 10 variants | The footer's divider and padding then line up with the header's |
| F3 | **The description** doesn't name the code | Add after C1: "Code: `Dialog` (`type` standard / alert), `dialog.css`" | Same as the other components |

## 3. Code decisions

| # | Question | Recommendation | Why |
|---|---|---|---|
| C1 | Element | A **native `<dialog>` opened with `showModal()`**, behind one `Dialog` component (`type` = `standard` / `alert`) | The browser gives the top layer, makes the page inert, keeps Tab inside, and handles Escape. No dependency (PRD D2 reversal: native first) |
| C2 | Props | `open` (bindable), `title`, `type` (`standard` default), `width` `s` / `m` / `l` (**default `s`**, Figma's default variant), `tone` `neutral` / `danger` (Alert only), `children` (the body), `footerStart` snippet, `onclose(reason)` | Figma's properties. The width is fixed and the content is always M, so there's no `size` |
| C3 | Actions | `primary?: { label, onclick, disabled?, type? }` and `secondary?: { label, onclick? }`. **Secondary closes the dialog** (reason `cancel`); **primary only runs its `onclick`**, and the app closes it (`open = false`) when the work is done. No actions and no `footerStart` = no footer | A save or delete can fail, so the app decides when to close. Figma's `Show footer` / `Show secondary action` become "pass it or not". Button has no loading state; that's a Button change for later |
| C4 | Forms | `onsubmit` makes the dialog's content a `<form>`; the primary becomes its submit button, so Enter submits. `dirty` (boolean) makes a scrim click do nothing | The Usage rule "a form with unsaved input ignores the scrim click", without guessing what counts as unsaved |
| C5 | Dismissal | **Standard:** close button, Escape, scrim click (unless `dirty`). **Alert:** no close button, no scrim click; Escape = Cancel (the secondary action's reason). `onclose` gets `'close'` / `'escape'` / `'scrim'` / `'cancel'` | Figma's Usage frame. A scrim click is a click on the `<dialog>` itself (the backdrop), checked on both pointerdown and click, so a text drag that ends outside doesn't close it |
| C6 | Initial focus | An element in the body with `autofocus` (the first field) wins. Otherwise **the title** (`tabindex="-1"`, no ring). **Alert:** the secondary action (Cancel), never a Danger primary. Focus returns to the opener on close | Figma's Usage frame and WAI-ARIA's alertdialog rule. Focusing the title means a screen reader starts at the title and no button looks pre-selected |
| C7 | Semantics | `aria-labelledby` = the title (an `h2`). Alert: `role="alertdialog"` and `aria-describedby` = the body | So the question in an Alert is read with its title |
| C8 | Overflow | No prop: the dialog's height is at most the screen minus `Space/32` top and bottom; the header and footer stay, and the **body scrolls** with the browser's own scrollbar | Figma's `Overflow` shows what long content looks like; in code it happens on its own. The `Scrollbar` component is a Figma drawing of a scrollbar |
| C9 | Narrow screens | Width = `min(width, 100% − 2 × Space/16)`. The footer wraps: the start control goes on its own line, the actions stay at the end | Second Brain's phone. A full-screen dialog and the bottom sheet are Drawer's job (deferred) |
| C10 | Scrim and scroll | The scrim is `::backdrop` in `Surface/ModalOverlay`. `html:has(dialog.eds-dialog[open])` gets `overflow: hidden` while one is open | No extra element, and the page behind doesn't scroll on touch or wheel |
| C11 | Motion | Enter: Slow, fade + `Scale/Enter` (dialog), fade (scrim), with `@starting-style`. Exit: Medium fade with `transition-behavior: allow-discrete` on `display` and `overlay`. Where a browser lacks it, the close is instant | The Conventions motion table in CSS, without the delay-then-close JS a toast needs. Reduced motion keeps the fades (Scale/Enter is 1) |
| C12 | Stacking | Dialogs can open from a dialog (each `showModal()` goes on top; Escape closes the top one). **Toasts over a dialog:** the Toaster is shown again so it sits on top and is read out, but the open dialog makes it inert, so a toast's buttons work only after the dialog closes | A browser rule: a modal makes everything outside it inert, and the Toaster lives in the layout. Toasts are never the only place an error is shown (§6f), so this is acceptable. The e2e test pins it |
| C13 | CSS layer | `dialog.css`: `.eds-dialog[data-type][data-width][data-tone]` with `__header`, `__title`, `__icon`, `__close`, `__body`, `__footer`, `__footer-start`, `__actions`. The header, body and footer classes are written so Drawer and CommandPalette can reuse them | D1; one overlay standard (§6h) |
| C14 | Not in v1 | **No `confirm()` function** (like `toast()`): the declarative Dialog covers Second Brain's 6 confirms with a few lines each. No full-screen dialog, no Drawer, no CommandPalette. No `closedby` attribute (not in Safari) | **Your call** if you'd rather have `await confirm({ title, text, confirmLabel, tone })` now; it would add a `<Dialogs />` host like `<Toaster />` |

## 4. Docs and tests

- **Docs:**
  - README "Dialogs" section.
  - Conventions §6h: code notes for C1, C3–C6, C10, C12, and F1's weight.
  - Skill draft: the Dialog line.
  - Code PRD: the log.
- **Unit (Vitest, jsdom):** jsdom has no `showModal()`, so a small stub in `tests/setup.ts`. Roles and labels per type, the footer only with actions, secondary closes with `cancel`, primary doesn't close, `onsubmit` makes a form, the Alert has no close button, Danger shows the icon and a Danger primary.
- **E2e (Playwright), light and dark:**
  - Widths 400 / 560 / 720 and the narrow-screen width; header 40 and footer 64 with their dividers; the surface, border and scrim colours.
  - Focus: the title on open, `autofocus` wins, Cancel in an Alert, Tab stays inside, focus back on the opener.
  - Dismissal: Escape, scrim click, `dirty` ignores the scrim, a drag from inside to the scrim doesn't close, Alert ignores the scrim and Escape = cancel.
  - Long content scrolls the body with the header and footer in place; the page doesn't scroll behind.
  - A Menu inside a Dialog works; a nested Dialog; a toast shows above an open dialog.
  - Screenshots.

## 5. Order

1. Figma F1–F3, each after its "proceed".
2. `Dialog`, `dialog.css` and the unit tests, then the demo page `/dialog`.
3. Gates (`npm run lint`, `check`, `test`, `e2e`) and docs. Still 0.7.0, since it isn't released. No PR until Eki asks.

## 6. Log

- **2026-11-17:** plan written. Notification merged (#50). Figma read: the 10 variants as `dialog-v1.md` built them; found F1–F3. Second Brain: 6 `confirm()`, 1 `prompt()`, the redesign's delete confirm and Move to frames.
- **2026-11-17, Figma (EDS Components, `Dialog` `17564:16619`):**
  - **F1:** no change to the titles; the Usage frame now says `UI/M SemiBold`, and so do Conventions §6h and the skill.
  - **F2:** the Footer fills on all 10 variants (398 / 558 / 718 inside the border).
  - **F3:** the description names `Dialog` and `dialog.css`.
  - **For Eki:** publish EDS Components.
- **2026-11-17, code:** `Dialog`, `dialog.css`, demo `/dialog`. Still 0.7.0 (unreleased).
  - **Correction to §1:** Button does have a loading state (`isLoading`), so the primary action takes `isLoading` too; the demo's rename uses it.
  - **Footer height:** 64 including its divider, as in Figma (`Space/12` minus the divider above, `Space/12` below, so the buttons sit on whole pixels; centring them in 63 px put them at 11.5 and the screenshots flickered).
  - **Tab:** the native modal doesn't loop focus; past the last control it goes to the browser's own UI, never the page behind. The test checks that instead of a loop.
  - **Checked in the browser (Playwright, light / dark):** widths 400 / 560 / 720 and 16 px gutters at 360; header 40 and footer 64 with dividers; surface, border, Shadow L and the scrim; focus on the title, `autofocus` and an Alert's Cancel, and back on the opener; Escape and scrim (a drag from inside stays); `dirty` ignores the scrim; an Alert ignores the scrim and Escape = Cancel; the body scrolls with the header in place and the page stays put; a Menu inside; nested dialogs close one at a time; a toast's pixels are undimmed above the scrim. The in-app preview pane freezes transitions while hidden, so sizes were measured in Playwright.
  - **Tests:** 12 DOM tests (`tests/dialog.test.ts`, with a `showModal()` stub in `tests/setup.ts`), 11 browser checks × light / dark (`e2e/dialog.spec.ts`).
