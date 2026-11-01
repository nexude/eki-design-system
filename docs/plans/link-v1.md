# Link v1: plan

**Status:** signed off 2026-11-01 (K1–K6 as recommended; K7 dropped). Done and published 2026-11-01. · **Scope:** `Link` component set (`1052:22409`) and `.NavigationLink` (`442:7931`) on the Link page of EDS Components · **Date:** 2026-11-01
**Eki's direction:**
- Enabled S and M (as Eki changed them) are the verified structure.
- No L size.
- `.NavigationLink` is deprecated: Link covers that role.
- Inline text links aren't components, in Figma or in code. They copy Link's style.

## Current state (read 2026-11-01)
- **Variants:** 6, Size S / M × State Enabled / Hover / Pressed. `Visited` is gone, and L is gone.
- **Properties:** `Link text` (text), `Show left icon`, `Show right icon`, `Focus` (**default True**), Size, State. There are no instance-swap properties for the icons.
- **Enabled S / M (the reference):**
  - The root is auto-layout, hug × fixed. `height` = `Component/Height` (24 / 40), `itemSpacing` = `Component/Gap`, no padding, explicit Size mode.
  - Children:
    - `Focus` (absolute, `Border/Focus`, linked to `Focus`)
    - `iconStart` (`chevron-left`, `Icon/Size`)
    - `Link text` (`Text/Brand`, `UI/S Medium` / `UI/M Medium`)
    - `iconEnd` (`external-link`)
  - **S has an underline. M does not.**
- **Hover / Pressed:** still the old structure.
  - Text on `Text/BrandHover`; the M Hover uses `UI/S`, the wrong size.
  - Gap on the Responsive `Layout/XXS`.
  - The focus layer is named `focus-ring`, there's no height binding and no explicit Size mode.
  - There's no state layer.
