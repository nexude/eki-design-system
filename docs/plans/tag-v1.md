# Tag v1: plan

**Status:** signed off 2026-11-04 (T8, T10–T12 as recommended; T9 Eki's way). Steps 0–5 done (plus the Status tag swap). **Published by Eki 2026-11-04.** · **Scope:** `Tag` component set (`369:6342`) and the `Status tag` set (`369:6576`, merged into Tag) on the Tag page of EDS Components. Plus one new Foundations token. · **Date:** 2026-11-04
**Reference board:** Design System Playground, Scratch page, `Tag + input states · surfaces · scratch` (`928:6504`), as adjusted by Eki. Earlier boards: `916:6965` (options A–D, S1/S2), `919:6033` (D refined + segmented).

**Not in this plan (recorded here, built later):**
- **SegmentedControl**: a new v1 component with its own plan after Tag (see the end of this file).
- **Text field and other inputs**: the new border model (T6) applies to them, but it's built in their own reworks (audit Phase 4, items 11–12). Only the docs change now.

## Current state (read 2026-11-01)
- **Tag axes:** `Variant` Informative / Action / Link · `State` Enabled / Hover / **Active** · `Size` S / M · `Selected` False / True. 16 variants:

  | Variant | What it is | Variants |
  |---|---|---|
  | Informative | static label, no Focus layer | 2 (Enabled only) |
  | Link | clickable | 2 (**Enabled only**) |
  | Action | filter chip | 12 (Enabled / Hover / Active × Selected) |

- **Root:** S has height on `Component/Height`; **M has no height binding**. Padding-X is bound, root gap is 0, except M Informative (a raw 8).
- **Label wrapper:** S padding is a **raw 4**, M padding is bound to `Component/Padding-X`, gap is a raw 4 (inert). Same pattern as Button (D4).
- **Tokens today:**

  | Variant | Fill | Border | Label |
  |---|---|---|---|
  | Informative | `Surface/Foreground` | none | `Text/Secondary` |
  | Link | `Surface/Foreground` | none | `Text/Brand` |
  | Action | `Surface/Raised` | `Border/Input` 1 px | `Text/Primary` |
  | Action, Selected | `Surface/Brand` | none | `Text/Inverse` |

  Hover / Active use the **retired** `Surface/NeutralHover`, `Surface/Selected`, `Border/BrandHover`, `Border/BrandActive`, `Surface/BrandHover`, `Surface/BrandActive`.
- **Focus:** 2 px at S, **3 px at M**.
- **Properties:** `Show left icon`, `Left icon` (`check`), `Label`, `Right icon` (`x`), `Show right icon`, `Focus`. Layers `iconLeft` / `iconRight`.
- **Text:** `Label/XXS Medium` (10 px) at S (known N4 exception), `Label/S Medium` at M.
- **Status tag (`369:6576`):** published, `Size=M` only, Status = Neutral / Success / Alert / Error, a `Show status icon` toggle, height-bound (4/4).

## Locked decisions (Eki, boards 2–3)

### Look

| Tag | Fill | Border | Label / icon | Hover | Pressed |
|---|---|---|---|---|---|
| **Informative** | `Surface/Raised` | none | `Text/Secondary` | n/a (static) | n/a |
| **Informative + Status** | `Surface/{Status}Subtle` | none | `Text/{Status}` + `Graphic/{Status}` icon, **icon mandatory** | n/a | n/a |
| **Link** | none | `Border/Brand`, `Component/Stroke` | `Text/Brand` / `Graphic/Brand` | state layer `Graphic/Brand` × `Opacity/Hover` | × `Opacity/Pressed` |
| **Selectable** (unselected) | `Surface/Raised` | `Border/Input`, `Component/Stroke` | `Text/Primary` / `Graphic/Primary` | border → `Border/Strong`, same weight | none (T10) |
| **Selectable, selected** | **none** (takes the surface beneath) | `Border/Contrast`, **`Component/Stroke-Selected`** (2 px at S/M) | `Text/Primary` / `Graphic/Primary` | fill → `Surface/Raised` (T9) | none (T10) |
| **Focus (keyboard)** | | `Border/Focus` 2 px ring, 2 px outset, `:focus-visible` only | | | |

- **Shape and type stay:** square corners, UPPERCASE `Label/*` styles.
- **No mandatory check or plus icons** on selectable tags. Start / end icons stay optional.
- **Status values: Success / Warning / Danger.** Neutral and Info aren't statuses: the plain Informative tag covers them (with an `info-circle` start icon if needed, T8). Status label colour is `Text/{Status}` (Eki's board edit; S1 had `Text/Primary`). Contrast is fine: label and icon ≥ 5.73 (Light) / 6.20 (Dark) on their subtle fill.
- **The Link tag looks like a Secondary Brand button.** Accepted: the semantic difference is small.
- **Selectable tags hover with a border, not a state layer.** That's an exception to the Conventions §4 "Controls" row, so tags read as part of the input family. `Border/Strong` is very close to `Border/Contrast` today (Light 13.7 vs 19.8 on Background), so hover and selected differ mostly by weight. **Eki will adjust `Border/Strong` in Foundations**; nothing to do in this plan.
- **Usage rule:** avoid Neutral Secondary buttons next to tags and segmented controls. A 2 px black outline is the selected look here.

