# Inputs v1 (rebuild on the TextField anatomy): plan

**Status:** signed off 2026-11-06 (all as recommended; **Select added**: revamped in place, keys kept) · **Scope:** the inputs that share the field anatomy, rebuilt from scratch in EDS Components on one build page, plus Select converted in place · **Date:** 2026-11-06
**Brief (Eki):** everything except Select can be rebuilt from scratch to match TextField's styling and props (not used in projects yet). **Select also needs a revamp to match the styles and structure**, but it's used in projects, so it's converted in place (keys kept). Build each in its own frame on the same page; once they're all finished, give each its own component page.

## Current state (read 2026-11-06)

| Input | Set | Variants | Instances (this file) | Special parts | Drift vs TextField |
|---|---|---|---|---|---|
| TextArea | `432:6258` | 6 (`State` incl. ReadOnly, Error, Success; no Size) | 7 (docs) | multi-line field, 152 px | `Label/M` only, `ErrorText` / `SuccessText` props, no Size |
| SearchInput | `740:10867` | 5 (`Size` L/M, `State` incl. Active; M only Enabled) | 13: **8 nested** in `.Select menu` (5), `Menu`, `Select` (Open + Filtering), `SearchModal`; 5 docs | `search` icon, `circle-x` clear, a nested Menu | Label shown at L / hidden in nested uses, `Show Menu` |
| NumberInput | `366:4090` | 13 (`State`, `Size`, `Steppers`) | 3 (docs) | − / + at both ends, value centred, unit in the label ("Label (€)") | `Number input` text prop, Error / Success as State |
| TimeInput | `451:7746` | 5 (`Property 1`) | 6 (docs) | none: plain text "09 : 30" | no properties at all |
| PhoneInput | `761:15219` | 5 | 1 (docs) | a full **Select** instance (country code) next to a separate field, two labels, 516 px wide | nests Select |
| PasswordInput | `397:6043` | 12 (`State` incl. ReadOnly, `With external button`) | 13 (docs) | dots / plain text, an `IconSwap` (eye), an external Button | |
| DateInput | `776:12118` | 6 (`State`, `Open`) | 10 (docs) | `calendar` icon, `Calendar` popover (`16685:58925`) in Open | format hint as a hidden layer |
| FileInput | `2771:141375` | 10 (`Type` Uploader / Drag and drop × `State` incl. Uploading, Processed) | 15 (docs) | Button or dropzone, file list (5 slots), Info notification | a different body; only the label / required / description / message match |
| SelectionGroup | `904:9513` (own page) | 4 (`Type` Checkbox / Radio × `Property` H / V) | 8 (docs) | option instances, its own "Error message" box | `Property` (default name), its own error |
| Select | `13082:58266` | 6 (`State` Enabled / Hover / Error / Disabled × `Open` × `Filtering`) | 47 (docs, PhoneInput) | trigger with `chevron-down`, tags (multi-select), overflow, clear, tooltip, nested `.Select menu` + SearchInput | **in use in projects: revamped in place (keys kept)** |

Icons exist in EDS Icons for every part: `search`, `x` / `circle-x`, `eye` / `eye-off`, `calendar`, `clock`, `minus`, `plus`, `chevron-down`. IconButton has S 24 / M 40 / L 56, Tertiary, Neutral.

## Success criteria
- [ ] Every rebuilt input has TextField's anatomy, styles, tokens and property names exactly (Conventions §6), checked by one shared verifier.
- [ ] `Size` M / L, `State` Enabled / Hover / Editing / Disabled, `Status` None / Danger / Success (unless an input has a reason not to), `Focus` ring, no Read-only.
- [ ] Component-specific parts (icons, buttons) use EDS Icons and IconButton, no raw values.
- [ ] Nested uses (SearchInput in `.Select menu`, Menu, Select, SearchModal) and docs instances move to the new components; the old sets are deleted.
- [ ] Contrast for the new parts in Light / Dark.

## Out of scope
- `.Select menu`, Menu, Calendar (own passes). Select's trigger is in scope (A10); its menu isn't.
- New behaviour: autocomplete, masks, multi-file upload logic (code concerns).

