# Handover: redesign Second Brain with EDS

**Written:** 2026-11-11, at the end of the code PRD, hover model and input status work.
**For:** a new session that redesigns Second Brain's UI using the Eki Design System.
**Read first:** `docs/plans/code-prd-handover.md` §1 (who Eki is, the workflow, the hard rules) and §5 (Figma Plugin API pitfalls). They apply unchanged and aren't repeated here.

---

## 1. The job, and what's not decided

Redesign Second Brain so it's built from EDS: EDS components, tokens, type, interaction model and look, replacing the app's own design language ("The Instrument Panel" in its `DESIGN.md`).

**Ask Eki before anything else; these are open:**
1. **Where:** in Figma (UI Specs has an empty page called **"Claude redesign"**, which suggests this) or straight in code. My reading: Figma first, because the EDS code library doesn't exist yet and no code is written before the PRD (`docs/plans/code-prd-v1.md`) is signed off.
2. **How far:** a faithful re-skin of today's screens on EDS, or a rethink of layouts and flows too.
3. **Scope and order:** which views first (dashboard, journal, page editor, library, projects, settings, mobile).
4. **What to keep from today's identity:** "The Instrument Panel" north star, dark-first, the condensed uppercase legends, the 40 px rhythm. Some of it already matches EDS; some of it conflicts (below).
5. **Light mode:** EDS has Light and Dark; the app is dark only (light is its issue #60).

Then follow the workflow: inspect, plan in `docs/plans/second-brain-redesign-v1.md` with a decision table, Eki decides, spike, build step by step with a "proceed" for each.

## 2. Repos and files

| What | Where |
|---|---|
| This repo | `nexude/eki-design-system`. Conventions, skill draft, audit, plans. This handover and the plans below live on branch `claude/nifty-pasteur-q2taok` until it's merged |
| The app | `nexude/second-brain`: SvelteKit 2, Svelte 5, plain CSS, in daily use. Read its `DESIGN.md`, `PRODUCT.md`, `docs/decisions.md` and `docs/features.md` |
| EDS Foundations | `gkmwNoERrsL3z1OEGu7mY6` |
| EDS Components | `iJg1kse3qPPqQuzszoG7Qf` |
| EDS Icons | `Xn63fyX82s9iLM0vKOFLiG` (full Tabler set by name) |
| Playground (spikes) | `P3tJzfMttPWdnjek2lki6Y9x`. Leave the existing spike pages alone |
| **UI Specs** (Second Brain's designs) | `AvZzdjGKcv8ebU8GrkziNk` |

**UI Specs today (2026-11-11):**
- **Ready for Development:** two sections, Desktop and Mobile: the current shipped designs.
- **Work in Progress:** Library, Journal, Projects.
- **Claude redesign:** empty.
- **Benchmarks:** reference shots (Claude Code, "Vibe Design", Notion).
- **Components:** one section of local components.
- **Archive:** old dashboard, journal, shopping, library frames.

The file mixes libraries. The most used library instances are `.Table.Cell` (160), Tag (150), Button (143), Checkbox (67), Accordion (38), `.Menu item` (32), `Section card` (29), `Selection tile` (24), `.Productivity tab` (24), `.Card header` (14). Names like `.Menu item`, `Section card`, `Selection tile` and `.Productivity tab` aren't current EDS names (EDS has `.Menu/Item`, Card, Tag). **Check which library each comes from** before planning swaps.

## 3. What's decided that the redesign must follow

From `docs/plans/code-prd-v1.md` (§7, §7b):
- **Second Brain adopts the EDS look** (D13c). Its `DESIGN.md` gets rewritten to match. Notably **selection is neutral** in EDS (`Border/Contrast` / `Surface/Inverse`), where the app uses teal ("The Signal Rule"). BrandTeal stays for interactive things.
- **Breakpoints:** Phone 0 / Tablet 600 / Laptop 1024 / Wide 2400. The app's mobile cut moves from 640 to 600 (D4e).
- **No Size XL** anywhere (being removed: `docs/plans/size-xl-removal-v1.md`). Sizes are S / M / L.
- **Instrument brand only** (IBM Plex Sans, Sans Condensed, Mono; Doto for hero). The app already uses Plex.
- **v1 code components** (D12, the redesign should lean on these): Icon, Button, IconButton, Checkbox, RadioButton, TextField, Tag, Menu (with Select), Notification (inline and toast), Dialog, Tooltip. ListItem as a stretch. Toggle exists in Figma but the app doesn't use one.
- **App-specific pieces stay in the app,** not in EDS: the editor, SortableList, SectionCard / widgets, Year in pixels, the sidebar view grid. Design them from EDS tokens.

From the Figma work done 2026-11-10 / 11 (Conventions §2, §4, §6):
- **Hover:** one rule. Hover moves towards the content colour: a state layer (`Opacity/Hover` 8 %, `Opacity/Pressed` 12 %) on anything with a fill or area, checked and selected controls included; a border change (`Border/Input` → `Border/Strong`) on outlined entry controls at rest. Touch: no hover, pressed only. The app's 5 % white overlay and teal colour swaps go away.
- **Focus:** the two-tone ring (`Border/Focus` rose + `Border/FocusHalo`), keyboard only. The app already uses the rose.
- **Inputs:** `Invalid` (False / True: red border + Danger message) and a `Success` boolean (message only). Code prop names are still open with Eki (`error` vs `isInvalid` + `errorMessage`).
- **Motion:** the `Motion` collection and patterns in Conventions §4.

## 4. Second Brain today (inspected 2026-11-10)

- 91 Svelte components, about 15k lines, all hand-rolled. Shared: Menu (+ SelectMenu, OverflowMenu, ContextMenu), Checkbox, Radio, TextField, PropertyField, DateField (native date input), 4 chip components, SectionCard, SortableList, SearchModal, 2 toasts.
- Buttons are a `.btn` class (22 uses) plus 84 raw `<button>`s. 6 native `confirm()` and 1 `prompt()` (no Dialog). 50 `title=` tooltips (no Tooltip).
- **Layout:** 240 px sidebar (a 6 × 2 grid of 40 px view cells over sections), 80 px header, a 720 px writing column with 64 px gutters, dashboard cards in two columns from 1024 px with 24 px gaps, a 56 px floating bottom bar on mobile.
- **Tokens:** 90 custom properties in `src/app.css`, named after the old UI Specs variables (`--surface-primary` …), dark values only. A test bans literal colours, px font sizes and px radii outside `app.css`.

**Known gaps between the app and EDS** (to decide in the plan, not to fix silently):

| App | EDS |
|---|---|
| Teal = selected (chips, sidebar) | Neutral selection |
| Square everything, 6 px radius on list rows, pills on table tags | `Component/Radius` 0; Brand radius tokens 0 in Instrument |
| Property field: a 56 px black box with a 2 px teal border | TextField anatomy (§6), `Border/Input` 1 px at M |
| Year in pixels uses its own diverging colours | EDS has `Graph/Diverging/*` (Above3 … Below3), close but not identical |
| `--text-on-brand` white on teal | No such token in EDS; check contrast of `Text/Inverse` on `Surface/Brand` |
| 640 px mobile cut | 600 |

## 5. Deferred: layout tokens (handover item D)

Container and Layout tokens were meant to be derived from Second Brain's real layouts, and Eki parked that for this redesign. **While redesigning, record every layout value you settle on** (page padding per breakpoint, max widths, the writing column, sidebar and panel widths, gaps between panels and sections) in the plan. Those become the input for item D afterwards. Don't create new Foundations tokens as part of the redesign without a separate plan.

## 6. Open items elsewhere (not this session's job)

- Eki publishes EDS Components and Foundations (hover model, input status) and deletes `Surface/SelectedHover`.
- Size XL removal: `docs/plans/size-xl-removal-v1.md`, waiting for "proceed".
- Code prop names for input validation.
- The rest of the code PRD decisions (`docs/plans/code-prd-v1.md` §7).

## 7. Figma pitfalls learned in this round (add to §5 of the code PRD handover)

- `figma.saveVersionHistoryAsync` isn't supported through the MCP: there are no named restore points; tell Eki to add one by hand before a destructive step.
- An imported collection can appear under two ID spellings (one with a `/12:1` suffix). Count modes by collection **name** and mode **name**, not by ID.
- After deleting variants, the set keeps the empty grid rows (close them up), and the first child becomes the default variant (set it deliberately).
- Select's open variants draw their menu outside the variant's bounds: size the set from its descendants, or the menu is clipped.
- Cloning an exposed nested instance into another variant works; set `isExposedInstance = true` and bind `componentPropertyReferences.visible` on the clone.