### Border model (tags, segments and inputs)

| Size | Rest | Hover | Selected / active (editing) | Keyboard focus |
|---|---|---|---|---|
| S / M | 1 px `Border/Input` | 1 px `Border/Strong` | 2 px `Border/Contrast`, no fill | 2 px `Border/Focus` ring |
| L / XL | 2 px | 2 px `Border/Strong` | 4 px `Border/Contrast`, no fill | 2 px `Border/Focus` ring |

- **New token `Component/Stroke-Selected`** (Size collection): S 2 · M 2 · L 4 · XL 4. Double `Component/Stroke`. It replaces the `Component/Stroke-Focus` (2/2/3/3) fallback that S1-c2 option a) proposed.
- **Inputs (revises S1-c):** the active field drops its fill (transparent, like a selected tag), and the border goes to `Border/Contrast` at `Component/Stroke-Selected`. Eki may revisit the transparent fill in use. Danger / Success fields still take the neutral focus border.
- **Rose ring on inputs:** keyboard only (T11). Code tracks input modality, because `:focus-visible` also matches text inputs on mouse click.

## Decisions (signed off 2026-11-04)

| # | Question | Decision | Why |
|---|---|---|---|
| T8 | **Info status:** board 3 dropped it along with Neutral. Keep it? | ✅ **Dropped** (Eki). An Informative tag with an `info-circle` start icon covers the rare case. Status = Success / Warning / Danger. | Info and Neutral would share the Informative look anyway (S1 put both on the same fill). Fewer values, and no "which grey tag do I use" question. |
| T9 | **Selected hover** is drawn as a `Surface/Raised` fill + the 2 px Contrast border. On a Raised surface that's identical to Selected (1.00:1), and on Background / Foreground it's 1.06–1.30:1. | ✅ **Eki: keep `Surface/Raised`** (selected hover = Raised fill + the 2 px Contrast border, no state layer). | Recorded trade-off: on a Raised surface selected hover looks the same as Selected, and on Background / Foreground the change is 1.06–1.30:1. The pointer is on the tag, so it's a mild issue. I had recommended the 8 % `Graphic/Primary` state layer. |
| T10 | **Pressed on Selectable.** Not drawn on the board. Today there are 4 `Active` variants (Action × Selected × S/M). | ✅ **No Pressed state for Selectable.** A click toggles Selected right away, the same as inputs having no pressed state. The 4 `Active` variants become the `Disabled` ones in place (keys kept); first count their instances and reset any to Enabled. Link keeps Pressed. | Fewer variants, and no third border look to define. Converting in place avoids orphaned instances. |
| T11 | **Rose ring on inputs, keyboard only** (Eki asked whether that's possible). | ✅ **Yes, with a small script in code.** Figma just uses the `Focus` boolean as on every other component. | CSS `:focus-visible` alone **doesn't** do it for text inputs: browsers match it on mouse click too, because the field expects keyboard input. Code needs input-modality tracking (a `keydown` / `pointerdown` listener sets `data-modality` on `<html>`, then `[data-modality="keyboard"] .field:focus-within` shows the ring). Select triggers are buttons, so plain `:focus-visible` works there. Accessibility is covered either way: the 2 px Contrast border already meets WCAG 2.4.7 for mouse and keyboard. |
| T12 | Variant names | ✅ **`Informative` / `Selectable` / `Link`** (rename `Action` → `Selectable`). New variant property `Status` = None / Success / Warning / Danger (only Informative uses the non-None values). | "Action" says nothing about selection, and the code prop reads better (`variant="selectable"`). Renaming a value keeps the component keys. |

**Carried over from the first draft (unchanged):**
- **T1** State values Enabled / Hover / Pressed / Disabled (`Active` → gone, see T10). Informative stays Enabled only.
- **T5** Property names `Show start icon` / `Start icon` / `End icon` / `Show end icon`, layers `iconStart` / `iconEnd` (Conventions §1).
- **T6** Height on `Component/Height` at M too. Bind the S label-wrapper padding to `Padding-X`. Root gap 0 (fix M Informative), label-wrapper gap 0.
- **T7** Disabled: no fill, `Border/Disabled` (Selectable: at the selected weight when Selected), `Text/Disabled`, no Focus. Link Disabled the same, with no state layer.
- **Dropped:** T3 (filled `Surface/Brand` selected) and T4 (mandatory check icon on Selected).

**Variant count:**

| Variant | Axes | Variants |
|---|---|---|
| Informative | Size 2 × Status 4 (None / Success / Warning / Danger) | 8 |
| Link | Size 2 × State 4 | 8 |
| Selectable | Size 2 × State 3 (Enabled / Hover / Disabled) × Selected 2 | 12 |
| **Total** | | **28** (from 16) |

## Steps (each needs a "proceed")
0. ✅ **Foundations:** add `Component/Stroke-Selected` (2 / 2 / 4 / 4) to the Size collection, scoped to stroke weight. Eki publishes Foundations. Optional at the same time: Eki's `Border/Strong` adjustment.
1. ✅ **Reference variants:** Selectable Enabled S / M (Selected False / True), Link Enabled S / M, Informative S / M.
   - T12 value rename (`Action` → `Selectable`), T5 property renames, with an override test.
   - T6 bindings; border weights on `Component/Stroke` / `Component/Stroke-Selected`.
   - Tokens per the Look table. Selected = no fill.
   - Link: `State layer` (first child, `Graphic/Brand`, hidden in Enabled). Selectable has no state layer (hover is border / fill, T9).
   - Standard `Focus` (2 px, 2 px outset) on Selectable and Link (M is 3 px today).
   - Icons on the label's `Graphic/*` counterpart, shown temporarily for the ghost-binding check.
2. ✅ **States:**
   - Rebuild the existing Hover variants in place from the references (Selectable: `Border/Strong`; Selected hover: `Surface/Raised` fill, T9).
   - T10: count `Active` instances, reset them, convert the 4 `Active` variants in place to `Disabled`.
   - Add Link Hover / Pressed / Disabled (cloned, refs restored).
3. ✅ **Status merge:**
   - Add `Status` (variant property). Clone Informative S / M × Success / Warning / Danger.
   - The start icon in those variants is **unlinked** from `Show start icon` / `Start icon`, always visible and fixed per status (`circle-check`, `alert-triangle`, `alert-octagon`), the same mechanism as the Loading loader.
   - **Deprecate the `Status tag` set** (quarantine protocol, it's published): description starts with `Status: Deprecated. Use Tag (Variant = Informative, Status = …).` List its instances. Mapping for the swap: Neutral → Status = None, Success → Success, Alert → Warning, Danger → Danger (the old set's values are Success / Alert / Danger / Neutral). Quarantine it once the count is 0.
   - Decide whether Status tag had an S use: it's M only, Tag adds S for free.
4. ✅ **Verify:**
   - structure = reference, tokens per the Look table, border weights on the two stroke tokens, no retired / local / raw colours, no explicit icon modes
   - contrast: label and icon on each fill, borders vs the three surfaces, selected vs unselected in both modes
   - a review grid on the Tag page (Light / Dark × Background / Foreground / Raised)
5. ✅ **Docs:**
   - Conventions (md and Figma page): §2 `Status` on Tag; §4 a Tags row (border hover exception, transparent selected, T9), the Text fields row (revised S1-c: transparent + `Stroke-Selected`, T11 keyboard ring), the `Selected` row; §3 the `Component/Stroke-Selected` token; the Neutral Secondary button rule.
   - Audit: item 5 done, item 6 merged into Tag, item 11 (TextField) gets the new border model, a new SegmentedControl item; S1-c and S1-c2 marked revised.
   - Skill draft.
6. **Eki publishes** Components (Tag + deprecated Status tag).

## SegmentedControl (next plan, outline only)
- New v1 component. Joined segments, single choice (radio-group semantics: `role="radiogroup"`, arrow keys move the selection).
- Built on the Selectable tag look: segments `Surface/Raised` + `Border/Input` with 1 px dividers; the selected segment gets the 2 px `Border/Contrast` on all sides and no fill; hover `Border/Strong` on the hovered segment.
- Neighbouring borders overlap (−1 px spacing), so a hovered or selected segment doesn't double up with its neighbour's divider (board 3 shows the doubled line).
- Sizes S / M to match Tag; items with an optional start icon.
- Its own plan follows after Tag is signed off.

## Risks and what can't be undone
- Library edits are undoable only through version history. **Eki names a Figma version before step 1.**
- Visible changes for consumers:
  - **Selected tags change look completely** (filled brand → transparent + black border).
  - `Action` → `Selectable`, and the icon property names change (values and overrides survive; checked in step 1).
  - `Active` variants disappear (T10).
  - Status tag is deprecated; its instances keep working until swapped.
- Option order can't be set through the API: Eki reorders `Status` (None, Success, Warning, Danger) and `State` after step 3.
- `Component/Stroke-Selected` needs a Foundations publish **before** the Components publish, or the binding points at an unpublished variable.

## Log
- **Step 0 (2026-11-04):** `Component/Stroke-Selected` created in EDS Foundations, Size collection (`VariableID:78:2`, key `b1534ad4…`).
  - FLOAT, S 2 · M 2 · L 4 · XL 4. Scope: stroke weight only. Code syntax `var(--component-stroke-selected)`.
  - Description: border width of selected tags and segments, and of an active input; double `Component/Stroke`; paired with `Border/Contrast`.
  - It sits right after `Component/Stroke` in the collection. **Waiting for Eki's Foundations publish** (and the `Border/Strong` tweak, if that goes in the same publish) before step 1.
- **Step 1 (2026-11-04, Eki named a version first):**
  - `Action` → `Selectable` had already been done by Eki.
  - **Properties renamed (IDs kept):** `Show left icon` → `Show start icon`, `Left icon` → `Start icon`, `Right icon` → `End icon`, `Show right icon` → `Show end icon`. Layers `iconLeft` / `iconRight` → `iconStart` / `iconEnd` in all 16 variants.
  - **Override test:** a temporary Selectable M instance with "Filter", the start icon swapped to `x` and both icons shown kept everything through the renames. Deleted afterwards. Side note: an instance whose start icon was swapped keeps the old layer name `iconLeft` (a name override). Harmless, because overrides match by ID, not name.
  - **T6, all 16 variants:** root height on `Component/Height` (M had none), root gap 0 (M Informative was a raw 8), label wrapper padding on `Component/Padding-X` (S was a raw 4), label wrapper gap 0.
  - **Focus, all 16:** the standard ring (2 px outside, 2 px outset, Stretch / Stretch, same as Button). M was 3 px.
  - **Reference tokens (8 variants, Enabled):**

    | Variant | Fill | Border | Label / icons |
    |---|---|---|---|
    | Informative S / M | `Surface/Raised` | none | `Text/Secondary` / `Graphic/Secondary` |
    | Link S / M | none | `Border/Brand` on `Component/Stroke` | `Text/Brand` / `Graphic/Brand` |
    | Selectable S / M | `Surface/Raised` | `Border/Input` on `Component/Stroke` | `Text/Primary` / `Graphic/Primary` |
    | Selectable S / M, Selected | none | `Border/Contrast` on `Component/Stroke-Selected` | `Text/Primary` / `Graphic/Primary` |

  - **Link:** `State layer` added as the first child (`Graphic/Brand`, opacity on `Opacity/Hover`, Stretch / Stretch, hidden), Focus second.
  - **Check:** all 8 references have Foundations-only colours (no local, missing, raw or retired), no explicit modes on icons, icon refs intact. Icon vectors were shown temporarily to recolour and check them.
  - **Preview:** `TEMP Tag step 1 review` on the Tag page (Light / Dark × Background / Foreground / Raised, S and M, with a focus example). Hover / Active variants are untouched until step 2, so they still show the old look.
- **Step 2 (2026-11-04):** 22 variants (Informative 2, Link 8, Selectable 12).
  - **T10:** 3 local instances used `Active` (all unselected) and were reset to `Enabled`. 2 are in the EDS Overview "Tag and Status label" showcase; 1 is in the **Tag page's Specifications › States table › "Pressed" row**, which now shows Enabled, so that table needs a rewrite in step 5 (Selectable has no Pressed any more). The 4 `Active` variants were then converted in place to `State=Disabled` (keys kept): no fill, `Border/Disabled` (on `Component/Stroke`, or `Stroke-Selected` when Selected), `Text/Disabled`, icons `Graphic/Disabled`, Focus removed. Consumer files that still have an instance on `Active` will see it turn Disabled after the publish. Eki can't see that from here, so it goes in the publish note.
  - **Selectable Hover rebuilt in place:** unselected = `Surface/Raised` + `Border/Strong` on `Component/Stroke`; selected = `Surface/Raised` + `Border/Contrast` on `Component/Stroke-Selected` (T9). Labels `Text/Primary`, icons `Graphic/Primary`.
  - **Link Hover / Pressed / Disabled S / M added** (cloned from Enabled). State layer visible on `Opacity/Hover` / `Opacity/Pressed`; Disabled = `Border/Disabled`, `Text/Disabled`, `Graphic/Disabled`, no Focus, state layer hidden.
  - **Pitfall (again):** cloning dropped half the property links; my index-based restore drifted at the `Label` frame (the frame and its text share the name). Fixed by matching on name / text type and comparing with the Enabled source: all 6 clones now link `Focus` (except Disabled), `iconStart`, `Label` text, `iconEnd`. **For the skill:** restore refs by a stable key (name + type), never by index.
  - **Set layout:** changed from a wrapping auto-layout to a free-form grid (984 × 344): rows Informative / Link / Selectable / Selected, columns S then M × Enabled / Hover / Pressed / Disabled. 0 overlaps (focus rings included). Room below for the Status rows in step 3.
  - **Sweep:** 22 / 22 with Foundations-only colours, no retired tokens, border weights on the two stroke variables, Focus only on interactive non-disabled variants, state layers correct, height bound everywhere.
  - **Review:** `TEMP Tag step 2 review` (Light / Dark × Foreground / Raised). Expected and accepted: the Disabled border is very faint on Light Foreground (1.12:1, Eki's conservative tokens), so Disabled selected and unselected look alike there; Selected hover = Selected on a Raised surface (T9).
  - **Note:** a screenshot of the component set itself renders wrong (mixed modes, the transparent Selected tag vanishes). Review through instances in a moded frame instead.
  - `State` options are now Enabled, Hover, Disabled, Pressed: Eki reorders to Enabled, Hover, Pressed, Disabled.
- **Step 3 (2026-11-04):** Tag has **28 variants**.
  - **`Status` variant property** (None / Success / Warning / Danger, default None). All 22 existing variants got `Status=None`.
  - **6 status variants** (Informative Enabled S / M × Success / Warning / Danger), cloned from Informative None:
    - fill `Surface/{Status}Subtle`, label `Text/{Status}`
    - `iconStart` **unlinked** from `Show start icon` / `Start icon`, always visible, swapped to `circle-check` / `alert-triangle` / `alert-octagon`, vectors on `Graphic/{Status}`, size still on `Icon/Size` (16 / 24), no explicit modes
    - `Label` text and `iconEnd` links restored (matched by type + name)
    - grid rows 5–7 under Selected; the set is 984 × 560
  - **Review:** `TEMP Tag step 3 review` (Light / Dark × Background / Foreground / Raised, S and M, None + the three statuses). The icon shows even with `Show start icon` off, as intended.
  - **Status tag deprecated:** description starts with `Status: Deprecated. Use Tag with Variant = Informative.` plus the mapping (Success → Success, Alert → Warning, Danger → Danger, Neutral → None).
  - **Instances:** 393 in this file, but only **32 are direct placements**; the rest are nested copies that follow their source:

    | Source | Direct instances |
    |---|---|
    | Tag page › Examples | 12 |
    | EDS Overview page | 8 |
    | Table › `.Table.Cell` (component, Neutral) | 6 (feeds Table column, the orphaned `.Table.Column…`, CookieConsent selection) |
    | Documentation › `.Status labels` (component) | 5 (feeds the 4-label header on almost every page, ~180 nested) |
    | Header › `.Dropdown.link` (component, Danger) | 1 |

    Swapping these 32 to Tag clears all 393. Proposed as a follow-up (needs a "proceed"); then the Status tag set can move to `🧊 Quarantine`.
  - Option order: `Status` reads None, Success, Warning, Danger already.
- **Status tag swap (2026-11-04, Eki: "proceed swap"):** 31 of the 32 direct instances swapped to Tag (Informative, M, Status mapped, label text kept, extra icons off). **1 left on the old component on purpose:** `12172:131491` in Header › `.Dropdown.link`, a fixed 24 px Danger tag with the label "2". It's a **count badge**, not a status, and Tag's mandatory icon wouldn't fit. It needs a Badge (or an IconButton count) in the Header rework; until then the Status tag set can't be quarantined (1 instance left, down from 393).
  - **Pitfall:** I set the swapped instances to Hug × Hug, which overrode the `Component/Height` binding (they collapsed to 24 / 19 px). Fixed: vertical sizing back to Fixed and height re-bound (all 40 px). **For the skill:** after `swapComponent`, don't touch vertical sizing on height-bound components.
  - Tag page › Examples now shows the new status tags in its old "Status label" section. The section text still says Info / Alert / Error; the docs pass rewrites it.
- **Step 4 (2026-11-04):**
  - **Verifier, 28 / 28** (after one fix). It checks per variant: layer order per group, fill / border / border-weight variable / label / every icon vector against the Look table, state layer (colour, opacity variable, visibility), Focus (present only on interactive non-disabled variants, 2 px, 2 px outset, linked), icon size bindings, no explicit icon modes, icon property links (status start icons unlinked and visible), root height / padding and label-wrapper padding bound, gaps 0, label text linked.
  - **Found and fixed:** the 6 status variants' **end icons were still `Graphic/Secondary`** (cloned from Informative None). Now `Graphic/{Status}`, matching the label.
  - **Contrast** (Light / Dark; ranges over Background, Foreground, Raised):

    | Pair | Light | Dark |
    |---|---|---|
    | Informative label / icon on `Surface/Raised` | 6.79 | 5.35 |
    | Status label / icon on its subtle fill | 5.73–6.24 | 6.20–6.78 |
    | Link label, Enabled / Hover / Pressed | 5.67–6.68 / 5.06–5.92 / **4.77**–5.56 | 6.14–7.97 / 5.34–7.11 / 4.95–6.63 |
    | Link border (`Border/Brand`) vs surface | **2.90** (Foreground) – 3.41 | 4.24–5.49 |
    | Selectable / Selected label | 17.84–21 | 14.46–18.75 |
    | `Border/Input` vs surface | 3.56–4.19 | 3.45–4.47 |
    | `Border/Strong` / `Border/Contrast` vs surface | 12.29–14.46 / 17.84–21 | 10.26–13.30 / 14.46–18.75 |
    | Selection change (`Input` → `Contrast`) | 5.01 | 4.19 |
    | Hover → Selected (`Strong` → `Contrast`) | 1.45 | 1.41 |
    | Focus ring vs surface | 5.05–5.95 | 5.34–6.92 |
    | Disabled label / border vs surface | 5.86–6.90 / 1.00–1.18 | 5.27–6.83 / 1.01–1.20 |

    - **One sub-3:1:** the Link tag's `Border/Brand` on a Light **Foreground** surface is **2.90:1**. The label (5.67:1) still identifies the tag, so it isn't a hard 1.4.11 failure, but it's the same border as the Secondary Brand button, so the fix (if any) is the `Border/Brand` token, Eki's call.
    - Hover → Selected is weight-led (1.45 / 1.41), as known; Eki is tuning `Border/Strong`.
    - Disabled borders are near-invisible (accepted, conservative tokens).
  - **Review grid:** `TEMP Tag review` on the Tag page, right of the Tag doc frame: all 28 variants (rows × Enabled / Hover / Pressed / Disabled, M and S), Light / Dark × Background / Foreground / Raised.
  - **Housekeeping:** the step 1–3 review frames had been created on the EDS Overview page (scripts append new nodes to the *current* page, not the set's page). Deleted. **For the skill:** `setCurrentPageAsync` to the target page before creating review frames.
  - **Pitfall:** a `use_figma` script that throws is rolled back **as a whole**, including edits made before the error. My first end-icon fix vanished that way. **For the skill:** keep fixes and fragile reads in separate calls, and read back after writing.
- **Step 5 (2026-11-04):**
  - **`conventions.md` and the Figma Conventions page** (kept in sync):
    - §1 example `StatusTag` → `Tag`.
    - §2 new `Status` (Tag) row: None / Success / Warning / Danger, Informative only.
    - §3 status icon is unlinked (can't be hidden or swapped); status tag tokens.
    - §4 table: Controls row says *Link* tags; new **Selectable tags, segments** row; **Text fields** row revised (no fill + `Stroke-Selected`, plus the keyboard-only ring); **Selected** split into tags / segments (new look) and tabs / menu items (decided later).
    - §4 bullets: the border model table, the keyboard-only ring recipe (input modality tracking), tags vs buttons (avoid Neutral Secondary next to tags), "inputs, selectable tags and segments are the exception".
    - §5 `Component/Stroke-Selected` row.
    - Migration notes: Stroke bound on Tag, `Stroke-Selected` on Tag only (inputs still old), Status tag deprecated with 1 instance left.
  - **Tag page › Specifications › States table** rebuilt: rows Informative / Link / Selectable / Selected × columns Enabled / Hover / Pressed / Disabled / Focus (blank where a state doesn't exist), rows aligned with the titles. The rest of the Tag page (examples, usage text) still describes the old Action / Status label look and the HDS-era pill links; that's a separate docs pass, not done here.
  - **Audit:** handoff line, S1 rules table (selected tags row, Text fields revised), **S1-c revised** entry, height-model table (Tag 28 / 28), Phase 3 note, items 5 (done), **5b SegmentedControl (new)**, 6 (merged), 11 (TextField active state).
  - **Skill draft:** `Component/Stroke-Selected`, the border model (inputs + tags), a Tag paragraph, and the new pitfalls: restore refs by type + name, failed scripts roll back entirely, new nodes go to the current page, no Hug height after swaps, bound paints reset opacity, set screenshots render with mixed modes.
- **Published by Eki, 2026-11-04.**