## Decisions needed

### Shared

| # | Question | Recommendation | Why |
|---|---|---|---|
| I1 | **Where to build** | A new page **`Inputs (build)`** in EDS Components, one frame per input (title, the set, a small test board with Light / Dark). After step 6 each set moves to its own component page. | Your brief. New sets get their keys from day one, and moving a set to another page keeps the key. |
| I2 | **Old sets during the build** | Rename them **`OLD TextArea`** etc. while the new ones are built, so the assets panel doesn't show two of each; delete them in step 6 after the swaps. | Not used in projects, so deleting is safe once nothing in the file points at them. |
| I3 | **Base** | Every new set starts from a **clone of the TextField variants** (then gets its own parts), so the anatomy, styles, tokens, Size modes and property names match by construction. | One source; the verifier then checks the deltas only. |
| I4 | **Controls inside the field** (clear, show / hide, steppers, calendar) | **IconButton, Tertiary, Neutral, one size down** (M field → S 24, L field → M 40), at the end of the field, gap `Component/Gap`; Disabled in the Disabled state. Decorative icons (search) are plain icons in `Graphic/Secondary` on `Icon/Size`. | Reuses the button states, focus ring and hit area; nothing new to design. Code extends the S hit area to 44 px (Conventions §5). |
| I5 | **Variants vs booleans** | Component-specific options are **booleans** (`Show clear`, `Show steppers`, `Show password`, `Show unit`), not variant axes. | Keeps every input at TextField's 20 variants; booleans only toggle layers, so each option is its own layer. |

### Per input

