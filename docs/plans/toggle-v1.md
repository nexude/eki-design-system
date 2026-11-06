# Toggle v1: plan

**Status:** draft, waiting for sign-off · **Scope:** the `ToggleButton` set (`400:6060`) on the ToggleButton page of EDS Components · **Date:** 2026-11-06
**Eki's direction:** sharp corners; follow the rules set for Checkbox and RadioButton (`docs/plans/checkbox-radio-v1.md`).
**Audit:** Phase 4, item 9 ("Split `Type` into `Checked` × `Label position`. Move Focus out of State. Raw padding 10, radius 16/18.").

## Current state (read 2026-11-06)

| | Today |
|---|---|
| Variants | 16: `Type` On / Off / On Horizontal / Off Horizontal × `State` Enabled / Hover / **Focus** / Disabled |
| Track | 56 × 32 pill (raw radius 16), raw padding 4 / 16 |
| Thumb | a 32 px **filled icon** (`circle-check-filled` on, `circle-x-filled` off), absolute |
| On | `Surface/Brand`; hover the retired `Surface/BrandHover` |
| Off | `Surface/Raised` + 2 px `Border/Strong` |
| Disabled | `Surface/DisabledSubtle` + `Border/DisabledSubtle` |
| Focus | a `State` value (`FocusStroke` layer) |
| Label | `UI/M Medium`, above the track ("vertical") or before it ("horizontal"); raw 10 px padding around the component |
| Properties | `Label`, `Show Text label`, `Type`, `State` |
| Instances | 14, all in docs (ToggleButton Specifications, EDS Overview) |

## What a toggle is (for the descriptions)
A switch that **takes effect immediately** (a setting turns on now). In a form that's submitted later, use Checkbox. Code: `role="switch"` + `aria-checked` (or a checkbox input with `role="switch"`).

## Success criteria
- [ ] Same family as Checkbox / RadioButton: same rows (40 px M / 24 px S, flat anatomy: indicator + Text), same tokens, same label styles, same rules for disabled and focus.
- [ ] **Sharp corners** on the track and the thumb (`Component/Radius`, 0).
- [ ] Track and thumb fixed at both sizes (only the text and the row grow), like the 24 px checkbox box.
- [ ] `Focus` is a boolean, not a state. No retired or raw colours, no raw spacing.
- [ ] Contrast: track border, thumb and checked track ≥ 3:1 against every surface, Light and Dark.

## Decisions needed

| # | Question | Recommendation | Why |
|---|---|---|---|
| W1 | **Name** | Rename the set **`ToggleButton` → `Toggle`** (key kept). | Conventions §1 already lists `Toggle`. "Toggle button" usually means a pressed / unpressed *button* (`aria-pressed`), a different component. |
| W2 | **Track and thumb size** | Track **48 × 24** (2:1), thumb **16 × 16** square with a 4 px inset, travelling left (off) to right (on). Fixed at S and M. Spike alternative: thumb 20 × 20 with a 2 px inset. | 24 px matches the checkbox box and radio circle, so a toggle lines up with them in a settings list. 2:1 gives the thumb a clear travel. |
| W3 | **Look** (option B from Checkbox, sharp) | **Off:** track `Surface/Raised` + 1 px `Border/Input`, thumb `Graphic/Secondary`. **On:** track `Surface/Inverse`, thumb `Graphic/Inverse` (the checked-checkbox pair). | Neutral selection, the same tokens as a checked checkbox, so they read as one family. The on / off change is a strong lightness change plus the thumb position, not colour alone (WCAG 1.4.1). |
| W4 | **Icon in the thumb** (today: check / x) | **No icon.** A plain square thumb. | Position plus the fill change already carry the state; a 16 px thumb has no room for a legible icon. The spike shows an icon version for comparison. |
| W5 | **Hover / focus / disabled** | As Checkbox: off hover → `Border/Strong`; on hover → 8 % `Graphic/Inverse` state layer on the track. Focus: 2 px `Border/Focus` ring around the track, keyboard only (`Focus` boolean). Disabled: `Border/DisabledStrong` track outline (off) or `Surface/DisabledStrong` track (on), thumb `Graphic/Disabled`, label `Text/Disabled`. | Same mechanisms as the other selection controls. |
| W6 | **Label position** (replaces `Type`'s Horizontal) | `Label position` = **End** (default, label after the track, like Checkbox) / **Start** (label first, the settings-list layout). The label-above version goes. | A toggle with its label above reads like a form field. In code this is layout, not a component prop; Figma needs it to place the label. |
| W7 | **Labels and sizes** | Label `Label/S Medium` (M) / `Label/XS Medium` (S), uppercase, plus an optional `Description` (`UI/S` / `UI/XS`, `Text/Secondary`). No `Required`, no error. Rows 40 / 24 px, gap `Component/Gap` (M) / `Space/8` (S), as Checkbox. | A toggle applies immediately, so "required" and validation errors don't apply. Same anatomy and tokens as Checkbox Short. |
| W8 | **Properties** | `Label`, `Show label`, `Description`, `Show description`, `Focus`, `Size` (S / M), `Checked` (False / True), `Label position` (End / Start), `State` (Enabled / Hover / Disabled). | Conventions; `Checked` like Checkbox / RadioButton. |
| W9 | **Existing variants** | Convert in place: On / Off → `Checked` True / False; vertical → `Label position` End, horizontal → Start; all at **M**. `State=Focus` (4 variants) → Enabled + `Focus` on for their instances, then reused as S variants (keys kept), as with RadioButton. | Only 14 instances, all docs; keeps keys. |

**Variant count:** Size 2 × Checked 2 × Label position 2 × State 3 = **24** (from 16).

## Out of scope
- A loading state (a toggle that saves asynchronously): later, with the Loading pattern if needed.
- On / off text inside the track.

## Risks
- Every visible toggle changes look (teal pill with icons → black / white square switch). Only docs instances exist in this file; consumer files may have more.
- Renaming the set changes its name in consumers' asset panels (the key stays, instances stay linked).
- **Eki names a Figma version before step 2.**

## Steps (each needs a "proceed")
1. **Spike** in the Playground (below the Checkbox + Radio spike): W2 sizes (16 vs 20 px thumb), W3 / W4 (plain vs icon thumb), off / on × rest / hover / disabled / focus, End / Start labels, S / M, next to a checkbox and a radio for alignment, Light / Dark × three surfaces, contrast notes.
2. **Toggle:** convert the 16 variants in place (W9), build to 24, rename (W1), properties (W8), override test.
3. **Instances:** the 14 docs instances; the spec table.
4. **Verify:** verifier, contrast, review grid.
5. **Docs:** description (Status: Beta, toggle vs checkbox, code), Usage frame, Conventions (Toggle in the Checkbox / RadioButton row and rules), audit item 9, skill.
6. **Eki publishes.**
