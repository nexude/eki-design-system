# Field anatomy + TextField v1: plan

**Status:** signed off 2026-11-06 (F1 nested parts, prototyped in the Playground first; F3 Notification Small inline; T3 `Editing`; all else as recommended). Step 1 (prototype) done; Eki scrapped the nested parts and dropped Read-only (2026-11-06); all steps done, **published 2026-11-06** · **Scope:** the shared input anatomy (audit Phase 4, item 10) and `Text field` (`366:4066`, InputField page; item 11) in EDS Components · **Date:** 2026-11-06
**Why together:** TextField is the first input to use the shared anatomy; the anatomy is specified here and proven on TextField, then applied to the other inputs in their own passes.

## Current state (read 2026-11-06)

### Every input repeats the same parts, with drift

| Input | Variants | Instances | Label style | Description ("Assistive text") | Error / success |
|---|---|---|---|---|---|
| Text field | 8 | 39 (24 in Fieldset) | `Label/S` (M), `Label/M` (L) | `UI/S` / `UI/M` | `State` Error / Success → Notification "Small inline" |
| TextArea | 6 | 7 | `Label/M` | `UI/M` | Notification |
| SearchInput | 5 | 29 | `Label/S` | `UI/S` | – |
| NumberInput | 13 | 3 | `Label/S` | `UI/M` | – |
| TimeInput | 5 | 6 | `Label/M` | `UI/M` | – (`Property 1`) |
| PhoneInput | 5 | 1 | `Label/M` | `UI/M` | Notification |
| PasswordInput | 12 | 13 | `Label/M` | `UI/M` | Notification |
| DateInput | 6 | 10 | `Label/M` | (a format hint) | – |
| Select | 6 | 48 | `Label/M` | `UI/M` | – |
| FileInput | 10 | 15 | `UI/M Medium` | `UI/M` | its own |
| SelectionGroup | 4 | 8 | no style | – | its own "Error message" box |
| SegmentedControl | 4 | – | `Label/S` / `XS` (new) | – | – |

Same layer names everywhere (`Label` › `Text label` + `RequiredIndicator`, `Assistive text`), but styles, property names (`Show Assistive text` / `Show AssistiveText`, `AssistiveText` / `Assistive text`) and message mechanisms differ.

