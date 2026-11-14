# Second Brain redesign on EDS: v1 plan (wave 1: shell + dashboard)

**Status:** every Second Brain view is drawn (waves 1–4, 2026-11-12; §5b–§5d). Waiting for Eki's review; next would be DESIGN.md (D13c) and the code work once the code PRD is signed off.
**Started:** 2026-11-11.
**Inputs:** `docs/plans/second-brain-redesign-handover.md` and `docs/plans/code-prd-handover.md` §1 and §5. Both are on branch `claude/nifty-pasteur-q2taok` (11 commits ahead of main, not merged yet). This plan is on `claude/gallant-lamport-dhc7o5`, which branches from main.
**Where the work happens:** UI Specs (`AvZzdjGKcv8ebU8GrkziNk`), page **Claude redesign** (`571:9749`, empty today). UI Specs is a project file, not a library. Even so, every build step waits for "proceed" (your request).

---

## 0. Interview answers (2026-11-11)

| # | Open question (handover §1) | Answer |
|---|---|---|
| I1 | Where | Figma first, on the Claude redesign page. No code until the code PRD is signed off |
| I2 | How far | **Re-skin plus a layout rethink.** Features and flows stay. Layout, hierarchy and the shell can change. Any change to the information architecture or a flow gets flagged, not slipped in |
| I3 | First wave | **App shell + dashboard** |
| I4 | What to keep | **All four:** dark-first, condensed uppercase legends, the 40 px rhythm, "The Instrument Panel" as north star |
| I5 | Light mode | **Design in Dark, check in Light.** Everything is bound to EDS Color tokens; key screens get a Light spot check. Light ships later as app issue #60 |

Waves after this one (to confirm later, see R1): W2 journal + page editor, W3 collections (library, projects, topics, media, notes, quotes, shopping, locations, visuals), W4 settings + utilities (inbox, trash, vault, dialogs, toasts). Mobile is part of every wave, not a wave of its own.

---

## 1. Current state

### 1.1 The app (`nexude/second-brain`, inspected 2026-11-11)

- **Shell:** `src/lib/components/shell/`, 9 components, about 1.9k lines including the dashboard widgets.
  - **Sidebar:** 240 px. A 6 × 2 grid of 40 px view cells: Dashboard, Journal, Projects, Shopping, Media, Locations, Visuals, Training (placeholder), Content (placeholder), Topics, Library, Settings. Under it, collapsible 40 px-row sections: Tabs (open tabs, each with a close ×, plus "New tab"), Recents, Favorites, Topics (with counts).
  - **Top bar:** 80 px. Sidebar toggle; ← → and the view title joined into one bordered strip; then search (Ctrl K), new page and the context-panel toggle as 40 px bordered tool buttons.
  - **Mobile (≤ 640 px today):** MobileHeader (128 px, collapses to 56 px on scroll), a floating 56 px bottom bar (Dashboard, Search, New page, Menu), the sidebar as a slide-in drawer.
  - **Search:** SearchModal (EDS CommandPalette replaces it).
- **Dashboard** (`src/routes/+page.svelte` + `WidgetGrid` + `SectionCard`): 6 widgets, **Today, Due, Inbox, Tasks, Pinned, Recent**. They sit in two independent columns from 1024 px and one column below, with 24 px gaps. Each widget can have a title, a → link, actions (outline / filled button), a ⋮ menu, collapse, an inline notification, and loading / error states with retry. Order is set in Settings → Interface.
- **Look:** `DESIGN.md`, "The Instrument Panel". Teal = actionable *and* selected (the Signal Rule), a 5 % white hover overlay, a 6 px radius on list rows, pills on table tags. The sidebar's active view cell is already an inverse cell, which matches EDS's neutral selection.

### 1.2 UI Specs (inspected 2026-11-11)

- **Ready for Development › Desktop:** Journal (empty / filled), Entertainment, New tab ×2, Search, Dashboard, Journal, Shopping, Library + context panel, 3 menus. **Mobile:** Journal, Journal scrolled, Search, Side panel open. Mobile frames are 375 px wide.
- **Instances on that page:** Pixel 416, `.Table.Cell` 160, Emoji 143, Nav button 131, Tag 101, Button 100, List item 98, `.Productivity tab` 69, Checkbox 46, Property 39, `.Menu item` 32, Accordion 31, Section card 14, `.Card header` 14, Selection tile 13 …
- **Library check: 7 of the referenced remote sets no longer resolve in EDS Components.** `importComponent(Set)ByKeyAsync` fails for: Section card, `.Card header`, `.Menu item`, `.Table.Cell`, the old Accordion, Selection tile, `.Productivity tab`. They're from before the rebuilds (Card / Accordion / Menu were rebuilt from scratch with new keys). Button, Tag, Checkbox, Select and Table column still resolve.
- **Local components** (Components page): Nav button, Navigation, Mobile bottom navigation, Desktop nav, Library panel, Tabs panel, TopNav, Page panel, List item, Property, Block, Search modal, Mobile header, Emoji, Search module, Callout block, Heading block, Hover actions, Drag indicator, Audio block, Pixel, `.Productivity tab`, Grid, Emoji selector.
- Libraries enabled in UI Specs: EDS Components, EDS Foundations, EDS Icons. Nothing else.

### 1.3 EDS as of 2026-11-11 (read live)

**Usable for the redesign** (rebuilt and published per the audit, Phase 4):

| Component | Status line | Relevant to wave 1 |
|---|---|---|
| Button, IconButton | none (see F2) | Tools, actions, bottom bar |
| Card (`Type` Content / Panel, `Surface` Raised / Outline / Muted, `Interaction`, `Size` M / L, Body slot, menu, arrow, footer) | none | **Card Panel = today's Section card** (uppercase title, →, ⋮, rule, body) |
| ListItem (`Trailing` None / Chevron / Value / Toggle / Checkbox / Radio / Tag, `Selected` = 2 px bar + bold) | Beta | Sidebar rows, widget rows |
| Accordion + `.Accordion/Item` (Flush / Contained, start icon, tag) | none | Sidebar sections |
| Checkbox | Beta | Tasks widget |
| Notification (Inline / Banner / Toast × status) | none | Due widget, update toast |
| Tag | none | Type labels, Today's category |
| CommandPalette (Results / Empty / Loading) | none | Search (⌘K) |
| Drawer (`Placement` Start / End / Bottom) | none | Mobile navigation |
| Menu + `.Menu/*` | Beta | ⋮ widget menus |
| Dialog, Tabs, SearchInput, Select, TextField … | mixed | Later waves |

