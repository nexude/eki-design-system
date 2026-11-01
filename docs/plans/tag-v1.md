# Tag v1: plan

**Status:** draft, waiting for sign-off · **Scope:** `Tag` component set (`369:6342`) on the Tag page of EDS Components · **Date:** 2026-11-01
**Not in scope:** `Status tag` (`369:6576`, v1 item 6), which is on the same page. It's planned next (Status vocabulary, mandatory icon, Info).

## Current state (read 2026-11-01)
- **Axes:** `Variant` Informative / Action / Link · `State` Enabled / Hover / **Active** · `Size` S / M · `Selected` False / True. 16 variants:

  | Variant | What it is | Variants |
  |---|---|---|
  | Informative | static label, no Focus layer | 2 (Enabled only) |
  | Link | clickable | 2 (**Enabled only**) |
  | Action | filter chip | 12 (Enabled / Hover / Active × Selected) |

- **Root:** S has height on `Component/Height`; **M has no height binding**. Padding-X is bound, root gap is 0, except M Informative (a raw 8).
- **Label wrapper:**
  - S padding is a **raw 4** (equal to `Padding-X` at S).
  - M padding is bound to `Component/Padding-X`.
  - The gap is a raw 4 (inert: one child).

  This is the same pattern as Button (D4): padding on both the root and the label wrapper.
- **Tokens:**

  | Variant | Fill | Border | Label |
  |---|---|---|---|
  | Informative | `Surface/Foreground` | none | `Text/Secondary` |
  | Link | `Surface/Foreground` | none | `Text/Brand` |
  | Action | `Surface/Raised` | `Border/Input` 1 px | `Text/Primary` |
  | Action, Selected | `Surface/Brand` | none | `Text/Inverse` |

  Hover / Active use the **retired** `Surface/NeutralHover`, `Surface/Selected` (as pressed), `Border/BrandHover`, `Border/BrandActive`, `Surface/BrandHover` and `Surface/BrandActive`.
- **Focus:** 2 px at S, **3 px at M**.
- **Properties:** `Show left icon`, `Left icon` (`check`), `Label`, `Right icon` (`x`), `Show right icon`, `Focus`. The icon layers are `iconLeft` / `iconRight`.
- **Text:** `Label/XXS Medium` (10 px) at S, a known N4 exception. `Label/S Medium` at M.
- The icon slots are hidden, so a read-only check can't see ghost bindings inside them. The rebuild verifier shows them temporarily, as it did for Button.

## Decisions needed

| # | Question | Recommendation | Why |
|---|---|---|---|
| T1 | State values | **Enabled / Hover / Pressed / Disabled** (`Active` → `Pressed`). Informative stays Enabled only. Link and Action get all four. | Conventions §2. Link is clickable but has no states today. Disabled is missing (audit 3.2). |
| T2 | Hover / pressed | **S1 state layer** in the label's `Graphic/*` counterpart, the same as Button. Retire the hover / active colours. | It's the decided mechanism. |
| T3 | Selected look (Action) | **Keep `Surface/Brand` + `Text/Inverse`** (filled), with the state layer on top for hover / pressed. | A clear selected state with strong contrast, matching Button Primary. The Conventions §4 "Selected" row (`Surface/Selected`) gets a note: "or a component-specific selected fill (Tag: `Surface/Brand`)". |
| T4 | A non-colour cue for Selected | **Show a `check` start icon in Selected = True** (an unlinked layer, like the Loading loader). | WCAG 1.4.1: selection shouldn't rely on the colour change alone. Tag already defaults its start icon to `check`. Same mechanism as Loading, because boolean defaults are per set. |
| T5 | Names | `Show start icon` / `Start icon` / `End icon` / `Show end icon`, and layers `iconStart` / `iconEnd`. **Keep** Informative / Action / Link. | Conventions §1. The variant names are clear enough. Say if you want e.g. `Static` / `Filter` / `Link`. |
| T6 | Size and padding | Height on `Component/Height` at M too. Bind the S label-wrapper padding to `Padding-X`. Root gap 0 everywhere (fix M Informative), label-wrapper gap 0. | The height model, and Button's D4 pattern. |
| T7 | Disabled look | **D3, as on Button:** `Surface/DisabledSubtle` (Informative / Link) or no fill with `Border/Disabled` (Action), `Text/Disabled`, no Focus. | Consistent with Button. |

**Result:** Informative 2 + Link 8 (S / M × 4 states) + Action 16 (S / M × 4 states × Selected) = **26 variants** (from 16).

## Steps (each needs a "proceed")
1. **Reference:** Link Enabled S / M and Action Enabled S / M (Selected False / True).
   - T5 renames (with an override test)
   - T6 bindings
   - State layer + standard Focus, icons on the `Graphic/*` counterpart (shown temporarily for the ghost-binding check)
   - T4 check icon on Selected
   - `Active` → `Pressed`
2. **Rebuild the existing Hover / Pressed** (Action) in place, from the references. Add Link Hover / Pressed / Disabled and Action Disabled (cloned, refs restored).
3. **Verify:**
   - structure = reference, tokens, no retired / local / raw colours, no explicit icon modes
   - contrast: label and icon, state layer, the Selected vs unselected difference
   - a review grid
4. **Docs:** Conventions §4 Selected note (T3) in the md and on the Figma page, skill, audit (item 5).
5. **Eki publishes.**
