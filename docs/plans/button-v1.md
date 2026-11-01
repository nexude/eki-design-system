# Button v1: rebuild plan

**Status:** signed off 2026-11-01 (D1–D7 as recommended; D4 is intentional: it balances buttons with and without icons). Steps 1–6 done 2026-11-01. Waiting for Eki to reorder the `Color` options and publish (step 7). · **Scope:** the `Button` component set (`218:5916`) in EDS Components · **Date:** 2026-11-01
IconButton gets its own plan afterwards, reusing whatever this one settles.

## Problem
The Button set has 96 variants in two structures, and only 24 are on the target model. Specifically:
- Teal Hover and Pressed use the retiring `*/BrandHover` / `*/BrandActive` fills.
- Monochrome, Success and Danger have no hover or pressed feedback at all.
- 48 combos of the Q3 grid don't exist.
- Values and properties still use old names (Teal, Monochrome, `iconStart`).

## Success criteria
- [ ] 144 variants: Primary / Secondary / Tertiary × Brand / Neutral / Success / Danger × S / M / L × Enabled / Hover / Pressed / Disabled.
- [ ] Every variant has the same layer structure as the reference, differing only in tokens and Size mode.
- [ ] Hover and pressed use the S1 state layer. No `*/BrandHover`, `*/BrandActive`, `Surface/HoverOverlay` or `Surface/ActiveOverlay` left in Button.
- [ ] No raw colour, spacing or stroke values.
- [ ] Contrast: label ≥ 4.5:1 at rest, hover and pressed, in Light and Dark. Secondary borders ≥ 3:1.
- [ ] Existing instances keep their overrides (label text, icon swaps, show/hide icon, Focus).
- [ ] Passes the Conventions readiness check, except Loading and Code Connect (separate items).

## Out of scope
- `Loading` state: needs the new Spinner first.
- `disabledMessage`: a code-only pattern.
- Code Connect.
- IconButton.

## Current state (read 2026-11-01)

| | Teal S / M (24) | Everything else (72) |
|---|---|---|
| Root | HUG × FIXED, `height` = `Component/Height`, padding-X = `Component/Padding-X`, gap 0 | HUG × HUG, no padding |
| Content wrapper | none | `state-layer` frame (despite the name, a padding wrapper: Padding-X/Y, `Component/Gap`) |
| Label wrapper | hugs, `Component/Padding-X` both sides | min/max height = `Icon/Size`, gap 16 (raw) |
| Focus | `Focus`, absolute, `Border/Focus`, 2 px | `Focus ring`, `Border/Focus`, 3 px |
| Hover / Pressed | `Surface/BrandHover` / `BrandActive` (Primary) | same fill as Enabled (no feedback) |
| Secondary border | `Border/Brand`, weight bound to `Icon/Stroke` (1 / 1 / 2) | Monochrome: `Border/Contrast`, raw 2 px |

- **Properties:** `Show iconStart`, `iconStart`, `Label`, `iconEnd`, `Show iconEnd`, `Focus`. No dead properties left; `Icon` is already gone.
- **Disabled is inconsistent:**
  - Monochrome Primary uses `Surface/DisabledStrong` + `Text/Primary`.
  - Everything else uses `Surface/DisabledSubtle` + `Text/Disabled`.

**Tokens for the 48 new variants** (against `Surface/Background`). All pass:

| Token | Light | Dark |
|---|---|---|
| `Text/Success` | 6.4 | 8.1 |
| `Text/Danger` | 7.3 | 7.0 |
| `Border/Success` | 4.7 | 8.1 |
| `Border/Danger` | 5.5 | 7.0 |

## Decisions needed

| # | Question | Recommendation | Why |
|---|---|---|---|
| D1 | Add the S1 state layer in this pass, or later? | **This pass.** | Every variant is being restructured anyway. Doing it later means touching all 144 twice. |
| D2 | Which token sets the Secondary border width? | **`Component/Stroke`**, with the Conventions note widened to "inputs and outlined controls". | `Icon/Stroke` is for icons. Today Teal is 1 px at M and Monochrome is 2 px, which is inconsistent. This gives 1 / 1 / 2 at S / M / L. |
| D3 | Disabled styling | **One rule:** `Surface/DisabledSubtle` + `Text/Disabled` for Primary. Secondary gets `Border/Disabled` + `Text/Disabled`. Tertiary gets `Text/Disabled` only. | Conventions §4. Monochrome Primary is the odd one out. |
| D4 | Label padding: the reference puts `Padding-X` on both the root and the label wrapper | **Keep it.** | Text-only M buttons get 16 px sides. With an icon, it's 8 px outside and 8 px between icon and text. That seems intended. Confirm. |
| D5 | Focus ring | **2 px, `Border/Focus`, 2 px outset** (as in the reference). | Matches Astryx and the reference. The old 3 px goes. |
| D6 | Rename properties `iconStart` / `iconEnd` → `Start icon` / `End icon`, and `Show iconStart` → `Show start icon` | **Yes, in this pass.** | Renaming keeps property IDs, so instance overrides survive. |
| D7 | Rename `Color` values: Teal → Brand, Monochrome → Neutral (Q6) | **Yes, in this pass.** | Consumer instances keep their link and pick up the new value names on publish. |

