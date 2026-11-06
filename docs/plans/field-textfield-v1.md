# Field anatomy + TextField v1: plan

**Status:** draft, waiting for sign-off · **Scope:** the shared input anatomy (audit Phase 4, item 10) and `Text field` (`366:4066`, InputField page; item 11) in EDS Components · **Date:** 2026-11-06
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
- [ ] One documented field anatomy (label, required, description, status message) with fixed styles per size, used by TextField and then every input.
- [ ] TextField: full Size × State × Status matrix, the revised S1-c border model, no retired / raw tokens, `Focus` as the keyboard ring.
- [ ] Existing instances keep working (keys kept, label / value overrides survive).
- [ ] Contrast for borders, messages and text in Light / Dark.

## Out of scope
- Rebuilding the other inputs (each gets its pass; they adopt the anatomy then).
- Start / end icons, a clear button, character counter in TextField (SearchInput / later).

## Decisions needed

### Field anatomy (item 10)

| # | Question | Recommendation | Why |
|---|---|---|---|
| F1 | **Shared parts as nested components, or a standard built into each input?** | **Standard anatomy, built into each input** (same layer names, styles, tokens and property names), checked by a verifier, not nested `.Field/*` components. | Nested components move the label and messages into an exposed nested instance in the properties panel (less direct than top-level `Label` / `Required` / `Description` props) and every migration would lose the label-text overrides on ~180 existing input instances. A standard + verifier gives the same consistency. In code it's still one shared `Field` wrapper. If you prefer true nested parts, the plan grows a step to build `.Field/Label` and `.Field/Message` first. |
| F2 | **Styles per size** | Label + `*`: `Label/XS` (S) / `Label/S` (M) / `Label/M` (L) Medium, `Text/Primary`. Description: `UI/XS` / `UI/S` / `UI/M` Regular, `Text/Secondary`. Gaps: `Space/4` between label, field, description and message. | The pattern TextField M / L and SegmentedControl already use. |
| F3 | **Status message** | **Inline icon + text, no box:** `alert-octagon` + `Text/Danger` / `Graphic/Danger`, `circle-check` + `Text/Success` / `Graphic/Success`, description style and size; below the field, replacing the description while shown. | Today's Notification "Small inline" box is heavy under every field and depends on the Notification rework (item 14). An inline message is the common pattern and keeps errors readable (S1-c: the message and icon carry the meaning). |
| F4 | **Property names** | `Label`, `Show label` (visually hidden, stays the accessible name), `Required` (default **false**), `Description`, `Show description`, `Message` (the status text). | Conventions §1 / §6; one set of names for every input. |

### TextField (item 11)

| # | Question | Recommendation | Why |
|---|---|---|---|
| T1 | Name | **`Text field` → `TextField`** (key kept). | Conventions §1. |
| T2 | Sizes | **M and L** (40 / 56). No S. | A 24 px text input can't fit ≥ 16 px value text comfortably (N4). M / L as today, matrix completed. |
| T3 | **States** | `State` = **Enabled / Hover / Editing / Disabled / Read-only**. `Active` → **`Editing`** (the user is typing: no fill + `Border/Contrast` on `Component/Stroke-Selected`, S1-c revised). `Focus` boolean = the keyboard ring on top (keyboard only, code tracks input modality). | Conventions §2 bans "Active". `Editing` says what it is and doesn't clash with the `Focus` ring boolean. |
| T4 | **Status** | A separate **`Status` = None / Danger / Success** (not a State). Danger: `Border/Danger` at rest and hover, message with icon; Success: message only, neutral border. While editing, the border is the neutral `Border/Contrast` (S1-c). Warning / Info later if needed. | Status and state combine (an invalid field can be hovered or edited). Conventions §2 already has `Status` for inputs; Danger sets `aria-invalid`. |
| T5 | Field look per state | Enabled `Surface/Raised` + 1 / 2 px `Border/Input`; Hover `Border/Strong`; Editing no fill + 2 / 4 px `Border/Contrast`; Disabled no fill + `Border/DisabledStrong`, `Text/Disabled`; **Read-only** `Surface/Foreground` fill, no border, padding kept (today the text jumps to the edge). | The border model (Conventions §4) and the disabled tokens used by Checkbox / Toggle. |
| T6 | Field padding | `Component/Padding-X` at L (16); **`Space/12` primitive at M** (today's raw 12; `Padding-X` M is 8, tight for text). | Keeps today's look, no raw values. |
| T7 | Value / placeholder | `Placeholder`, `Show placeholder`, **`Value`** (was `InputText`), `Show value`. Drop `Tags` (Select's job). | Conventions §1 (`Value`, `Placeholder`). |
| T8 | Width | Default 320 (from 343), resize / Fill in forms. | Matches the Checkbox Long / Toggle defaults; nothing structural. |

**Variant count:** Size 2 × State 5 × Status 3 = **30** (Read-only and Disabled with Status None only → 2 × (3 × 3 + 2) = **22**). From 8.

## Steps (each needs a "proceed")
1. **Spike** in the Playground: TextField M / L in all states × Danger / Success, the inline message vs today's Notification box, label hidden, Light / Dark × surfaces, contrast.
2. **TextField:** convert the 8 variants in place (keys kept; `Active` → Editing, Error / Success → Status), build to 22, rename, properties, override test.
3. **Instances:** the 39 (Fieldset 24, docs), check sizes and overrides; spec table.
4. **Verify + docs:** verifier, contrast; Conventions §2 (`State` for inputs, `Status`), §4 (inputs row), §6 (the anatomy table with styles and names); description, Usage frame; audit items 10–11; skill.
5. **Eki publishes.**

## Risks
- Every TextField changes look (borders, retired hover / active tokens gone, messages lose their box).
- The `State` values change (Active, Error, Success move); instances on Error / Success are moved to `Status` by the conversion, but consumer files with those variants will land on the reused keys (decided in step 2, as with Toggle).
- **Eki names a Figma version before step 2.**
