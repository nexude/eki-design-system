# Pagination v1 (with Year browser): plan

**Status:** signed off 2026-11-08 (icon-only arrows; Calendar-style square cells; Year browser = Compact; page size included now); steps 1–5 done, awaiting publish · **Scope:** `Pagination` (`13238:147242`) and `.Pagination number` (`13238:147195`) on the Pagination page; `Year browser` (`17003:51580`) on the DateInput page (EDS Components) · **Date:** 2026-11-08
**Brief (Eki):** rework Pagination together with the Year browser. The Year browser should just be a variant of Pagination. Model it on Astryx's Pagination.

## Current state (read 2026-11-08)

| Component | Variants | Instances | Notes |
|---|---|---|---|
| `Pagination` | 2: `Size` **Desktop / Mobile** (banned axis, §2) | 2, both on its own page | Desktop: Button "PREVIOUS" + 10 page numbers + Button "NEXT" (752 × 48). Mobile: 6 numbers on one row, buttons on a second row. Dead `Show 2nd row` boolean, gap 60 / 1 px (audit Phase 6). No ellipsis, no page count, no truncation. |
| `.Pagination number` | 7: `State` Enabled / Hover / **Active** / Disabled × `Type` Unselected / Selected | 39, all inside Pagination and its docs | 48 × 48 **circle** (`Component/Radius`). Selected = **`Surface/Brand`** (brand on selection, against §3). Hover / Active = **`Surface/BrandHover` / `BrandActive`** (retired). Hover on unselected = an underline. `Font/Body` / raw `Text/Size/*` instead of text styles. |
| `Year browser` | 1 | 0 | prev / next IconButtons + "2026", 343 wide, text centred. Draft since Calendar v1. |

Nothing outside the Pagination page uses them, so everything can be rebuilt from scratch.

## Astryx Pagination (`@astryxdesign/core` 0.7.11, spec approved 2026-10-31)

- **One component, a `variant` for what sits between Previous and Next:**

  | `variant` | What sits between Previous and Next | Example |
  |---|---|---|
  | `pages` (default) | numbered page buttons with ellipses | `1 2 3 4 5 … 10` |
  | `count` | the item range | "21–30 of 100" |
  | `compact` | the page count | "Page 3 of 10" (+ optional first / last) |
  | `dots` | dots (a radio group) | |
  | `input` | an editable page | "Page [3] / 10" (+ first / last on by default) |
  | `none` | nothing | |

- **Data:** `totalItems`, `totalPages` or `hasMore` (cursor paging with no known total).
- **Controls:** previous / next are icon-only chevron buttons with labels and tooltips; `step` moves more than one page per press. An optional **page-size selector** ("Items per page") resets to page 1.
- **Truncation:** `siblingCount` = 1 → at most 7 slots. Near an end: `1 2 3 4 5 … 10`. In the middle: `1 … 4 5 6 … 10`.
- **Behaviour:** sizes `sm` / `md`. Wraps onto more lines when space runs out. Inside a `nav` landmark; announces "Page X of Y" on change; the current page has `aria-current="page"`.
- **What we copy:** one component with a type axis; icon-only previous / next; the 7-slot truncation; the readouts; the input type; the page-size option; the a11y contract.
- **What we skip:** Astryx's 8 px dots without a touch target (their own spec flags this), and its native-disabled focus loss.

## The Year browser is Compact

A period stepper ("‹ 2026 ›", "‹ November 2026 ›", "‹ Week 46 ›") has exactly Compact's anatomy: previous / next around a readout. In Astryx terms it's `compact` with a free readout, and `hasMore`-style unbounded paging. So:
- **No separate component or type.** `Type=Compact` takes an editable `Readout` text ("Page 3 of 10", "2026", "November 2026").
- Add **`Width` Hug / Fill** (as on SegmentedControl). Fill puts the arrows at the edges with the readout centred, like today's Year browser in a card or panel header.
- In code, the readout gets a min-width for its longest value, so the arrows don't jump between "May" and "September".