## Execution (each step needs its own "proceed")

1. ✅ **Reference update (Teal S / M, 24 variants), done 2026-11-01.** Label contrast is ≥ 5.1:1 in every state in Light and ≥ 6.6:1 in Dark. The Secondary border is 3.22:1 in Light and 5.49:1 in Dark.**
   - Add the `State layer`:
     - a rectangle as the first child
     - absolute, Stretch / Stretch
     - fill = the label colour variable
     - opacity bound to `Opacity/Hover` or `Opacity/Pressed`
     - hidden in Enabled and Disabled
   - Reset Hover and Pressed fills to their Enabled tokens.
   - Apply D2 and D5.
   - Output: a screenshot grid, Light and Dark. **Eki reviews before anything else moves.**
2. ✅ **Pilot migration: one variant (Teal Primary L Enabled), done 2026-11-01.** Overrides survived.
   - First create a temporary instance in a scratch frame, with a label override, a swapped icon and Show start icon = True.
   - Restructure the variant in place:
     - move the children out of the `state-layer` wrapper
     - delete the wrapper
     - bind root height and padding
     - fix the label wrapper
     - rename `Focus ring` → `Focus`
   - Verify that the temporary instance kept all its overrides, then delete it.
   - If overrides break: stop and rethink.
3. ✅ **Migrate the remaining 71 old variants** (done 2026-11-01; verified 96 / 96) in batches by Color. Same steps, plus the state layer and D3. After each batch, run a structure check and loop until 0 differences.
4. ✅ **Add the 48 variants.** (done 2026-11-01; set is 144 / 144, verified)
   - Clone each from the Primary of the same Color / Size / State, then retoken:
     - Secondary: no fill, `Border/{Status}` at `Component/Stroke`, `Text/{Status}`
     - Tertiary: no fill, `Text/{Status}`
   - Restore `componentPropertyReferences` on every cloned layer. Cloning drops them (known pitfall).
   - Place the new variants in the set's grid.
5. ✅ **Renames** (D6, D7). Done 2026-11-01. Eki still needs to reorder the `Color` options in the Properties panel.
6. ✅ **Verify** (2026-11-01). The verifier passed 144 / 144 after step 4; the renames changed no structure or tokens. Docs updated.
   - Structure check: all 144 match the reference.
   - Contrast table: rest, hover and pressed, Light and Dark.
   - Screenshot grid.
   - Update the audit doc and `conventions.md` (if D2 changes the wording).
7. **Eki publishes.**

## Risks and what can't be undone
- **The library edits** are undoable only through Figma version history, and not per step once later steps run on top.
  - Mitigation: Eki names a version in Figma history before step 1.
