# Loading state (Button, IconButton): plan

**Status:** draft, waiting for a named version and "proceed" · **Date:** 2026-11-01
**Decisions:** L1 (an animated `loader-2` icon, no Spinner component) and **L2 (Eki): loading looks and behaves like Disabled**, plus a spinning `loader-2` in the start-icon position and a context-dependent label. Implemented as option B: a fifth `State` value, `Loading`.

## Design
- **Look:** identical to the Disabled variant of the same Variant / Size / Color: `Surface/DisabledSubtle` fill (Primary), `Border/Disabled` (Secondary), `Text/Disabled` label, no state layer, no Focus layer.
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
1. **Button:** clone the 48 Disabled variants as `State=Loading`.
   - Restore `componentPropertyReferences`, except the start-icon `visible` and `mainComponent` links.
   - Show the start icon, swap it to `loader-2`, and bind its vectors to `Graphic/Disabled`.
   - Place each block's Loading row under its Disabled row.
   - Test: a temporary instance with a custom label and a swapped start icon, switched to Loading, must show the loader and keep the label.
2. **IconButton:** the same for its 48 (icon swapped to `loader-2`). Add the grid row.
3. **Verify:**
   - Loading = Disabled tokens, plus the loader on `Graphic/Disabled`
   - no retired, local or raw colours
   - 192 variants per set
   - a review grid

   **Docs:**
   - Conventions (§2 `State` gets Loading; §4 gets the loading row and the aria note), both the md and the Figma page
   - Audit, skill draft
4. **Eki:** check the `State` option order (…Disabled, Loading), then publish.

## Before it ships: dark-mode disabled tokens
Loading reuses Disabled, and in Dark the Disabled fill and border (`#121212` on `#081413`) are nearly invisible. That's now a real problem: a loading button is the one the user just clicked. It's tracked in the audit (Phase 1.1), so values can be proposed and decided before the Foundations and Components publish.

## Risks
- **The disabled label contrast** (3.6–4.1:1 in Light) is technically exempt, but the loading label is status text. It gets better once the disabled tokens are revisited.
- **Variant count:** 192 per set. Each block grows by one row.
- **Unlinked loader layer:** if Loading is switched off again, the start icon falls back to the instance's `Show start icon` / `Start icon` values. That's the intended behaviour, and the test in step 1 covers it.
