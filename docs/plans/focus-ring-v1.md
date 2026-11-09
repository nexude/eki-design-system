# Focus ring v1: plan

**Status:** built (2026-11-09); waiting for Eki to publish EDS Components · **Scope:** the keyboard focus indicator on every interactive EDS component (841 ring layers in 37 component sets) · **Date:** 2026-11-09 · **From:** Foundations F3 / F13

## Correction first
Foundations F3 said "the focus ring disappears on Brand buttons (1.12:1)". **That was wrong for Button.**
- Button, IconButton, the inputs, Tag, Checkbox, Radio, Toggle and Link use an **outset ring with a 2 px gap**. It sits on the page, not on the button fill.
- Against the page it passes: 4.22 Light / 6.92 Dark on Background, 5.62 / 5.34 on Raised.

The 1.12 problem is real, but somewhere else (see below).

## Current state (read 2026-11-09)

| Ring type | How it's drawn | Components (ring layers) |
|---|---|---|
| **Outset + gap** | A `Focus` rectangle 2 px larger than the control on each side; 2 px stroke outside, so the ring sits 2–4 px outside the edge with a transparent 2 px gap | Button 144, IconButton 144, PhoneInput 36, Checkbox 22, the other inputs 18 each, Tag 14, Link 6, RadioButton 8, Toggle 8, `.Choice` 2 |
| **Inset** | A `Focus` rectangle the size of the item, 2 px stroke inside | ListItem 60, Card 60, `.Calendar/Day` 36, `.Menu/Item` 24, `.Accordion/Item` 24, `.Tab` 12, `.Pagination/Page` 12, `.Pagination/Dot` 4 |
| **Legacy** (Later-scope components) | `Focus ring` layers, 3 px, several offsets (−2 / −1 / 0 / +3), some with no gap | Header parts, `.SideNavigation/Item` 24, `.Step` 5, `.NavigationLink` 18, LanguageSelector |

- **Colour:** `Border/Focus` everywhere (BrandRose/40 Light, /60 Dark).
- **Width and offset:** raw numbers (2 / 2). There are no tokens.
- **Visibility:** the `Focus` boolean on each component.

## Where the ring fails

| The ring sits on | Light | Dark | Where it happens |
|---|---|---|---|
| Page `Background` / `Raised` / `Foreground` | 4.22 / 5.62 / 5.05 | 6.92 / 5.34 / 6.38 | almost everywhere ✅ |
| `Surface/Inverse` (inset ring on a selected cell) | 3.53 | **2.71 ❌** | selected `.Calendar/Day`, current `.Pagination/Page` |
| `Surface/Brand` | **1.12 ❌** | **1.15 ❌** | any control placed on a Brand surface (Hero ×15 Brand backgrounds, Brand panels, a future Brand banner) |
| `Surface/Danger`, `Surface/Success` | **1.03 / 1.14 ❌** | **1.02 / 1.17 ❌** | controls on solid status fills |

**Target:** WCAG 2.2 non-text contrast, 3:1 against the adjacent colours (1.4.11). Also the AAA focus appearance guidance (2.4.13): at least 2 px thick, 3:1 against the unfocused state.

## The fix: a two-tone ring (ring + halo)
A 2 px `Border/Focus` ring with a 2 px **halo** between the ring and the control, in a new `Border/FocusHalo` colour. Whatever the ring sits on, one of its two bands contrasts.