### Text field
- **Variants:** `State` Enabled / Hover / **Active** / Disabled / ReadOnly / **Error** / **Success** × `Size` L / M, but **M exists only as Enabled** (8 of 14).
- **Anatomy:** `Label` (`Text label` + `RequiredIndicator`) › `Field` (`Focus`, `Placeholder`, `InputText`) › `Notification` (Error / Success only) › `Assistive text` › `.Multiselect.Tags` (hidden).
- **Field:** height `Component/Height` (40 / 56), raw padding 12 (M) / 16 (L), border on `Component/Stroke`. Hover / Active use the **retired** `Border/BrandHover` / `Border/BrandActive`. Disabled: `Surface/DisabledSubtle`, no border. ReadOnly: no border, no padding. Error / Success: `Border/Danger` / `Border/Success`.
- **Text:** placeholder / value `UI/M` (M) / `UI/L` (L) (≥ 16 px, N4 ok).
- **Properties:** `Label`, `Show Assistive text`, `Placeholder`, `Show Placeholder`, `InputText`, `Show InputText`, `AssistiveText`, `Required` (**default true**), `Tags` (Select's job), `Focus`, `State`, `Size`. No way to hide the label.
- **Width:** fixed 343.

## Success criteria
- [x] One documented field anatomy (label, required, description, status message) with fixed styles per size, used by TextField and then every input.
- [x] TextField: full Size × State × Status matrix, the revised S1-c border model, no retired / raw tokens, `Focus` as the keyboard ring.
- [x] Existing instances keep working (keys kept, label / value overrides survive).
- [x] Contrast for borders, messages and text in Light / Dark.

## Out of scope
- Rebuilding the other inputs (each gets its pass; they adopt the anatomy then).
- Start / end icons, a clear button, character counter in TextField (SearchInput / later).

## Decisions needed

### Field anatomy (item 10)

| # | Question | Recommendation | Why |
|---|---|---|---|
| F1 | **Shared parts as nested components, or a standard built into each input?** | ✅ **Standard anatomy built into each input** (Eki, 2026-11-06, after testing the nested-parts prototype: "the nested parts don't make much sense"). Same layer names, styles, tokens and property names in every input, checked by a verifier. | Label / Required / Description / message text stay top-level properties; existing label overrides survive the migrations. |
| F2 | **Styles per size** | Label + `*`: `Label/XS` (S) / `Label/S` (M) / `Label/M` (L) Medium, `Text/Primary`. Description: `UI/XS` / `UI/S` / `UI/M` Regular, `Text/Secondary`. Gaps: `Space/4` between label, field, description and message. | The pattern TextField M / L and SegmentedControl already use. |
| F3 | **Status message** | ✅ **Eki: the existing Notification "Small inline" component** (Status Error / Success, nested and exposed), below the field. | One message component for the system; the Notification rework (item 14) then updates every field. |
| F4 | **Property names** | `Label`, `Show label` (visually hidden, stays the accessible name), `Required` (default **false**), `Description`, `Show description`, `Message` (the status text). | Conventions §1 / §6; one set of names for every input. |

### TextField (item 11)

| # | Question | Recommendation | Why |
|---|---|---|---|
| T1 | Name | **`Text field` → `TextField`** (key kept). | Conventions §1. |
| T2 | Sizes | **M and L** (40 / 56). No S. | A 24 px text input can't fit ≥ 16 px value text comfortably (N4). M / L as today, matrix completed. |
| T3 | **States** | `State` = **Enabled / Hover / Editing / Disabled** (✅ Eki dropped **Read-only**, 2026-11-06: fixed values are shown as text, not as an input). `Active` → **`Editing`** (the user is typing: no fill + `Border/Contrast` on `Component/Stroke-Selected`, S1-c revised). `Focus` boolean = the keyboard ring on top (keyboard only, code tracks input modality). | Conventions §2 bans "Active". `Editing` says what it is and doesn't clash with the `Focus` ring boolean. Disabled is not a stand-in for read-only: it isn't focusable, copyable or submitted. |
| T4 | **Status** | A separate **`Status` = None / Danger / Success** (not a State). Danger: `Border/Danger` at rest and hover, message with icon; Success: message only, neutral border. While editing, the border is the neutral `Border/Contrast` (S1-c). Warning / Info later if needed. | Status and state combine (an invalid field can be hovered or edited). Conventions §2 already has `Status` for inputs; Danger sets `aria-invalid`. |
| T5 | Field look per state | Enabled `Surface/Raised` + 1 / 2 px `Border/Input`; Hover `Border/Strong`; Editing no fill + 2 / 4 px `Border/Contrast`; Disabled no fill + `Border/DisabledStrong`, `Text/Disabled` (label, value, placeholder and description). | The border model (Conventions §4) and the disabled tokens used by Checkbox / Toggle. |
| T6 | Field padding | `Component/Padding-X` at L (16); **`Space/12` primitive at M** (today's raw 12; `Padding-X` M is 8, tight for text). | Keeps today's look, no raw values. |
| T7 | Value / placeholder | `Placeholder`, `Show placeholder`, **`Value`** (was `InputText`), `Show value`. Drop `Tags` (Select's job). | Conventions §1 (`Value`, `Placeholder`). |
| T8 | Width | Default 320 (from 343), resize / Fill in forms. | Matches the Checkbox Long / Toggle defaults; nothing structural. |

**Variant count:** Size 2 × (Enabled / Hover / Editing × Status 3 + Disabled) = 2 × 10 = **20**. From 8. (I first said 18 after dropping Read-only; that was a miscount.)

## Steps (each needs a "proceed")
1. ✅ **Prototype in the Playground:** `.Field/Label` and `.Field/Description` parts + a `TextField (prototype)` set (22 variants) built from them with the Notification Small inline message, nested instances exposed; a test board (Light / Dark × surfaces). Eki tests editing the label, required, description and status from an instance.
2. ✅ **TextField:** convert the 8 variants in place (keys kept; `Active` → Editing, Error / Success → Status), build to 20, rename, properties, override test.
3. ✅ **Instances:** the 39 (Fieldset 24, docs), check sizes and overrides; spec table.
4. ✅ **Verify + docs:** verifier, contrast; Conventions §2 (`State` for inputs, `Status`), §4 (inputs row), §6 (the anatomy table with styles and names); description, Usage frame; audit items 10–11; skill.
5. ✅ **Eki publishes** (2026-11-06).

## Risks
- Every TextField changes look (borders, retired hover / active tokens gone, messages lose their box).
- The `State` values change (Active, Error, Success move); instances on Error / Success are moved to `Status` by the conversion, but consumer files with those variants will land on the reused keys (decided in step 2, as with Toggle).
- **Eki names a Figma version before step 2.**

## Log
- **Step 1, prototype (2026-11-06):** a new **Field prototype** page in the Design System Playground with:
  - **`.Field/Label`** (`952:4807`): Size S / M / L; `Label/XS` / `Label/S` / `Label/M` Medium, `Text/Primary`; properties `Label`, `Required` (shows `*`, default off); gap `Space/4`; explicit Size modes.
  - **`.Field/Description`** (`952:4814`): Size S / M / L; `UI/XS` / `UI/S` / `UI/M` Regular, `Text/Secondary`; property `Description`.
  - **`TextField (prototype)`** (`952:5135`): 22 variants, Size M / L × State Enabled / Hover / Editing / Disabled / Read-only × Status None / Danger / Success (Disabled and Read-only: None only). Width 320, gap `Space/4`, explicit Size modes.
    - Anatomy: `Label` (nested `.Field/Label`, **exposed**, visibility on `Show label`) › `Field` (height `Component/Height`, padding `Space/12` at M / `Component/Padding-X` at L, `Placeholder` / `Value` in `UI/M` / `UI/L`, `Focus` ring) › `Message` (nested **Notification "Small inline"** Error / Success, exposed, Dismissible off, default text "Enter a valid email address." / "Looks good.") › `Description` (nested `.Field/Description`, exposed, visibility on `Show description`).
    - Field per state: Enabled `Surface/Raised` + `Border/Input` (`Component/Stroke`), Hover `Border/Strong`, Editing no fill + `Border/Contrast` on `Component/Stroke-Selected`, Disabled no fill + `Border/DisabledStrong` + `Text/Disabled`, Read-only `Surface/Foreground` without border (padding kept). Status Danger: `Border/Danger` at rest / hover; neutral `Border/Contrast` while editing (S1-c). Success: neutral border, message only.
    - Top-level properties: `Show label`, `Show description`, `Placeholder`, `Show placeholder`, `Value`, `Show value`, `Focus`. Label / Required / Description / message text are edited on the exposed nested instances.
  - **Test board** (`952:5136`): Light / Dark × Background / Foreground / Raised, 10 cases (M states, Danger / Success, Disabled, Read-only, L, L editing + Danger + Focus) plus an instance with a description; labels, Required and descriptions were set through the nested instances.
  - Observations: messages render as the Small inline Notification (left accent bar, fill, icon); Read-only on a Foreground surface has no visible container (its fill is the surface colour).
- **Eki, 2026-11-06:** the prototype "looks mostly great", but **nested parts are scrapped** (F1 → standard anatomy). Eki asked whether Read-only has a real use case or Disabled could cover it.
  - **Answer:** read-only values (IDs, generated keys, computed totals, locked fields, a review step) are real, but Disabled is the wrong substitute: not focusable (keyboard / screen reader users skip it), usually not selectable or copyable, not submitted with an HTML form, and it means "unavailable now", not "fixed value". **Recommended: drop `Read-only` from TextField** and show fixed values as text (the field label above a `Text/Primary` value, no box); a label / value list for review steps; code can still use `readonly` when a value must be submitted. TextField would have **18 variants** (M / L × Enabled / Hover / Editing × None / Danger / Success + Disabled). Waiting for Eki's call.
- **Eki, 2026-11-06:** drop Read-only; keep the Playground prototype page as a reference; proceed step 2. (No named version: the plugin API can't save one, `saveVersionHistoryAsync` is unsupported, so autosave history is the fallback. Nothing reaches consumers before Eki publishes.)
- **Step 2, TextField (2026-11-06):** `Text field` (`366:4066`) converted in place and renamed **`TextField`**, **20 variants** (`Size` M / L × `State` Enabled / Hover / Editing / Disabled × `Status` None / Danger / Success; Disabled with None only).
  - **Keys kept:** Enabled M → M Enabled None; Enabled L → L Enabled None; Hover L → L Hover None; Active L → **L Editing None**; Disabled L → L Disabled None; **ReadOnly L → M Disabled None** (closest landing for consumer instances; its one instance is the Specifications row, step 3); Error L → **L Enabled Danger**; Success L → **L Enabled Success**. 12 new variants cloned from M / L Enabled.
  - **Anatomy (standard, F1):** `Label` (frame: `Text label` + `RequiredIndicator`, gap `Space/4`) › `Field` (`Focus`, `Placeholder`, `Value`) › `Message` (Danger / Success only) › `Description`. `.Multiselect.Tags` removed. Root width 320, gap `Space/4`, explicit Size modes (both copies of the Size collection, see below).
  - **Styles:** label + `*` `Label/S` (M) / `Label/M` (L) Medium, `Text/Primary`; placeholder `Text/Secondary` and value `Text/Primary`, `UI/M` / `UI/L`, both Fill; description `UI/S` / `UI/M`, `Text/Secondary`, Fill + wraps. Disabled: all text `Text/Disabled`.
  - **Field:** height `Component/Height`, padding `Space/12` (M) / `Component/Padding-X` (L), centred. Enabled `Surface/Raised` + `Border/Input`; Hover `Border/Strong`; Danger at rest / hover `Border/Danger`; Editing no fill + `Border/Contrast` on `Component/Stroke-Selected` (Danger too); Disabled no fill + `Border/DisabledStrong`, no Focus layer. Other strokes on `Component/Stroke`, inside.
  - **Focus:** absolute rectangle 2 px outside the field, 2 px `Border/Focus` stroke outside (the keyboard-only ring), hidden by default.
  - **Message:** the Notification **Small inline** instance (Error for Danger, Success), Dismissible off, Fill, **exposed**; default text "Enter a valid email address." / "Looks good.".
  - **Properties:** `Label`, `Show label` (new, default on), `Required` (default **false**, was true), `Placeholder`, `Show placeholder`, `Value` (was `InputText`), `Show value`, `Description` (was `AssistiveText`), `Show description` (was `Show Assistive text`, default on), `Focus`; `Tags` deleted. Bound text was unlinked, styled and re-linked (shared-formatting pitfall).
  - **Override test:** Email + Required + description + value + Focus kept through M Enabled None → L Editing Danger.
  - **Review board** `TEMP TextField review` (`17439:25809`, InputField page, next to the set): Light / Dark on `Surface/Raised`, 9 cases. Matches the prototype.
  - **Found:** the file has **two copies of the Size collection** (`…/4:61` and `…/12:1`, both from EDS Foundations). Variables imported by key now bind to `…/12:1`; older components were set on `…/4:61`. Every TextField variant sets both (M `4:2`, L `4:3`) so either binding resolves. Worth checking in Foundations / the library update later.
  - **Not changeable through the API:** variant option order shows `Size` L, M and `State` Enabled, Hover, Disabled, Editing (Figma keeps the first-seen order). A quick drag in the properties panel fixes it.
- **Step 3, instances (2026-11-06):** 39 TextField instances in this file (plus the 18 on the temp review board).
  - **Fieldset (24):** 6 visible (3 per `Fieldset` variant) render correctly at 256 × 86 in Light mode. The other 18 sit in hidden slots and still report a stale 112 px height from an old height override; set to Hug, so they'll size correctly when shown. The EDS Overview copies (6, nested in Fieldset instances) inherit.
  - **Specifications states table (`13099:8918`):** every row now uses **M** at 320. Rows: Enabled, Hover, **Focus** (was an instance of the orphaned `TextInput/Focus`, swapped to TextField + `Focus` on; that component now has 0 instances), **Editing** (the old ReadOnly row, renamed and moved after Focus, value shown), Disabled, **Danger** (was Error), Success.
  - **Examples:** the error field moved L → M Danger (matches its M neighbour). Switching size lost its message override (the old text couldn't be recovered); it now says **"Rekisterinumero on virheellinen."**. Placeholder copy, so check it.
  - **`Required`:** every instance here relied on the old `true` default, so all asterisks are now off (new default false). Nothing in these docs needs them, so I left them off.
  - Temp review board `TEMP TextField review` kept for Eki; removed in step 4.
- **Step 4, verify + docs (2026-11-06):**
  - **Verifier: 764 / 784 checks pass** per variant: root size / gap / Size modes, child order (Message only with a status, not in Disabled), label / required / placeholder / value / description styles, colours and property links, field height / padding / fill / stroke colour / stroke-weight bindings / stroke inside, Focus geometry / stroke / link (absent in Disabled), Message variant / exposed / not dismissible / Fill, no raw paints. The 20 misses are all **hidden `Value` reporting Fixed width**: it has `layoutGrow` 1 and fills on an instance when shown (an API quirk on hidden layers, noted in the skill), so not a defect.
  - **Contrast** (Background / Foreground / Raised):
    - Light: `Border/Input` 2.97 / 3.56 / 3.96 (the known Background issue, Eki adjusts later); `Border/Strong` 10.26–13.66; `Border/Contrast` 14.89–19.84; `Border/Danger` 4.09–5.45; `Border/Focus` 4.22–5.62; `Text/Primary` 14.89–19.84; `Text/Secondary` 4.81–6.41 (placeholder on the Raised field 6.41); `Text/Disabled` 4.89–6.52; `Border/DisabledStrong` 1.95–2.59 (disabled, exempt).
    - Dark: `Border/Input` 4.47 / 4.13 / 3.45; `Border/Strong` 10.26–13.30; `Border/Contrast` 14.46–18.75; `Border/Danger` 5.43–7.04; `Border/Focus` 5.34–6.92; `Text/Primary` 14.46–18.75; `Text/Secondary` 5.35–6.94; `Text/Disabled` 5.27–6.83; `Border/DisabledStrong` 2.10–2.72 (exempt).
  - **Figma docs:** TextField **description** (Status: Beta, anatomy, sizes, states, status, no read-only, code notes); a **Usage frame** (`17446:25796`, InputField page, right of everything: when to use, anatomy and size, states, in code). Temp review board removed.
  - **Conventions** (repo + Figma page): §2 `State` adds the text-input values (Editing, no Read-only), `Status` (inputs) = None / Success / Danger and is separate from State; §4 text-field row says Editing; **§6 rewritten** as the standard anatomy (parts, styles per size, colours, property names, order, disabled, no read-only); migration notes updated (`Stroke-Selected` bindings, other inputs still to move to §6).
  - **Audit:** items 10–11 done; the Text field L Size-mode bug closed. **Skill:** TextField / anatomy paragraph, state naming (`Editing`), border model status, three new pitfalls (no version-save API, hidden layers report Fixed, nested-instance overrides lost on a variant switch).