**Not usable as they are:** SideNavigation (HDS era: a `Theme = Light` variant, `Default / Mobile` sizes, `Menu item text` / `Show left-icon` names), Header and Footer (website header with language selector and login), Breadcrumb, Tooltip (rebuild still open, item 15), Table (`.Table.Cell` is orphaned in UI Specs).

**Foundations:** Color (Light / Dark, 55 variables), Size (M / S / L, XL already gone), Responsive (Desktop / Tablet / Mobile), Brand (**Instrument** / Timeless), Motion (Default / Reduced), Primitives. Responsive layout values:

| Variable | Desktop | Tablet | Mobile |
|---|---|---|---|
| `Layout/Gap` S / M / L | 8 / 16 / 24 | 4 / 8 / 16 | 4 / 8 / 16 |
| `Layout/PaddingHorizontal` S / M / L | 16 / 24 / 32 | 8 / 16 / 24 | 8 / 16 / 24 |
| `Layout/PaddingVertical` XS / S / M / L | 8 / 16 / 24 / 32 | same | same |
| `Text/Size/BodyS` | 16 | 14 | 14 |

---

## 2. Proposal

### 2.1 Shape of the work

Build the wave-1 screens fresh on the Claude redesign page, from EDS instances plus a few local pieces made only from EDS tokens. **Don't touch** Ready for Development, Work in Progress, Components or Archive until the redesign is signed off. Their dead-library instances (F4) are a separate cleanup.

**Page layout (sections):**
1. `W1 · Laptop`: 1440 × 1024 frames.
2. `W1 · Tablet`: 768 × 1024.
3. `W1 · Phone`: 375 × 812 (R4), plus a 320 px check.
4. `W1 · Light check`: copies of key frames with the Color mode set to Light.
5. `Local pieces`: the app-specific components (below).
6. `Notes`: layout values and open questions, next to the frames.

Every frame sets explicit modes: Color = Dark, Brand = Instrument, and Responsive = Desktop / Tablet / Mobile to match its breakpoint (Laptop and Wide → Desktop, Tablet → Tablet, Phone → Mobile).

### 2.2 The shell

| Part | Build from | Notes |
|---|---|---|
| **View grid** (6 × 2) | Local `ViewCell` on the IconButton M recipe (40 × 40, `Component/*`, state layer). Selected = `Surface/Inverse` + `Graphic/Inverse` | IconButton has no Selected / current state. Long-term fix: an icon-only Tag (Eki, P1). Placeholders (Training, Content) stay Disabled (R7) |
| **Sidebar sections** | Accordion Flush M, `.Accordion/Item` with a start icon; body = ListItem M rows | Topics counts use `Trailing = Value`. The current tab uses ListItem `Selected` (bar + bold), which replaces the teal / raised row |
| **Open tabs** | Local `TabRow` from tokens (40 px, emoji + label in `UI/S Medium`, a close IconButton S Tertiary Neutral, state layer, Selected = 2 px bar + bold like ListItem). **No ListItem inside** (Eki, P2) | ListItem can't take a trailing action; fixed in EDS later |
| **Page emoji** | Local `Emoji` component swapped into ListItem's icon slot | Emoji is page content, not an icon. The swap is a project-file override; EDS doesn't change. R9 |
| **Top bar** | 80 px. IconButton Secondary Neutral M (← →, tools) with `Layout/Gap S`, view title in `Label/XL Medium` uppercase as plain text | No joined strip (R6) |
| **Search** | CommandPalette over the dashboard | Built on EDS |
| **Mobile header** | Local, from tokens: 56 px collapsed, large title expanded | |
| **Mobile bottom bar** | Local: 56 px raised bar, 4 × IconButton Tertiary Neutral M, `Shadow L` | 56 = `Component/Height` L, so the bar sits on the scale |
| **Mobile nav** | Drawer `Placement = Start`, holding the same sidebar content | Replaces the custom slide-in |

### 2.3 The dashboard

| Widget | Build from |
|---|---|
| Frame for every widget | Card `Type = Panel`, `Surface = Raised`, Size M, Body slot; `Show arrow` for →, `Show menu` for ⋮ |
| Today | Body text (`Body/S Regular`) + Tag |
| Due | Notification Inline (Success when nothing is due). The current Figma frame shows the placeholder "Notification title"; real copy is needed |
| Inbox, Pinned, Recent | ListItem M rows: emoji + label, `Trailing = Value` for the date or type ("NOTE", "4 APR") |
| Tasks | Button Primary Brand M "Add task" + Checkbox rows. Done tasks: strikethrough (`Body/S Regular Strikethrough`). Linked tasks: R10 |
| Loading / error | Card body with an animated `loader-2` / Notification Inline Danger + a "Retry" Button Secondary Neutral |
| Collapsed card | Card header only (Shopping uses it, not the dashboard; drawn once for reference) |

**Layout:** two independent columns from 1024 px, one below (unchanged), gaps `Layout/Gap L`. A third column on wide screens is a decision: R8.

### 2.4 Layout values to record (input for handover item D)

Proposed. Each one gets confirmed or changed in §3 and logged in §6 as built.

| Value | Laptop | Tablet | Phone | Token / source |
|---|---|---|---|---|
| Sidebar width | 240 | hidden, opens as a Drawer (R5) | Drawer **288** = the 240 sidebar + the Drawer body's 2 × 24 inset (leaves 87 px of scrim at 375) | 6 × 40 grid |
| Top bar height | 80 | 80 | 56 (mobile header, collapsed) | `Space/80` as the fixed height, 40 px controls centred (R6). The 20 px above and below isn't bound to a token; it falls out of the fixed height |
| Page padding X | 32 | 24 | 24 (today about 16) | `Layout/PaddingHorizontal L` (R11) |
| Card gap (column and row) | 24 | 16 | 16 | `Layout/Gap L` |
| Dashboard columns | 2 | 1 | 1 | ≥ 1024 → 2; wide → R8 |
| Card padding | 16 (header 12 / 16) | 16 | 16 | Card M's own `Space/16` / `Space/12` (there are no `Container/*` tokens any more, F8) |
| Content top / bottom padding | 16 / 32 | 16 / 32 | 16 / 32 | `Layout/PaddingVertical S` / `L` |
| Date line → cards gap | 24 | 16 | 16 | `Layout/Gap L` |
| Gap inside a widget body | 12 | 12 | 12 | `Space/12`, matching Card's Content gap |
| Bottom bar | – | – | 56 high, inset 16 from the edges + safe area | `Space/56`, `Space/16` |
| Scroll end padding (clears the bottom bar) | – | – | 96 = 16 + 56 + 24 | `Space/96` |
| Writing column | – | – | – | Wave 2 |

