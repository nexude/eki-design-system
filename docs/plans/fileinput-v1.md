# FileInput v1: plan

**Status:** signed off 2026-11-07 (all as recommended); all steps done, **published 2026-11-07** · **Scope:** `FileInput` (`2771:141375`) and its private `.FileContainer` (FileInput page, EDS Components) · **Date:** 2026-11-07
**Context:** the last input that isn't on the shared field anatomy (Conventions §6). Left out of Inputs v1 (A9) because its body is different: a button or a dropzone, plus a file list.

## Current state (read 2026-11-07)

- **`FileInput`**, 10 variants: `Type` Uploader / Drag and drop × `State` Enabled / Uploading / Error / Disabled / Processed. 288 wide, gap 12 (raw), L only (Button L 56).
  - **Anatomy:** `Label` (`UI/M Medium`, not the field label style) + `*` (Required **default true**) › (Drag and drop: a dropzone `.FileContainer` + a second label "or browse from your computer") › Button Secondary L "Add files" › Notification Small inline (**Info "No files selected"**, Error, Success) › assistive text (`UI/M`, always shown) › `File list` (3 `.FileContainer` rows) › an optional Primary "Submit" button.
  - **States mix two things:** Enabled / Disabled are the input; Uploading / Processed / Error describe the files.
  - **Properties:** `Label`, `Label 2nd Row`, `Required`, `AssistiveText`, `Show Assistive text`, `InfoText`, `ErrorText`, `SuccessText`, `Show File 1–5` (5 booleans, 3 rows exist), `Show SubmitButton`.
- **`.FileContainer`**, 2 variants:
  - `Uploaded file`: a file icon, name + size (`UI/S`), a Tertiary "Remove" text button. Fill `Surface/NeutralHover` (**retired**), dashed `Border/Brand` stroke.
  - `Drag and drop`: the dropzone, dashed `Border/Brand`, a teal `upload` icon + "Drag a file here".
- **Instances:** 2 FileInput (EDS Overview cover); `.FileContainer` only inside FileInput (+1 loose).
- **Not used in projects** (Eki), so it can be rebuilt from scratch like the other inputs.

## Success criteria
- [ ] FileInput uses the field anatomy (Label / Required / Description / Message, same styles, tokens, names) and the split-field rules where they apply.
- [ ] The input's states and the files' states are separate.
- [ ] No retired tokens (`Surface/NeutralHover`), no Brand on non-interactive decoration, no raw spacing.
- [ ] Contrast for borders, icons and text in Light / Dark; a dropzone that works by keyboard.

## Out of scope
- Upload logic, previews / thumbnails, image cropping.
- A full-page drop overlay.

## Decisions needed