- **Publishing** pushes the changes to every consuming file on their next update accept.
- **Visible changes for consumers:**
  - Teal hover gets subtler (state layer ΔE about 4, vs about 9 with today's shades).
  - Monochrome Secondary borders go from 2 px to 1 px at S / M (if D2).
  - Monochrome Primary Disabled gets lighter (if D3).
  - Teal L and every non-Teal button change height slightly where the old min/max + Padding-Y rule didn't add up to `Component/Height`.
- **Override loss** is the main technical risk: reparenting is expected to keep node IDs and overrides. Step 2 exists to prove it before touching all 72 variants.
- **Variant option order** can't be set through the API. If the new Color names or the new variants land in an odd order, Eki drags them in the Properties panel.

## Log
- **Step 1 (2026-11-01):** 24 Teal S / M variants updated.
  - Hover and Pressed reset to Enabled tokens (no `BrandHover`, `BrandActive`, `NeutralHover` or `Selected` left), including the icon vectors.
  - `State layer` added: a rectangle as the first child, absolute, Stretch / Stretch, radius on `Component/Radius`.
    - Fill: `Text/Inverse` (Primary) or `Text/Brand` (Secondary, Tertiary).
    - Opacity: `Opacity/Hover` or `Opacity/Pressed`.
    - Visible only in Hover and Pressed.
  - Secondary border weight bound to `Component/Stroke`.
  - Focus was already 2 px; no change needed.
- **Found, not fixed (not in this plan's scope):**
  - Dark-mode Disabled is nearly invisible. `Surface/DisabledSubtle` and `Border/Disabled` are `#121212` on a `#081413` background, so a disabled Primary has almost no visible shape and a disabled Secondary loses its outline. Disabled controls are exempt from WCAG contrast, but this is a Foundations token question.
  - The Foundations description of `Component/Stroke` still says "input fields" and "Aliases Icon/Stroke", which is out of date after C3 and D2.
- **Foundations (2026-11-01, not published yet):** `Component/Stroke` description updated to "Border width of inputs and outlined controls…, same values as Icon/Stroke, but a separate variable". Eki chose not to change the dark disabled tokens.
- **Step 2 (2026-11-01):** pilot on `218:5609` (Teal Primary L Enabled).
  - Before: a temporary instance with the label "Pilot label", the `link` icon swapped into the start slot and shown, and Focus on.
  - The variant was restructured in place. The `state-layer` wrapper (`280:5897`) was removed and its children moved up. The root got its height bound to `Component/Height` and its padding to `Component/Padding-X`. The label wrapper lost its min/max height. `Focus ring` became `Focus` at 2 px with a 2 px outset, and the `State layer` was added.
  - Result:
    - The structure is identical to the M reference, except for the text-size variable (expected).
    - The instance kept the label, icon swap, Show iconStart and Focus overrides.
    - Switching it to M / Hover kept them too, and showed the State layer.
    - The temporary instance and the step 1 review frame were deleted.
  - **Width changes for consumers** (D4 padding on both the root and the label wrapper):
    - Text-only buttons get wider by 2 × Padding-X: +8 px at S, +16 at M, +32 at L.
    - With a start icon, L gets +20 px (pilot: 174 → 194).
    - Applies to Teal L and every non-Teal variant. Teal S / M already had it.
- **Pre-existing, not caused by this plan: swapped icons only half-recolour.**
  - Figma carries colour overrides on an icon swap by layer name.
  - The default `check` icon has one `Vector`. Multi-path icons (e.g. `link`, two `Vector` layers) only get the first path recoloured, and the rest stay `Graphic/Primary` (black).
  - Fix candidate (EDS Icons, separate proposal): flatten every icon to a single vector layer, so a swap always carries the colour override.
- **Step 3 (2026-11-01):** 71 variants migrated in three batches: Teal L, Monochrome, then Success + Danger.
  - **Verifier: 96 / 96 pass, 0 problems.** It checks:
    - structure identical to the reference
    - Focus at 2 px with a 2 px outset
    - the State layer present and visible only in Hover / Pressed
    - height 24 / 40 / 56
    - Secondary border width on `Component/Stroke`
    - no retired or raw colours, icon vectors included
    - Hover / Pressed tokens equal to Enabled
    - Disabled uniform (`Surface/DisabledSubtle` + `Text/Disabled`)
  - Also cleaned up:
    - Teal S label wrappers had an inert 16 px gap.
    - Teal S Disabled had a bound fixed label-wrapper height and bound icon widths.
  - **Contrast** (label vs. background with the state layer, all sizes; minimums):

    | Mode | Enabled | Hover | Pressed |
    |---|---|---|---|
    | Light | 5.77 | 5.11 | 4.78 (Danger Primary) |
    | Dark | 7.88 | 6.72 | 6.19 |

    Secondary borders are ≥ 3.22. No failures.
  - **Ghost `Modes` bindings fixed in Button.**
    - 15 icon-vector paints in Monochrome / Success / Danger were bound to variables of the old local `Modes` collection, which was deleted on 2026-10-25. Its variables still resolve, but only in Light, so in Dark the icons were invisible or the wrong colour.
    - Rebound to Foundations `Graphic/Inverse`, `Graphic/Primary` and `Graphic/Disabled`. 0 local colour bindings remain in Button.
    - **Follow-up:** other components may carry the same ghost bindings. A file-wide scan for paints bound to non-remote colour variables is needed.
  - **Convention gap:** Conventions §3 says "Icons take the same colour variable as the component's text", but Button (Teal from the start, now all of it) uses the `Graphic/*` counterpart of the label's `Text/*` variable. `Text/*` is scoped to text fills only, so `Graphic/*` is the right call. The wording should become "the matching `Graphic/*` role".
- **Step 4 (2026-11-01):** 48 variants added. The set is now complete: 144 unique combos.
  - Each was cloned from the **Teal Secondary / Tertiary variant with the same Size and State**, not from the matching Primary as the plan said. The Teal ones already have the right structure, so only the colour changes.
  - Retokened `Text/Brand` → `Text/{Status}`, `Border/Brand` → `Border/{Status}` and `Graphic/Brand` → `Graphic/{Status}`, including the State layer and icon vectors.
  - `componentPropertyReferences` restored on every layer and compared against the source: identical on all 48. Explicit Size modes copied.
  - **Layout:** Success and Danger each got their own block, laid out like Teal (Primary / Secondary / Tertiary columns).
    - Success stays at +1188, and Danger moved to +1744. The 12 existing Danger Primary variants moved too (position only).
    - The set is now 1332 × 2360, with 0 overlaps. The parent frames (`components`, `Button`) are hug auto-layout, so they grew with it.
  - **The step 3 ghost-binding fix was incomplete.** S icon slots and M `iconEnd` slots on Primary, Monochrome, Success and Danger still pointed at deleted `Modes` variables.
    - Fixed by setting every icon vector to the `Graphic/*` counterpart of its variant's label variable, whatever it was bound to before. Loops until a pass changes nothing: confirmed 0 per colour.
    - The verifier now also flags `LOCAL` and `MISSING` variables, and checks that icons use the label's `Graphic` counterpart.
  - **Verifier: 144 / 144 pass, 0 problems.**
  - **Contrast for the new variants** (M, Enabled → Hover → Pressed):

    | Mode | Variant | Success | Danger |
    |---|---|---|---|
    | Light | Secondary | 6.40 → 5.68 → 5.34, border 4.71 | 7.31 → 6.38 → 5.94, border 5.45 |
    | Light | Tertiary | same as Secondary, no border | same as Secondary, no border |
    | Dark | Secondary | 8.11 → 7.22 → 6.72 | 7.04 → 6.43 → 6.06 |
    | Dark | Tertiary | same as Secondary | same as Secondary |

    No failures.
- **Step 5 (2026-11-01):** renames.
  - `Color` values: Teal → Brand and Monochrome → Neutral, 72 variant names in total.
  - Properties, with IDs unchanged:
    - `Show iconStart` → `Show start icon` (`#218:106`)
    - `iconStart` → `Start icon` (`#218:107`)
    - `iconEnd` → `End icon` (`#218:110`)
    - `Show iconEnd` → `Show end icon` (`#218:111`)
  - **Override test:** two temporary instances (Teal and Monochrome Secondary M Hover) had a label, both icons shown, a swapped `link` start icon and Focus on. Every value survived. They now read Color = Brand / Neutral under the new property names. Temporary instances and the step 4 review grid are deleted, and no TEMP nodes are left on the Button page.
  - **Manual step for Eki:** the `Color` option order is now Success, Danger, Brand, Neutral, and the API can't reorder it. Drag it to Brand, Neutral, Success, Danger in the Properties panel.
  - Not renamed: the icon *layer* names are still `iconStart` / `iconEnd`. Only the property names changed. Renaming the layers is optional cleanup (Conventions §1 asks for meaningful layer names; these already are).
- **Step 6 (2026-11-01):** docs.
  - `conventions.md`:
    - The `Component/Stroke` row reads "inputs and outlined controls" (D2).
    - Icon rule: "Graphic/* counterpart of the label's Text/* colour".
    - The `Component/Stroke` migration note now includes Button.
  - Skill draft: the same two rules, plus a ghost-binding warning.
  - Audit doc: Button marked rebuilt (Phase 4, item 1), and added to the height-model table. A file-wide ghost-`Modes` scan is a follow-up in the handoff.
  - Figma Conventions page: the same three text changes, with text styles preserved. The icon bullet is shortened to fit on one line, because the page's plain "•" lists have no hanging indent. Not published yet.
- **Eki, 2026-11-01 (manual):** the state-layer fills on Hover and Pressed now use the label's `Graphic/*` counterpart instead of `Text/*` (e.g. `Text/Brand` → `Graphic/Brand`). It's the same rule, but `Graphic/*` has a wider scope.
  - Checked afterwards: all 36 Hover and 36 Pressed state layers are on `Graphic/*`. The 36 Enabled and 36 Disabled ones (hidden) are still on `Text/*`: no visual effect, but the structure isn't uniform yet.
  - Contrast impact is negligible. Light-mode `Graphic/Brand`, `Graphic/Success` and `Graphic/Danger` are a step lighter than their `Text` versions, so the tint on Secondary / Tertiary is a little lighter. Contrast stays the same or goes up.
- **Follow-up (2026-11-01):** the remaining hidden Enabled / Disabled state layers were rebound to `Graphic/*` (72 in Button, 72 in IconButton). All 288 state layers in the two sets are now on Foundations `Graphic/*`. The structure is uniform again.

