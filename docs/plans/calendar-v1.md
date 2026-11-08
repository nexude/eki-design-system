# Calendar v1: plan

**Status:** signed off 2026-11-08 (Year browser kept as its own component; blank outside days; apply on click by default; markers only); steps 1–5 done, awaiting publish · **Scope:** `Calendar` (`16685:58925`), `.Calendar date number` (`776:12260`), `Year browser` (`17003:51580`) on the DateInput page (EDS Components) · **Date:** 2026-11-08
**Brief (Eki):** the calendar should work on its own as an element on pages, not only inside DateInput.

## Current state (read 2026-11-08)

| Component | Variants | Instances | Notes |
|---|---|---|---|
| `Calendar` | 1 | **0** (DateInput doesn't nest it) | 312 × 353, `Surface/Background` fill, padding 16 (raw). Header: two Tertiary M buttons ("Jan ▾", "2026 ▾") + prev / next IconButtons M. Weekdays `Label/M Medium` `Text/Secondary` (MO–SU, Monday first). 6 week rows × 7 cells. No properties. |
| `.Calendar date number` | 3: `State` Default / **Picked date** / Disabled | 42 (inside Calendar) | 40 × 40, `UI/M`; Picked = **`Surface/Brand`** fill + `Text/Inverse` (brand on selection, against §3); `Current date` = a 4 px dot; `Focus` = an **outset** rect (clipped / overlapping in a grid); no hover, pressed, range or outside-month state |
| `Year browser` | 1 | 0 | prev / next + "2026" |

Nothing outside the DateInput page uses them, so the family can be rebuilt from scratch.

## What changes when the calendar lives on pages
- It may sit **inline** (no surface, on the page background) or in a **popover** (DateInput, a date-range filter): two surfaces.
- Page uses need a **larger size**, **week numbers** (common in Finland), **range** selection (bookings, reports) and **markers** (days with events / availability).
- Month / year jumping needs real views, not two dropdown buttons.

## Decisions needed

| # | Question | Recommendation | Why |
|---|---|---|---|
| K1 | Rebuild or convert | **Rebuild from scratch** (new keys); delete the old Calendar and `.Calendar date number` at the end. **`Year browser` stays** (Eki): a pagination-like period stepper (years or months) for when a full calendar is overkill; its own pass later. | No instances in use. |
| K2 | **Public Calendar + private cell** | **`Calendar`** (public) and **`.Calendar/Day`** (private cell); the month and year pickers are views of Calendar. | One thing to find; the cell carries the states. |
| K3 | **Surface** | `Surface` = **None** (inline on a page) / **Raised** (popover: `Surface/Raised`, `Border/Input` on `Component/Stroke`, Shadow M, `Space/8` padding, like Menu). | Same component inline and in DateInput's popover. |
| K4 | **Sizes** | `Size` **M** (40 px cells, 280 wide grid) and **L** (56 px cells, 392) on `Component/Height`. | M fits a popover; L reads on a page and is touch-friendly. S (24) is too small to tap. |
| K5 | **Header** | One **title button** ("NOVEMBER 2026" + `chevron-down`, Tertiary) that switches to the month / year view, plus prev / next IconButtons (Tertiary, `chevron-left` / `chevron-right`). | One control instead of two dropdowns; the views replace `Year browser`. |
| K6 | **Views** | `View` = **Days** / **Months** (3 × 4 grid: JAN–DEC) / **Years** (3 × 4: a 12-year page). Month / year cells use the same cell look as days. | The old header dropdowns and `Year browser` become proper pickers. |
| K7 | **Day cell** (`.Calendar/Day`) | `State` Enabled / Hover / Pressed (state layer) / Disabled (`Text/Disabled`, struck through optional) × **`Selection`** None / **Selected** / **Range start** / **In range** / **Range end**; booleans **`Today`** (a 1 px `Border/Contrast` inset outline), **`Marker`** (a 4 px dot under the number), **`Focus`** (an **inset** 2 px ring). Selected = **`Surface/Inverse` + `Text/Inverse`** (neutral, like a checked checkbox); In range = `Surface/Strong` band with `Text/Primary`; range start / end = Selected with the band continuing on one side. Number `UI/S` (M) / `UI/M` (L). | Neutral selection (§3), the state layer from §4, and the inset ring that works in a dense grid. |
| K8 | **Outside-month days** | ✅ **Blank** cells (Eki) (no number) by default; the grid is always 6 rows so the height never jumps. | Cleaner, and avoids "which month is this 31" questions. Alternative: dimmed numbers in `Text/Secondary`. |
| K9 | **Weekdays and week numbers** | Weekdays `Label/XS` (M) / `Label/S` (L) Medium, `Text/Secondary`, Monday first. **`Show week numbers`** (off) adds a narrow left column (`UI/XS` / `UI/S`, `Text/Secondary`). | Finnish calendars use week numbers; off keeps the default compact. |
| K10 | **Footer** | ✅ **Apply on click is the default** (Eki); **`Show footer`** (off): Tertiary "Today" on the left, Secondary "Cancel" + Primary "Apply" on the right, for popover range pickers that apply on confirm. | Single-date pickers apply on click; ranges often need a confirm step. |
| K11 | **Selection modes** | Not a Calendar variant: designers set day cells to Selected / Range start / In range / Range end. The docs show single, range and multiple. | Keeps the Calendar matrix small (Size × Surface × View). |

**Variant counts (estimate):** `Calendar` 2 sizes × 2 surfaces × 3 views = **12**. `.Calendar/Day` 2 sizes × 4 states × 5 selections = **40** (+ an `Outside` blank variant per size).

## Out of scope
- Time pickers, multi-month layouts (two months side by side: compose two Calendars), localisation beyond Monday-first (code concern).
- DateInput stays as built (the calendar button opens a Calendar with `Surface=Raised` under the field).

## Steps (each needs a "proceed")
1. **Spike in the Playground:** `.Calendar/Day` states and selections, Calendar M / L inline and raised, the month / year views, week numbers, a range example, a marker example; Light / Dark.
2. **`.Calendar/Day`** in the library.
3. **`Calendar`** (12 variants).
4. **Delete** the old Calendar and `.Calendar date number` (listed first). `Year browser` stays.
5. **Verify + docs:** verifier, contrast, override tests; a **Calendar page** (the calendar becomes a public component with its own page); DateInput's Usage updated; Conventions, audit, skill.
6. **Eki publishes.**

## Risks
- 42 cells per Calendar variant × 12 variants is a heavy set; building it from one template variant keeps it consistent.
- In-range bands next to selected ends need the cells to touch (no gaps), so the grid has no column gap.

## Decisions (Eki, 2026-11-08)
All as recommended, with: `Year browser` kept as a separate period stepper (later pass); outside-month days blank; selection applies on click by default (footer optional, off); cells carry markers only, no text such as prices.

## Log
- **2026-11-08 · Step 1 (spike), Design System Playground, page "Calendar spike":**
  - `.Calendar/Day (spike)` (`964:4908`, 22 variants): `Size` M / L × `State` Enabled / Hover / Pressed (state layer; `Graphic/Inverse` layer on Selected) × `Selection` None / Selected / In range, plus Disabled and **Blank** per size. Booleans `Today` (1 px inset `Border/Contrast`), `Marker` (4 px dot, 8 / 12 px from the bottom), `Focus` (2 px inset `Border/Focus`); text `Day`. Square on `Component/Height`.
  - **Changed from the plan:**
    - **In range uses `Surface/ActiveOverlay`**, not `Surface/Strong`. `Surface/Strong` is near-black (#132e2a in Light), which put dark text on a dark band. The overlay is translucent, so the same band works inline (on `Surface/Background`) and raised (on `Surface/Raised`).
    - **`Range start` / `Range end` dropped from the spike.** With square, touching, sharp cells they look exactly like Selected, so `Selection` is None / Selected / In range.
  - `Calendar (spike)` (`966:8016`, 12 variants): `Size` M / L × `Surface` None / Raised × `View` Days / Months / Years; `Show week numbers` and `Show footer` (both off).
    - Header: a Tertiary title Button with `chevron-down`, plus prev / next Tertiary IconButtons, all at the calendar's size.
    - Weekdays `Label/XS` / `Label/S` Medium, `Text/Secondary`. Week-number column 24 / 32 px with an empty header cell.
    - Months and Years views: 4 rows × 3 columns, rows 68 / 94 px, so **every view is the same height** (M 280 × 320, L 392 × 440, Raised + padding). Switching views doesn't jump.
    - Raised: `Surface/Raised`, `Border/Input` on `Component/Stroke`, Shadow M, `Space/8` padding. The stroke counts in layout, so Raised is +18 (M) / +20 (L) wide.
  - Board in Light and Dark (`966:8017`, `966:9134`): popover single date, range with footer, states (min date, hover, pressed, focus), month view, year view, an L page calendar with week numbers and markers.
  - **Open:**
    - Hover on an unselected day and In range are the same grey: both are a 10 % neutral layer.
    - The title button vs separate month / year buttons.

### Spike review (Eki, 2026-11-08)
- Hover and In range sharing the same grey: **accepted**.
- **One title button** (no separate month / year buttons).
- Week-number header cell stays **empty** (no "VK" / "WK" string).
- The Selected cell stays **chunky** in the Months / Years views (Fill).
- **Eki's edits in the spike (propagated):**
  - Day numbers moved to **`Label/S Medium` (M) / `Label/M Medium` (L)**.
  - Week numbers use the weekday style (`Label/XS` / `Label/S` Medium), and **`Show week numbers` defaults to on**.
  - **Years view = a decade** (2020–2029) in **2 columns × 5 rows**; the nav labels are "Previous decade" / "Next decade".
- **Propagated by me:**
  - The Raised Days week numbers.
  - The M Years views.
  - The Months / Years views got 12 / 16 px side spacers linked to `Show week numbers`, and a fixed height. Every view is now exactly the size of the Days view with week numbers on or off: M 304 × 320, L 424 × 440 (Raised +18 / +20). Eki's L None Years had been 460 tall (the Raised height); I set it back to 440.

- **2026-11-08 · Step 2: `.Calendar/Day` in EDS Components** on a new **Calendar** page (`17509:15456`, after Button). Set `17509:15576`, 22 variants:
  - `Size` M / L × `State` Enabled / Hover / Pressed × `Selection` None / Selected / In range, plus Disabled (None) and Blank per size.
  - Properties `Day` (text), `Today`, `Marker`, `Focus`.
  - Square on `Component/Height` (Size mode set per variant). Text `Label/S Medium` / `Label/M Medium`. Selected `Surface/Inverse` + `Text/Inverse`; In range `Surface/ActiveOverlay`. State layer `Graphic/Primary` (`Graphic/Inverse` on Selected) at `Opacity/Hover` / `Opacity/Pressed`. Today 1 px inset `Border/Contrast`; Marker 4 px dot (`Graphic/Inverse` on Selected, `Text/Disabled` when disabled); Focus 2 px inset `Border/Focus` (none on Disabled).
  - Verified: no raw fills or strokes, sizes bound, text styled. Override test (Today, Marker, Focus, Day text on M / L, Selected / In range / Disabled) renders correctly.

- **2026-11-08 · Step 3: `Calendar`** (set `17512:17509`, Calendar page), 12 variants:
  - `Size` M / L × `Surface` None / Raised × `View` Days / Months / Years.
  - Booleans: **`Show week numbers` (on)**, `Show footer` (off).
  - Built from the spike with Eki's edits:
    - Header: Tertiary title Button with `chevron-down`, plus prev / next Tertiary IconButtons. Labels per view: month / year / decade.
    - Weekdays and week numbers `Label/XS` / `Label/S` Medium `Text/Secondary`.
    - Days: a 6 × 7 grid of `.Calendar/Day` (blank outside days; Today on the 8th).
    - Months: 4 × 3. Years: a decade, 5 × 2. Both use stretched cells.
    - Footer: Tertiary "Today", plus Secondary Neutral "Cancel" and Primary Brand "Apply".
    - Raised: `Surface/Raised`, `Border/Input` on `Component/Stroke`, Shadow M, `Space/8` padding.
  - **Equal size in every view:** in Months / Years the `Body` has a fixed height (272 M / 376 L) with half-width week-number spacers on each side, linked to `Show week numbers`. Sizes:

    | | Week numbers on | Week numbers off | Footer on |
    |---|---|---|---|
    | M | 304 × 320 | 280 wide | 368 tall |
    | L | 424 × 440 | 392 wide | 504 tall |

    Raised adds 18 / 20 px. The footer adds the same height in every view. (A first version fixed the whole component's height, which would have squashed Months / Years when the footer was on; fixed before moving on.)
  - Verified:
    - No raw fills or strokes; every text is styled.
    - Overrides on day cells (Selected, In range) survive switching Surface and Size.
    - The week-number and footer toggles resize every view consistently.
    - Switching View drops cell overrides. Expected: the cells are different layers.
- **2026-11-08 · Today bold (Eki):** the today label should be bold, so on `.Calendar/Day` the `Today` boolean became a **`Today` = False / True variant axis**, matching ListItem's `Selected` axis.
  - True variants: `Label/S Bold` (M) / `Label/M Bold` (L), with the 1 px `Border/Contrast` outline always on.
  - 20 True variants were cloned from the non-Blank variants, so the set now has **42**. The `Day`, `Marker` and `Focus` links were re-made on the clones.
  - The today cells in all 12 Calendar variants (8, NOV, 2026) were set to `Today=True`; their text overrides survived.
- **2026-11-08 · Step 4: deleted** the old `Calendar` (`16685:58925`, 0 live instances) and `.Calendar date number` (`776:12260`), re-checked right before deleting.
  - `.Calendar date number`'s 42 instances were all inside the old Calendar, so 0 were left once it was gone.
  - **`Year browser` (`17003:51580`) kept.** It's now the only item in the DateInput page's "Calendar parts" frame (`17474:20284`). The frame's header text still describes the calendar; it gets renamed and re-described in step 5.
- **2026-11-08 · Title icons (Eki):** the title button has **no chevron**. Instead it shows a **start icon for the current view**: `calendar-week` (Days), `calendar-month` (Months), `calendar-time` (Years). Eki set this on the M None variants; I propagated it to the other 9.
  - Also found: **`Show week numbers` now defaults to off** (Eki's change in the library). Kept as the design. Default sizes are now M 280 × 320 and L 392 × 440, and every view still matches.
- **2026-11-08 · Step 5: verify + docs.**
  - **Token fix:** the In range band was `Surface/ActiveOverlay`, which Conventions §3 lists as **retired** (my miss in step 1). It's now a `Range` layer: `Graphic/Primary` at `Opacity/Pressed` (12 %), the state-layer recipe on current tokens. A side effect: the band (12 %) is now a little darker than hover (8 %), so the two are no longer identical. Both sets now use 0 retired tokens.
  - **Contrast:**

    | Pair | Result |
    |---|---|
    | Day numbers on Background / Raised | 14.5–19.8:1 |
    | Text on the in-range band | 10.0–15.1:1 |
    | Selected | 21:1 |
    | Weekdays / week numbers (`Text/Secondary`) | 4.8–6.9:1 |
    | Disabled numbers (exempt) | 4.9–6.8:1 |
    | Today outline | 14.5:1 or more |
    | Focus ring | 4.2–6.9:1 |

    - **Weak spot:** the band against its background is only 1.3–1.45:1, below 3:1 for non-text. A range is still readable through the Selected ends (21:1) and `aria-selected`, and the band is extra. Noted for Eki.
  - **Calendar page** (`17509:15456`), cloned from the ListItem page template:
    - Component frame `17516:17352`: header, both sets; the Calendar set is re-laid out with views as columns and Size / Surface as rows.
    - Specifications `17516:18255`: Views, Selection (single, range, multiple, min date), Options (week numbers, markers, footer), Day cell (10 states), Size.
    - Usage `17516:21047`: when to use, anatomy and size, selection and states, in code.
  - **DateInput page:**
    - The Usage line now names `Calendar` (Surface Raised, same Size).
    - The "Calendar parts" frame is renamed **Year browser**, with a draft description.
  - **Repo and Figma Conventions page:** §6 (DateInput row), a new §6c Calendar (Figma section after 6b), migration notes; the audit (item 12b); the skill.
