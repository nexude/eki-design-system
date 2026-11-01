# IconButton v1: rebuild plan

**Status:** signed off 2026-11-01 (I1–I3 as recommended). Steps 1–4 done. Waiting for Eki (step 5). · **Scope:** the `Icon button` component set (`17105:62653`) on the Button page of EDS Components · **Date:** 2026-11-01
**Builds on:** `docs/plans/button-v1.md`. Decisions D1–D3 and D5–D7 carry over unchanged. D4 (label padding) doesn't apply, because IconButton has no visible label.

## Problem
IconButton has 9 of the 144 variants that the Q3 grid calls for. All 9 are Monochrome, Enabled only, and the third variant is still called `Supplementary`. The set has:
- no hover, pressed or disabled states
- no Focus property and no focus ring
- no State layer
- a fixed rather than bound width
- the Secondary border on `Icon/Stroke`

The set is also a single horizontal auto-layout row, so 144 variants would make one 10,000 px-wide strip.

## Success criteria
- [ ] 144 variants: Primary / Secondary / Tertiary × Brand / Neutral / Success / Danger × S / M / L × Enabled / Hover / Pressed / Disabled.
- [ ] Every variant has the same structure as the reference:
  - The root is square, with width and height both bound to `Component/Height`, content centred and no padding.
  - Children: `State layer` (absolute), `Focus` (absolute, 2 px, 2 px outset, bound to `Border/Focus`), `Icon` (instance, `Icon/Size`).
- [ ] Tokens per Color / Variant / State come from the matching **Button** variant:
  - root fill and border
  - State layer fill = Button's label variable
  - icon = the `Graphic/*` counterpart of that label variable
