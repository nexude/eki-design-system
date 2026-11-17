# Scrollbar (Figma check + code), v1

**Status:** Built, 2026-11-17. On `feat/scrollbar`. Eki: "Plan the scrollbar next", then "Proceed" (all as recommended, F1 `Border/Input`). No PR yet.

**Goal:** EDS scrollbars in `@nexude/eds` 0.7.0 (still unreleased): one stylesheet that gives native scrollbars the Figma look, used by EDS's own scrolling parts and available to apps for any scrolling area, the page included. Second Brain can then drop its own scrollbar CSS.

## 1. What I inspected

- **Figma, read live** (EDS Components, Scrollbar page).
  - **`Scrollbar`** (`16934:61397`): a single component, not a set, vertical only. Property `Hover` (boolean). No description, and the page has no `Status:` line (it's tagged Beta).
  - Anatomy: a 16 wide track with `Space/4` padding all round › **Bar** (the thumb), 8 wide, `Radius/Minimal` corners, filled **`Surface/Raised`**. Hover adds a state layer over the whole track: `Graphic/Primary` at `Opacity/Hover`. Two hidden vectors, `Up` and `Down` (arrow buttons).
  - Page text: the scrollbar appears when hovering over content that can scroll; the hover state appears when hovering over the bar; scrollable content should keep room for the scrollbar so the container's width doesn't change.
  - Used in 3 places, all Dialog `Overflow=True` variants.
- **Code:** no scrollbar styling. EDS's own scrolling parts: the overlay body (Dialog, Drawer), the CommandPalette results and Menu (and Select's list, which is a Menu).
- **Second Brain** (`src/app.css`): every element gets `scrollbar-color: Border/Brand transparent`, and `::-webkit-scrollbar` draws an 8 px pill thumb in `Border/Brand` ("Figma draws an 8px brand-teal handle"). Because the standard `scrollbar-color` is set too, Chrome ignores the `::-webkit-` rules and shows its own thin scrollbar.
- **Open issues:** none for the scrollbar (D14 gate clear).

## 2. Figma; each change needs its own "proceed"

| # | Found | Fix | Why |
|---|---|---|---|
| F1 | **The thumb is `Surface/Raised`**, the same colour as Dialog's surface, so it can't be seen on a Dialog and barely on the page | **`Border/Input`** for the thumb; the hover state layer stays. **Your call:** `Border/Brand`, as Second Brain draws it now | `Border/Input` is the non-text 3:1 colour fields use, neutral on both surfaces. Brand would make every scrollbar a brand accent |
| F2 | **Hidden `Up` / `Down` arrows** | Delete them | No EDS scrollbar has arrow buttons; they're HDS leftovers |
| F3 | **Vertical only**, and `Hover` is a boolean | Make it a set: `Orientation` Vertical / Horizontal × `State` Enabled / Hover (Horizontal: 16 tall, the thumb 8 tall) | Wide tables, Tabs and the Second Brain board scroll sideways; States are variants everywhere else (Conventions §4) |
| F4 | **No description or `Status:`** | Description with the rules from the page text and a Code line; a `Status:` line on the page | Same as the other components |

## 3. Code decisions

| # | Question | Recommendation | Why |
|---|---|---|---|
| C1 | Custom or native | **Style the browser's own scrollbars with CSS.** No JavaScript scroller, no component | Native scrolling keeps momentum, keyboard and screen-reader behaviour for free; a JS scroller would be a dependency or a lot of owned code (PRD: native first) |
| C2 | Browsers | Chromium and Safari: `::-webkit-scrollbar` draws Figma's exact 16 track, 8 thumb and 4 inset. Firefox can't size them, so it gets `scrollbar-width: thin` and `scrollbar-color` (thumb, transparent track), set only where `::-webkit-scrollbar` isn't supported | Chrome ignores the `::-webkit-` rules once the standard properties are set (Second Brain's case), so the two must not meet |
| C3 | Where | **`scrollbar.css` with an `.eds-scroll` class** for any scrolling element. EDS's own scrolling parts use it (overlay body, CommandPalette results, Menu). Apps add it to their own scroll areas, and to `<html>` for the page's scrollbar | Opt-in keeps EDS from restyling every scrollbar in an app; one class covers the page too |
| C4 | When it shows | As Figma: the thumb is transparent until the scroll area is **hovered**, or **holds focus** (so keyboard users see where they are). Touch screens keep the system's own scrollbars | Figma's page text. Focus-within covers keyboard scrolling, which hover alone would miss |
| C5 | Room for it | `scrollbar-gutter: stable` on `.eds-scroll`, so content doesn't shift when the thumb appears or content starts to overflow | Figma's page text: keep room for the scrollbar. Where the system draws overlay scrollbars (macOS default), it takes no room anyway |
| C6 | States | Hovering the scrollbar shows the state layer over the whole track (`Graphic/Primary` at `Opacity/Hover`); dragging the thumb shows `Opacity/Pressed`. The thumb colour stays (F1) | Figma's Hover; Pressed follows the state-layer rules (§4) |
| C7 | Details | No arrow buttons (F2); a transparent corner where two scrollbars meet; horizontal scrollbars mirror the vertical ones (F3) | — |
| C8 | Forced colours | In Windows High Contrast, EDS steps aside and the system draws its scrollbars | Custom colours there can disappear |

