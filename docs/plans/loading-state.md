# Loading state (Button, IconButton): plan

**Status:** steps 1–3 done 2026-11-01. Waiting for Eki (step 4). · **Date:** 2026-11-01
**Decisions:** L1 (an animated `loader-2` icon, no Spinner component) and **L2 (Eki): loading looks and behaves like Disabled**, plus a spinning `loader-2` in the start-icon position and a context-dependent label. Implemented as option B: a fifth `State` value, `Loading`.

## Design
- **Look:** identical to the Disabled variant of the same Variant / Size / Color: `Surface/DisabledSubtle` fill (Primary), `Border/Disabled` (Secondary), `Text/Disabled` label, no state layer. **Unlike Disabled, it has the Focus layer** (it stays keyboard-focusable).
- **Button:**
  - The start-icon slot shows `loader-2`, coloured `Graphic/Disabled`.
  - In the Loading variants, that layer is **unlinked** from `Show start icon` and `Start icon`: always visible, and fixed to `loader-2`.
  - `Show end icon` / `End icon` work as normal.
  - The label keeps its text property. The designer writes the context, e.g. "Saving…".
- **IconButton:** the `Icon` layer shows `loader-2` (`Graphic/Disabled`), unlinked from the `Icon` swap. The `Label` (accessible name) is still editable, e.g. "Saving".
- **Figma limitation:** text and boolean defaults are per set, not per variant. That's why the loader layer is unlinked instead of defaulting `Show start icon` to on, and why the label can't default to "Loading…".
- **Figma file:** the icon is static. The component description notes that the start icon spins in code.

## Code (for the conventions page and the code PRD)
- **Not** the HTML `disabled` attribute. It removes focus, so focus jumps away right after the click and screen readers lose the control.
- Use `aria-disabled="true"` + `aria-busy="true"`, keep the control focusable, and ignore activation while busy.
- `loader-2` gets `animation: spin var(--duration-loader) linear infinite` and is `aria-hidden`. Under `prefers-reduced-motion`, slow it right down or stop it; the label carries the meaning.
- Prop: `isLoading`, which implies the disabled look. Label text is up to the caller.

## Steps (each needs a "proceed")
1. ✅ **Button:** clone the 36 Disabled variants as `State=Loading`.
   - Restore `componentPropertyReferences`, except the start-icon `visible` and `mainComponent` links.
   - Show the start icon, swap it to `loader-2`, and bind its vectors to `Graphic/Disabled`.
   - Place each block's Loading row under its Disabled row.
   - Test: a temporary instance with a custom label and a swapped start icon, switched to Loading, must show the loader and keep the label.
2. ✅ **IconButton:** the same for its 36 (icon swapped to `loader-2`). Add the grid row.
3. ✅ **Verify:**
   - Loading = Disabled tokens, plus the loader on `Graphic/Disabled`
   - no retired, local or raw colours
   - 180 variants per set
   - a review grid

   **Docs:**
   - Conventions (§2 `State` gets Loading; §4 gets the loading row and the aria note), both the md and the Figma page
   - Audit, skill draft
4. **Eki:** check the `State` option order (…Disabled, Loading), then publish.

## Before it ships: dark-mode disabled tokens
Loading reuses Disabled, and in Dark the Disabled fill and border (`#121212` on `#081413`) are nearly invisible. That's now a real problem: a loading button is the one the user just clicked. It's tracked in the audit (Phase 1.1), so values can be proposed and decided before the Foundations and Components publish.

## Risks
- **The disabled label contrast** (3.6–4.1:1 in Light) is technically exempt, but the loading label is status text. It gets better once the disabled tokens are revisited.
- **Variant count:** 180 per set (36 per state; the earlier 48 / 192 was a counting mistake). Each block grows by one row.
- **Unlinked loader layer:** if Loading is switched off again, the start icon falls back to the instance's `Show start icon` / `Start icon` values. That's the intended behaviour, and the test in step 1 covers it.