| # | Question | Recommendation | Why |
|---|---|---|---|
| U1 | Rebuild or convert | **Rebuild from scratch** (new keys) on the build-from-TextField approach; swap the 2 cover instances, delete the old set and `.FileContainer`. | Same as Inputs v1; nothing in projects uses it. |
| U2 | **Types** | `Type` = **Button** / **Dropzone** (from Uploader / Drag and drop). | Names say what you see. |
| U3 | **One set or two?** | **One set, sparse matrix:** Button has `State` Enabled / Disabled (the nested Button does its own hover and focus); Dropzone has Enabled / Hover / **Drag over** / Disabled + `Focus` (the dropzone is one big button). Figma snaps invalid combinations. | One component to find; the code is one `FileInput` with a `variant`. Alternative: two sets, `FileInput` and `FileDropzone`, each with a full matrix. |
| U4 | **Sizes** | `Size` M / L like the other inputs (the Button is M 40 / L 56; the dropzone is 120 / 160 tall). Label / description / message styles per §6. | Matches TextField, TextArea. |
| U5 | **Status** | `Status` None / Danger / Success on the field, the Notification Small inline message as everywhere (e.g. "Upload failed. Try again." / "2 files added."). **Drop the Info "No files selected" notification**: an empty input isn't a status; the button row says "No file chosen" in `Text/Secondary` instead. | §6; status messages are for results, not the resting state. |
| U6 | **Button type** | Field row: Button **Secondary Neutral** with `upload` icon, "Choose file" (M / L), then "No file chosen" / the file count in `Text/Secondary`. | A file picker is a button; the row shows the current state without a notification. |
| U7 | **Dropzone look** | `Surface/Raised` fill + **dashed** 1 px `Border/Input`; `upload` icon (`Graphic/Secondary`), "Drag files here or" + a Link-style "browse" (`Text/Brand` underline: the only interactive brand part). Hover `Border/Strong`; **Drag over** = `Border/Contrast` 2 px dashed + "Drop to upload"; Disabled `Border/DisabledStrong` + `Text/Disabled`; Danger `Border/Danger`. Focus ring as on inputs. | Dashed = "drop here", a common signal. Brand stays on the interactive word only (Conventions §3: decoration isn't brand). |
| U8 | **File items** | Rename `.FileContainer` → **`.FileItem`**: a row (`Surface/Raised`, 1 px solid `Border/Input`, height `Component/Height`) with a file icon, name (truncates), size (`Text/Secondary`) and a trailing IconButton. `Status` = **Uploading** (spinning `loader-2` + Cancel), **Uploaded** (Remove `x`), **Error** (`Border/Danger`, `alert-circle` in `Graphic/Danger`, the error text, Retry + Remove). Size M / L. | The file states live on the files, not the input. IconButtons match the field buttons; no retired tokens. |
| U9 | **File list** | Below the description: `Files` (gap `Space/4`) with 3 exposed `.FileItem` slots on **`Show files`** (off by default) + `Show file 2` / `Show file 3`. Drop `Show File 4 / 5` and the Submit button (layout, not the input). | 3 slots show a list; more is a layout concern. Exposed items let designers set name, size and status per row. |
| U10 | **Properties** | `Label`, `Show label`, `Required` (default **false**), `Description`, `Show description` (default off), `Prompt` (dropzone text, "Drag files here or"), `Show files`, `Show file 2`, `Show file 3`, `Focus` (Dropzone), `Type`, `Size`, `State`, `Status`. | §6 names; drops `Label 2nd Row`, `InfoText`, `ErrorText`, `SuccessText` (messages are on the exposed Message). |
| U11 | Width | 320 (from 288). | Same as the other inputs. |

**Variant count:** Button 2 sizes × (Enabled × 3 statuses + Disabled) = 8; Dropzone 2 × ((Enabled, Hover, Drag over) × 3 + Disabled) = 20 → **28**. `.FileItem`: 2 sizes × 3 statuses = **6**.

## Steps (each needs a "proceed")
1. ✅ **`.FileItem`** (6 variants) next to the old set, with a test board.
2. ✅ **`FileInput`** (28 variants) built from TextField's label / message / description, with the Button and Dropzone bodies and the file list; test board.
3. ✅ **Swap + delete:** the 2 cover instances → new FileInput; delete the old FileInput and `.FileContainer` (listed first, destructive).
4. ✅ **Verify + docs:** verifier, contrast, override tests; the FileInput page (component frame, spec, Usage, `.FileItem` frame); descriptions; Conventions §6 table, audit, skill.
5. ✅ **Eki publishes** (2026-11-07).

## Risks
- The sparse matrix (U3) can confuse in the properties panel (Button + Hover snaps to another variant). If it does, split into two sets.
- A spinning loader can't animate in Figma; the Uploading item shows a static `loader-2` (as Button Loading).

## Log
- **Eki, 2026-11-07:** all as recommended; proceed steps 1 and 2. No Figma version named (the API can't save one).
- **Step 1, `.FileItem` (2026-11-07):** new set `17479:16186` in the frame **`FileInput (build)`** (`17479:16187`, FileInput page). 6 variants, `Size` M / L × `Status` Uploaded / Uploading / Error.
  - Row: height `Component/Height`, width 320 (Fill in the list), `Surface/Raised` + 1 px `Border/Input` (`Border/Danger` in Error), padding left `Space/12` / `Padding-X`, right 0, gap `Component/Gap`, explicit Size modes.
  - `Icon` (`file-text` / `loader-2` / `alert-circle`, one Size mode down, `Graphic/Secondary` / `Graphic/Danger`) › `Text` (gap `Space/8`: `Filename` (`UI/S` / `UI/M`, `Text/Primary`, Fill, truncates to one line) + the status text: `File size` / `Progress` (`Text/Secondary`) or `Error message` (`Text/Danger`)) › IconButtons Tertiary S / M, fixed 40 / 56: Remove (`x`, "Remove file"), Cancel (`x`, "Cancel upload"), Error adds Retry (`refresh`, "Retry upload").
  - Properties: `Filename`, `File size`, `Progress`, `Error message` (one per status, so each variant shows sensible default copy).
  - Note: at L in the 320 default, the Error row truncates the name hard; fine at real widths.
- **Step 2, `FileInput` (2026-11-07):** new set `17480:18194` in the build frame. **28 variants**, sparse: `Type` Button (Enabled / Disabled) / Dropzone (Enabled / Hover / Drag over / Disabled) × `Size` M / L × `Status` None / Danger / Success (Disabled: None).
  - Anatomy: `Label` (+ `*`) › body › `Message` (Notification Small inline, exposed: "Upload failed. Try again." / "2 files added.") › `Description` (off) › **`Files`** (3 exposed `.FileItem`: Uploaded, Uploading, Error; `Show files` off, `Show file 2` / `3` on). Width 320, gap `Space/4`, Size modes. Styles per Conventions §6.
  - **Button body:** `Field` row (gap `Component/Gap`): Button Secondary Neutral M / L with `upload` start icon, "Choose file" (Disabled state when disabled) + `Selection` ("No file chosen", `UI/S` / `UI/M`, `Text/Secondary`, truncates).
  - **Dropzone body:** 120 / 160 tall, `Surface/Raised`, **dashed** (4 / 4) border on `Component/Stroke`: `Border/Input` → Hover `Border/Strong` → **Drag over** `Border/Contrast` on `Stroke-Selected` with "Drop to upload" (`UI/M Medium`) instead of the prompt; Danger `Border/Danger`; Disabled no fill + `Border/DisabledStrong`. Content: `upload` icon (`Icon/Size`, `Graphic/Secondary`) + `Prompt row`: `Prompt` ("Drag files here or", `UI/M`, `Text/Secondary`) + `Browse` ("browse", `UI/M Medium Underline`, `Text/Brand`). `Focus` ring (2 px outside) except Disabled.
  - Properties: `Label`, `Show label`, `Required` (false), `Selection`, `Prompt`, `Description`, `Show description` (off), `Show files` (off), `Show file 2`, `Show file 3`, `Focus`.
  - **Test board** (Light / Dark on `Surface/Raised`) in the build frame. **Override test:** label, required, prompt, show files kept through Dropzone M Enabled → L Drag over Danger → Button.
  - **Sparse matrix (U3):** switching Type to Button while State is Drag over has no target variant; the API refuses it (the Figma UI snaps to the nearest variant). Switching via Enabled works.
- **Step 3, swap + delete (2026-11-07, Eki: "proceed step 3"):** the 2 EDS Overview cover instances swapped: Drag and drop → **Dropzone L Enabled** (288 wide), Uploader → **Button L Enabled** (268 wide); labels kept ("Choose a file"), description shown ("Only .jpg and .png files, max 5 MB."). The nested `.FileContainer` went with them. Checked 0 live instances, then **deleted the old `FileInput` set and `.FileContainer`** (with its subcomponent frame). Left on the FileInput page: the old `FileInput` doc frame (header only, replaced in step 4) and `FileInput (build)`.
  - On the cover the Button row truncates "No file chosen" at 268; fine.
- **Eki's edits after step 3 (found in step 4, kept as the design):** FileInput's button is **Secondary Brand** (Disabled stays the neutral disabled button); `.FileItem` rows have **no border** (also in Error), padding-left `Component/Padding-X`, icons at full `Icon/Size` (24 / 32), the Error icon is **`alert-octagon`** (as in Notification), IconButtons at the **row's own size** (M in M rows, L in L rows, natural 40 / 56), Error's buttons grouped in a frame. FileInput variants set one Size-collection mode; sizes resolve correctly (gaps 8 / 12, label 16 / 18).
- **Step 4, verify + docs (2026-11-07):**
  - **Verifier 0 / 420 fails** (FileInput 384, `.FileItem` 36) against the edited design: Size modes, no raw paints, root width / gap, child order and Message presence, label styles / colours / links, description, Files list (3 exposed items of the right size, `Show files` link), message variant, Button variant (Secondary Brand / Disabled Neutral) and Selection, Dropzone border colour / dash / weight per state, height, Focus link, prompt vs "Drop to upload", browse colour; `.FileItem` height, no border, `Surface/Raised`, filename link / truncation, button count and size, status icon.
  - **Contrast:** "browse" (`Text/Brand` on Raised) 6.31 Light / 6.14 Dark; error text and icon (`Text/Danger`, `Graphic/Danger` on Raised) 7.31 / 5.43; the dashed `Border/Input` 2.97 / 3.56 / 3.96 Light (Background / Foreground / Raised, the known Background case), 4.47 / 4.13 / 3.45 Dark.
  - **Page:** the FileInput page rebuilt from the template: component frame, **Specifications** (Types: Button, disabled Button, Dropzone; Dropzone states: Hover, Focus, Drag over, Disabled; Status and files: Success + files, Danger + files; Size M / L), **Usage** (when to use, anatomy and size, states, in code), and a **`.FileItem`** frame. The old FileInput frame and `FileInput (build)` (with its test board) removed.
  - Descriptions on FileInput (and `.FileItem` from step 1). Conventions §6 table row + migration notes (FileInput no longer an exception), audit item **11c**, skill.

