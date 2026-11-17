# Notification (Figma check + code), v1

**Status:** Built, 2026-11-17. On `feat/notification`. Code PRD step 6, Notification is next in D12b (Core: inline + toast). Eki: "Proceed, SemiBold" (F1 keeps Figma's SemiBold; F2, F3 and C1–C13 as recommended). No PR yet.

**Goal:** ship Notification (inline, banner and toast) in `@nexude/eds` 0.7.0, which isn't published yet, so Notification joins Menu in that release. It comes with class-based CSS (`notification.css`, D1), a demo page and tests. Second Brain's hand-made versions can then retire, view by view (D13b): the dashboard widgets' inline notification, the update toast and the editor's "Moved to…" toast.

## 1. What I inspected

- **Figma, read live** (EDS Components, Notification page). **`Notification`** (`785:13972`) has 24 variants: `Type` Inline / Banner / Toast × `Status` Info / Success / Warning / Danger × `Size` M / L. Properties: `Title`, `Text`, `Show title`, `Show action`, `Show dismiss`.
  - **Root:** horizontal, top-aligned.
    - Padding: `Component/Padding-X` on the sides; `Space/8` top and bottom at M, `Space/12` at L.
    - Gap: `Component/Gap`.
    - Fill: `Surface/{Status}Subtle` (Info uses Brand).
    - Edge: one 1 px `Border/{Status}` edge on `Component/Stroke`. Inline has it on the start, Banner on the bottom, Toast on the top plus Shadow M.
  - **Parts:**
    - `Icon`: filled status icon at `Icon/Size` in `Graphic/{Status}` (`info-circle-filled`, `circle-check-filled`, `alert-triangle-filled`, `alert-octagon-filled`).
    - `Content`: `Title` (`UI/S` / `M` **SemiBold**) and `Text` (`UI/S` / `M` Regular), gap `Space/4`. Both `Text/Primary`, both wrap.
    - `Action`: Button Tertiary Neutral S.
    - `Dismiss`: IconButton Tertiary Neutral S (`x`).
  - **Width:** 400 / 640 for Inline and Banner (instances usually Fill); 360 / 400 for Toast.
  - **Content top padding:** 2 px at M (unbound). This puts the first line of text level with the 24 px icon. At L it's 0, with a 32 px icon and 22 px lines.
  - **Description:** names three code components (`InlineNotification`, `Banner`, `Toast` + `useToast`).
- **The design plan** (`notification-v1.md`, 2026-11-08) and **Conventions §6f** set the toast contract:
  - bottom end, at most 5;
  - Info and Success hide after 5 s; Warning and Danger stay;
  - hover and focus pause the timer;
  - a toast is never the only place an error is shown.

  Both say the title is **Bold**.
- **Open issues:** none for Notification, so the D14 gate is clear.
- **Second Brain:**
  - `SectionCard` draws its own inline notification (8 px bar, `role="status"`). The Due widget and the project board use it.
  - `UpdateToast` is a fixed "Update available · Reload · Later" box with `role="status"` that moves above the 64 px bottom nav on phones.
  - The editor's `move-picker.ts` makes a plain-DOM "Moved to X · Open" toast.
  - The redesign wants:
    - Notification Inline in the Due widget and for loading errors (+ Retry);
    - a Toast Info for the update ("A new version is ready", Reload);
    - the editor's callout block drawn as Notification Inline.
- **Code:**
  - Button and IconButton exist (Tertiary Neutral S).
  - Menu showed the patterns for the top layer (`popover="manual"`) and for motion tokens.
  - There's no Dialog yet.

## 2. Figma; each change needs its own "proceed"

| # | Found | Fix | Why |
|---|---|---|---|
| F1 | **Title weight:** Figma `UI/S` / `M` **SemiBold**; the design plan and Conventions §6f say **Bold** | **Keep Figma's SemiBold** and fix Conventions §6f. (Or, if Bold was meant: switch the 24 titles to `UI/* Bold`) | Card's title is SemiBold too. Figma holds the values; the doc copy drifted. **Your call:** which one is right? |
| F2 | **L text sits high:** at M the content is pushed down 2 px, so the first line sits level with the icon; at L there's no push, so a 22 px line sits 5 px above the middle of the 32 px icon | Set L's `Content` top padding to 5 px, like M's raw 2 px | The same alignment at both sizes. Code computes it from the icon size and the line height instead of copying the number |
| F3 | **The description names three code components** | After C1: "Code: `Notification` (Inline, Banner, Toast) and `Toaster` + `toast()`" | Keep it pointing at what code actually has |

## 3. Code decisions

| # | Question | Recommendation | Why |
|---|---|---|---|
| C1 | Components | **One `Notification`** (`type` = `inline` / `banner` / `toast`), plus **`Toaster`**, which you mount once (the layout), and functions **`toast()` / `dismissToast()`**. `Toaster` draws each toast as a `Notification type="toast"`. **Reverses the 2026-11-08 note** "`InlineNotification`, `Banner`, `Toast` + `useToast`" | The markup and props are the same for all three types; only the behaviour differs, and it's all in `Toaster`. One name matches Figma's one component. `toast()` is a plain function, so the editor's plain-DOM code can call it too |
| C2 | Content props | `status` (`info` default / `success` / `warning` / `danger`), `title?`, `text`, or a `children` snippet for rich text (a link); `size` `m` / `l` (default `m`, always set, never inherited) | Matches Figma's properties. Size as ListItem and Tag decided it: no S, so an S context shouldn't leak in. A field message passes its field's size |
| C3 | Action and dismiss | `action?: { label, onclick?, href? }` gives a Button Tertiary Neutral S. `ondismiss?` shows the IconButton `x` named "Dismiss" (`dismissLabel` to change it). No `ondismiss`, no button, so Banners are not dismissible unless you ask | Figma's `Show action` / `Show dismiss`, as callbacks: a dismiss button that does nothing can't exist |
| C4 | Inline and Banner semantics | A plain `div` with **no live role by default**; pass `role="status"` (or `role="alert"` for urgent ones) when it appears after the page loads. The icon is decorative; the status is in the text | A message that's simply part of the page shouldn't be announced. Astryx does the same: `role="alert"` only for urgent messages |
| C5 | Toast announcements | `Toaster` is a labelled region ("Notifications") that keeps a polite live list for Info and Success. Warning and Danger toasts are `role="alert"` | The live region exists before any toast arrives, so screen readers do read the first one |
| C6 | Toast timing | Info and Success hide after 5 s; Warning and Danger stay. `duration` overrides it (`0` = stays). Hover or focus inside the stack pauses all timers, and leaving resumes them with the time that was left | Conventions §6f. Pausing the whole stack is simpler and calmer than per toast |
| C7 | Stack | Bottom end, newest at the bottom, **at most 5 shown**; more wait in a queue and appear as others leave. `toast()` returns an id for `dismissToast(id)` | Conventions §6f ("max 5"). A queue drops nothing |
| C8 | Placement | `Space/16` from the edges, plus the safe area. **`--eds-toaster-inset-bottom`** lets an app clear its bottom nav (Second Brain: 64 px on phones). Width 360 / 400, at most the screen width minus the insets | Second Brain needs the offset today, and a custom property keeps the rule in the app |
| C9 | Layering | The stack is `popover="manual"` in the top layer, like Menu. It's shown again when a toast arrives, so it stays above anything opened since. Whether it works over a modal Dialog is checked in the Dialog step | No `z-index` race. Dialog doesn't exist yet |
| C10 | Motion | Toast enter: Slow, fade + Nudge from the bottom. Exit: Medium, fade (and the stack closes the gap). Exit is built this time: a leaving toast is marked, then removed after `Duration/Medium`. Inline and Banner don't animate | Conventions motion table. Unlike Menu's instant close, a toast vanishing on its own needs the fade to read as intended |
| C11 | Alignment | The content's top padding is `(icon size − line height) / 2`, so the first line is centred on the icon at M and L (F2) | One rule, no magic numbers |
| C12 | CSS layer | `notification.css`, `.eds-notification[data-type][data-status][data-size]` with `__icon`, `__content`, `__title`, `__text`, `__action`, `__dismiss`; `.eds-toaster` for the stack | Plain markup (the editor's callout block) can use the look without Svelte (D1) |
| C13 | Not in v1 | No Strong emphasis (v2 in Figma). No F6 shortcut to jump into the toasts. No swipe to dismiss | Figma has no Strong. The other two aren't asked for; actions stay reachable with Tab, since the stack sits at the end of the page |

## 4. Docs and tests

- **Docs:**
  - README "Notifications" section.
  - Conventions §6f: code notes for C1, C4–C8, and F1's weight.
  - Skill draft: the Notification line.
  - Code PRD: the log, and a decision row for C1 (it reverses the three-component note).
- **Unit (Vitest):**
  - The toast store: queue of 5, timing per status, `duration`, pause and resume, `dismissToast`.
  - The component: roles and parts, action and dismiss, `children` text, sizes.
- **E2e (Playwright), light and dark:**
  - Edges per type, surfaces per status, padding and gap at M / L, and the first line centred on the icon.
  - Toasts: stack placement and `--eds-toaster-inset-bottom`, auto-hide (a short `duration`), pause on hover, max 5, the exit fade.
  - Screenshots.

## 5. Order

1. Figma F1–F3, each after its "proceed".
2. The toast store and its tests, then `Notification`, `Toaster` and `notification.css`, then the demo page `/notification`.
3. Gates (`npm run lint`, `check`, `test`, `e2e`) and docs. Still 0.7.0, since it isn't released. No PR until Eki asks.

## 6. Log

- **2026-11-17:** plan written. CI for the Menu merge (#49) passed. Figma read: 24 variants as the design plan built them; found F1–F3.
- **2026-11-17, Figma (EDS Components, `Notification` `785:13972`):**
  - **F1:** no Figma change; the title stays `UI/* SemiBold`, and Conventions §6f and the skill now say SemiBold.
  - **F2:** `Content` top padding 5 px on the 12 L variants (e.g. `17542:15800`); the first line's middle now equals the icon's (28 / 28).
  - **F3:** description rewritten (one code component, `Toaster` + `toast()`, the centred first line).
  - **For Eki:** publish EDS Components.
- **2026-11-17, code:** `Notification`, `Toaster`, `toast.svelte.ts` (the store: `toast()`, `dismissToast()`), `notification.css`, demo `/notification`. Still 0.7.0 (unreleased).
  - **Checked in the browser:** edges 1 px at M / 2 px at L; the title is 600; the first line is centred on the icon at both sizes. Toasts stack bottom-right in the top layer; Info hides after 5 s, Danger stays; an action runs and closes its toast. The in-app preview pane throttles animations while unfocused, so the exit fade only played in Playwright, where it runs and the toast goes when it ends.
  - **Heights:** Inline M is 57 px in code against 60 in Figma at this screen size. The text follows the responsive size tokens (Body/S is smaller on desktop than Figma's default mode). That's the same rule as every other component, so it's not a bug.
  - **Tests:** 6 store tests (`tests/toast.test.ts`), 8 DOM tests (`tests/notification.test.ts`), 9 browser checks × light / dark (`e2e/notification.spec.ts`, timers on Playwright's clock).