## Log
- **Tokens (Eki, 2026-11-01, published).** Disabled tokens changed. Contrast against `Surface/Background`:

  | Token | Light | Dark |
  |---|---|---|
  | `Text/Disabled`, `Graphic/Disabled` | `040` (5.84 on the fill, 6.52 on bg) | `060` (6.34 on the fill, 6.83 on bg) |
  | `Surface/DisabledSubtle` | `090` (1.12) | `010` (1.08) |
  | `Border/Disabled` | `090` (1.12) | `010` (1.08) |

  Fills and borders are deliberately conservative. Loading labels pass 4.5:1 in both modes. The Disabled / Loading Secondary outline stays very faint.
- **Step 1 (2026-11-01):** 36 Button `State=Loading` variants, cloned from Disabled. The Button set has 180 variants, and `State` options are Enabled, Hover, Pressed, Disabled, Loading.
  - The start icon in Loading is unlinked from `Show start icon` / `Start icon`, always visible, `loader-2` on `Graphic/Disabled`. End icon links kept.
  - **Test:** an instance with the label "Save" and the `link` start icon switched to Loading showed `loader-2` and kept "Save". Switched back to Enabled, it showed `link` again.
  - **Layout:** Loading rows sit one row below Disabled. L Loading variants are wider than the old 135 px columns, so the columns were recomputed from actual widths (L 145 · M 99 · S 70, 24 px gap, 80 px between size groups). 0 overlaps, focus rings included. The set is 1332 × 2341.
  - **Verifier: 36 / 36.** Each Loading variant has the same layers and the same root, label and end-icon tokens as its Disabled twin, plus the loader (`loader-2`, `Graphic/Disabled`, no refs). No Focus layer, and the state layer is hidden.
- **Step 2 (2026-11-01):** 36 IconButton `State=Loading` variants, cloned from Disabled. The IconButton set has 180 variants.
  - The `Icon` layer is unlinked from the `Icon` swap and fixed to `loader-2` (`Graphic/Disabled`). The hidden `Label` keeps its text property for the accessible name.
  - The grid row sits one row (80 px) below Disabled in each block. The set is 856 × 1688, with 0 overlaps.
  - **Test:** an instance with the `link` icon and `Label` "Save" showed `loader-2` in Loading and kept "Save". Switched back to Enabled, it showed `link` again. Deleted afterwards.
  - **Verifier: 36 / 36** against the Disabled twins.
  - **Pitfall:** an instance doesn't expose its hidden children (here the hidden `Label` text), so `findOne` returns null. Read hidden layers from the main component, or through `componentProperties`.
- **Step 3 (2026-11-01):**
  - Review grid `TEMP Loading review` on the Button page: Button and IconButton M, Enabled / Disabled / Loading, all 12 Color × Variant, Light and Dark.
  - Loading label contrast ≥ 5.84 (Light) and 6.34 (Dark), loader the same. 0 retired / local / missing / raw colours in the 72 Loading variants.
  - **Conventions** (md and Figma page):
    - §2 `State` row: Loading on Button and IconButton, `isLoading`.
    - §4: a new Loading table row (focusable, ring on keyboard focus).
    - §4: a Loading bullet (disabled look + `loader-2` + context label; `aria-disabled` + `aria-busy`, never HTML `disabled`; reduced motion).
  - Audit and skill draft updated.
  - **Gap found:** the Loading variants were cloned from Disabled, which has no Focus layer, so `Focus = True` shows nothing on Loading. The convention says loading controls stay focusable with a keyboard ring. Fix: add the Focus layer (linked to `Focus`) to the 72 Loading variants. Proposed to Eki.
- **Focus fix (2026-11-01, Eki approved):** a Focus layer was added to all 72 Loading variants (36 Button, 36 IconButton).
  - Cloned from the Enabled twin, second child (after the State layer), 2 px with a 2 px outset, sized to the Loading variant (Button Loading is wider), Stretch / Stretch, `visible` linked to `Focus`.
  - Test: a Brand Primary M Loading instance with `Focus = True` shows the ring, in both sets.