- **`.NavigationLink`:** private (dot prefix, so it isn't published), 18 variants. Properties: State, Size (Small … "Extra extra large"), Underline (On hover / By default), External, Focus.

## Underline: answer and rule
- **Inline links:** Figma keeps the body text style when underline is applied to a range (tested 2026-11-01). No extra styles are needed.
- **Link component: it does need underlined styles.** Its labels are bound to the `Label` text property. Any text-styling write (style, underline, even a range) to one bound label is pushed to **every** label bound to that property, and re-linking resets range-level formatting. Per-variant sizes plus an override underline can't coexist. Solved with two text styles, `UI/S Medium Underline` and `UI/M Medium Underline` (copies of the Medium styles + 1 px underline, same font and size variables).
- **Rule:** links are `Text/Brand` + underline at rest, with **thickness 1 px** set explicitly (not Auto) and offset Auto.
- **Code:** `text-decoration: underline; text-decoration-thickness: 1px` (offset to match).
- **Inline links:** select the range in the body text, then apply `Text/Brand` + underline (1 px). The body text style stays. There's no component for inline links. In code, `<a>` in running text gets the same link rule. Hover and pressed for inline links use the background tint (`color-mix`, see Conventions §4), which follows line wraps.

## Decisions needed

| # | Question | Recommendation | Why |
|---|---|---|---|
| K1 | M Enabled has no underline. Oversight? | **Add it** (1 px), same as S. | Without it, M fails WCAG 1.4.1 (link vs body text is 3.1:1 and colour alone). |
| K2 | Underline thickness | **1 px explicit** on all variants. | It matches S1-b and code. Auto varies by font and size. |
| K3 | Where the state layer sits | **Full component bounds** (24 / 40 tall, hugging the width), the same as buttons. | It reads as the hit area, matches the button mechanism, and needs no extra padding token. Downside: at M (40 px tall) the tint is a tall band behind 16 px text. If that looks heavy, the alternative is a layer that hugs only the text row (icon height). |
| K4 | `Focus` default is True | **Set to False.** | Every placed link currently shows a focus ring by default. |
| K5 | Property names | **`Show start icon` / `Show end icon`, plus `Start icon` / `End icon` swap properties, and `Link text` → `Label`.** | Conventions §1: start / end naming and `Label` for the main text. Renaming keeps the IDs, so overrides survive. |
| K6 | `Visited` | **Leave it out.** | It's a browser state the code handles. Not drawing it in Figma is the common practice. |

## Steps (each needs a "proceed")
1. ✅ **Reference (Enabled S / M):**
   - apply K1, K2, K4, K5
   - add the `State layer` (first child, `Graphic/Brand` = the Graphic counterpart of `Text/Brand`, `Opacity/Hover`, hidden)
   - rename the icon layers to match (`iconStart` / `iconEnd` are fine)
2. ✅ **Hover / Pressed S / M:** restructure in place (keys and the `Link text` node kept, so label overrides survive):
   - root and gap bindings, explicit Size mode
   - `Text/Brand` + the correct text style + underline
   - `focus-ring` → `Focus`
   - icon layers in reference order
   - State layer visible, with `Opacity/Hover` / `Opacity/Pressed`

   Test with a temporary instance.
3. ✅ **Deprecate `.NavigationLink`:**
   - First line of its description: `Status: Deprecated. Use Link.`
   - List its instances (Header, Footer, docs). Swapping them to Link happens in the Header / Footer reworks (Later scope), because Link has no sizes above M.
   - It isn't published, so there's no consumer-file risk.
   - Move it to a `🧊 Quarantine` page only when its last use is gone.
4. ✅ **Verify and document:**
   - verifier (structure = reference, tokens, underline 1 px, no Hover / Active / local / raw colours), contrast, review grid
   - Conventions §4 Links row + the inline-link recipe (md + Figma page)
   - skill: Link uses the height model; inline links copy the style
   - audit (Phase 4, item 4)
5. ✅ **Eki publishes.**

## Notes
- The skill and the audit currently say "inline text components (Link) don't use the Size pattern". That's outdated: the Link *component* uses the height model, and only *inline* links are plain text styling. Fixed in step 4.
- The local `Font/UI` and `Text/Size/*` bindings on the label come from the text style (Brand and Responsive collections in this file). They're valid, not ghosts.

## Log
- **Step 1 (2026-11-01):**
  - Enabled S / M are the reference:
    - `State layer` (first child, `Graphic/Brand`, `Opacity/Hover`, hidden)
    - `Focus` (2 px, 2 px outset, Stretch / Stretch)
    - `iconStart`, `Label`, `iconEnd`, with icon vectors on `Graphic/Brand`
  - **Properties:**
    - `Show left / right icon` → `Show start / end icon`, `Link text` → `Label` (IDs kept)
    - new `Start icon` / `End icon` swaps (defaults `chevron-left` / `external-link`)
    - `Focus` default False (K4)
  - **Override test:** a temporary instance kept "Read the terms" and the hidden start icon through the renames.
  - **Underline:** see "Link component: it does need underlined styles" above. Two text styles were created, and all six labels were set (S → `UI/S Medium Underline` 16 px, M → `UI/M Medium Underline` 18 px). The sequence: unlink → set each style → reset the `Label` default to plain text → re-link. Every label keeps its style after re-linking.
  - **Test:** an M instance with "Read the terms of use" keeps `UI/M Medium Underline`. Switched to S, it gets `UI/S Medium Underline` with the text kept.
  - On the way, M was temporarily set to `UI/S` (the propagation). That explains why M Hover was on `UI/S` when inspected.
- **Step 2 (2026-11-01):** Hover / Pressed S / M restructured in place (keys and label nodes kept).
  - Root: height on `Component/Height`, gap on `Component/Gap` (was the Responsive `Layout/XXS`), explicit Size mode.
  - Icon layers renamed `iconStart` / `iconEnd` and linked to `Show start / end icon` + `Start / End icon`. Icons on `Icon/Size` × 2 and `Graphic/Brand`.
  - Label colour `Text/BrandHover` → `Text/Brand`.
  - `focus-ring` → `Focus` (standard ring).
  - `State layer` visible, `Opacity/Hover` / `Opacity/Pressed`.
  - **Override test:** an S Hover instance with "Privacy policy" and the start icon hidden kept both.
  - **Verifier: 6 / 6** (structure = reference per size, label style and underline, `Text/Brand`, state layer visibility, height, no retired / local / raw colours).
  - **Found and fixed:** 6 icon instances in the old S / M Hover and Pressed had an **explicit S Size mode**, so M Pressed icons rendered at 16 px. Cleared, so they follow the variant (16 / 24). The verifier should also check for explicit modes on nested icon instances.
- **Step 3 (2026-11-01):** the `.NavigationLink` description now starts with "Status: Deprecated. Use Link…". **648 instances** (via `getInstancesAsync`):

  | Where | Instances | Swapped to Link in |
  |---|---|---|
  | Header family (LanguageSelector, UniversalBar, ActionBar, ActionItem, MobileMenu, NavigationMenu, Login, `.Dropdown.link`) | ~360 | Header rework |
  | Footer | 186 | Footer rework |
  | EDS Overview docs | 76 | docs pass |
  | Breadcrumb | 26 | Breadcrumb rework |

  - About half of the Header instances are inside components that sit on no page (orphaned definitions, already known).
  - Nothing is swapped now: Link has no sizes above M, and all owners are Later scope.
  - Quarantine and delete once the count reaches 0.
- **Step 4 (2026-11-01):**
  - **Verifier 6 / 6:** no explicit modes on nested icons, no retired / local / raw colours, labels on the underline styles, state layers correct.
  - **Contrast:**
    - label vs background with the state layer: Light 6.31 / 5.60 / 5.27, Dark 7.97 / 7.11 / 6.63 (Enabled / Hover / Pressed)
    - link vs body text: 3.14 (Light) / 2.35 (Dark). That's why the underline is required (WCAG 1.4.1).
  - **Review grid** `TEMP Link review` on the Link page: S / M × states, plus an inline-link paragraph built with the range recipe. The body style stayed on the whole paragraph.
  - **Noted:** `Show start icon` / `Show end icon` now default to **False** (Eki's change after step 2, kept: a plain text link by default).
  - **Docs:**
    - Conventions (md + Figma page): Links row tint → `Graphic/Brand`, inline `color-mix` line, a new Links bullet (component vs inline recipe).
    - Skill draft: the Link component uses the height model + underline styles, the inline recipe, `.NavigationLink` deprecated.
    - Audit: item 4 marked done.
  - **K3 still open for Eki's review:** the full-height state layer on M (a 40 px band) vs one that covers only the text row.
- **K3 decided (Eki, 2026-11-01):** the Link component keeps the full-bounds state layer (24 / 40 px). **Inline links tint only the text row** (in code, the inline background covers each line box). Recorded in `conventions.md` and the skill draft. The Figma Conventions page's Links bullet doesn't mention it yet.
- **Published by Eki, 2026-11-01.**

