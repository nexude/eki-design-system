# Tabs v1: plan

**Status:** signed off 2026-11-08: **option A** (neutral underline), everything else as recommended; steps 1–5 done, awaiting publish · **Scope:** `Tabs` (`2720:139984`) and `.Tab` (`1168:27344`) on the Tabs page (EDS Components) · **Date:** 2026-11-08

## Current state (read 2026-11-08)

| Component | Variants | Instances | Notes |
|---|---|---|---|
| `Tabs` | 4: `Size` L / M × `Width` Fill / Hug; a **`Tabs` slot** | 11: 5 on its page, **5 on EDS Overview, 1 inside `Card`** | Strip = the slot with `.Tab` instances, plus a hidden `scroll-button` frame (chevron + gradient with raw stops, audit item 13). No divider of its own: each tab draws its own bottom stroke. |
| `.Tab` | 4: `Type` Unselected / Selected × `Size` L / M × **`State` Enabled only** | 76 (51 on its page, 25 on EDS Overview) | Underline tabs. Selected = **`Text/Brand` + `Label Bold` + a 2 px `Graphic/Brand` bottom stroke** (brand on selection, against §3). Unselected = **`Label Light`** `Text/Primary` + a 1 px `Border/Subtle` bottom stroke. **No hover, pressed or disabled.** `Focus` is an **outset** 152 × 60 rect (overlaps neighbours). Raw `Font/UI` / `Text/Size/*` bindings next to the text styles. No icon or count. |

`Card` nests `Tabs`, so the keys matter. **Convert in place** (as Select), not rebuild.

## Astryx Tab / TabList (spec, 2026-10)
- **Underline indicator** on the selected tab only, drawn by the tab. The strip optionally has a divider rail (`hasDivider`).
- **The selected label is semibold, and its width is reserved** (a hidden bold twin), so selection doesn't shift the layout.
- **Hover:** a fill element. **Pressed:** an overlay. **Disabled:** muted, with no hover or pressed.
- **Optional parts:** `icon` (+ `selectedIcon`) and `endContent` (counts, badges). Icon-only tabs are named by `label`.
- **Patterns:**
  - **Tabs** (`role="tablist"` / `tab` / `tabpanel`, `aria-selected`).
  - **Navigation** (links or buttons with `aria-current="true"`).
  - Both have **one tab stop**; arrow keys move focus, Home / End reach the ends.
- **Overflow:** horizontal scrolling with edge fades and scroll controls. `TabMenu` groups extra tabs behind a menu button.
- **`edge` padded / bleed:** aligns the first tab's text to the page content line.

## Styling options (Playground, page "Tabs options", Light and Dark)

Each option shows an M and an L strip (Overview selected, Activity hover, Members with a count, Files focused, Archive disabled) above a sample panel.

| Option | Selected | Unselected | Strip / panel | Fits EDS? |
|---|---|---|---|---|
| **A · Underline, neutral** | `Text/Primary` Bold + **`Graphic/Primary` indicator on `Component/Stroke-Selected`** (2 px M / 4 px L) | `Text/Secondary` Medium; hover / pressed = state layer | 1 px `Border/Subtle` rail under the strip; panel has no frame | Neutral selection (§3), the lightest; clearly different from SegmentedControl (bordered segments) and from Calendar / Pagination (filled cells). The Astryx model. |
| **B · Underline, brand** | as A, indicator `Graphic/Brand` | as A | as A | Today's look, cleaned up. **Against §3** (brand on selection). Tabs are navigation, so it can be argued, but it would be the only brand-coloured selection in the system. |
| **C · Folder** | `Surface/Raised` tab with a `Border/Input` frame open at the bottom, joining a framed `Surface/Raised` panel | as A | `Border/Input` rail; the panel is framed | Strong "this content belongs to this tab", good inside cards. Heavier, and the panel becomes part of the component's job (or a pattern). The sharp boxes fit EDS. |
| **D · Inverse block** | `Surface/Inverse` + `Text/Inverse` (like a Calendar day or a page cell) | as A | no rail | Bold and very clear, but it reads as a **selected chip or segment**: it competes with SegmentedControl and Pagination, and two of them on one screen would be confusing. |

