# Dialog v1 (+ CommandPalette): plan

**Status:** signed off 2026-11-08 (Drawer **and a mobile bottom sheet** in v1; **Brand** primary actions; palette reuses `.Menu/Item`); steps 1–5 done, awaiting publish · **Scope:** `Dialog` (`780:12035`) on the Dialog page (EDS Components); a new `CommandPalette`; a new `Kbd` · **Date:** 2026-11-08
**Brief (Eki):** rework Dialog, taking a lot from Astryx. A command-palette-style search dialog is a must.

## Current state (read 2026-11-08)

`Dialog` is one set with 10 variants: `Type` **Confirm / Danger / Info / Scrollable info / Scrollable confirm** × `Size` **M / S**. Properties: `Title`, `Text`. Instances: 16, all docs (the Dialog page 12, Foundation 1, EDS Overview 3). **It can be rebuilt from scratch.**

**Problems** (audit item 16 and the inspection):
- **`Type` mixes three things:** tone (Danger), content (Info / Confirm) and overflow (Scrollable).
- **Width-driven layout:** Size S stacks the buttons full width; M puts them in a row.
- **Coloured top stripe** in `Border/Brand` / `Border/Danger`, plus brand Primary buttons.
- **Hardcoded title:** IBM Plex Sans SemiBold 18, no style. Raw `Font/*` bindings.
- **Hand-drawn scrollbar** instead of the `Scrollbar` component. The `Persistent/ShadowL` variable is used instead of the Shadow L style.
- **Close:** a bare `x` icon, not an IconButton.
- **Missing:** no body slot, no form dialog, no footer extras.

## Astryx (read 2026-11-08)
- **`Dialog`** (+ `DialogHeader`): a controlled modal (native `<dialog>` / `showModal()`).
  - Initial focus goes to the header title. Focus returns to the invoker on close. Tab cycles inside.
  - A `--color-overlay` dim backdrop with no blur.
  - `purpose` = `info` / `form` / `required` decides what dismisses it: Escape, scrim click, platform close. A `required` dialog is announced as an alert dialog.
  - A full-screen variant exists.
- **`AlertDialog`:** the confirm / destructive dialog, plus `useImperativeAlertDialog`.
- **`Drawer`** (+ `DrawerHeader`): a full-height side overlay with the same `purpose` rules. The close button lives in the header.
- **`CommandPalette`:** composed inside a Dialog from `CommandPaletteInput` (a combobox query field), `CommandPaletteList` (a listbox, present only while results exist), `CommandPaletteItem`, `CommandPaletteGroup` (heading + group), `CommandPaletteEmpty` and `CommandPaletteFooter` (keyboard hints: navigate, select, close). Escape is shared with Dialog's dismissal, closing one layer at a time.

## Proposed structure