## Decisions needed

| # | Question | Recommendation | Why |
|---|---|---|---|
| P1 | Rebuild or convert | **Rebuild from scratch** (new keys). At the end, delete `Pagination`, `.Pagination number`, `Year browser`, and the old Examples / Subcomponents docs. | No uses outside its own page; every axis changes. |
| P2 | Parts | Public **`Pagination`**, a private **`.Pagination/Page`** (number cell), and dots built into the Dots type. | Same split as Calendar / `.Calendar/Day`. |
| P3 | **Type axis** | **`Type`** = **Pages** / **Count** / **Compact** / **Input** / **Dots**. Astryx's `none` is left out: arrows with nothing between them give no context (use Compact). Named `Type`, not `Variant`, because §2 reserves `Variant` for emphasis (Primary / Secondary / Tertiary). | Astryx's model; Compact covers the Year browser. |
| P4 | **Previous / next** | **Icon-only IconButtons** (Tertiary Neutral, `chevron-left` / `chevron-right`, labels "Previous page" / "Next page"), as in Astryx. The old "PREVIOUS / NEXT" text buttons go. | Compact, the same as Calendar's header, and readable for period steppers too. Alternative: text buttons on Pages only. |
| P5 | **First / last** | **`Show first / last`** (`chevrons-left` / `chevrons-right` or the pipe variants, whichever the icon set has): off on Compact, on on Input, absent elsewhere. | Astryx defaults. |
| P6 | **Page cell** (`.Pagination/Page`) | **Square, sharp, on `Component/Height`**, number `Label/S` / `M Medium`. `State` Enabled / Hover / Pressed / Disabled (state layer) × **`Selected`** False / True. **Selected = `Surface/Inverse` + `Text/Inverse`** (neutral, not brand). `Focus` = inset ring. Plus a non-interactive **`State=Ellipsis`** ("…", `Text/Secondary`). | The same look as Calendar's day cell. Fixes brand-on-selection, the retired tokens, and the hover underline. The circle goes, because EDS is sharp everywhere else. |
| P7 | **Pages count and truncation** | The Pages type holds the cells in a **`Pages` slot** (as Menu's `Items`): default `1 … 4 [5] 6 … 10` (7 slots, `siblingCount` 1). Designers add or remove cells and set any cell to Ellipsis. | Matches what code renders (at most 7 slots). The slot covers 3 pages as easily as 300. |
| P8 | **Readouts** | Count: "21–30 of 100". Compact: "Page 3 of 10" (or "2026"). Both in **`UI/S` / `UI/M`** `Text/Primary`, from a **`Readout`** text property. | Astryx's readouts, EDS text styles. |
| P9 | **Input type** | A visual "PAGE" label (`Label/S` / `M Medium`), a small **built-in input** (the §6 `Input` part: `Border/Input`, `Component/Stroke`, 56 / 72 wide, centred value, `Focus` ring), and "/ 10". First / last on. No nested NumberInput: its steppers and field parts would be noise here. | Astryx's input type in EDS's field look. |
| P10 | **Dots type** | Dots in a **`Dots` slot** (default 5) of a private **`.Pagination/Dot`** (Size × Selected, `Focus`). **8 / 10 px dots inside a 24 / 32 px touch target** (fixing Astryx's gap). The current dot is filled `Graphic/Primary`; the others are **hollow 1.5 px `Graphic/Secondary` rings**, so they differ by shape, not only by colour (`Border/Strong` turned out near-black in the spike). Previous / next stay. | Carousels and onboarding. |
| P11 | **Page size** | **`Show page size`** (off) on **Pages** and **Count**: "ITEMS PER PAGE" + a Select (Size matched) at the start. | Tables need it; off keeps the default clean. |
| P12 | **Size** | `Size` **M** (40) / **L** (56), set as Size modes. No S: 24 px page cells are too small to tap. The old Desktop / Mobile axis goes. On narrow screens use Compact, or let it wrap. | §2 bans Desktop / Mobile; same sizes as Calendar. |
| P13 | **Width** | **`Width`** Hug / Fill on every type. Fill = previous at the start, next at the end, the middle centred. | Covers the Year browser layout and full-width table footers. |
| P14 | **Disabled** | No component-level state. Boundary arrows use the IconButton's own Disabled state (designers set it on the nested instance). In code, boundary and disabled controls **stay focusable with `aria-disabled`** (avoiding Astryx's focus-loss gap). | Keeps the matrix small. |

**Variant counts (estimate):**
- `Pagination`: 5 types × 2 sizes × 2 widths = **20**.
- `.Pagination/Page`: 2 sizes × (3 states × 2 Selected + Disabled + Ellipsis) = **16**.

## Out of scope
- Infinite scroll and "Load more" (a Button, not Pagination).
- Table integration (the Table pass uses Pagination with Type Count or Pages + page size).
- Localisation of readouts (code).

## Steps (each needs a "proceed")
1. **Spike in the Playground:** `.Pagination/Page` states; every Type at M / L; Width Fill; Compact as a year stepper ("2026") and a month stepper ("November 2026"); page size on; Light / Dark.
2. **`.Pagination/Page`** in the library.
3. **`Pagination`** (20 variants) on the Pagination page.
4. **Delete** the old `Pagination`, `.Pagination number`, `Year browser` and their old docs frames (listed first; check instances).
5. **Verify + docs:** verifier, contrast, override tests. Rebuild the Pagination page (component frame, Specifications, Usage); DateInput page and Calendar Usage point to Pagination Compact for period stepping; Conventions, audit (Pagination in Phase 6 → done), skill.
6. **Eki publishes.**

## Risks
- Slots (Pages, Dots) need the instance-slot handling from Menu (append through `slot.children`). Building from one template keeps the variants consistent.
- Width Fill + a slot: the middle group has to hug while the row fills. Check this in the spike.

## Decisions (Eki, 2026-11-08)
- Arrows icon-only.
- Page cells in the Calendar style.
- Year browser = Compact.
- **Page size included now.**
- Everything else as recommended.

## Log
- **2026-11-08 · Step 1 (spike)** in the Playground, page "Pagination spike":
  - `.Pagination/Page (spike)` (`972:4848`, 16 variants). `Size` M / L × `State` Enabled / Hover / Pressed × `Selected`, plus Disabled and **Ellipsis**.
    - Hugs with a min width of `Component/Height` and `Space/8` side padding, so "100" or "1000" fit.
    - Number `Label/S` / `M Medium`. Selected `Surface/Inverse` + `Text/Inverse`. State layer (`Graphic/Inverse` on Selected). Inset `Focus`. Ellipsis "…" in `Text/Secondary`, not interactive.
  - `.Pagination/Dot (spike)` (`972:4861`, 4 variants): hollow / filled, explained in P10 above.
  - `Pagination (spike)` (`974:7385`, 20 variants): `Type` Pages / Count / Compact / Input / Dots × `Size` M / L × `Width` Hug / Fill.
    - Fill widths are 640 (M) / 800 (L); the middle part stretches and centres.
    - Previous / next and first / last (`chevrons-left` / `-right`) are IconButton Tertiary Neutral, at the pagination's size.
    - Page size: an "ITEMS PER PAGE" label (`Label/S` / `M Medium`) and a Select (96 / 120, no label, value 10), with `Space/16` before the arrows.
    - Readouts `UI/S` / `UI/M`.
    - Input: "PAGE" label, a 56 / 72 bordered box (`Surface/Raised`, `Border/Input` on `Component/Stroke`, outset `Focus input` ring) and "/ 10".
    - Properties: `Show page size`, `Show first / last` (both off), and the texts `Range`, `Readout`, `Page`, `Total`.
    - Figma shows each property only on the variants that use it.
  - Board in Light / Dark (9 examples): page 5 of 10; first page with Previous disabled; table footer (Count + page size, Fill); year stepper (Compact Fill 320, "2026"); month stepper ("November 2026"); Compact and Input with first / last; Dots; L Pages + page size, Fill.
  - **Open:**
    - **Fill with page size:** the arrows spread to the edges, so in a table footer Previous and Next end up far apart.
    - **`Show first / last` defaults off on Input too:** one boolean can't have a different default per variant (Astryx has it on for Input).
    - Slots (Pages, Dots) aren't in the spike yet; they get built and tested in steps 2 and 3.
- **2026-11-08 · Spike review (Eki):** all as recommended:
  - **Fill keeps the arrows at the edges.** Table footers use Hug, right-aligned in the footer row.
  - **`Show first / last` off by default everywhere.** The docs say to turn it on for Input.
  - **Ellipsis stays a cell state.**
- **2026-11-08 · Step 2: `.Pagination/Page`** (`17522:16147`, 16 variants) and **`.Pagination/Dot`** (`17522:16160`, 4 variants) built on the Pagination page, matching the spike.
  - The old sets are renamed **`Pagination (old)`** and **`.Pagination number (old)`**, to keep names unique until step 4.
- **2026-11-08 · Step 3: `Pagination`** (`17523:17860`), 20 variants:
  - `Type` Pages / Count / Compact / Input / Dots × `Size` M / L × `Width` Hug / Fill.
  - Booleans `Show page size` and `Show first / last`; texts `Range`, `Readout`, `Page`, `Total`; `Focus input`.
  - **Slots:** `Pages` (preferred `.Pagination/Page`) and `Dots` (preferred `.Pagination/Dot`). They're frames in the main component and SLOT nodes in instances. With Fill, the slot stretches and centres.
  - Uses the local IconButton and Select.
  - **Verified:**
    - 0 raw or retired paints and 0 unstyled texts across all three sets.
    - Slot editing works: a 3-page pagination (`1 2 3`) built in an instance.
    - Toggling page size, first / last and focus works.
    - A Fill year stepper resized to 320 works.
  - **Known:** slot contents keep their own Size. Switching the Pagination to L leaves the page cells or dots at M, so set the cells' Size too (same as Menu items; this goes in Usage).
- **2026-11-08 · Step 4: deleted.**
  - Re-checked right before deleting: `Pagination (old)` (2 instances), `.Pagination number (old)` (39) and `Year browser` (0). Every instance was inside the old docs frames; none were anywhere else.
  - Removed the old Pagination page frames (Pagination, Examples, Specifications, Subcomponents) with the old sets inside them, and the **Year browser** frame on the DateInput page.
  - The Pagination page now holds only the three new sets; the DateInput page is back to DateInput / Specifications / Usage.
- **2026-11-08 · Step 5: verify + docs.**
  - **Contrast:**

    | Pair | Result |
    |---|---|
    | Page numbers and readouts | 14.5–19.8:1 |
    | Ellipsis and hollow dots (`Text` / `Graphic/Secondary`) | 4.8–6.9:1 (above 3:1 for non-text) |
    | Current page / current dot | 14.5:1 or more |

    - The page-input box border is `Border/Input`: the known 2.97:1 on Light Background, as on every input.
  - **Pagination page** rebuilt from the ListItem template:
    - Component frame `17526:15744`: the cell and dot sets in a row, then the 20-variant set.
    - Specifications `17526:17042`: Types; Period stepper (year Fill 320, month, week); Options (page size, first / last, first page, few pages via the slot, Fill); Page cell and dot (10 states); Size.
    - Usage `17526:18153`: when to use each type, anatomy, Fill vs Hug, setting cell Size, states, the a11y contract.
  - **Cross-links:** Calendar Usage now points to Pagination Compact for period stepping.
  - **Figma Conventions page:** new section **6d · Pagination**; the migration note says the Year browser is now Pagination Compact.
  - **Repo:** Conventions §6d + migration note; audit 12c (and Phase 6 Pagination ticked off); skill.