## 4. Docs and tests

- **Docs:** README (a short "Scrollbars" note: add `.eds-scroll`); Conventions: a Scrollbar section (anatomy, when it shows, the class); skill draft; the code PRD log.
- **Unit:** none (CSS only).
- **E2e (Playwright, Chromium), light and dark:** a demo page `/scrollbar` with a vertical list, a horizontal strip, both, a TextArea, and the page itself opted in.
  - The scrollbar is 16 wide (or tall) on an `.eds-scroll` area and unchanged elsewhere; the content width doesn't change when it overflows (the gutter).
  - The thumb is transparent at rest, `Border/Input` (F1) on hover and with focus inside, 8 wide with 4 around it.
  - Overlays: Dialog, Drawer, Menu and the CommandPalette results scroll with it.
  - Screenshots at rest and on hover.

## 5. Order

1. Figma F1–F4, each after its "proceed".
2. `scrollbar.css`, `.eds-scroll` in the overlay body, the CommandPalette results and Menu; the demo page and tests.
3. Gates and docs. Still 0.7.0. No PR until Eki asks.

## 6. Log

- **2026-11-17:** plan written. Overlays merged (#53). Figma read: `Scrollbar` (one component, used in Dialog's Overflow variants); found F1–F4. Second Brain: its own brand-teal scrollbars, which Chrome doesn't draw.
- **2026-11-17, Figma (EDS Components, `Scrollbar` now the set `17842:16107`):**
  - **F1:** the thumb is `Border/Input`.
  - **F2:** the hidden `Up` / `Down` arrows are gone.
  - **F3:** `Orientation` Vertical / Horizontal × `State` Enabled / Hover (the `Hover` boolean removed); Dialog's three instances stay on Vertical / Enabled (the original component).
  - **F4:** a description with `Status: Beta`, the rules and a Code line.
  - **For Eki:** publish EDS Components.
- **2026-11-17, code:** `scrollbar.css` (`.eds-scroll`), on the overlay body (Dialog, Drawer), the CommandPalette results, Menu and Select's list; `/scrollbar`.
  - **Found while building:**
    - A sideways-only area kept an empty 16 px column at its side (browsers keep the gutter on any scrolling box), so `data-scroll="x"` turns the gutter off there.
    - EDS's own scrolling parts keep no extra room: an overlay body's 24 px padding already holds the scrollbar (Figma draws it there); a reserved gutter would make the right inset 40.
    - Headless Chromium hides scrollbars from screenshots; the scrollbar spec turns that off to read the pixels.
    - Dialog's page screenshot flipped by 1 px between runs: the centred dialog starts on a fractional pixel, so its footer buttons round to either row. That screenshot now allows 400 differing pixels; sizes are checked exactly elsewhere.
  - **Motion (Eki, after the build):** "a small delay on the hover effect of the scroll bar, so quickly crossing it doesn't flash the effect", ease-in for it, ease-out for the handle with no delay.
    - Browsers don't animate the scrollbar's parts (transitions and keyframes on `::-webkit-scrollbar*` do nothing) and switch its `:hover` instantly. The thumb fades through a registered custom property on the element (Medium, `Easing/Enter`).
    - The track can't be delayed in CSS, so (Eki: "Small JS helper") a `scrollbar` action watches whether the pointer is over the scrollbar and sets `data-scrollbar` = `hover` after 150 ms (`SCROLLBAR_HOVER_DELAY`), `pressed` at once on a press, `rest` otherwise; a registered `--eds-scroll-track` fades Medium, `Easing/Exit` (ease-in). EDS's overlays, Menu and Select's list use it; without it the hover stays instant. Firefox's track colour follows it too.
    - Checked: a 40 ms cross never tints; resting on it, nothing until ~150 ms, then the tint eases in, full by ~400 ms; Pressed at once.
    - **Revised (Eki):** fade in with `Easing/Enter` and out with `Easing/Exit`, the thumb and the track alike; the track's delay 200 ms. Each state sets its own easing (`--eds-scroll-thumb-easing`, `--eds-scroll-track-easing`), as a transition takes the timing of the state it goes to. Checked: the thumb 69 % in at 60 ms, 90 % left at 50 ms out; the track nothing until 200 ms, then a quick start in and a slow start out.
  - **Checked in the browser (Playwright, Chromium, light / dark):** 16 wide and tall; room kept when nothing overflows, none at the side of a strip; the system's scrollbar without the class; the thumb transparent at rest, `Border/Input` on hover and with focus inside, 4 from the ends; the track's Hover and Pressed state layers; Dialog's long body scrolls with it and keeps no gutter.
