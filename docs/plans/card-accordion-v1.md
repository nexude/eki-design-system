# Card + Accordion v1: plan

**Status:** signed off 2026-11-08 (all as recommended); steps 1–5 done, awaiting publish · **Scope (EDS Components):**
- Card page: `Text card` (`382:5947`), `Image card` (`389:6505`), `Section card` (`16840:28288`), `.Card header` (`16840:28191`).
- LinkBox page: `Linkbox` (9 variants).
- Accordion page: `Accordion` (`636:10452`).

**Date:** 2026-11-08
**Brief (Eki):** rework Accordion together with Card; they should share styling. Both are a mess. Come up with feature and structure ideas.

## Current state (read 2026-11-08)

| Component | Variants / props | Instances | Problems |
|---|---|---|---|
| `Text card` | `Border` None / Default; top icon, category tag, title, text, button, bottom icon (11 props) | 8 (Card page, EDS Overview, an unused `[Documentation note]`) | Fixed anatomy; arrow icons top *and* bottom; raw `Font/*` sizes; `Component/Radius`; no clickable / selected state. |
| `Image card` | `Border` None / Default; image, category, tags, info, support text ("Ohjeteksti", a leftover in Finnish) | 2 | A separate component for the same card with media. |
| `Section card` + `.Card header` | one variant; a header bar (title, arrow, two Tags, a menu) + body (Notification, title, text, button) | 0 (+2 headers) | A one-off layout baked into a component. |
| `Linkbox` | `Type` Default / With border / No background × `Size` S / M / L | 26 (LinkBox page, EDS Overview) | **Is a clickable card**, under another name; no hover or focus states. |
| `Accordion` | `Style` Basic / Card / Header × `Size` S / M / L × `Open`; title, text, icon, image, a bottom "Close" text button, `Show Focus ring` | 22 (Accordion page, EDS Overview) | Three styles that overlap with Card; a redundant Close button; heading fonts via raw variables; no hover / pressed / disabled; outset focus. |

Nothing outside the docs pages and EDS Overview uses any of them, so **everything can be rebuilt from scratch** and the old sets deleted after their docs instances are swapped or rebuilt.

## Astryx reference
- **`Card`:** a plain container: `variant` (default = border; transparent; muted; colour tints), `padding` on the spacing scale, `elevation` none / low / med / high. Content is free (children).
- **`ClickableCard`:** the whole card is a link or button.
- **`SelectableCard`:** an inset selection ring.
- **`Collapsible` + `CollapsibleGroup`:** `single` / `multiple` open mode, optional divider chrome, density, chevron position (start / end).

## The shared idea: one container anatomy, two components