No new Foundations tokens come from this plan (handover §5).

---

## 3. Decisions

| # | Question | Recommendation | Why |
|---|---|---|---|
| R1 | Wave order after W1 | W2 journal + editor → W3 collections → W4 settings + utilities; mobile inside each wave | Journal is the daily job and the hardest layout (editor, properties, Year in pixels). Collections share list and table patterns, so they batch well |
| R2 | Which components count as usable when Figma has no `Status:` line | Anything rebuilt and published in audit Phase 4 (§1.3 table). Never the HDS-era ones | The status lines are missing on most rebuilt sets (F2), so Figma can't tell us |
| R3 | Old pages in UI Specs | Leave them as they are. Build fresh on Claude redesign | The dead instances (F4) would make swapping in place slower than building fresh, and the old frames stay as a reference |
| R4 | Phone frame width | **About 410 × 914** (Pixel 9 Pro class; please confirm the exact viewport), plus a 320 px check of the dashboard | Design for the phone you use. The current 375 px is an iPhone default |
| R5 | Tablet (600–1023): sidebar | **Hidden by default, the top bar's toggle opens it as a Drawer** | With the new 600 cut a 768 window would otherwise keep a 240 px sidebar and leave about 500 px for content. Tradeoff: one more tap to navigate on tablets |
| R6 | Top bar: joined ← → / title "instrument strip" vs separate IconButtons; height 80 → 72 | **Separate IconButton Secondary Neutral M with `Layout/Gap S`, title as plain text; 72 px** | Everything EDS-native, no −1 px overlap pattern to maintain. 72 is on the scale, 80 isn't (20 px padding). Cost: a bit less of today's "strip" character. If you'd rather keep the strip, it becomes a local `ToolStrip` |
| R7 | View grid placeholders (Training, Content) | **Keep them as Disabled cells in W1**, decide when those views get built | Taking them out changes the grid (10 cells don't fill 6 × 2). Dead controls in the main nav are a smell, though, so revisit before code |
| R8 | Dashboard on wide screens | **A third column from 1680 px**, still independent columns; no max width | Two columns at 2400 px makes 1000 px wide cards with short list rows. Tradeoff: the reading order (Settings → Interface) gets a third lane; `readingOrder()` needs to generalise to n columns |
| R9 | Page emoji in EDS rows | **A local Emoji component swapped into ListItem's icon slot**; no EDS change | Emoji is app content and unlikely to recur in the portfolio. Propose it to EDS only if a second project needs it |
| R10 | Tasks that link to a page ("Lamp and Light order" today) | **Checkbox label as plain text + an arrow IconButton S at the end of the row**, not an underlined link inside the label | A link inside a checkbox label is two targets in one: clicking it either toggles or navigates. Today's design does that |
| R11 | Phone page padding 24 vs today's 16 | **24 (`Layout/PaddingHorizontal L`)** | One token for every breakpoint. At 410 px that leaves 362 px for content, which is plenty. If it feels loose, `Layout/PaddingHorizontal M` gives 24 / 16 / 16, but then the laptop gets 24 |
| R12 | Dashboard heading | **Add a short date line above the cards** ("Wednesday, 11 November", `Heading/M`), view title stays in the top bar | A small rethink: the dashboard is the morning view and today's date anchors it. Easy to drop if you don't want it |
| R13 | Selection | Neutral everywhere (ListItem Selected, inverse view cell). Teal only for things you can act on | Already decided (D13c). Listed so it's checked in review |
| R14 | Proposals to EDS (§4) | Write them as annotations only after you say "proceed" on each. The redesign uses the interim local versions until then | Library edits need their own approval |

**Decisions (Eki, 2026-11-11):**

| # | Decision |
|---|---|
| R1, R2, R5, R7–R14 | As recommended |
| R3 | Build fresh. **Also suggest a new table styling** (new step 8, §7) |
| R4 | **Keep 375 px** phone frames (375 × 812). The 320 px check stays |
| R6 | **80 px top bar; treat 80 as on the scale** (it is: `Space/80`). Separate IconButtons, no joined strip (as recommended) |
| P1 | Not an IconButton change. **An icon-only Tag gets added to EDS later**; until then a local `ViewCell`. No annotation |
| P2 | **Don't use ListItem for tab rows**; a local `TabRow` instead. The EDS fix comes later. No annotation |
| P3 | Still a check in step 2; only a proposal if needed |

### 3b. New questions from step 2 (2026-11-11)

| # | Question | Recommendation | Why |
|---|---|---|---|
| R15 | Card `Type = Panel` has only `Surface` Outline / Muted (no Raised, in M and L). Which one for widgets? | **Muted** | Muted is a filled step above the background, i.e. today's Section card look; Outline is a 1 px box on the page colour. Swapping between them keeps the Body slot content, so it's cheap to change later |
| R16 | ListItem labels are always uppercase (`Label/S Medium`). Most rows in wave 1 are **page titles** (Inbox, Pinned, Recent, sidebar Recents / Favorites / Topics, open tabs), which are content, not legends | **One local `PageRow`** for every page row: emoji + label in `UI/S Medium` (sentence case) + optional value in `UI/XS Regular` `Text/Secondary`, no chevron. `Trailing` = None / Value / Close (the close is an IconButton S), `Selected` = 2 px bar + bold, state layer. It replaces `TabRow`. ListItem stays for real legends (settings rows, later) | Uppercase page titles break the Legend Rule ("never for content titles"), and 11 uppercase rows in Pinned shout. The same local row also covers P2 (close ×) and P3 (no chevron), so there's one local component instead of three workarounds. The EDS follow-up becomes one ListItem change: a sentence-case label option, Value without chevron, and a trailing action |

---

## 4. Proposals for EDS (from wave 1)

| # | Need | Overlap | Recommendation | Interim |
|---|---|---|---|---|
| P1 | A selected / current state for icon-only controls: the view grid, and later editor toolbar toggles (bold, italic) and view switchers | IconButton (no Selected); `.Choice/Segment` (has Selected, but it's a pick-one radio group, wrong semantics for navigation); Tag Selectable (has a label) | **Extend IconButton:** a `Selected` boolean (Neutral: `Surface/Inverse` + `Graphic/Inverse`, state layer on top). Code: `aria-pressed` for toggles, `aria-current` for nav | Local `ViewCell` |
| P2 | A trailing action in a row (close a tab, remove an item) | ListItem `Trailing` has no action; Menu items aren't for permanent lists | **Extend ListItem:** `Trailing = Action` (an IconButton S Tertiary Neutral). Code: two sibling targets, not a button inside a button | Local row: ListItem + IconButton |
| P3 | (Maybe) a `Show chevron` toggle for `Trailing = Value` | Only if ListItem's Value trailing always shows a chevron: to check in step 2 | Extend, if needed | Override |

**Outcome (2026-11-11):** P1 → Eki adds an icon-only Tag later. P2 → fixed in EDS later; the app uses a local `TabRow` meanwhile. Neither gets an annotation now.

---

## 5. Flags (found while inspecting, not fixed)

- **F1 The synced EDS skill is stale.** It says Responsive and Brand live in the EDS file with Neon / Timeless modes and Size has XL; live: both are in Foundations, Brand is Instrument / Timeless, Size is M / S / L. It also says 66 Color variables; live has 55. Check `docs/skill-draft/eki-design-system/SKILL.md` on `nifty-pasteur` and re-sync.
- **F2 Missing `Status:` lines.** Button, IconButton, Tag, Card, Accordion, Dialog, Notification, Tabs, CommandPalette, Drawer, Link, Pagination and Calendar have no `Status:` first line (audit items 1–2 already list it as open). ListItem, Menu, Checkbox, RadioButton, Toggle and the inputs have one.
- **F3 HDS-era components still in the library:** SideNavigation (has a `Theme = Light` variant), Header (language selector, login), Footer, Breadcrumb, Tooltip, Table. Not used in the redesign.
- **F4 Seven dead library references in UI Specs** (§1.2). Those instances can't be updated from the library any more; swap or rebuild them when the old pages are cleaned up.
- **F5 `Text/Size/BodyS` is 14 px on Tablet and Mobile.** The editor's body text and any input value below 16 px would break the "input value ≥ 16 px" rule (iOS zoom). Wave 2 problem; noted now.
- **F6 Responsive has 3 modes; the code PRD has 4 breakpoints.** Tablet's Layout and Text values equal Mobile's. Wide uses Desktop. Not a problem, but the Figma frames have to say which mode they use.
- **F7 `DESIGN.md` in the app** gets rewritten after the redesign (D13c). Not part of wave 1.

---

## 5b. Wave 2: every view, with layout freedom (2026-11-12)

**Brief from Eki (2026-11-12):** all views, not only the dashboard; real UI improvements; basic EDS components and foundations, but more freedom with layouts and where features sit; do more in one go, don't stop for minor details. So the per-step "proceed" now covers the whole wave, and minor calls below are mine, logged for review (W-decisions).

### What got built (UI Specs, Claude redesign page)

| Frame | Node | The improvement |
|---|---|---|
| Journal · Day · Laptop | 604:15106 | **Prose first.** The writing column (720) holds only the day: a day stepper (‹ Tue 10 Nov · Thu 12 Nov ›, the next day disabled), emoji + date, the period links as Link tags (Entry, Week, Month, Year) with "Edited …", the recording, the body. **All check-ins move into a 360 px Day panel** on the right: Mood and Energy as **one-tap segmented scales** (was: two 56 px select fields, open + pick), Day (Work / Free + Travel, Sick), Habits (toggle tags + Drinks as a segmented scale), Topic, Tags, and "Linked from" (backlinks, which the app doesn't surface on the page today). The panel toggles from the top bar. Body text is `Body/M` (18 / 16 / 16), which also fixes F5 (16 px on phones) |
| Journal · Front · Laptop | 605:17329 | Toolbar (All / Pinned, search, **Write today** primary). **Year in pixels as the hero card**, months as rows and days as columns so it fits a wide screen, Mood / Energy as Tabs, a year stepper, a numbered legend. Below it **Entries** on the new table cells: date · first line · mood tag; an empty day shows its date in `Text/Warning` with a **Write** action |
| Library · Laptop | 606:16592 | **New table styling** (step 8 merged in): no vertical rules, a 1 px rule per row, uppercase legends in the header, sort arrow, emoji + sentence-case titles, Type as a tag, Topic, Updated; hover = the state layer. Full-width search + Pinned toggle + page count above. Filters panel (320): Type radios with counts, "Show all 12 types", Topic checkboxes with counts, Tags, the Properties hint, Clear all |
| Projects · Board · Laptop | 607:17310 | Board / Table and All / Pinned as segmented controls, search, **New project** primary. Columns stretch to the width (min 288) on `Surface/Raised`, uppercase name + count tag + fold; **cards are EDS Card (Content, Outline, Clickable)**: emoji + title, topic, a due tag (**Warning** when late or due today); Add project at the foot; Done folded to a 48 px strip |
| Project · Page · Laptop | 608:18392 | Back to Board, pin, more. Title + created / edited. **Status (Select) and Due (DateInput) are real labelled fields side by side**, then Topic and Tags; body with a materials checklist; **Linked from** at the end |
| Settings · Habits · Laptop | 609:19186 | **Master-detail**: the settings list (ListItem with icon, description, chevron; the open one Selected) stays on the left, the section opens on the right, no page change. Habits: drag handle, name + kind, usage ("Used on 212 days"), an Active toggle, actions; retired habits dimmed |
| Trash · Laptop | 610:18948 | The retention rule as an Info banner; the table with Restore and **Delete forever** (Danger) per row |
| Shopping · Laptop | 610:19863 | Lists as cards with the Card's own **Add item** action in the header; purchase-linked items get an open arrow |
| Journal · Day · Phone | 611:20318 | The day panel becomes a **Check-in card** above the recording and the body; the period links wrap |
| Light copies | 611:20976, 611:21026, 611:21115, 611:21297 | Dashboard laptop + phone, Journal day, Library in Light (step 7). Everything flips through tokens; nothing is hard-coded |

**New local pieces** (`W2 · Local pieces`, 601:14849): `AudioPlayer` (601:14850), `.TableCell` (601:15021; Kind Header / Page / Text / Meta, the proposal for the EDS Table), `YearInPixels` (601:15022). `ViewGrid` (600:14964) is now a variant set, `View` = Dashboard / Journal / Projects / Library / Settings / Shopping, so a screen picks its open view with one property.

**Audit (2026-11-12):** every W2 frame: 0 text without a style, 0 unbound solid paints in own layers; W1 frames: 0 black-placeholder paints left (§ pitfalls).

### W-decisions (made without asking, per the brief; review them)

| # | Decision | Why |
|---|---|---|
| W1 | Journal properties in a right-hand **Day panel** on laptop, a **Check-in card** on the phone | Today the properties push the writing below the fold every day. The panel keeps them one glance away |
| W2 | Mood, Energy, Drinks and Work / Free as **segmented scales** (`.Choice`), not selects | One tap instead of two, and the whole scale is visible. Cost: long custom option lists (more than ~6) would need a select again; the app's lists are 5 |
| W3 | A **day stepper** on journal pages | Moving to yesterday is the most common journal jump; today it means going back to the table |
| W4 | **Backlinks ("Linked from")** shown on pages | The data exists (wikilinks + backlinks, #8) but you only see it via search |
| W5 | Year in pixels: **months as rows, days as columns**; numbers out of the pixels into a numbered legend + tooltip; empty days outlined | Fits laptop width without tiny pixels, calmer. Tradeoff: the score is no longer printed in each pixel (colour + legend + tooltip carry it); if colour-blind reading matters more, put the numbers back at 24 px |
| W6 | Board columns stretch to fill, Done folded | Uses the width; the active work is what you look at |
| W7 | Settings as **master-detail** | Settings are visited in bursts; jumping between sections without the back-and-forth |
| W8 | Body text `Body/M` in the writing column | 18 px on laptop reads better for long prose and is 16 px on phones (F5) |
| W9 | Page actions (pin, more) **next to the page**, not in the global top bar | They act on the page; the top bar stays global |

### New flags

- **F9:** `.Choice/Segment`'s description points to a **SegmentedControl** component that doesn't exist in EDS Components. `.Choice` is private, so `importComponentSetByKeyAsync` refuses it; I took it out of a SelectionGroup (Type = Tag) instance. Publishing `.Choice` as **SegmentedControl** would make this a normal component (used 9 times in W2).
- **F10:** In Dark, `Graph/Diverging` puts the **lightest** colours at the extremes (Below3, Above3), so "1 Rough" is pale pink and "2 Low" is deep red. It's deliberate for contrast on a dark background, but the order reads odd in a legend; worth a look on the Foundations docs page.
- **F11:** ListItem and `.Menu/Item` uppercase labels and Accordion's 48 px header (R16, R17, R19) are now the three EDS changes this redesign leans on most.

### Not drawn yet (wave 3)

Inbox and the type tables (Notes, Topics, Media, Quotes, Locations, Visuals) are the Library table with a fixed type; Weeks / Months / Years pages (the calendar ladder); the other Settings pages (Mood & energy, Statuses, Tags, Interface, Vault); the editor's block menus, Move to…, recording states; phone versions of Library, Projects and Settings.

### Figma pitfalls learned in wave 2

- **`setBoundVariableForPaint` with a black base colour can render black** for overrides inside instances, although the binding and `resolveForConsumer` are right. Always pass the variable's resolved value as the base colour (`variable.resolveForConsumer(node).value`, or the alias chain's value). 159 icon paints in the ViewGrid variants needed this.
- **Private (`.`) component sets can't be imported by key.** Clone one out of a public component's instance (create, find, clone, remove the temporary instance).
- A 1× screenshot of a 40 px cell can make a white icon look black; check at 4× before "fixing" it.

## 5c. Wave 3: the rest of the views (2026-11-12)

Same brief as wave 2 (all views, layout freedom, minor calls logged rather than asked). Section `W3 · Laptop` (616:23490) and `W2 · Phone` (611:20317).

| Frame | Node | The improvement |
|---|---|---|
| Inbox · Laptop | 616:23491 | **Triage in place.** A one-line rule ("give a page both and it leaves") and a count. Each row says what's **missing** (Warning tags "No type" / "No topic") and fixes it right there: **Set type** (a select button) and **Add topic**. Today you open each page to sort it |
| Media · Table · Laptop | 616:24345 | The type-table template (Notes, Topics, Quotes, Locations and Visuals follow it). Toolbar: All / Pinned, search, **Topic and Tags as selects** (the old wrapping tiles took half the screen), a page count. The type's own **property columns** (Year, Latest, Times, Liked; numbers right-aligned) |
| Topic · Page · Laptop | 617:24513 | **The topic lists its pages** ("In this topic", filterable by type with counts). Today a topic page has no member list and you go through the Library filter (features §Topics). Wider 880 column |
| Week · Page · Laptop | 617:25440 | **A day strip**: seven `DayTile`s (mood bar, first line; empty days in amber; today ringed; future dimmed), Month / Year links, ‹ week › navigation, then the week review. Months and years follow the same pattern (weeks in a month, months in a year) |
| Media · Page · Laptop | 618:25524 | Typed properties as **real fields in a row**: Year (NumberInput), Latest (DateInput), Times (NumberInput), Liked (Checkbox). Then topic, tags, notes, Linked from |
| New tab · Laptop | 618:26528 | **A launcher, not a blank page**: a large search, **Write today / New page / New project**, recent searches next to recently edited pages |
| Settings · Mood & energy | 620:26727 | Mood / Energy switch; each option has a **one-tap 1–5 score**, usage count, drag handle and actions; retired options dimmed; **"On pages, not in the list"** with Add and Merge into… |
| Settings · Interface | 620:28255 | The dashboard as two columns of widgets with **reading-order numbers** (what a phone shows) and a show toggle; a hidden widget shows "–" and dims; Reset to default. Shopping lists: name, column, **tag select**, delete |
| Settings · Vault | 620:29897 | **Backup status first** (Success notification: when, how much, where), then Export (download .zip) and Import (FileInput dropzone with a preview before writing) |
| Journal · Day · New block menu | 621:28217 | The editing state: Mood / Energy not picked yet, the recording block in **Start** ("Tap to record"), the gutter's + and ⋮⋮ beside the line being typed, and the **New block** menu (EDS Menu) grouped into Write / Blocks / Media |
| Library · Phone | 622:29086 | Search + a **Filters** button (opens the filters as a Drawer), then the pages as PageRows with their type |
| Projects · Board · Phone | 622:29657 | Board / Table and All / Pinned; columns at **85 % width** that snap, so the next one peeks in |

**New local pieces:** `AudioPlayer` is now a set, `State` = Start / Recording / Saved (615:23838); `DayTile` (617:24512); `ViewGrid` got `View` = Media / Locations / Visuals / Topics / None.

**Audit:** every W3 frame and piece is clean (0 unstyled text, 0 unbound solid paints in own layers).

### W-decisions in wave 3

| # | Decision | Why |
|---|---|---|
| W10 | Inbox fixes rows in place (Set type, Add topic) | The Inbox exists to be emptied; opening every page to sort it is the slow part |
| W11 | Type tables put Topic / Tags filters in selects, not tiles | The table is the content; the tiles pushed it down |
| W12 | Topic pages list their member pages | It's the first thing you want on a topic page; today it's a detour through the Library |
| W13 | Week pages lead with a day strip | A week is its days; the strip is also the fastest way to spot an unwritten day |
| W14 | New tab is a launcher | A new tab is almost always "go somewhere or start something" |
| W15 | Vault leads with backup status | "Am I safe?" is the question people come here with |

### Still not drawn

Project statuses and Tags settings (same pattern as Mood & energy), the month and year pages (same pattern as the week), Move to…, the callout / table / heading-fold blocks in the editor, the delete confirm Dialog, the update toast, and phone versions of the settings pages and the page views (they follow the phone journal: the panel becomes a card).

## 5d. Wave 4: the remaining states and screens (2026-11-12)

| Frame | Node | What it shows |
|---|---|---|
| Settings · Project statuses | 623:29578 | Statuses in board order, each with a **one-tap category** (Not started / Active / Closed: due-date colour, folded columns), usage, retire |
| Settings · Tags | 623:30756 | A page-type select, then the type's tags with usage; **inline rename** in place, saying how many pages it changes ("Renames it on 12 notes.") |
| Month · Page | 624:30524 | A **calendar**: week links (W44–W49) down the side, a mood bar per day, unwritten days in amber, today ringed, future dimmed; month review |
| Year · Page | 624:31216 | Year in pixels as the page's body, the 12 months as links, year review |
| Note · Page | 625:31873 | Editor blocks: **callout = Notification Inline** (Info here; success / warning / danger map to its statuses), **foldable headings** (open with ⌄, folded with › and "3 blocks hidden"), a **table block** on `.TableCell` |
| Note · Move block to | 627:32443 | Dialog S: search ("week 46") over PageRows, the best match highlighted; picking one moves the block (no footer) |
| Note · Delete confirm | 627:32691 | Dialog Alert, Tone Danger: names the page, says it goes to Trash for 100 days and where to restore it; Delete / Cancel (replaces the native `confirm()`) |
| Note · Update toast | 627:32828 | Notification Toast Info bottom right: "A new version is ready", Reload |
| Settings · Phone | 627:34315 | The settings list on its own (master-detail splits into two screens on a phone) |
| Settings · Habits · Phone | 627:34840 | Back to Settings, the description, a full-width Add habit, rows with usage moved into the second line |
| Project · Page · Phone | 627:35447 | The project page in one column; Status and Due stay side by side |

**Audit:** all clean (0 unstyled text, 0 unbound solid paints in own layers).

**W16:** Delete confirms in the app (6 native `confirm()` and 1 `prompt()` per the handover) become EDS Dialogs: Alert + Danger for deletes, Standard for inputs such as Move to.

### What's left before code

- Rewrite Second Brain's `DESIGN.md` for the EDS look (D13c), from these frames.
- The EDS issues #24–#34 (ListItem, Menu/Item, icon-only Tag, SegmentedControl, Accordion S, Table, Card) replace most local pieces once they land.
- A clean-up pass on the Claude redesign page: retire `Step 2 · Checks` (579:8453), name and order the sections for handoff, add short notes beside the frames.

## 6. Out of scope

- Any code (the code PRD isn't signed off), and the app's `DESIGN.md` rewrite.
- Library edits: EDS Components, Foundations, Icons. P1–P3 stay proposals.
- New Foundations tokens (layout tokens are handover item D, later).
- Waves 2–4: journal, editor, Year in pixels, collections, settings, dialogs.
- Cleaning up the old UI Specs pages and their dead instances (F4).

---

## 7. Steps (each waits for "proceed")

1. **Decisions.** You decide R1–R14 (and which of P1–P3 to annotate); I record them here.
2. **Skeleton + checks.** On Claude redesign: the sections, empty frames with explicit Color / Brand / Responsive modes, and a test row of the risky bits (an Emoji swap in ListItem, a Card Panel with a filled Body slot, ListItem `Trailing = Value` chevron behaviour). Report what works.
3. **Local pieces.** `ViewCell`, `ViewGrid`, `Sidebar`, `TopBar`, `TabRow` (P2 interim), `MobileHeader`, `MobileBottomBar`. Tokens only, every icon from EDS Icons.
4. **Dashboard · Laptop, filled.** All 6 widgets with realistic content.
5. **Dashboard · Laptop, states.** Empty widgets, loading, error + retry, sidebar collapsed, CommandPalette open, a ⋮ Menu open.
6. **Tablet + Phone.** Dashboard at each; Phone also with the nav Drawer open, the header collapsed after scrolling, and a 320 px check.
7. **Light check + verify.** Light copies of the Laptop and Phone dashboards. Counts: instances per library, detached instances (target 0), unbound fills, strokes and text (target 0), text styles on every text layer. Screenshots of each frame.
8. **Table styling study** (R3). A proposal frame in UI Specs: today's Library table restyled on EDS tokens (header row, cell types: title + emoji, tag, date, number; row hover state layer, selected row, sort, dense S / default M). The EDS Table is HDS-era and `.Table.Cell` is dead, so this is input for a later Table rebuild in the library, which gets its own plan. Nothing in the library changes here.
9. **Review + log.** Your review; layout values confirmed in §2.4 and the log.
10. **Wave 2 plan** (journal + editor), as a new section or `second-brain-redesign-v2.md`.

---

## 8. Log

- **2026-11-11:** Read both handovers. Interviewed Eki (§0). Inspected the app (shell, dashboard, `DESIGN.md`), UI Specs (pages, instance sources, dead library keys, local components) and EDS (component sets and status lines, Card / ListItem / Accordion / IconButton / Drawer / SelectionGroup properties, Foundations collections, Responsive values, text styles). Plan written.
- **2026-11-11:** Eki decided: all as recommended, except R3 (+ a table styling study), R4 (375 px), R6 (80 px, on the scale as `Space/80`), P1 (icon-only Tag later, no IconButton change), P2 (no ListItem for tab rows; local `TabRow`). Step 3's `TabRow` changed accordingly; table study added as step 8.
- **2026-11-11, step 2 done.** On Claude redesign: sections `W1 · Laptop` (579:8442), `W1 · Tablet` (579:8444), `W1 · Phone` (579:8447, 375 + 320 check), `W1 · Light check` (579:8450), `Local pieces` (579:8451, empty), `Step 2 · Checks` (579:8453), `Notes` (579:8455). 7 empty frames, each with explicit Color (Dark / Light), Brand (Instrument) and Responsive (Desktop / Tablet / Mobile) modes and a `Surface/Background` fill. Checks:
  - **A, Emoji in ListItem's icon slot: works.** The local Emoji (Size M) swaps in through the `Icon` property and renders at 24 px in a 40 px row.
  - **B, `Trailing = Value`: the chevron always shows.** There's no property to hide it (P3 confirmed).
  - **C, Card Panel Body slot: works.** The default "Body text" was removed and 3 ListItems added; they fill the width. **But Panel has no Raised surface** (R15).
  - **D, Muted vs Outline:** Muted matches today's raised card. `swapComponent` between them keeps the slot content.
  - **ListItem labels are always uppercase** (R16).
  - Text styles live in EDS Foundations now, not in EDS Components.
- **2026-11-11:** Eki: R15 and R16 as recommended (Card Panel Muted; a local `PageRow` replaces `TabRow`).
- **2026-11-11, step 3 done.** In `Local pieces` (579:8451), all from EDS tokens, EDS Icons and EDS components:
  - **`ViewCell`** (581:8688): 7 variants, `State` Enabled / Hover / Pressed / Disabled × `Selected`; props Icon (swap), Label (hidden accessible name), Focus. 40 × 40 on `Component/Height`, Size M, `Border/Subtle` right + bottom rules.
  - **`ViewGrid`** (581:8689): 12 ViewCells, Dashboard Selected, Training and Content Disabled.
  - **`PageRow`** (582:9001): 18 variants, `Trailing` None / Value / Close × `Selected` × `State`; props Label, Value, Show emoji, Emoji (swap), Focus. The emoji glyph is a text override on the nested Emoji.
  - **`Sidebar`** (583:9099): ViewGrid + Accordion Flush M (Tabs open with 6 Close rows + New tab, Recents, Favorites, Topics open with counts). 240 × 1024.
  - **`TopBar`** (585:9104): 80 high on `Space/80`, IconButton Secondary Neutral M ×6, title `Label/XL Medium`; props Title, Show panel toggle.
  - **`MobileHeader`** (585:9226): `Scrolled` False / True, 56 high on `Space/56`; prop Title.
  - **`MobileBottomBar`** (585:9227): 343 × 56, `Surface/Raised`, Shadow L, 4 × IconButton Tertiary Neutral M.
  - **`Preview · Dark`** (585:9281): instances of all of the above in Dark / Instrument (the components themselves carry no Color mode, so they read Light on the canvas).
  - **Audit:** 0 unbound paints, 0 unstyled text, 0 offset absolute layers across all 7 pieces (after the fixes below). Every icon is an EDS Icons instance.

### 3c. New questions from step 3

| # | Question | Recommendation | Why |
|---|---|---|---|
| R17 | Accordion Flush M in the sidebar: headers are **48 px** (12 + 22 + 12) and titles are sentence case Bold; the Body slot insets content 16 px left / right + 16 px bottom. So section headers break the 40 px rhythm, aren't uppercase legends, and the rows sit 8 px right of the header icon | **Keep Accordion for now** and log it for the Accordion: a dense `Size = S` (40 px header, no body inset) would fit nav panels. If you want the old look back now, the alternative is a local `SidebarSection` header (40 px, `Label/S Medium` uppercase, chevron) | Using the EDS component keeps behaviour and a11y in one place; the mismatch is visible in the preview so you can judge it |
| R18 | I simplified the phone header: no 128 → 56 collapse. It's always 56 px (view title + More); `Scrolled` adds the raised fill and rule. The big page heading moves into the content (the date line, R12) | **Accept** | One header height, nothing jumps while scrolling, and the heading belongs to the page, not the chrome. Flagging it because §2.2 said "large title expanded" |

- **2026-11-11:** Eki: R17 and R18 as recommended.
- **2026-11-11, step 4 done.** `Dashboard · Laptop` (579:8441), Dark / Instrument / Desktop:
  - Sidebar | Main (TopBar without the panel toggle, the dashboard has no filters) | Content: date line (`Heading/M`) + two independent columns.
  - Column 1: **Today** (excerpt `Body/S Regular` + Tag Informative S), **Inbox** (3 PageRows, value = date), **Pinned** (8 PageRows, value = type). Column 2: **Tasks** (Button Primary Brand M "Add task" + 4 Checkbox To-do; the linked task has a separate arrow IconButton Tertiary Neutral M, R10), **Due** (Notification Inline Success, no title, no dismiss), **Recent** (5 PageRows, value = relative date).
  - Matched to the app (`src/routes/+page.svelte`): Tasks has no → (no `href`), and **⋮ is hidden on every widget, because no widget passes menu items yet** (#121; the old Figma frames showed it anyway). Due copy is "Nothing due in the next 7 days." (the old frame said 30 and had a placeholder title).
  - Body stacks: the Card's Body slot has no gap of its own, so multi-part bodies (Today, Tasks) sit in a `Stack` on `Space/12`.
  - **Audit:** 33 top-level instances (EDS: Card 6, Checkbox 4, Tag, Button, IconButton, Notification; local: PageRow 16, Sidebar, TopBar), 0 detached, 0 unbound paints, 0 unstyled text in own layers, fonts IBM Plex Sans only (Condensed comes through the components).
- **F8 (new flag):** the Size collection no longer has `Container/*` (it has `Component/*`, `Icon/*`, `Component/Stroke-Selected`, `Focus/Offset`, `Focus/Width`); Card binds its padding straight to `Space/*` primitives. The synced skill still documents `Container/Padding-X/Y` and `Container/Gap`. Add to F1.

- **2026-11-12, step 5 done.** Four clones of the filled dashboard in `W1 · Laptop`, copy taken from the app's code:
  - **`Dashboard · Laptop · Empty`** (596:10345): first run. Today "Nothing written yet today.", Inbox "Nothing to sort.", Pinned "Nothing pinned. Use a page's bookmark to keep it here.", Recent "Nothing edited yet.", Tasks "Add task" + "No tasks. Add one.", Due unchanged. Empty lines are `Body/S Regular` `Text/Secondary`.
  - **`Dashboard · Laptop · Loading and error`** (596:11054): Tasks and Pinned show `loader-2` (explicit Size S, `Graphic/Secondary`) + "Loading…"; Recent shows Notification Inline Danger "Couldn't load this." with its built-in Action button as "Retry" (no separate button).
  - **`Dashboard · Laptop · Sidebar collapsed`** (596:11830): no sidebar; the toggle shows `layout-sidebar-left-expand`, label "Show sidebar". Content runs the full 1440, so the columns get wider (about 670 each).
  - **`Dashboard · Laptop · Search open`** (596:12244): `Surface/ModalOverlay` scrim, CommandPalette M (Results) at `Space/120` from the top, query "lamp", groups Pages / Commands.
- **R19 (new, small):** CommandPalette results are `.Menu/Item`s, which are **uppercase** like ListItem, so page titles in search results shout ("LAMP AND LIGHT ORDER"). They also carry generic icons rather than the page emoji. **Recommendation:** leave it in W1 (it's EDS-native), and put `.Menu/Item` in the same EDS follow-up as ListItem: a sentence-case label option and an emoji / leading-content slot. The shortcut hints are the component's defaults (⌘N, ⌘I); the app's real shortcuts get set in wave 4 (search and utilities).

- **2026-11-12, step 6 done.**
  - **`Dashboard · Tablet`** (579:8443, 768, Tablet mode): no sidebar (R5); TopBar with the toggle as "Show sidebar"; date line; the six widgets in one column in the app's reading order (Today, Tasks, Inbox, Due, Pinned, Recent). Padding 24, gaps 16 come from the Tablet mode.
  - **`Dashboard · Phone`** (579:8445, 375 × 812, Mobile mode): MobileHeader (56) over a Scroll column (padding 24 / 16 top / `Space/96` bottom, gap 16) and the floating MobileBottomBar (343 × 56, 16 from the edges).
  - **`Dashboard · Phone 320 check`** (598:13265): the same at 320. No horizontal overflow; the date heading wraps to two lines, everything else holds. (The empty 320 frame from step 2 was removed and replaced by this one.)
  - **`Dashboard · Phone · Scrolled`** (598:13311): content scrolled 600 px, MobileHeader `Scrolled = True`.
  - **`Dashboard · Phone · Navigation open`** (598:13405): `Surface/ModalOverlay` scrim + Drawer Start resized to 288 × 812, title "Second Brain", no footer, the Sidebar instance in the Body slot (its own fill and right border cleared).
  - Not drawn: the tablet's open navigation; it's the same Drawer over the tablet layout.
- **R20 (new, small):** inside the Drawer, page rows are now inset twice: Drawer body 24 + Accordion body 16 + PageRow 8 = the emoji sits 48 px from the screen edge, which wastes 13 % of a 375 screen. The dense Accordion `Size = S` from R17 (no body inset) would fix both places. **Recommendation:** accept for W1, fix through the Accordion follow-up.

### Figma pitfalls learned in step 5

- **Manually rebinding icon paths inside a doubly nested instance** (TopBar instance → IconButton → Icon) rendered the paint's black fallback colour, although the binding read back as the right variable and collection. `resetOverrides()` on the IconButton, then a plain `setProperties` swap (no manual rebind), fixed it. Rebind manually only when the swapped icon has more paths than the default, and verify with a close-up screenshot.
- **A long `findAll` over a frame that holds big instances (Sidebar, Cards) times out the 60 s call.** Walk known paths and slots instead.

### Figma pitfalls learned in step 3 (add to the handover §5 list)

- **Setting an INSTANCE_SWAP property to the value it already has wiped the instance's other children** (a ViewGrid cell lost its state layer, label and focus). Skip swaps to the current value.
- **After an icon swap, paths beyond the default icon's path count keep the icon's own colour** (`Graphic/Primary`), even when the parent recoloured the default icon. Rebind every path of the swapped icon, then loop until a pass fixes 0. 13 paths needed it in the ViewGrid.
- **Absolute rectangles added to a component before its auto-layout height settles keep a stale transform:** `x` / `y` read 0 but they render offset by the height change. Setting `x = 0` is a no-op; set `relativeTransform = [[1,0,0],[0,1,0]]`, then resize to the parent.
- **`figma.createAutoLayout()` frames get a white fill by default.** Clear `fills` on wrapper frames.
- **`setProperties` on a nested instance's TEXT property didn't apply** (the Emoji glyph inside PageRow). Writing `characters` on the nested text layer works.
- Instances are named after the component set ("PageRow"), not the variant; find them by main component.
- **2026-11-12, wave 2.** Eki widened the scope (all views, layout freedom, fewer stops). Built the frames in §5b, the Light check (step 7) and the audits. R19 and R20 not answered; left as recommended.
- **2026-11-12, EDS issues.** Eki confirmed the issue list. Created in `nexude/eki-design-system`: #24 ListItem (sentence case, Value without chevron, trailing action), #25 Menu/Item (sentence case, emoji slot), #26 icon-only selectable Tag, #27 publish SegmentedControl, #28 Accordion Size S, #29 Table rebuild on `.TableCell`, #30 Card Body gap and Panel surfaces, #31 HDS-era components, #32 docs drift (Figma as the source of truth), #33 icon colour after swap (verify), #34 Figma pitfalls into the handover. Eki's decisions: **F2 dropped** (status is the label on each component's doc-frame header in Figma; the drift of having it in two places is part of #32); **F10 intended** (Graph/Diverging extremes are the lightest in Dark), no issue; **Body/M is the default body text** (F5 closed; matches W8), no issue.
- **2026-11-12, wave 3.** Built the frames in §5c; audits clean.
- **2026-11-12, wave 4.** Built the frames in §5d; audits clean. Every view in `docs/features.md` now has a redesigned frame.