## Recommendation

**A (neutral underline) as the one style.** It follows §3, matches Astryx, stays light inside Cards, and doesn't borrow the filled-selection look that Calendar and Pagination use for "the chosen value".

If you want a contained variant later, **C** could become a `Style` = Underline / Contained axis. That's not v1.

## Decisions needed

| # | Question | Recommendation | Why |
|---|---|---|---|
| T1 | Styling | **A** (see above). | |
| T2 | Rebuild or convert | **Convert in place** (keys kept): Card nests `Tabs`, and the Overview page uses both. | Same approach as Select. |
| T3 | `.Tab` axes | `Type` Unselected / Selected → **`Selected` False / True** (§2). `State` **Enabled / Hover / Pressed / Disabled** (Disabled only unselected). **`Focus`** = inset 2 px ring. `Size` M / L. **14 variants.** | Fills the missing states; §2 naming. |
| T4 | Label | Uppercase **`Label/S` / `M` Medium**; **Bold** when selected (like ListItem Selected). Unselected `Text/Secondary`, selected `Text/Primary`, disabled `Text/Disabled`. Drop the Light weight and the raw `Font/*` bindings. In code, reserve the bold width (Astryx's hidden twin). | §6b row style. Light is used nowhere else. |
| T5 | Indicator and rail | **The tab draws the indicator** (`Component/Stroke-Selected`: 2 / 4 px, `Graphic/Primary`). **The strip draws the rail** (`Show divider`, on: 1 px `Border/Subtle` under the whole strip, Fill or Hug). Tabs stop drawing their own bottom strokes. | One rail, no 1 px vs 2 px seams between tabs; Astryx `hasDivider`. |
| T6 | Icon and count | `.Tab` gets **`Show start icon` + `Start icon`** (`Icon/Size`, `Graphic/Secondary` → `Graphic/Primary` when selected) and **`Show count` + `Count`** (`UI/S` / `UI/M` `Text/Secondary`). | Astryx `icon` / `endContent`; counts are common (Members 12). |
| T7 | Overflow | Replace the hidden `scroll-button` frame (raw gradient) with **`Show overflow`** on `Tabs`: an end fade (`Surface/Background` → transparent, bound) plus a **Tertiary IconButton `chevron-right`**. No TabMenu in v1. | Fixes audit item 13 (raw gradient stops); same control language as Pagination. |
| T8 | Width and sizes | Keep **`Width` Fill / Hug** and **`Size` M / L**. Fill = equal-width tabs across the strip. | Already there, used by Card. |
| T9 | Tabs vs SegmentedControl | Docs: **Tabs switch between views or sections** (with panels, or navigation). **SegmentedControl switches a mode or filter of the same content.** | Keeps the two apart. |
| T10 | In code | Tabs pattern (`tablist` / `tab` / `tabpanel`, `aria-selected`) or navigation pattern (`aria-current="true"`); one tab stop, arrows / Home / End; disabled tabs `aria-disabled` and skipped on activation. | Astryx contract. |

## Out of scope
- Vertical tabs (SideNavigation covers vertical lists).
- TabMenu (overflow into a menu).
- `edge` bleed (a code layout concern).
- Contained style C (possible v2).

## Steps (each needs a "proceed")
1. **Options board** (done: "Tabs options" in the Playground). Eki picks a direction.
2. **Spike** of the chosen style with real states, icon and count, overflow; Light / Dark.
3. **`.Tab`** converted in place (14 variants; old `Type` → `Selected`).
4. **`Tabs`** converted in place (divider, overflow, slot kept). Check that Card and the Overview instances still read right.
5. **Verify + docs:** verifier, contrast, override tests; Tabs page (component frame, Specifications, Usage); Conventions; audit item 13; skill.
6. **Eki publishes.**

## Log
- **2026-11-08 · Inspection and options board** (Playground page "Tabs options", Light / Dark, options A–D at M and L).
  - Option C's selected tab still shows the strip rail under it (a seam). That would be fixed in the build if C is chosen.
- **2026-11-08 · Eki picked A**; everything else as recommended.
- **2026-11-08 · Step 2 (spike)**, Playground page "Tabs spike":
  - **`.Tab (spike)`** (`979:4939`, 14 variants): `Size` M / L × `Selected` False / True × `State` Enabled / Hover / Pressed (+ Disabled, unselected only).
    - Hugs; height `Component/Height`; `Component/Padding-X` on both sides; `Component/Gap`.
    - Label uppercase `Label/S` / `M` Medium in `Text/Secondary`. Selected: **Bold** `Text/Primary`. Disabled: `Text/Disabled`.
    - **Indicator:** `Graphic/Primary`, height `Component/Stroke-Selected` (2 px M / 4 px L).
    - State layer `Graphic/Primary` at `Opacity/Hover` / `Pressed`. Inset 2 px `Focus`.
    - Optional **start icon** (`Icon/Size`; `Graphic/Secondary`, `Graphic/Primary` when selected) and **count** (`UI/S` / `UI/M` `Text/Secondary`).
    - Properties `Label`, `Focus`, `Show start icon`, `Start icon`, `Show count`, `Count`.
  - **`Tabs (spike)`** (`979:5210`, 4 variants): `Size` M / L × `Width` Hug / Fill.
    - A **`Tabs` slot** of `.Tab`. Fill = equal widths (each tab grows).
    - **`Show divider`** (on): one 1 px `Border/Subtle` rail on `Component/Stroke`, drawn by the strip.
    - **`Show overflow`** (off): an end **fade** plus a Tertiary IconButton `chevron-right` ("More tabs") on a `Surface/Background` backing.
    - **Fade lesson:** binding gradient stops to a colour variable makes both stops opaque, so the fade became a hard cut. The fade is now a `Surface/Background` fill under an **alpha-gradient mask**, which keeps it on tokens.
  - Board in Light / Dark: states (icon + count, hover, focus, disabled); L Fill; overflow at 320 wide; no divider; inside a `Surface/Raised` card.
  - **Open:**
    - The overflow fade and button backing are `Surface/Background`; inside a card they need `Surface/Raised` (an override, or a `Surface` axis).
    - The L indicator is 4 px (`Component/Stroke-Selected`).
    - The count is plain text, not a badge.
- **2026-11-08 · Spike review (Eki):**
  - **Count = an Informative Tag** (not plain text).
  - The other two questions weren't answered, so they follow my recommendations: in cards, override the fade / backing colour (no `Surface` axis), and the L indicator stays 4 px (`Component/Stroke-Selected`).
- **2026-11-08 · Step 3: `.Tab` converted in place** (`1168:27344`). **The original 4 variants keep their node IDs and keys** (`1168:27321`, `1168:27345`, `17064:20108`, `17064:20111`) and are now the Enabled variants.
  - Renamed `Type` Unselected / Selected → **`Selected` False / True**. Added Hover / Pressed (both) and Disabled (unselected) as clones, **14 variants** in all.
  - **Anatomy:** optional `Start icon` › `Label` › `Count` + `Indicator` (absolute) + `Focus` (inset, absolute), with a state layer on Hover / Pressed.
    - `Count` is an **exposed Informative Tag, Size S**, at both tab sizes. An M tag (40 px) is too heavy inside a 56 px tab, and Informative Tags have no Disabled variant.
  - The old per-tab bottom strokes, the outset focus rect and the `Content` wrapper are removed.
  - The label keeps its node, so the `Label` overrides on the 76 instances survive ("University", "Basic education" on EDS Overview). It's restyled `Label/S` / `M` Medium (Bold when selected), with the raw `Font/*` bindings removed.
  - New properties: `Show start icon`, `Start icon` (default `layout-dashboard`), `Show count`.
  - **Verified:**
    - 0 raw or retired paints.
    - A check flagged `fontFamily` / `fontSize` bindings on the labels. That was a false positive: the EDS text styles bind `Font/UI` and `Text/Size/*` themselves, and every styled text reports them.
    - An icon + count instance renders correctly.
  - The indicator is offset inside the current `Tabs` variants because of old slot-instance overrides. Step 4 resets them.
- **2026-11-08 · Step 4: `Tabs` converted in place** (`2720:139984`, keys kept; 4 variants `Size` L / M × `Width` Fill / Hug).
  - **Removed** the hidden `scroll-button` frame (raw gradient stops).
  - The slot holds 4 fresh `.Tab` instances (Overview selected, Activity, Members, Files). Fill = each tab grows (equal widths).
  - **`Show divider`** (on): one `Border/Subtle` rail on `Component/Stroke`, absolute at the bottom, under the tabs, so the indicator covers it.
  - **`Show overflow`** (off): an end fade (a `Surface/Background` fill under an alpha-gradient mask) plus a Tertiary IconButton `chevron-right` "More tabs" on a `Surface/Background` backing. The root clips.
  - New description: when to use, overflow in cards, Tabs vs SegmentedControl.
  - **Regression I caused, and fixed:**
    - Rebuilding the main component's slot tabs threw away instance overrides that sat on those tab layers.
    - The EDS Overview instances lost their tabs. One went from "Daycare / Pre-school / Basic education / Upper secondary / University" to the 4 new defaults; the others went from 5 × "Tab" to 4 defaults.
    - All five were rebuilt from the labels recorded in the pre-check, with 5 tabs and the first selected.
    - **Lesson for the skill:** before replacing a main component's slot contents, re-create the slot contents on every live instance (or don't touch the main's slot).
  - Card's nested `Tabs` (`17065:55737`) is a hidden layer in `Section card` with no slot overrides, so it's unaffected.
  - **Verified:**
    - 0 raw paints. The mask's gradient is intentionally raw black alpha: it's a mask, not a colour.
    - Light-mode check of Hug M / L, Fill (640) and overflow (240 wide): the fade works.
  - **Open:** in Fill, long labels wrap to two lines ("BASIC EDUCATION" in a 740 wide, 5-tab strip on Overview). Truncation or Hug are the alternatives.
- **2026-11-08 · Width rules (Eki):**
  - **Figma:** Fill = equal widths with one-line truncated labels (option a).
  - **Code:** Fill shares the leftover space (option c).
  - **New code rule:** a tab's minimum width is its selected (bold) width, so selecting never changes widths.
- **2026-11-08 · Step 5: verify + docs.**
  - **Truncation:**
    - The `.Tab` label hugs on one line (auto width) by default.
    - In Fill strips (the Fill variants' default tabs and the live Fill instances on EDS Overview), labels are Fill + one-line ellipsis: "BASIC EDUC…".
    - Two API traps on the way, written into the skill: the order of truncation properties, and `layoutAlign=STRETCH` blocking auto width.
  - **Contrast:**

    | Pair | Result |
    |---|---|
    | Unselected labels (`Text/Secondary`) | 4.8:1 (Light Background) to 6.9:1 |
    | Selected labels and the indicator (`Text` / `Graphic/Primary`) | 14.5–19.8:1 |

    - The rail is decorative. Disabled labels are exempt.
  - **Tabs page rebuilt** from the ListItem template:
    - Component frame `17536:16205` holds both sets.
    - Specifications `17536:17502`: tab states, icon and count, strip (Hug, Fill truncation, no divider, overflow shown on Surface/Raised), Size.
    - Usage `17536:18476`: when to use, anatomy, states, the code rules including min width = bold width and Fill = `flex: 1 1 auto`.
    - The old Tabs / Examples / Specifications / Subcomponents frames are deleted. They were docs only; their demo instances went with them.
  - **Conventions:**
    - Repo §6e; Figma Conventions page section **6e · Tabs**.
    - Audit item 13 ticked off.
    - Skill: Tabs entry plus four API pitfalls.