| `Border/FocusHalo` | Light | Dark |
|---|---|---|
| Value | Monochrome/100 (white) | NeutralTeal/05 (the Dark page) |
| Ring vs halo | 5.95 | 6.92 |
| Halo vs Brand / Danger / Success fill | 6.68 / 5.77 / 6.77 | 7.97 / 7.04 / 8.11 |
| Halo vs Inverse | 21.0 | 18.8 |
| Halo vs page | 1.41 (blends in: looks like today's gap) | 1.00 (same) |

**On a normal page it looks exactly like today:** the halo fills the existing 2 px gap with a near-page colour. It only becomes visible where it's needed (coloured fills, selected cells, photos in Hero).

**Code** (one mixin):

```css
/* outset (standalone controls) */
.focus-ring:focus-visible {
  outline: var(--focus-width) solid var(--color-border-focus);
  outline-offset: var(--focus-offset);
  box-shadow: 0 0 0 var(--focus-offset) var(--color-border-focus-halo);
}

/* inset (rows, cells, tabs) */
.focus-ring-inset:focus-visible {
  box-shadow:
    inset 0 0 0 var(--focus-width) var(--color-border-focus),
    inset 0 0 0 calc(var(--focus-width) + var(--focus-offset)) var(--color-border-focus-halo);
}
```

## How the inset ring works (Eki asked)
It's the outset ring mirrored. In both, **rose faces the surroundings and the halo faces the component's own fill**:

```
Outset (Button, inputs…):  [control fill] | halo | ROSE | page
Inset (rows, cells, tabs): page/container | ROSE | halo | [item fill + content]
```

**The failing cases:**
- **Selected day / current page, Dark:** rose vs halo 6.92 (today rose vs white 2.71); halo vs white 18.8.
- **The same, Light:** 5.95; halo vs black 21.
- **Unselected row:** rose vs the container 5.62; the halo blends into the row (1.06), so it looks like today.

**Cost:** an inset ring takes space from inside the item. With a 2 px halo the band is 4 px instead of today's 2 px. Spike checks:
- the `.Tab` selected underline, 2 / 4 px at the bottom edge (already covered by today's ring);
- small items: `.Pagination/Dot` (24 / 32 px; Calendar days are 40 / 56 px, not 24). Both now move to outset (FR6);
- the Card Selected border (2 / 4 px `Border/Contrast`).

**Proposal FR7:** inset rings use a **1 px halo** (`Focus/Width / 2`). That's 3 px inside the item, and the rose still touches only the halo. Outset keeps the 2 px halo, which fills the existing gap at no cost. The spike shows both inset widths.

## Decisions needed

| # | Question | Recommendation | Why |
|---|---|---|---|
| FR1 | Two-tone everywhere, or only where it fails? | **Everywhere.** | One rule, nothing to remember per context. It also covers cases nobody drew yet (a button on a photo, a Brand banner). On normal pages it's invisible. |
| FR2 | Halo colour | **New `Border/FocusHalo`:** Monochrome/100 Light / NeutralTeal/05 Dark. | Highest contrast to the ring and to every solid fill. Reusing `Surface/Raised` would be 1.00 against Raised itself. That's fine as a halo, but it's a surface token used as a border, against the naming model. |
| FR3 | Tokens for width and offset (F13) | **Add `Focus/Width` 2 and `Focus/Offset` 2** to the Foundations Size collection (the same in every mode), with code syntax `--focus-width` / `--focus-offset`. Bind the ring's stroke weight to them. | The values exist only as raw numbers in 841 layers today. |
| FR4 | How to build it in Figma | **A private `.Focus` component** (`Type` Outset / Inset): ring + halo, bound to the tokens. Swap all v1 ring rectangles for instances, keeping each one's link to the component's `Focus` boolean. | The 841 ad-hoc rectangles become one source. A later change (colour, width, a third band) is one edit, and it matches the code mixin. The alternative, adding a halo rectangle next to each ring, doubles the layers and keeps them hand-drawn. |
| FR5 | Scope of the swap | **v1 components only:** Button, IconButton, all inputs, Tag, `.Choice`, Checkbox, RadioButton, Toggle, Link, Card, ListItem, `.Menu/Item`, `.Tab`, `.Accordion/Item`, `.Calendar/Day`, `.Pagination/Page` / `Dot` (≈ 780 layers). **Leave** the legacy rings (Header parts, SideNavigation, `.Step`, `.NavigationLink`) for their own reworks. | Those components get rebuilt anyway; touching them now is wasted work. |
| FR7 | Inset halo width | **2 px, the same as outset** (Eki, after the spike). | More consistent, and it doesn't break anything in the spike (Tab underline, menu rows). Both ring types use `Focus/Width` for the rose band and `Focus/Offset` for the halo. |
| FR6 | Outset vs inset rule | **Outset by default.** Inset only for items that span their container edge to edge, or sit in a clipping / scrolling container: ListItem, `.Menu/Item`, `.Accordion/Item`, `.Tab`. **Card, `.Calendar/Day`, `.Pagination/Page` and `.Pagination/Dot` move to outset.** | Checked 2026-11-09: Calendar and Pagination cells touch, but nothing clips them. In code the focused cell gets `z-index`. Card needs its ring outside the clipped frame. Tabs clip, and Menu's item list clips. Outset fixes the "small items" and Card-border cases and keeps the Card Selected border visible. |

## Out of scope
- **The legacy rings** in Later-scope components (FR5).
- **Focus *order* and focus trapping:** those are code behaviour, already in Conventions §6h.
- **Changing the ring colour:** rose stays the one keyboard-only signal.

## Steps (each needs a "proceed")
1. **Spike** in the Playground, in Light and Dark. The two-tone ring on:
   - Primary Brand / Danger / Success buttons on the page and on a Brand Hero;
   - a Secondary button on Raised;
   - an input;
   - a selected `.Calendar/Day` and the current `.Pagination/Page` (inset on Inverse);
   - a ListItem row.
   
   Each next to today's ring.
2. **Foundations:** add `Border/FocusHalo` (Color), and `Focus/Width` and `Focus/Offset` (Size). **Eki publishes.**
3. **EDS Components:**
   - Build `.Focus` (Outset / Inset).
   - Swap the v1 ring rectangles for instances: record each layer's position, its `Focus` boolean link and its parent first, so every swap can be rolled back.
   - Verify: same geometry, and the `Focus` toggle still works on each component. Screenshot every v1 component with Focus on, in Light and Dark.
   - **Eki publishes.**
4. **Docs:** Conventions §4 (focus), the skill, the audit, and F3 / F13 in `foundations-v1.md`.

## Log
- **2026-11-09 · Inspection.**
  - 841 ring layers read: type, geometry, and the fill under each inset ring.
  - Contrast computed for the ring on 7 surfaces, and for two halo candidates.
  - The F3 finding was corrected: Button rings are outset.
- **2026-11-09 · Eki asked how two-tone works for inset rings.** It's mirrored: rose at the outer edge, the halo inside. Added FR7 (a 1 px inset halo) and the spike checks.
- **2026-11-09 · Eki asked whether Tab / Calendar / Pagination / Card need inset.** Checked gaps and clipping: Card, Calendar day and Pagination page / dot can go **outset**. Tab, ListItem, Menu item and Accordion item stay **inset** (they clip or span edge to edge). FR6 updated. Corrected: the smallest Calendar day is 40 px.
- **2026-11-09 · Decisions (Eki):** FR1–FR7 as recommended:
  - two-tone everywhere;
  - `Border/FocusHalo` (white / NeutralTeal/05);
  - `Focus/Width` and `Focus/Offset` 2;
  - a `.Focus` component (Outset / Inset), v1 scope only;
  - outset by default, inset for edge-to-edge / clipped items;
  - inset halo 1 px.
- **2026-11-09 · Spike** (Playground page "Focus ring spike"; Light and Dark panels with real EDS instances; the two-tone rings are drawn as overlays):
  - **A:** Primary Brand / Danger / Success and Secondary Neutral buttons, plus a TextField, on the page: today vs two-tone outset.
  - **B:** the same on a `Surface/Brand` band (Hero / banner case). Today the rose touches the fill; two-tone keeps the halo between them.
  - **C:** moving to outset: a selected Calendar day (the 12th, set Selected), the current Pagination page, the current dot, a selected Selectable Card. Today inset vs two-tone outset.
  - **D:** staying inset: the selected Tab, a ListItem, a Menu item, an Accordion header. Today vs two-tone with a 1 px halo vs a 2 px halo.
- **2026-11-09 · Spike review (Eki):** the inset halo is **2 px** too (FR7 changed from 1 px): more consistent, nothing breaks. Next: step 2, the Foundations tokens.
- **2026-11-09 · Step 2 done** (Foundations):
  - `Border/FocusHalo`: Color, Light Monochrome/100, Dark NeutralTeal/05; scope stroke colour; `--color-border-focus-halo`.
  - `Focus/Width` 2: Size, every mode; scope stroke width; `--focus-width`.
  - `Focus/Offset` 2: Size, every mode; scopes stroke width and gap; `--focus-offset`.
  - All three have descriptions. Waiting for Eki to publish.
- **2026-11-09 · Step 3 done** (EDS Components):
  - **`.Focus`** (`17620:16407`, Foundation page), Type Outset / Inset: `Halo` + `Ring` rectangles bound to `Border/FocusHalo` / `Border/Focus` and `Focus/Offset` / `Focus/Width`; Stretch constraints; a description with the CSS.
  - **Swapped 756 v1 rings** (Button test, then three batches; every original recorded in `eds.focus` / `test_Button`, `b1`–`b3`, 0 errors). Each instance:
    - sits at the item's exact bounds;
    - is absolute in auto-layout parents;
    - keeps its link to the component's `Focus` (or `Focus input`) boolean.

    RadioButton's round ring: both bands' radius overridden to full.
  - **Moved to outset:** Card (60; clipping turned off on its variants), `.Calendar/Day` 36, `.Pagination/Page` 12, `.Pagination/Dot` 4. Pagination's page input (4) changed from a no-gap ring to outset like the other inputs.
  - **Inset:** ListItem 60, `.Menu/Item` 24, `.Tab` 12, `.Accordion/Item` 24.
  - **Check:**
    - A temporary board with every v1 component focused, in Light and Dark: correct everywhere, including the selected Calendar day and the current page on Inverse fills.
    - 0 old rings left in v1 components. 89 legacy rings remain in Later-scope components, as decided.