| # | Input | Recommendation | Why |
|---|---|---|---|
| A1 | **TextArea** | 20 variants. Field: default height 120 (M) / 160 (L), padding `Space/12` / `Component/Padding-X` horizontally and `Component/Padding-Y` vertically (the density token for variable-height fields), value `UI/M` / `UI/L` wrapping from the top. Optional counter: `Show counter` + `Counter` ("0 / 500"), right-aligned in the description row. No drawn resize handle. | §5 already reserves `Padding-Y` for TextArea. A counter is the one thing a long-text field commonly adds. |
| A2 | **SearchInput** | **8 variants** (Size × State; **no Status**: search doesn't validate). Leading `search` icon, trailing clear IconButton (`x`) on `Show clear` (default off; code shows it when there's a value). **`Show label` default off** (accessible name via `aria-label`); Description kept, off. The nested Menu goes (Menu / Select compose it). | Every nested use today is label-less M. A search box with an error state is a smell. |
| A3 | **NumberInput** | 20 variants. **− / + IconButtons together at the end** (`Show steppers`, default on), value left-aligned; optional unit suffix (`Show unit` + `Unit`, `Text/Secondary`) right after the value. | Booleans can't re-align the value, so steppers at both ends with a centred value would need a variant axis. One layout works with and without steppers, and the unit leaves the label. |
| A4 | **PasswordInput** | 20 variants. Trailing show / hide IconButton; **`Show password`** swaps the dots for the text and `eye` for `eye-off` (two layers each). Drop `With external button` (compose a Button next to it in the layout) and ReadOnly. | Same anatomy; the external button is layout, not the input. |
| A5 | **DateInput** | 20 variants. Trailing `calendar` IconButton (opens the calendar), placeholder `d.m.yyyy`, default description "Use format d.m.yyyy". **No `Open` variant**: the Calendar popover stays a separate component, reworked in its own pass. | Keeps DateInput a field; the popover is layout (and the Calendar needs its own rework anyway). |
| A6 | **PhoneInput** | 20 variants, **one field**: a leading country-code segment (`+358` + `chevron-down`, a 1 px `Border/Input` divider) then the number, one `Label` ("Phone number"). `Country code` text prop. No Select inside. | One label and one border read as one input. It stops depending on Select (which isn't being rebuilt). In code the segment is a button opening a list. |
| A7 | **TimeInput** | **Drop it as a Figma component.** A time is a TextField with placeholder `hh:mm` and the description "Use format hh:mm"; code can still ship a `TimeInput` wrapper (input mode, validation). | Today it's a plain text field with no picker, so a separate set would be TextField under another name. Alternative: keep a thin set with a decorative `clock` icon. |
| A8 | **SelectionGroup** | **Include it.** Rebuild as the group form of the anatomy: `Label` (+ `Required`) › options (Checkbox / RadioButton instances, 2–5 via `Show option 3–5`) › `Message` (Notification Small inline, Danger only) › `Description`. Variants `Type` Checkbox / Radio × `Direction` Vertical / Horizontal × `Status` None / Danger = 8. | It's where checkbox / radio errors live (decided in Checkbox v1). Same parts, so it should look like the inputs. `Property` → `Direction` fixes a default name. |
| A10 | **Select** (added by Eki) | **Convert in place (keys kept)** to the TextField anatomy: same Label / Field / Message / Description, `Size` M / L, `State` Enabled / Hover / **Open** (the Editing look: no fill + `Border/Contrast` on `Stroke-Selected`) / Disabled, `Status` None / Danger / Success. Trigger: value / placeholder + trailing `chevron-down` (decorative, `Graphic/Secondary`), clear IconButton on `Show clear`. The menu (`.Select menu`) stays a separate component under the field, reworked with Menu. Tags / overflow / filtering: detailed in a short Select addendum before its step, after reading its 47 instances. | Used in projects, so keys and as many overrides as possible survive. Detailed calls (multi-select tags, filtering) need the instance survey first. |
| A9 | **FileInput** | **Its own pass later.** It shares only the label / description / message; the body (button or dropzone, file items, progress, upload states) needs its own subcomponents and decisions. | Keeps this pass to "a field with extras". |

**Variant count:** TextArea 20, SearchInput 8, NumberInput 20, PasswordInput 20, DateInput 20, PhoneInput 20, SelectionGroup 8 = **116** new, built from one template, plus Select (in place, ~20).

## Steps (each needs a "proceed"; name a Figma version before step 1, the API can't save one)
1. ✅ **Page + TextArea:** create `Inputs (build)`, rename the old sets `OLD …` (I2), build TextArea (A1) with its test board.
2. ✅ **SearchInput + PasswordInput:** the field-control pattern (I4) proven on these two.
3. ✅ **NumberInput + DateInput.**
4. ✅ **PhoneInput + SelectionGroup.**
4b. ✅ **Select (in place):** a short addendum (instances, tags / filtering) first, then the conversion; its 47 instances checked.
5. ✅ **Verify:** one shared verifier across all sets, contrast for the new parts, override tests.
6. ✅ **Swap + delete (destructive, separate proceed):** the 8 nested SearchInputs (`.Select menu`, Menu, Select, SearchModal) and the docs / EDS Overview instances to the new sets, then delete the `OLD` sets (and TimeInput if A7 holds). Listed first, then done.
7. ✅ **Component pages + docs** (split: 7a TextArea / SearchInput / PasswordInput ✅, 7b NumberInput / DateInput / PhoneInput ✅, 7c SelectionGroup / Select / TextField + cleanup and docs ✅): one page per input (moved from the build page, keys kept), descriptions, Usage frames, spec tables; Conventions, audit, skill.
8. **Eki publishes.**

## Risks
- Deleting the old sets breaks their keys in any consumer file; you said none use them. Select is untouched.
- Swapping the SearchInput inside **Select** changes the published Select (same key): its Open + Filtering variant gets the new search field.
- **Select is in use:** its conversion changes every Select in consumer files on publish (look, State values). Same playbook as TextField: keys kept, closest landing for removed variants.
- 116 variants is a lot to review at once, hence one or two inputs per step.

## Decisions (Eki, 2026-11-06)
All as recommended: I1 `Inputs (build)` page, I2 `OLD` prefix, I3–I5, A1–A8 (TimeInput dropped, SelectionGroup in), A9 FileInput later. **Select added (A10)**, in place. No Figma version named (the API can't save one; autosave history is the fallback).

## Select addendum (step 4b, read 2026-11-06, signed off by Eki)

**Today:** `Select` (`13082:58266`), 6 variants: `State` Enabled / Hover / Disabled / Error (closed) + Enabled `Open` (with a `.Select menu` inside) + Enabled `Open` + `Filtering` (menu with a search field). Only one size (56 px field, L), 288 wide. Anatomy: `Label and tooltip` (label + `*` + a `help-circle` tooltip icon) › `Field` (`Left`: optional `map-pin` icon, placeholder, `Selection` text + "+5" overflow; then a clear IconButton M and `chevron-down`) › `Assistive text` › `.Multiselect.Tags` (hidden) › menu (Open only). Properties: `Label`, `Required` (default true), `Show Tooltip` (default **true**), `Show Icon`, `PlaceholderText`, `Show Placeholder`, `SelectionText`, `Show Selection`, `Overflow Indicator`, `OverflowText`, `Clearable`, `Show Tags`, `AssistiveText`, `Show Assistive text`.

**Instances (47):** 19 Examples, 15 Specifications, 3 EDS Overview, 10 inside `OLD PhoneInput` and its orphaned `PhoneInput/*` parts (they go when those are deleted). By variant: Enabled closed 24, Hover 1, Disabled 4, Error 2, Open 11, Open + Filtering 5. Tags used by 4, the leading icon by 3, clear by 2, a selection by ~17.

| # | Question | Recommendation | Why |
|---|---|---|---|
| S1 | **Variants** | `Size` M / L × `State` Enabled / Hover / **Open** / Disabled × `Status` None / Danger / Success = **20**, converted in place. Keys: Enabled → L Enabled None, Hover → L Hover None, Disabled → L Disabled None, Error → **L Enabled Danger**, Open → **L Open None**, Open + Filtering → **M Open None** (closest free landing; the 5 docs instances move there). `Filtering` stops being an axis. | Same matrix as the other inputs. `Open` is Select's "Editing": the list is showing. Filtering is the menu's job (`.Select menu` already has a `Filtering` boolean). |
| S2 | **Open look + menu** | Open = the Editing look (no fill, `Border/Contrast` on `Component/Stroke-Selected`) and the chevron flips to `chevron-up`. Keep the **`.Select menu` inside the Open variants**, below the field, **exposed** (switch its `Filtering` / options there), on `Show menu` (default on). It's reworked with Menu later. | The 16 open mockups keep working; designers can still show a filtered menu. |
| S3 | **Tooltip icon next to the label** | **Drop it** (`Show Tooltip` deleted). Help text goes in `Description`. | Not in the shared anatomy; a hover-only `?` is hard to reach on touch and for screen readers, and most instances only show it because it defaulted on. Alternative: add an optional info icon to the anatomy for every input. |
| S4 | **Leading icon** | Keep: `Show icon` + an `Icon` swap property, a plain icon one size down in `Graphic/Secondary` (like SearchInput). | Used (location, country), and harmless. |
| S5 | **Value display** | `Placeholder` / `Show placeholder`, **`Value`** (was `SelectionText`) / `Show value`. The "+5" becomes a **Tag** (Informative, S) on `Show overflow` + `Overflow` text. | Same names as the other inputs; the overflow count reuses Tag instead of a one-off frame. |
| S6 | **Multi-select tags** (`.Multiselect.Tags`) | Keep the nested instance for now on `Show tags`, placed between the field and the message; its rework (to Tag, removable) goes with the Menu / Select menu pass. | Out of scope here (it's a component of its own); 4 instances use it. |
| S7 | **Controls** | Clear = IconButton one size down (`x`) on **`Show clear`** (was `Clearable`); `chevron-down` (Open: `chevron-up`) = a decorative icon one size down in `Graphic/Secondary` at the end. | Same pattern as SearchInput / DateInput. The whole field is the button, so the chevron isn't a separate control. |
| S8 | **Properties** | `Label`, `Show label` (new), `Required` (default **false**), `Show icon`, `Icon`, `Placeholder`, `Show placeholder`, `Value`, `Show value`, `Show overflow`, `Overflow`, `Show clear`, `Show tags`, `Show menu`, `Description`, `Show description`, `Focus` (new), `Size`, `State`, `Status`. Renames keep the property IDs, so existing overrides survive. | Conventions §1 / §6. |
| S9 | Width | 320 (from 288). | Same as the other inputs. |

**Impact on consumers (on publish):** every Select changes look; Error instances become Danger; Open + Filtering instances land on M Open (smaller); the tooltip icon disappears; `Required` asterisks that relied on the default disappear (as with TextField).

## Log
- **Step 1, page + TextArea (2026-11-06):**
  - New page **`Inputs (build)`** (`17450:16385`), right after InputField. Old sets renamed: `OLD TextArea`, `OLD SearchInput`, `OLD NumberInput`, `OLD TimeInput`, `OLD PhoneInput`, `OLD PasswordInput`, `OLD DateInput`, `OLD SelectionGroup` (FileInput and Select untouched).
  - **`TextArea`** (`17450:16386`, in frame `TextArea` `17450:16577`): a clone of the TextField set (cloning a whole set keeps the property links; new keys), so the 20 variants, Size modes, styles, tokens and properties match TextField exactly. Then:
    - **Field:** vertical, top-aligned, fixed height **120 (M) / 160 (L)** (raw; no height token fits a multi-line field), padding `Space/12` / `Component/Padding-X` sideways and **`Component/Padding-Y`** (8 / 12) top and bottom. Placeholder / Value Fill + wrap. Focus ring resized (324 × h + 4).
    - **Footer** row (gap `Component/Gap`): `Description` (Fill, wraps) + **`Counter`** (`UI/S` / `UI/M`, `Text/Secondary`, right-aligned, hugs). New properties **`Show counter`** (default off) and **`Counter`** ("0 / 500"). With both off the row collapses.
    - Danger message default: "Enter at least 20 characters."
    - Default variant fixed to M Enabled None (Figma takes the top-left variant; the clone came in reversed).
  - **Test board** in the frame (Light / Dark on `Surface/Raised`): placeholder, editing with a wrapped value + counter, Danger + counter, Disabled, L Hover + Required, L Editing Success + Focus.
- **Step 2, SearchInput + PasswordInput (2026-11-06):** both cloned from TextField, each in its own frame with a title and a Light / Dark test board.
  - **Field controls (I4) as built:** IconButton Tertiary Neutral, **S in M fields, M in L fields** (State Disabled in the Disabled variants), last in the Field; Field gap `Component/Gap`.
  - **`SearchInput`** (`17453:16783`, frame `17453:16782`): **8 variants** (`Size` × `State`; the Status variants were deleted and `Status` dropped from the names). Leading **`Search icon`** (`search`, `Graphic/Secondary`, `Graphic/Disabled` when disabled, stroke `Icon/Stroke`, size `Icon/Size` on an explicit Size mode **one step down**, so 16 at M / 24 at L, matching the clear button's icon). Trailing **`Clear`** IconButton (`x`, label "Clear search") on **`Show clear`** (default off). Defaults: `Show label` **off**, `Show description` off, `Placeholder` "Search".
  - **`PasswordInput`** (`17453:17083`, frame `17453:17082`): 20 variants. Trailing **`Toggle visibility`** IconButton (`eye`, label "Show password"), **exposed**: switch its icon to `eye-off` (label "Hide password") when the password is shown. Defaults: `Value` "••••••••••••", `Show value` on, `Show placeholder` off. Messages: "Use at least 12 characters." / "Strong password.".
  - **Deviation from A4:** a `Show password` boolean can't swap the dots for text and `eye` for `eye-off`: booleans only show / hide one layer each and can't be inverted. Instead the value is typed (dots or text) and the exposed button's icon is swapped in the instance panel. The alternative is a `Visibility` variant axis (40 variants).
  - **Found:** a text layer without an explicit name follows its text, so changing a property default renamed SearchInput's `Placeholder` layer to "Search". Renamed back; every linked text layer checked (TextArea, PasswordInput fine).
- **Step 3, NumberInput + DateInput (2026-11-06):** both cloned from TextField (20 variants each), own frames with titles and Light / Dark test boards.
  - **`NumberInput`** (`17454:17183`, frame `17454:17182`): Field = Placeholder / Value (Fill) › **`Unit`** (same text style as the value, `Text/Secondary`, hugs; `Show unit` default off, `Unit` "€") › **`Steppers`** (− "Decrease" / + "Increase" IconButtons, gap `Space/4`; `Show steppers` default on). Defaults: `Value` "1" shown, placeholder off. Danger message "Enter a number from 1 to 10.".
  - **Small deviation from A3:** the unit sits at the **end of the value area** (just before the steppers), not directly after the number: with a Fill value it can't follow the text without an extra wrapper frame. It reads as a suffix ("1 250 … €"), the usual end-adornment placement.
  - **`DateInput`** (`17454:17875`, frame `17454:17874`): trailing **`Calendar`** IconButton (`calendar`, "Choose date"). Defaults: `Placeholder` "d.m.yyyy", `Value` "6.11.2026", `Description` "Use format d.m.yyyy". Danger message "Enter a date in the format d.m.yyyy.". No Open variant (A5).
  - Text layer names re-applied after the default changes (the auto-rename pitfall).
- **Step 4, PhoneInput + SelectionGroup (2026-11-06):** own frames, titles, Light / Dark test boards.
  - **`PhoneInput`** (`17456:18630`, frame `17456:18629`): 20 variants from TextField. Field = **`Country code`** segment (`Code` text in the value style, `Text/Primary`, + a `chevron-down` on `Icon/Size` one step down, `Graphic/Secondary`; gap `Space/4`) › **`Divider`** (full-height, width `Component/Stroke`, `Border/Input`; `Border/DisabledStrong` when disabled) › Placeholder / Value. New property **`Country code`** ("+358"). Defaults: placeholder / value "40 123 4567"; Danger message "Enter a valid phone number.". No Select inside.
  - **`SelectionGroup`** (`17456:19006`, frame `17456:19005`): **8 variants**, `Type` Checkbox / Radio × `Direction` Vertical / Horizontal × `Status` None / Danger. Built from TextField's M Enabled variants with the Field removed: `Label` (+ `Required`) › **`Options`** (5 Checkbox Short M / RadioButton M instances, option 1 checked; vertical gap 0 (rows are 40 px), horizontal gap `Space/16`; **`Show option 3`** on, **`Show option 4 / 5`** off) › `Message` (Danger: "Select at least one option." / "Select an option.") › `Description`. Vertical variants 320 wide, horizontal ones hug. Properties: `Label`, `Show label`, `Required`, `Description`, `Show description`, `Show option 3–5`. Option labels are edited on the nested option instances.
  - **Fixed during the build:** cloning the base variants dropped the links on the `Label` frame and `Description` (their parent names differ between variants, so the name-and-parent match missed them); relinked by hand and checked on the test board.
- **Step 4b, Select in place (2026-11-06):** addendum S1–S9 signed off ("sounds good"). `Select` (`13082:58266`, InputField page) converted in one pass, keys kept: **20 variants** (`Size` M / L × `State` Enabled / Hover / **Open** / Disabled × `Status` None / Danger / Success).
  - Key mapping: Enabled → L Enabled None, Hover → L Hover None, Disabled → L Disabled None, Error → L Enabled Danger, Open → L Open None, Open + Filtering → M Open None. 14 new variants cloned from the closed / open bases.
  - Anatomy: `Label` (the tooltip wrapper and `help-circle` removed) › `Field` (`Focus`, **`Icon`** (`map-pin` default, swap via `Icon`), `Placeholder`, `Value`, **`Overflow`** (Tag Informative S "+5", exposed), **`Clear`** (IconButton one size down, `x`), **`Chevron`** (`chevron-down`; `chevron-up` in Open; decorative, one size down, `Graphic/Secondary`)) › **`Menu`** (Open only: the `.Select menu`, exposed, Fill, `Filtering` off) › **`Tags`** (`.Multiselect.Tags`, hidden) › `Message` › `Description`. Field tokens, states and styles as TextField; Open = the Editing look.
  - Properties: `Show Tooltip` and `OverflowText` deleted (the overflow label is edited on the exposed Tag); renamed (IDs kept): `PlaceholderText` → `Placeholder`, `Show Placeholder` → `Show placeholder`, `SelectionText` → `Value`, `Show Selection` → `Show value`, `AssistiveText` → `Description`, `Show Assistive text` → `Show description`, `Clearable` → `Show clear`, `Show Icon` → `Show icon`, `Overflow Indicator` → `Show overflow` (default off), `Show Tags` → `Show tags`; new `Show label`, `Focus`, `Show menu` (default on), `Icon` (swap); `Required` default false. Text unlinked, styled and re-linked (shared-formatting pitfall).
  - **Bug fixed:** the moved `Label` frame kept a Fill height from its old wrapper, which pinned every variant at its old height (the open menu overlapped what came after). Set to Hug.
  - **Override test:** "City" + "Oulu" + Required kept through M Enabled None → L Open Danger.
  - **Instances:** all 47 (37 docs, 10 in `OLD PhoneInput`) still linked; 3 open docs instances had a fixed height and now hug. The InputField docs (Examples rows such as "With tooltip", the Specifications focus / measurements diagrams) are cleaned up with the component page in step 7.
  - Temp review board `TEMP Select review` next to the set (Light / Dark, 7 cases); removed in step 5.
- **Step 5, verify (2026-11-06):**
  - **Shared verifier, 0 fails in 5,122 checks:** TextArea 722, SearchInput 326, PasswordInput 762, NumberInput 762, DateInput 762, PhoneInput 762, SelectionGroup 144, Select 882. Per variant: root width / gap / Size modes; child order (Label › Options or Field › Menu › Tags › Message › Description / Footer) and Message only with a status; label frame + text styles, colours, links; field height (TextArea 120 / 160 + `Padding-Y`), padding, gap, fill, stroke colour and weights per state (Editing / Open on `Stroke-Selected`), Focus geometry and link (absent in Disabled); Placeholder / Value styles, colours, links, width; IconButtons Tertiary Neutral one size down (Disabled in Disabled); Tags Informative S; decorative icons on `Icon/Size` one step down in `Graphic/Secondary` / `Graphic/Disabled`; extra field texts (Unit, Code) in the value style; SelectionGroup options and links; Message variant / exposed / not dismissible; Description; no raw paints. Nested parts checked separately (NumberInput steppers, PhoneInput chevron and divider): all correct.
  - **Contrast** (Background / Foreground / Raised): `Graphic/Secondary` icons and chevrons Light 4.81 / 5.77 / 6.41, Dark 6.94 / 6.40 / 5.35; unit / counter (`Text/Secondary` on the Raised field) 6.41 / 5.35; PhoneInput divider (`Border/Input` on Raised) 3.96 / 3.45; `Graphic/Disabled` 4.89–6.52 / 5.27–6.83 (exempt). Everything else is TextField's (step 4 of the TextField plan).
  - **Override tests, all 8 pass:** label, description, required, value, focus and the input's own options (counter, unit, country code, clear, option 4) survive a switch to an L / Editing-or-Open / status variant (SelectionGroup: Radio Horizontal Danger).
  - `TEMP Select review` removed.
- **Step 6, swap + delete (2026-11-06, Eki: "proceed step 6"):**
  - **A. Nested definitions (7):** the OLD SearchInput inside `.Select menu` (Default, Groups, No options, Error, Loading), `Menu` (Multiselect) and `SearchModal` swapped to **SearchInput M Enabled**, label and description off, placeholders kept ("Filter options" / "Search"), widths kept (308 / 248 / 470). The 14 copies inside instances (Select's open menu, Examples) follow their definitions.
  - **B. Docs instances (52):** OLD TextArea 7 → TextArea L, OLD SearchInput 4 (same size), OLD NumberInput 3 (same size, `Steppers=False` → `Show steppers` off), **OLD TimeInput 6 → TextField L** (placeholder `hh:mm`, value "09:30", description "Use format hh:mm"), OLD PhoneInput 1 → PhoneInput L, OLD PasswordInput 13 → PasswordInput L (external button dropped), OLD DateInput 10 → DateInput L (`Open` → Enabled), OLD SelectionGroup 8 → SelectionGroup (`Property` → `Direction`). States mapped Error → Danger, Success → Success, Active → Editing, ReadOnly → Disabled; labels carried over, widths kept, heights hug. **0 instances left on any OLD set.**
  - **C. Deleted:** the 8 OLD sets (TextArea, SearchInput, NumberInput, TimeInput, PhoneInput, PasswordInput, DateInput, SelectionGroup). The 5 orphaned `PhoneInput/*` parts accepted `remove()` but persist (orphaned definitions live outside the page tree); harmless.
  - **Quirk:** `getInstancesAsync` still lists instances inside deleted nodes (page-less), so Select reports 47; **37 are on pages** (Examples 20, Specifications 15, EDS Overview 2).
  - The InputField docs (Specifications / Examples) now hold the new components in the old layouts; step 7 replaces them with per-component pages.
- **Step 7a, pages for TextArea, SearchInput, PasswordInput (2026-11-06):** each page is built from the Toggle page template (cloned frames, the cloned Toggle set removed):
  - **Component frame** (`.Documentation header` with Name + Definition, the set moved in; keys kept) · **Specifications** (sections States: Enabled / Hover / Focus / Editing / Disabled; Status: Danger / Success + the input's own case (TextArea counter, PasswordInput shown); Size: M / L (SearchInput: + with label); M instances with real copy; columns hug, rows wrap) · **Usage** (when to use, anatomy and size, states, in code).
  - **Set descriptions** written (Status: Beta, anatomy, sizes, states, code notes).
  - Pages slotted alphabetically between the `---` markers: PasswordInput, SearchInput, TextArea. Their build frames were removed from `Inputs (build)`.
- **Step 7b, pages for NumberInput, DateInput, PhoneInput (2026-11-06):** same template and sections. NumberInput adds an **Options** section (unit "kg"; no steppers with a "€" price and a description); PhoneInput's Status section adds another country (+46). Set descriptions written. Pages slotted alphabetically; build frames removed (only SelectionGroup is left on `Inputs (build)`).
- **Step 7c, pages + cleanup + docs (2026-11-06, Eki: "proceed step 7c"):**
  - **New pages:** **TextField** (set, new spec, its existing Usage frame), **Select** (set, spec with States incl. Open, Status, Options (icon / multi-select / tags), Size; new Usage; `.Multiselect.Tags`), **SelectionGroup** (page rebuilt: Types, Status, Options; old frames deleted), **FileInput** (its frame + `.FileContainer`, waiting for its pass), **Fieldset** (its frame).
  - **Moved:** Calendar, `.Calendar date number`, Year browser → DateInput; SearchModal → SearchInput; `.Multiselect.Tags` → Select; `.FileContainer` → FileInput (keys kept).
  - **Deleted:** the **InputField** page (only old docs were left: 6 Specifications, 6 Examples, 2 Usage, `Multiselect proto`, the old `Input Fields` / `SelectField` / `Subcomponents` wrappers; checked that no component was left on it) and the empty **Inputs (build)** page.
  - Live instances after the cleanup: TextField 41, TextArea 11, SearchInput 16, PasswordInput 12, NumberInput 12, DateInput 11, PhoneInput 11, SelectionGroup 9, Select 14.
  - **Docs:** Conventions §6 gets the controls-in-field rule and the per-input table; migration notes updated (all inputs on the anatomy except FileInput; menus / Calendar keep the old look). Mirrored on the Figma Conventions page. Audit item **11b** added, item 12 narrowed to the menu. Skill: the input list and five new API pitfalls (whole-set clones keep links, auto-renamed text layers, default = top-left variant, Fill height after moving out of a wrapper, frame clones duplicate sets).
- **Next:** Eki reviews and publishes (step 8); then the PR.