| Component | What | Figma variants (estimate) |
|---|---|---|
| **`Dialog`** | **Header** (optional icon › title `UI/L` Bold, sentence case › close IconButton) · **Body slot** (scrolls) · **Footer** (actions at the end: Secondary / Tertiary + Primary; an optional start slot, e.g. "Don't ask again"). Raised surface, sharp, **Shadow L**, no stripe. | `Type` **Standard / Alert** · `Size` **S 400 / M 560 / L 720** (+ **Full** later) · `Overflow` False / True (dividers above and below the body + `Scrollbar`) · `Tone` Neutral / Danger (**Alert only**: icon + Danger primary) → ~**10** |
| **`CommandPalette`** | A dialog at the top centre. **Input row** (search icon › large borderless input › `Esc` Kbd) · a **Results slot** reusing **`.Menu/Item` / `.Menu/Heading` / `.Menu/Divider`** (icon, label, description, shortcut; Hover = the highlighted result) · a **Footer** of keyboard hints (`↑` `↓` navigate · `↵` select · `Esc` close). | `Size` **M 560 / L 720** × `Content` **Results / Empty / Loading** (same idea as Menu's Content) → **6** |
| **`Kbd`** (new, small) | A keyboard key: `Label/XXS` / `XS`, `Border/Subtle` 1 px, `Surface/Raised`, min width = height. For palette hints, Menu shortcuts (today plain text) and, later, tooltips. | `Size` **S / M** → **2** |
| *(option)* **`Drawer`** | A side sheet: full height, start or end edge, Header + Body slot + Footer like Dialog. For filters, detail panels, mobile navigation. | `Size` M 400 / L 560 × `Overflow` → **4** |

**Backdrop:** not part of the components. The docs show a page frame with a `Surface/ModalOverlay` scrim (40 % black). In code: a dim, no blur.

## Decisions needed

| # | Question | Recommendation | Why |
|---|---|---|---|
| D1 | Rebuild or convert | **Rebuild from scratch**; swap the 4 non-Dialog-page instances (Foundation, EDS Overview); delete the old set and docs. | Docs-only usage; every axis changes. |
| D2 | Axes | **`Type` Standard / Alert**, **`Size` S / M / L**, **`Overflow`**, and **`Tone` on Alert only.** The old Info / Confirm / Scrollable types become: a body slot (any content) + the footer (1 or 2 buttons) + Overflow. | Splits `Type` as the audit asked. |
| D3 | Alert dialog | Compact, **no close X** (the user must choose), an optional status icon, title + text, 2 buttons. Danger = an `alert-triangle` icon + a **Danger Primary** button. Code: `role="alertdialog"`, `purpose="required"`. | Astryx AlertDialog; destructive confirmations. |
| D4 | Header and title | Title **`UI/L` Bold** (S / M) / `UI/XL` Bold (L), sentence case; an optional icon; close = IconButton Tertiary M. Initial focus = the title (Astryx). | Matches the Card / Notification title styles one step up. |
| D5 | Footer layout | Buttons at the **end**, in a row, at Button **M**; an optional **start slot** (a checkbox or a link). The S-size full-width stacking goes; on narrow screens code stacks them. | One layout; responsive in code. |
| D6 | Overflow | `Overflow=True` adds 1 px `Border/Subtle` dividers under the header and above the footer, plus the **`Scrollbar`** component in the body. The header and footer stay put. | Replaces the hand-drawn scrollbar. |
| D7 | Surface and colour | `Surface/Raised`, 1 px `Border/Subtle`, **Shadow L** style, sharp. **No coloured stripe; Primary buttons Neutral** (Brand only if Eki wants one brand moment). | §3 neutral; the old stripe was decoration. |
| D8 | CommandPalette results | **Reuse `.Menu/Item`** (it already has icon, label, shortcut, Hover, Selected) and `.Menu/Heading` for groups, in a Results slot. Hover = the active (highlighted) result. | No new row component; it stays in step with Menu (§6b). |
| D9 | CommandPalette input | **Built-in borderless input row** (search icon, `UI/L` text, placeholder "Search or type a command…", `Esc` Kbd), separated from the results by a divider. Not SearchInput: the palette *is* the field. | The Astryx / Linear / Raycast pattern. |
| D10 | Kbd | **Add `Kbd`** (S / M). Later, swap Menu items' shortcut text for Kbd (a separate small task). | Needed for the footer hints; useful system-wide. |
| D11 | Drawer | **Include in v1 or defer?** Recommendation: **defer** to its own pass. Dialog and CommandPalette are the asked scope; Drawer reuses Dialog's anatomy, so it's cheap later. | Keeps v1 focused. |
| D12 | Full-screen dialog | **Defer** (mobile full-screen is a code layout of `Size=L`). | Fewer variants. |

## Out of scope
- Drawer (D11), the full-screen dialog (D12), BottomSheet.
- Toasts (Notification).
- Popovers (Menu covers the anchored case).
- Tooltip (parked).

## Steps (each needs a "proceed")
1. **Spike** in the Playground: Standard S / M / L with a form body; Alert neutral + danger; Overflow; a CommandPalette (Results with groups + shortcuts, Empty, Loading); Kbd; a page-with-scrim example; Light / Dark.
2. **`Kbd`** + **`Dialog`** in the library.
3. **`CommandPalette`** in the library.
4. **Migrate + delete:** swap the 4 instances; delete the old Dialog and its docs (listed first).
5. **Verify + docs:** Dialog and CommandPalette pages (+ Kbd); Conventions (overlay section: scrim, Shadow L, dismissal by purpose); audit 16; skill.
6. **Eki publishes.**

## Log
- **2026-11-08 · Inspection.**
  - 10 variants, 16 instances (docs only).
  - Read Astryx Dialog, Drawer, CommandPalette and parts. EDS already has Shadow S / M / L, `Surface/ModalOverlay`, the `Scrollbar` component, and Menu with `Content` Items / Loading / Empty / Error, which the palette can follow.
- **2026-11-08 · Decisions (Eki):**
  - **Drawer in v1**, plus a **bottom-sheet drawer for mobile**, consistent with the side sheet.
  - **Primary actions Brand.**
  - **Palette results reuse `.Menu/Item`.**
  - Full-screen dialog deferred; the bottom sheet covers mobile.
  - Also found: an orphan **`SearchModal`** (SearchInput page, 0 instances: SearchInput + close + lorem). The CommandPalette replaces it; it goes in step 4.
- **2026-11-08 · Step 1 (spike)**, Playground page "Dialog spike" (frames, Light / Dark):
  - **Dialog Standard:**
    - S 400 confirm; M 560 form (2 TextFields + a footer-start Checkbox "Send a copy to me"); L 720 with **Overflow** (dividers + the `Scrollbar` component, body fixed at 220 and clipped).
    - Header: title `UI/L` Bold (`UI/XL` at L) + IconButton Tertiary M close. Padding `Space/24`.
    - Footer: actions at the end at Button M; Primary **Brand**; Tertiary / Secondary Neutral.
    - `Surface/Raised` + `Border/Subtle` + **Shadow L**, sharp.
  - **Alert:** no close button. Neutral ("Discard unsaved changes?") and **Danger** (`alert-triangle` filled in `Graphic/Danger` + a **Primary Danger** "Delete project").
  - **Kbd:** S 20 (`Label/XXS` Medium) / M 24 (`Label/XS` Medium); `Surface/Foreground` + 1 px `Border/Subtle`; min width = height.
  - **Drawer side sheet (End, 400 × full height):** header + divider, a body (filter form), divider, and a footer (Reset / Apply).
  - **Bottom sheet:** on a 390 phone with a scrim. Top edge only, a 32 × 4 `Border/Strong` handle, a header with close, `.Menu/Item` L rows, and a full-width Primary at the bottom (32 px bottom inset).
  - **CommandPalette M 560:**
    - Input row: `search` icon, `UI/L` value, an `Esc` Kbd. Divider.
    - Results: `.Menu/Heading` groups + `.Menu/Item` M with icons / shortcuts; the first result in Hover = highlighted.
    - Footer: `↑` `↓` Navigate · `↵` Select · `Esc` Close in Kbd + `UI/XS`.
    - Empty: `search-off` + message + hint. Loading: "Searching…".
  - **In context:** the palette over a page with a `Surface/ModalOverlay` scrim.
  - **Open:**
    - Palette result labels are **uppercase**, inherited from Menu items (§6b).
    - Drawer placements (End / Start / Bottom) and sizes.
    - The neutral Alert has no icon.
- **2026-11-08 · Spike review (Eki):**
  - Palette results stay **uppercase** (Menu consistency) for now.
  - **Kbd dropped as a component:** key hints use the **Informative Tag, Size S**.
  - Asked why Start / End and not Left / Right: Conventions §1. The names follow reading direction, so they mirror in right-to-left languages (`inset-inline-start` / `-end`), and they match `Start icon` / `End icon`.
  - **Eki restructured the header and footer** (Playground `987:5414`), now the standard for Dialog and Drawer:
    - **Header:** a fixed `Component/Height` (40) bar with a bottom 1 px `Border/Subtle` divider, padding 16 start / `Component/Padding-X` end. Title `UI/M` Bold; close = IconButton Tertiary **S**.
    - **Body:** `Space/24` padding all round, gap `Space/16`, text `UI/M`.
    - **Footer:** a fixed 64 bar with a top divider, padding 24 start / 12 end, actions at the end (Button M).
- **2026-11-08 · Step 2 (library):**
  - **`Dialog`** (`17564:16619`, Dialog page; the old set is renamed `Dialog (old)`), **10 variants**:
    - `Type=Standard`: `Size` S 400 / M 560 / L 720 × `Overflow` False / True. Overflow fixes the body at 240 and adds the `Scrollbar` component; the dividers are always present.
    - `Type=Alert`: `Size` S / M × `Tone` Neutral / Danger. No close button; Danger adds an `alert-triangle` (`Graphic/Danger`) and a **Primary Danger** button.
    - Surface: `Surface/Raised` + `Border/Subtle` + **Shadow L**, sharp.
    - Footer: an exposed Checkbox (`Footer start`, hidden), an exposed Tertiary Secondary action and an exposed **Primary Brand** action.
    - Properties: `Title`, `Show footer start`, `Show secondary action`, `Show footer`, `Body` (slot).
  - **`Drawer`** (`17565:15827`, **new Drawer page** after Dialog), **5 variants**:
    - `Placement` End / Start × `Size` M 400 / L 560 (full height 720; a 1 px edge on the inner side).
    - `Placement=Bottom` (390, mobile): top edge, a 32 × 4 `Border/Strong` drag handle, a full-width Primary.
    - Same header / body / footer as Dialog; Shadow L.
    - Properties: `Title`, `Show close`, `Show secondary action`, `Show footer`, `Body` (slot).
  - **Verified:** 0 raw paints / effects, all text styled, one Body slot per instance.
- **2026-11-08 · Step 3: `CommandPalette`** (`17568:16193`, **new CommandPalette page** after Checkbox), **6 variants**: `Size` M 560 / L 720 × `Content` Results / Empty / Loading.
  - **Surface:** `Surface/Raised` + `Border/Subtle` + Shadow L, sharp.
  - **Input row:** `search` icon (`Graphic/Secondary`) › `Value` (`UI/L` Regular at M / `UI/XL` at L; `Show value`) or `Placeholder` "Search or type a command…" › an **`Esc` Tag S**. Padding `Space/16` × `Space/12` / `Space/16`. A 1 px divider below.
  - **Results slot:** preferred `.Menu/Item`, `.Menu/Heading`, `.Menu/Divider`, at the palette's size. The default content has Projects + Commands groups with icons and shortcuts; the first item in **Hover** is the highlighted result.
  - **Empty:** `search-off` icon + "No results" + a hint. **Loading:** `loader-2` (Menu's spinner) + "Searching…".
  - **Footer** (`Show footer`): keyboard hints `↑` `↓` Navigate · `↵` Select · `Esc` Close as **Informative Tags S** + `UI/XS` `Text/Secondary` labels.
  - **Verified:** 0 raw paints, all text styled, one Results slot per instance.
  - Fixed during the build: the Empty message said "zebra invoice" while the shared `Value` property showed "proj"; it's now a generic "No results".
- **2026-11-08 · Step 4: migrate + delete.**
  - **Swapped all 16 old Dialog instances** to the new `Dialog`, keeping their titles: 12 on the Dialog page's Examples frame, 1 on Foundation, 3 on EDS Overview.

    | Old | New |
    |---|---|
    | Confirm / Info | Standard (Info hides the secondary action) |
    | Danger | Alert Danger |
    | Scrollable * | Standard Overflow |

    Sizes kept; body text copied into the Body slot for non-overflow ones.
  - **Deleted:**
    - The old Dialog docs frame (`780:12379`) with `Dialog (old)` inside it.
    - The old **Examples** frame (`13653:53334`).
    - **`SearchModal`** (0 instances).

    The Dialog page now holds only the new `Dialog` set.
  - **My slip:** my first delete pass used a stale Examples ID (`13653:54597`, the Notification page's Examples frame, already deleted in that pass), so it removed nothing. The correct frame was deleted in a second pass. Nothing else was touched.
- **2026-11-08 · Eki's edits (kept):**
  - Dialog `Size` → **`Width` S / M / L**, and Drawer `Size` → **`Width` M / L** (all M content; only the width changes).
  - A tighter CommandPalette input row (12 / 8) and footer (8).
  - Flagged: `Width` S / M / L here vs `Width` Hug / Fill elsewhere. Documented in §6h.
- **2026-11-08 · Step 5: verify + docs.**
  - **CommandPalette:** added **`Show placeholder`**. Before it, the placeholder layer was always hidden, so turning `Show value` off showed nothing.
  - **Contrast:** text sits on `Surface/Raised` as in Card (titles 14.5:1 or more, secondary 5.4:1 or more); key-hint Tags are Informative Tags.
  - **Docs pages** (component frame, Specifications, Usage), each with **In context** scrim examples:
    - **Dialog:** widths; Alert neutral / danger; overflow; footer-start control; one action; on a scrim.
    - **Drawer:** End M / Start M / End L; the bottom sheet on a 390 phone with a scrim; an End drawer over a page.
    - **CommandPalette:** Results / Empty / Loading; placeholder; no footer; L; top centre on a scrim.
    - Usage covers when to use which, dismissal by purpose, the focus rules, `alertdialog`, the ⌘K combobox / listbox pattern, and RTL start / end.
  - **Repo:** Conventions **§6h Overlays** (also on the Figma Conventions page); audit 16; skill.