Card and Accordion share a **container standard** (like §6b's row anatomy), built into each, not nested:

| Part | Card | Accordion item |
|---|---|---|
| **Surface** | `Surface` = **Raised** (`Surface/Raised` + 1 px `Border/Subtle`) / **Outline** (no fill + 1 px `Border/Input`) / **Muted** (`Surface/Foreground`, no border). Sharp, no shadow. | the same three, on the item (Contained), or none (Flush rows with dividers) |
| **Header** | optional `Start` (icon or avatar) › `Title` (`UI/M` / `L` Bold, sentence case, wraps) + `Description` (`UI/S` / `M` `Text/Secondary`) › `Trailing` (Tag, IconButton menu) | the same header + a `chevron-down` / `chevron-up` at the end; **the whole header is the button** |
| **Body** | a **slot** (any content) | a **slot**, shown when `Open=True` |
| **Footer** | optional actions row (Buttons, a Link) | n/a |
| **Media** | optional image, `Media` = None / Top / Start (horizontal card), 16:9 / 1:1 | n/a |
| **Spacing** | padding `Space/16` (M) / `Space/24` (L); gaps `Space/8` / `Space/12` | the same padding; header min height `Component/Height` |
| **States** | Static; **Clickable** (state layer over the card, inset `Focus` ring, `Border/Strong` on hover); **Selectable** (border model: `Border/Contrast` on `Component/Stroke-Selected` + a check, like Tag / segments) | header: Enabled / Hover / Pressed (state layer) / Disabled; inset `Focus` |

A **Contained Accordion item is visually a Card with a collapsible body**, which is the shared styling Eki asked for. A **Flush Accordion** is a list of rows (dividers, no surface), which also fits FAQs and settings.

## Feature ideas (for Eki to pick)

**Card**
1. **One `Card`** replacing Text card, Image card, Section card and LinkBox. Toggles: `Show header`, `Show media`, `Show footer`, plus a **body slot**.
2. **`Interaction`** = Static / Clickable / Selectable:
   - **Clickable** replaces LinkBox: one link target, with an optional end arrow or chevron in the header.
   - **Selectable** is for option cards: plan pickers, "choose a template". It complements RadioButton / Checkbox when options need more than a label.
3. **`Surface`** = Raised / Outline / Muted (Astryx default / transparent / muted, minus the colour tints; status colour belongs to Notification).
4. **Media:** `Media` = None / Top / Start (a horizontal card for lists), with an aspect-ratio frame. The image fills and crops.
5. **Header actions:** a Tag (status or category) and an IconButton `dots-vertical` menu. In a clickable card, the menu is the only allowed nested control.
6. **`Header divider`:** a 1 px rail under the header, replacing Section card's header bar.
7. **Size** M / L (padding and type scale), not S / M / L.
8. *(Later)* a loading skeleton state, and a "stat card" pattern (big number + label) as a doc example, not a component.

**Accordion**
1. **`Accordion`** (group, a slot of items) + **`.Accordion/Item`**. `Style` = **Flush** (rows with dividers, no surface) / **Contained** (each item a Card surface, `Space/8` apart).
2. **Item:**
   - Header: optional icon, title, description, an optional Tag or count, chevron at the end.
   - `Open` False / True; `State` Enabled / Hover / Pressed / Disabled; `Focus`.
   - The body is a slot.
3. **Drop the bottom "Close" text button.** The header toggles; for very long bodies the docs suggest splitting into more items.
4. **Chevron position:** end only in Figma (Astryx allows start). Keep one.
5. **Code:** `type="single" | "multiple"`; headers are buttons with `aria-expanded` / `aria-controls`, inside a heading element at the right level; Enter / Space toggle.
6. **Not** a Card variant: Accordion has group semantics (single / multiple), and Flush has no surface.

## Decisions needed

| # | Question | Recommendation |
|---|---|---|
| C1 | Consolidate Text card, Image card, Section card, LinkBox → **one `Card`** | Yes. Rebuild from scratch; swap the docs / Overview instances; delete the old sets. |
| C2 | Card axes | `Surface` Raised / Outline / Muted × `Interaction` Static / Clickable / Selectable × `Size` M / L (+ `State` Hover / Pressed for Clickable, `Selected` for Selectable). Media and header / footer are toggles. **~30 variants** (sparse). |
| C3 | Media | `Show media` + `Media position` Top / Start (variant), 16:9 frame (Top) / 1:1 (Start). |
| C4 | Title style | `UI/M` / `L` **Bold**, sentence case (same as Notification titles). Not the Heading styles: card titles are labels of a unit, and the page's heading levels belong to code (`as="h3"`). |
| C5 | Clickable card affordance | The whole card is the target; a trailing `arrow-right` in the header (on by default, can be hidden); hover = state layer + `Border/Strong`; focus = inset ring. No nested buttons except the overflow menu. |
| C6 | Radius and shadow | **Sharp, no shadow** (EDS is flat; shadows are for floating things: menus, toasts, popovers). |
| A1 | Accordion structure | `Accordion` (slot) + `.Accordion/Item`; `Style` Flush / Contained; `Size` M / L. |
| A2 | Item header | Shared header anatomy + end chevron; the whole header toggles; state layer; inset focus. |
| A3 | Close button at the bottom | **Drop it.** |
| A4 | Open mode | Code only (`single` / `multiple`); docs show both. |

## Out of scope
- Tooltip (parked; see the note below).
- Hero, Highlight, Dialog (their own items).
- Card grids / masonry (layout).
- Drag-to-reorder cards.

## Tooltip note (Eki asked whether browser defaults are enough)

Parking the Figma Tooltip is fine. But **the native `title` tooltip isn't enough in code** for EDS's icon-only IconButtons:
- it never appears on keyboard focus;
- it never appears on touch;
- it shows after a long, unstyled delay;
- screen readers treat `title` inconsistently.

The accessible name already comes from the IconButton's `Label` (`aria-label`), so nothing breaks. But sighted keyboard and mouse users don't see what an icon does until the tooltip arrives. When the code library starts, use a small tooltip primitive (on hover and focus, dismissable with Esc, WCAG 1.4.13) for icon-only controls. The Figma side can stay parked until then.

## Steps (each needs a "proceed")
1. **Options board + spike** in the Playground:
   - Card surfaces × interactions (static, clickable hover / focus, selectable on / off), media top / start, header with Tag + menu, header divider, footer.
   - Accordion Flush vs Contained, open / closed, states.
   - A combined page example; Light / Dark.
2. **`Card`** in the library (new page content on the Card page).
3. **`Accordion` + `.Accordion/Item`** in the library.
4. **Migrate + delete:** swap or rebuild the docs / EDS Overview instances; delete Text card, Image card, Section card, `.Card header`, Linkbox, the old Accordion and their docs (listed first, with counts).
5. **Verify + docs:** verifier, contrast; Card and Accordion pages; the LinkBox page removed or redirected; Conventions (new container section); audit (17 Accordion; Card / LinkBox in Phase 6); skill.
6. **Eki publishes.**

## Log
- **2026-11-08 · Inspection.** Instances are only on docs pages and EDS Overview: Accordion 22, Text card 8, Image card 2, Section card 0, `.Card header` 2, Linkbox 26. Astryx Card / ClickableCard / SelectableCard / Collapsible / CollapsibleGroup read.
- **2026-11-08 · Signed off: all as recommended** (one Card replacing four components and LinkBox; Selectable in v1; UI Bold titles; Accordion Flush + Contained).
- **2026-11-08 · Step 1 (spike)**, Playground page "Card + Accordion spike" (frames, M only, Light / Dark):
  - **Card surfaces:** Raised (`Surface/Raised` + `Border/Subtle`), Outline (`Border/Input`), Muted (`Surface/Foreground`).
    - Each shows header (icon › title `UI/M` Bold + description `UI/S` `Text/Secondary` › Informative Tag S › `dots-vertical` IconButton), body text, and footer (Secondary + Tertiary Button S).
    - Content padding `Space/16`, gaps `Space/12` / `Space/4`.
  - **Card interaction:**
    - Clickable: end `arrow-right`. Hover = `Border/Strong` + state layer. Focus = inset 2 px `Border/Focus`.
    - Selectable: unselected = Raised; selected = inset `Border/Contrast` on `Component/Stroke-Selected` + a filled `circle-check` top-end.
  - **Media:**
    - Top: a 16:9 `Surface/Foreground` frame with a `photo` placeholder; on a clickable card.
    - Start: a 120 px square, horizontal card.
  - **Header divider:** the Section card replacement, with Primary / Tertiary footer actions.
  - **Accordion Flush:**
    - Rows with `Border/Subtle` rails (top of the group, bottom of each item).
    - Header padding `Space/16` / `Space/12`, min height `Component/Height`; title `UI/M` Bold; end `chevron-down` / `chevron-up`; an optional Tag.
    - Shown: open, hover and focus rows.
  - **Accordion Contained:** each item is a Raised card, `Space/8` apart, with descriptions.
  - **Open:**
    - Footer button size (S in an M card).
    - The selectable indicator: a check only when selected, or a Radio / Checkbox always visible.
    - Outline cards use `Border/Input`, which is 2.97:1 on Light Background (the known Foundations item).
- **2026-11-08 · Spike review (Eki):**
  - All as recommended: footer buttons match the card size; Selectable shows an always-visible RadioButton; Outline stays on `Border/Input`.
  - **New: "stronger card headers for dashboard views"** (Eki's dashboard screenshot: big uppercase titles with a link arrow, a menu at the end, a full-width divider, body below). Added as **`Type=Panel`**, which absorbs the old Section card.
- **2026-11-08 · Step 2: `Card`** (`17551:20538`, Card page), **78 variants**:
  - **`Type=Content`** (72): `Surface` Raised / Outline / Muted × `Interaction` (Static; Clickable Enabled / Hover / Pressed; Selectable `Selected` False / True) × `Layout` Vertical / Horizontal × `Size` M / L.
  - **`Type=Panel`** (6): Static, Vertical, `Surface` × `Size`.
  - **Content anatomy:**
    - Media: `Surface/Foreground` + a `photo` placeholder. Vertical: 16:9 on top. Horizontal: 120 / 160 at the start.
    - Content (padding `Space/16` / `Space/24`; gap `Space/12` / `Space/16`).
    - Header: optional start icon › title `UI/M` / `L` Bold + description `UI/S` / `M` `Text/Secondary` › Tag (exposed Informative S) › Menu (IconButton `dots-vertical`) or the Selectable **RadioButton** indicator (exposed, Checked = Selected) › Arrow (Clickable).
    - Body: a slot. Footer: two exposed Buttons (Secondary + Tertiary) at the card's size.
  - **Panel anatomy:**
    - Header: title **`Label/L` / `XL` Medium, uppercase** › link arrow › spacer › Tag › Menu. Padding `Space/16`–`24` / `Space/12`–`16`, min height `Component/Height`.
    - A full-width 1 px `Border/Subtle` divider, then the Body slot + footer.
  - **States:**
    - Clickable Hover / Pressed: `Border/Strong` (Raised / Outline) + a `Graphic/Primary` state layer at `Opacity/Hover` / `Pressed`.
    - Selectable selected: an inset `Border/Contrast` ring on `Component/Stroke-Selected`.
    - Focus: an inset 2 px `Border/Focus`, behind the `Focus` property.
  - **Properties:**
    - Texts: `Title`, `Description`.
    - Toggles: `Show description` (on), `Show start icon` + `Start icon`, `Show tag`, `Show menu`, `Show arrow` (on), `Show media`, `Show footer`, `Focus`.
    - Slot: `Body`.
  - **Verified:**
    - 0 raw paints, all text styled, one SLOT per instance.
    - Preview: a full content card, a clickable media card on hover, a selected selectable card, a horizontal clickable card, and Today / Tasks / Inbox panels like Eki's dashboard.
- **2026-11-08 · Eki's Card edits (kept as the design):**
  - The **Raised Panel is removed** (76 variants now).
  - Panel Outline uses `Border/Subtle`.
  - Panel title is **`Label/L` Bold** (uppercase); header gap `Space/12`, padding 12 / 16.
  - New **`Show Action`**: a Primary Brand Button S in the panel header.
  - `Show menu` defaults on.
- **2026-11-08 · Step 3: Accordion** (Accordion page; the old set is renamed `Accordion (old)` until step 4).
  - **`.Accordion/Item`** (`17554:16619`), **28 variants**: `Style` Flush / Contained × `Size` M / L × `Open` (Enabled / Hover / Pressed) + closed Disabled.
    - Flush: a bottom 1 px `Border/Subtle` rail. Contained: `Surface/Raised` + `Border/Subtle`.
    - Header: the whole header is the toggle. Padding `Space/16` / `Space/24` × `Space/12` / `Space/16`, min height `Component/Height`. Content: optional start icon › title `UI/M` / `L` Bold + description (off) › exposed Tag (off) › `chevron-down` / `chevron-up`.
    - States: state layer at `Opacity/Hover` / `Pressed`; inset `Focus` ring; Disabled in `Text` / `Graphic/Disabled`.
    - Open adds a Body **slot** (padding on the sides and bottom).
    - Properties: `Title`, `Description`, `Show description`, `Show start icon`, `Start icon`, `Show tag`, `Focus`, `Body`.
  - **`Accordion`** (`17554:16920`), 4 variants: `Style` × `Size`, width 560 / 720.
    - An **`Items` slot** (preferred `.Accordion/Item`). Flush draws a top rail; Contained spaces its items `Space/8`.
    - Default content: 3 items, the second open.
  - **Verified:**
    - 0 raw paints, all text styled.
    - Preview: Flush with open, hover, disabled and focused-with-tag items; Contained with a description.
- **2026-11-08 · Step 4: migrate + delete.**
  - **Swapped 19 instances** outside the old docs frames to the new components, carrying title, text and toggles across. 0 failures; 0 old instances left outside the frames.

    | Old | New |
    |---|---|
    | 6 Text cards (3 on EDS Overview, 3 inside the unused `[Documentation note]` component) | `Card` Content Static (Border None → Raised, Default → Outline; body text into the Body slot; footer if the old card showed a button) |
    | 1 Image card | Content Static Outline + media |
    | 4 Linkboxes | Content **Clickable** Outline (title, description, media) |
    | 8 Accordions | `.Accordion/Item` (Basic → Flush, Card → Contained, S → M, Open kept, body text into the slot) |

    Two accordions nested inside other accordion instances went with their parents.
  - **Deleted 8 docs frames, with the old sets inside them:**
    - Card page: Card + 2 Examples, holding Text card, Image card, Section card and `.Card header`.
    - LinkBox page: LinkBox + Examples, holding Linkbox.
    - Accordion page: Accordion + Examples + Specifications, holding the old Accordion.
  - The new `Card`, `.Accordion/Item` and `Accordion` sets are intact. **The LinkBox page is now empty**; step 5 removes it (or Eki keeps it as a redirect note).
- **2026-11-08 · Step 5: verify + docs.**
  - **The LinkBox page is deleted** (empty after step 4; Eki's call).
  - **Contrast:**

    | Pair | Light | Dark |
    |---|---|---|
    | Titles (`Text/Primary`) on Raised / Muted / Background | 14.9–19.8:1 | 14.5–18.8:1 |
    | Descriptions (`Text/Secondary`) on Raised / Muted / Background | 4.8–6.4:1 | 5.4–6.9:1 |

    - The selection ring is `Border/Contrast` (14:1 or more).
    - Outline cards' `Border/Input` is the known 2.97:1 (Foundations item); the content carries the meaning.
  - **Card page:**
    - Component frame: the 76-variant set.
    - Specifications `17556:17196`: Surface; Interaction (clickable, hover, pressed, focus, selectable, selected); Layout and media; Panel (Outline with Action, Muted); Size.
    - Usage `17556:18884`: when to use, anatomy, states and options, the code rules (stretched link, radio group, heading levels).
  - **Accordion page:**
    - Component frame: Accordion + `.Accordion/Item`.
    - Specifications: Style; Item states; Options (icon, description, tag); Size.
    - Usage: when to use / not; anatomy; no Close button; code (`aria-expanded`, `single` / `multiple`, `hidden="until-found"`).
  - **Repo:** Conventions **§6g Containers** (also on the Figma Conventions page); audit item 17 and the Card / Linkbox Phase 6 lines; the skill.