- [ ] Secondary border width on `Component/Stroke`. No retired, local, ghost or raw colours.
- [ ] Properties: `Icon` (instance swap), `Focus` (boolean), and `Label` (text, see I1).
- [ ] The existing 9 variants keep their component keys (they're edited in place), so instances stay linked.
- [ ] Contrast:
  - icon ≥ 3:1 against its background at rest, hover and pressed, in Light and Dark (WCAG 1.4.11, non-text)
  - Secondary border ≥ 3:1

## Out of scope
- Loading state (needs Spinner).
- Tooltip pairing (a code-level pattern).
- Code Connect.

## Decisions needed

| # | Question | Recommendation | Why |
|---|---|---|---|
| I1 | How is the accessible name (`aria-label` in code) represented? | **Add a hidden text layer `Label`, wired to a TEXT property `Label` (default "Action").** | It gives Code Connect and designers an explicit field to fill in. Without it, the name lives nowhere in the file. The hidden layer has no visual effect. |
| I2 | Set layout | **Switch from one auto-layout row to a free-form grid like Button.** One block per Color, rows = Variant, columns = Size × State. | Readable at 144 variants. A one-row strip isn't. |
| I3 | Rename the set `Icon button` → `IconButton` | **Yes** (Conventions §1: PascalCase matching the code export). | The component key stays the same, so instances stay linked. Consumers see the new name in the assets panel after the publish. |

## Execution (each step needs its own "proceed")
1. ✅ **Reference** (done 2026-11-01): convert the 9 existing variants in place to the target structure and rename their values: Supplementary → Tertiary, Monochrome → Neutral.
   - bind width to `Component/Height`
   - add `State layer` and `Focus`
   - add the `Focus` property and the `Label` property / layer (I1)
   - Secondary border width on `Component/Stroke`

   Then make one temporary instance with a swapped icon and check its overrides survive.
2. ✅ **Generate the other 135** (done 2026-11-01; verified 144 / 144) by cloning the Neutral Enabled variant with the same Variant and Size. Restore `componentPropertyReferences` on every cloned layer and retoken from the matching Button variant.
3. ✅ **Layout (I2) and set rename (I3).** (done 2026-11-01)
4. ✅ **Verify** (2026-11-01):
   - the structure verifier (adapted from Button), with no `LOCAL` / `MISSING` / retired / raw colours and icon = `Graphic` counterpart
   - the contrast table
   - a Light / Dark review grid

   Then update the docs: the audit (Phase 4, item 2) and `conventions.md` if anything changes.
5. **Eki:** reorder the variant options if needed (`Color`: Brand, Neutral, Success, Danger; `Variant`: Primary, Secondary, Tertiary), then publish.

## Risks and what can't be undone
- Library edits are undoable only through version history. **Eki names a Figma version before step 1.**
- Visible changes for consumers:
  - existing IconButtons gain a hidden Label layer (no visual change)
  - Secondary keeps its 1 / 1 / 2 border, now via `Component/Stroke`
  - the property and value names change (Tertiary, Neutral)
- Option order can't be set through the API (see step 5).

## Log
- **Step 1 (2026-11-01):** the 9 existing variants were converted in place, so their keys are unchanged.
  - Values renamed: `Supplementary` → `Tertiary` and `Monochrome` → `Neutral`.
  - Root: square, with width and height bound to `Component/Height` (24 / 40 / 56), centred, no padding, radius on `Component/Radius`.
  - Fill and border copied from the matching Button variant. Secondary border width on `Component/Stroke`.
  - Icon vectors on the `Graphic/*` counterpart of Button's label variable (Primary `Graphic/Inverse`, Secondary / Tertiary `Graphic/Primary`).
  - Added, in this order: `State layer` (label colour, `Opacity/Hover`, hidden in Enabled), `Focus` (cloned from Button's: 2 px outside stroke, 2 px outset, Stretch / Stretch), `Icon`, `Label` (hidden text, Button's text style for the same size).
  - New properties: `Focus` (`#17319:0`, boolean, default false) and `Label` (`#17319:10`, text, default "Action").
  - **Override test:** a temporary Secondary M instance with the `link` icon swapped in kept the swap and now reads Color = Neutral. Deleted afterwards.
  - Focus rings checked in isolation at L / M / S: correct. A first preview showed broken rings, but that was a rendering artifact of the preview frame, not the components.
- **Step 2 (2026-11-01):** 135 variants added (Neutral 27, Brand 36, Success 36, Danger 36). The set is 144 / 144, with 144 unique combos.
  - Each was cloned from the Neutral Enabled variant with the same Variant and Size. `componentPropertyReferences` were restored (Icon, Focus, Label) and explicit Size modes copied.
  - Colours come from the matching Button variant: fill, border, State layer fill, hidden Label fill. Icons use the label's `Graphic/*` counterpart.
  - **Disabled variants have no Focus layer** (removed, matching Button), so `Focus = True` on a disabled instance draws nothing.
  - **Found and fixed:**
    - The original M and L IconButtons had their **aspect ratio locked**. With that lock, binding width silently unbinds height and vice versa, so step 1's width binding hadn't stuck on M / L.
    - Unlocked all 96 M / L variants. All 144 now have width **and** height bound to `Component/Height` (checked by variable key, because two local copies of the library variable exist).
  - **Verifier: 144 / 144, 0 problems.** It checks:
    - structure identical to the reference
    - square size 24 / 40 / 56
    - Focus 2 px with a 2 px outset, wired to the property, absent in Disabled
    - State layer present and visible only in Hover / Pressed
    - Secondary border width on `Component/Stroke`
    - fill, border, State layer and Label colours identical to the matching Button variant, and icon = the `Graphic` counterpart
    - no retired / local / missing / raw colours
    - Label hidden
  - **New pitfall for the skill:** a component with a locked aspect ratio can't hold width and height bindings at the same time. Unlock it first (`unlockAspectRatio()`).
- **Step 3 (2026-11-01):**
  - The set is renamed `IconButton`, with the key unchanged (`f5143ce8…`).
  - The layout changed from a horizontal auto-layout row (11,480 × 56) to a free-form grid (856 × 1608):
    - one block per Color, in the order Brand, Neutral, Success, Danger
    - columns grouped by Size (L, M, S), then by Variant
    - rows = State
    - 80 px cells with variants centred
  - 0 overlaps, focus rings included.
- **Step 4 (2026-11-01):** the verifier passed 144 / 144 after step 2, and step 3 only moved positions.
  - Light / Dark review grid built on the Button page: `TEMP IconButton step 4 review`.
  - **Icon contrast** (M, Enabled → Hover → Pressed). Lowest values:

    | Mode | Variant | Value |
    |---|---|---|
    | Light | Brand Secondary / Tertiary | 4.69 → 4.16 → 3.92 |
    | Light | Success Secondary / Tertiary | 4.71 → 4.18 → 3.93 |
    | Dark | Danger Secondary / Tertiary | 7.04 → 6.43 → 6.06 |

    Secondary borders are ≥ 3.22. **No failures against 3:1.**
  - Note: icons on Secondary / Tertiary use `Graphic/Brand` (lighter than the `Text/Brand` labels on Button), so their contrast is lower than Button's label contrast. That's fine for non-text (≥ 3:1). If the Graphic and Text tones are ever unified, this goes up.
  - Docs: the audit marks IconButton as rebuilt (Phase 4, item 2 and the height-model table). The skill draft notes the hidden `Label` and that it's required.
- **Eki, 2026-11-01 (manual):** the state-layer fills on Hover and Pressed now use the label's `Graphic/*` counterpart instead of `Text/*` (e.g. `Text/Brand` → `Graphic/Brand`). It's the same rule, but `Graphic/*` has a wider scope.
  - Checked afterwards: all 36 Hover and 36 Pressed state layers are on `Graphic/*`. The 36 Enabled and 36 Disabled ones (hidden) are still on `Text/*`: no visual effect, but the structure isn't uniform yet.
  - Contrast impact is negligible. Light-mode `Graphic/Brand`, `Graphic/Success` and `Graphic/Danger` are a step lighter than their `Text` versions, so the tint on Secondary / Tertiary is a little lighter. Contrast stays the same or goes up.
- **Follow-up (2026-11-01):** the remaining hidden Enabled / Disabled state layers were rebound to `Graphic/*` (72 in Button, 72 in IconButton). All 288 state layers in the two sets are now on Foundations `Graphic/*`. The structure is uniform again.

