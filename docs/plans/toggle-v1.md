# Toggle v1: plan

**Status:** signed off 2026-11-06 (W2, W4, W6 Eki's way, all else as recommended). Steps 1–2 and docs done, **published by Eki 2026-11-06** · **Scope:** the `ToggleButton` set (`400:6060`) on the ToggleButton page of EDS Components · **Date:** 2026-11-06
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
- [ ] Track and thumb follow S / M (24 / 40 px track, 16 / 24 px thumb), unlike the fixed checkbox box (Eki, W2).
- [ ] `Focus` is a boolean, not a state. No retired or raw colours, no raw spacing.
- [ ] Contrast: track border, thumb and checked track ≥ 3:1 against every surface, Light and Dark.

## Decisions needed

| # | Question | Recommendation | Why |
|---|---|---|---|
| W1 | **Name** | Rename the set **`ToggleButton` → `Toggle`** (key kept). | Conventions §1 already lists `Toggle`. "Toggle button" usually means a pressed / unpressed *button* (`aria-pressed`), a different component. |
| W2 | **Size** (Eki) | ✅ **The track follows the height model:** S = 24 px tall with a **16 px** thumb, M = 40 px tall with a **24 px** thumb. Height on `Component/Height`, inset on `Component/Padding-X` (S 4, M 8), the thumb on `Icon/Size` (S 16, M 24). Track width 2 × height (S 48, M 80). | Eki: S and M sizing applies to the toggle itself, not only the label row. The thumb sizes match `Icon/Size`, so the thumb can be the icon (W4). The width has no token (2 × `Component/Height`): a raw 48 / 80 unless Eki wants a token. |
| W3 | **Look** (option B from Checkbox, sharp) | **Off:** track `Surface/Raised` + 1 px `Border/Input`, thumb `Graphic/Secondary`. **On:** track `Surface/Inverse`, thumb `Graphic/Inverse` (the checked-checkbox pair). | Neutral selection, the same tokens as a checked checkbox, so they read as one family. The on / off change is a strong lightness change plus the thumb position, not colour alone (WCAG 1.4.1). |
| W4 | **Icon in the thumb** (Eki) | ✅ **Keep icons:** check when on, x when off, filling the square thumb (16 px at S, 24 px at M). The spike decides the exact icons (`check` / `x` on a filled square thumb, or filled square icons from EDS Icons) and their colours. | Eki: a 16 px icon fits in the S thumb. The icon also adds a non-colour cue on top of the thumb position. |
| W5 | **Hover / focus / disabled** | As Checkbox: off hover → `Border/Strong`; on hover → 8 % `Graphic/Inverse` state layer on the track. Focus: 2 px `Border/Focus` ring around the track, keyboard only (`Focus` boolean). Disabled: `Border/DisabledStrong` track outline (off) or `Surface/DisabledStrong` track (on), thumb `Graphic/Disabled`, label `Text/Disabled`. | Same mechanisms as the other selection controls. |
| W6 | **Label position** (Eki) | ✅ `Label position` = **Top** (label above the track, as today) / **Start** (label before, the settings-list layout) / **End** (new: label after, like Checkbox). The label is optional in all three via `Show label`. | Eki needs the top label and wants an after-label option too. |
| W7 | **Labels and sizes** | Label `Label/S Medium` (M) / `Label/XS Medium` (S), uppercase, plus an optional `Description` (`UI/S` / `UI/XS`, `Text/Secondary`). No `Required`, no error. Rows 40 / 24 px, gap `Component/Gap` (M) / `Space/8` (S), as Checkbox. | A toggle applies immediately, so "required" and validation errors don't apply. Same anatomy and tokens as Checkbox Short. |
| W8 | **Properties** | `Label`, `Show label`, `Description`, `Show description`, `Focus`, `Size` (S / M), `Checked` (False / True), `Label position` (Top / Start / End), `State` (Enabled / Hover / Disabled). | Conventions; `Checked` like Checkbox / RadioButton. |
| W9 | **Existing variants** | Convert in place: On / Off → `Checked` True / False; vertical → `Label position` Top, horizontal → Start; all at **M**. `State=Focus` (4 variants) → Enabled + `Focus` on for their instances, then reused (keys kept), as with RadioButton. | Only 14 instances, all docs; keeps keys. |

**Variant count:** Size 2 × Checked 2 × Label position 3 × State 3 = **36** (from 16).

## Out of scope
- A loading state (a toggle that saves asynchronously): later, with the Loading pattern if needed.
- On / off text inside the track.

## Risks
- Every visible toggle changes look (teal pill with icons → black / white square switch). Only docs instances exist in this file; consumer files may have more.
- Renaming the set changes its name in consumers' asset panels (the key stays, instances stay linked).
- **Eki names a Figma version before step 2.**

## Steps (each needs a "proceed")
1. ✅ **Spike** in the Playground (below the Checkbox + Radio spike): S / M tracks with 16 / 24 px icon thumbs, two icon treatments (line `check` / `x` on a filled square thumb vs filled square icons), off / on × rest / hover / disabled / focus, Top / Start / End labels, next to a checkbox and a radio, Light / Dark × three surfaces, contrast notes.
2. ✅ **Toggle:** convert the 16 variants in place (W9), build to 24, rename (W1), properties (W8), override test.
3. **Instances:** the 14 docs instances; the spec table.
4. **Verify:** verifier, contrast, review grid.
5. ✅ **Docs:** description (Status: Beta, toggle vs checkbox, code), Usage frame, Conventions (Toggle in the Checkbox / RadioButton row and rules), audit item 9, skill.
6. **Eki publishes.**

## Log
- **Step 1, spike (2026-11-06):** board `Toggle spike · scratch` (`951:9544`) on the Playground Scratch page, below the Checkbox + Radio spike. Light / Dark × Background / Foreground / Raised.
  - Built from plain frames with library tokens: track `Component/Height` tall and 2 × as wide (S 48 × 24, M 80 × 40), sharp, inset 4 / 8, thumb 16 / 24.
  - **A:** a filled square thumb (`Graphic/Secondary` off, `Graphic/Inverse` on) with a line `x` / `check` (`Graphic/Inverse` on the grey thumb, `Graphic/Primary` on the light one). **B:** filled square icons (`square-check-filled`, and `square-rounded-x-filled` because EDS Icons has no sharp `square-x-filled`); the cut-out shows the track.
  - States: off / off hover / on / on hover (8 % state layer) / disabled off / disabled on / keyboard focus; S; label positions Top / Start / End (+ a description); a list next to a checkbox and a radio.
  - **Contrast** (Light / Dark, over the three surfaces): off track border 2.97–3.96 / 3.45–4.47 (the known Light Background `Border/Input` issue); off thumb on Raised 6.41 / 5.35; A's x on the thumb 6.79 / 7.77; on track vs surface 13.30–17.72 / 13.66–17.72; on thumb on the track 18.75 / 19.84; A's check on the thumb 21.00; focus 4.22–6.92; disabled exempt (border 1.95–2.72, thumb 2.51).
  - Same pitfall again: the state layer's 8 % paint opacity didn't survive creation / cloning; set as layer opacity instead (that's also how the library binds `Opacity/Hover`).
- **Eki, 2026-11-06:** treatment **A** (line `check` / `x` on a filled square thumb); the raw track width (48 / 80) is fine; the full-width Start layout (toggle pushed to the edge) is left for later (a possible `Width` Hug / Fill, as SegmentedControl). Version named.
- **Step 2 (2026-11-06):** the set is renamed **`Toggle`** (key kept) and has **36 variants**: `Size` S / M × `Checked` False / True × `Label position` Top / Start / End × `State` Enabled / Hover / Disabled.
  - **Properties:** `Show Text label` → `Show label` (ID kept), `Label` kept; new `Focus`, `Description`, `Show description`. `Type` is gone.
  - **The 2 instances on `State=Focus` variants** (Specifications) moved to Enabled + `Focus` on. The 16 existing variants were converted in place (keys kept): On / Off × Enabled / Hover / Disabled → M Top (vertical) / M Start (horizontal); the 4 ex-Focus variants → S Top / S Start Enabled. The label text layers were kept (label overrides survive); everything else was rebuilt.
  - **Anatomy:** root (vertical for Top, horizontal for Start / End; gap `Component/Gap` at M, `Space/8` at S; no padding; explicit Size mode) → `Text` (`Label` row with min height `Component/Height` for Start / End so the label centres on the track, + `Description`) and `Track`.
  - **Track:** height `Component/Height` (24 / 40), raw width 48 / 80, padding `Component/Padding-X` (4 / 8), corners `Component/Radius` (0); thumb left (off) or right (on). Off: `Surface/Raised` + 1 px `Border/Input` (`Component/Stroke`), hover `Border/Strong`, disabled no fill + `Border/DisabledStrong`. On: `Surface/Inverse`, disabled `Surface/DisabledStrong`; `State layer` (`Graphic/Inverse`, `Opacity/Hover`, visible in On Hover).
  - **Thumb:** a frame on `Icon/Size` (16 / 24), fill `Graphic/Secondary` (off) / `Graphic/Inverse` (on) / `Graphic/Disabled`; inside, the `x` (off, `Graphic/Inverse`) or `check` (on, `Graphic/Primary`; disabled `Graphic/Inverse`) icon at the same size.
  - `Focus`: 2 px `Border/Focus` ring around the track, 2 px outset, absent in Disabled. Labels `Label/S` / `Label/XS Medium`, `Text/Primary` (`Text/Disabled`); description `UI/S` / `UI/XS Regular`, `Text/Secondary`.
  - **Verifier 36 / 36** (anatomy and order per position, track size / bindings / tokens, thumb size and colour, icon and colour, state layer, focus, text styles / colours / links, Size modes and gaps, no raw / local / retired colours). **Override test:** "Wi-Fi" + "Connected to Home" + Focus kept through Checked True → S End → M Top. The 14 docs instances render at sensible sizes.
  - **Review:** `TEMP Toggle review` on the ToggleButton page (Light / Dark × three surfaces).
- **Eki, 2026-11-06: simplified and restyled** (on the M Enabled variants): descriptions dropped, **only the Top label** (the `Label position` axis is gone): **12 variants** (`Size` × `Checked` × `State`). New look ("Eki's style"):
  - Root: vertical, label directly in the root (no Text frame), gap 4.
  - Track: 1 px border, no padding, sharp. Off: `Surface/Raised` + `Border/Input`. On: **no fill**, `Border/Contrast`.
  - Thumb: a **block filling half the track** (M 39 × 38) with the icon centred. Off: `Surface/Raised` + a 1 px divider on its right edge (`Border/Input`), `x` in `Graphic/Primary`, on the left. On: `Surface/Inverse`, `check` in `Graphic/Inverse`, on the right.
- **Propagated to all 12 variants (2026-11-06)** in place (keys and label text layers kept):
  - Root vertical, gap bound to the **`Space/4`** primitive (Eki's raw 4), explicit Size mode; label `Label/S Medium` (M) / `Label/XS Medium` (S), `Text/Primary` (`Text/Disabled`), linked to `Label` + **`Show label`** (wasn't linked).
  - Track cloned from the matching reference: M 80 × 40, S 48 × 24 (height `Component/Height`, raw width), all four border sides on `Component/Stroke`. Thumb: M 39 × 38, S 23 × 22, Fill vertically; made a centred auto-layout and the icon bound to **`Icon/Size`** (24 / 16) instead of hand-placed (the reference `x` was 23 × 22).
  - States: off Hover → track + divider `Border/Strong`; Disabled → no fill, `Border/DisabledStrong`, thumb `Surface/DisabledStrong` when on, icon `Graphic/Disabled`, no Focus.
  - **On hover:** the state layer moved from the (now transparent) track into the filled thumb (`Graphic/Inverse`, `Opacity/Hover`), as on a checked checkbox. In the track it would have been invisible on light surfaces.
  - Dead properties removed: `Description`, `Show description` (layers were gone). Properties: `Label`, `Show label`, `Focus`, `Size`, `Checked`, `State`.
  - Review rebuilt (`TEMP Toggle review`, all 12 + focus, Light / Dark × three surfaces). No instances point at the removed variants.
- **Eki, 2026-11-06: hover without state layers.** New Foundations token **`Surface/Strong`** (Light `#132e2a`, Dark `#cfdcd9`). On Checkbox, RadioButton and Toggle, hover on the checked / on part is now a solid `Surface/Strong` fill instead of the 8 % state layer ("state layers didn't work well" there): checked checkbox box → `Surface/Strong`; selected radio → Raised fill + `Border/Strong` ring + `Surface/Strong` dot (the resting dot is now `Surface/Inverse`); toggle on → Raised track + `Border/Strong` + `Surface/Strong` thumb. Unchecked / off hover stays `Border/Strong`.
  - Contrast: `Surface/Strong` vs the surfaces 10.26–13.66 (Light) / 10.26–13.30 (Dark); `Graphic/Inverse` on it 14.46 / 14.89; vs `Surface/Raised` 13.66 / 10.26; vs `Surface/Inverse` (the hover change) 1.45 / 1.41, as subtle as hover vs selected on tags.
  - The 4 leftover hidden `State layer` layers in Toggle's On variants were removed.
- **Docs (2026-11-06):**
  - **ToggleButton page spec table:** row labels Selected / Unselected → On / Off; the Focus column's instances have `Focus` on. It already used the new variants.
  - **Toggle description** (Status: Beta, toggle vs checkbox, anatomy, code) and a **Usage frame** right of Specifications.
  - **Checkbox / RadioButton Usage frames:** hover lines changed from the state layer to `Surface/Strong`; the radio dot to `Surface/Inverse`.
  - **Conventions (md + Figma):** the §4 row is now "Checkbox, RadioButton, Toggle" with the `Surface/Strong` hover and "no state layer"; the radio bullet; a Toggle bullet; `Checked` covers Toggle; "selection is neutral" includes toggles.
  - Audit item 9, the item 7 hover note and the handoff line; skill (Toggle paragraph, hover rule).
- **Published by Eki, 2026-11-06.**
