# Input status v1

**Status:** Done on my side (steps 3–5). Left for Eki: confirm the code props (S6) and publish EDS Components.
**Handover:** `docs/plans/code-prd-handover.md` §4 C. **Related:** `hover-model-v1.md` (Danger fields keep their border on hover).

---

## 1. Current state (EDS Components, inspected 2026-11-10)

**168 variants** across 8 inputs carry a `Status` axis (None / Danger / Success):

| Input | Variants | None | Danger | Success |
|---|---|---|---|---|
| TextField, TextArea, DateInput, NumberInput, PasswordInput, PhoneInput, Select | 20 each (140) | 8 | 6 | 6 |
| FileInput | 28 | 12 | 8 | 8 |

SearchInput (8 variants) has no `Status`. SelectionGroup uses a `Danger` boolean that shows its `Message` layer (the recorded exception in Conventions §2).

**What each status changes, compared with None:**

| Status | The field | The message |
|---|---|---|
| **Danger** | Border `Border/Input` → **`Border/Danger`**, on the input and on each attached button (calendar, steppers, clear, country code, visibility) | A `Message` layer appears: Notification Inline, `Status=Danger` |
| **Success** | **Nothing.** The field is identical to None | The same `Message` layer with `Status=Success` |

There is no status icon inside the field. In None variants the `Message` layer doesn't exist at all.

**Usage of the non-None statuses:**

| File | Input instances | Danger | Success |
|---|---|---|---|
| UI Specs | 14 (Select 10, TextField 4) | 0 | 0 |
| EDS Components (docs and specimens) | 140 | 9 | 9 |

So nothing real uses Danger or Success yet. The migration risk sits in 18 docs instances.

## 2. What this means for Eki's idea

The idea: a `Status` boolean (default Danger) shows the message, and the type is switched on the nested Notification.

- It works as-is for **Success**: the field doesn't change, so a message is all there is.
- It doesn't cover **Danger**: a boolean can show a layer, but it can't change the field's border colour. The red border would be lost.
- Success on a field is unused, and the nested-switch route means two clicks to get the common case right if the default were anything but Danger.

## 3. Options

| | A. Keep | B. Boolean, message only | C. `Invalid` as a variant | D. `Invalid` as a boolean with a border layer |
|---|---|---|---|---|
| How | `Status` None / Danger / Success | `Status` boolean shows the message; type on the nested Notification | `Invalid` False / True variant (border + Danger message); Success removed | `Invalid` boolean shows the Danger message **and** a `Border/Danger` layer drawn over the field's border; Success removed |
| Danger border at rest | Yes | **No** | Yes | Yes |
| Variants | 168 | 68 (−100) | 118 (−50) | 68 (−100) |
| Success on a field | Variant | Nested switch | Not a field state: use the Description, or a Notification Inline below | Same as C |
| Weak point | The upkeep you want to cut | Loses the strongest error signal; an invalid field looks valid at a glance in a long form | Only half the saving | Needs a spike: the red layer sits on top of the Editing border, and split fields (date, number, phone) have several borders |

**On dropping the red border (B):** WCAG doesn't require it, since the message and its icon identify the error. But it's what lets you find the three broken fields in a long form without reading every message, and Carbon, HDS and Material all keep it. I'd keep it.

**A consequence of D to decide:** today a Danger field being edited shows the neutral `Border/Contrast` (the red disappears while typing). With an overlay the red stays visible on the outer edge during editing. That's arguably more correct, since the error isn't fixed until validation passes, but it changes a recorded rule.

## 4. Decisions

| # | Question | Recommendation | Why |
|---|---|---|---|
| S1 | Which option | **D if the spike holds, otherwise C** | D gives the full saving and keeps the border. C is the safe fallback with the same property name and the same code API |
| S2 | Success on inputs | **Remove it** | Unused, and it changes nothing on the field. A success note is a Description or a Notification Inline, not a field state. This amends Conventions §2 (`Status` None / Success / Danger) |
| S3 | Property name in Figma | **`Invalid`** (boolean), plus a **`Message`** text property for the error text | Says what it is, maps to `aria-invalid`, and avoids a second meaning for `Status` (Tag and Notification keep theirs) |
| S4 | SelectionGroup | Rename its `Danger` boolean to **`Invalid`** | Same concept, same name; removes the exception from Conventions §2 |
| S5 | Red border while editing (D only) | **Keep it visible** | The field is still invalid while you type. If you prefer today's behaviour, that's a point for C |
| S6 | Code API | **`error?: string`** on every input and on SelectionGroup. A value means: Danger border, the message shown as Notification Inline, `aria-invalid="true"`, and `aria-describedby` pointing at the message | One prop, and a field can't be invalid without saying why. Alternative: `isInvalid` + `errorMessage` (React Aria style, closer to Conventions §1's boolean mapping, but allows an error with no text). Replaces `status={{ type, message }}` |
| S7 | Disabled + invalid | Not drawn; `error` is ignored on a disabled input | Matches today: Danger has no Disabled variant |
| S8 | FileInput | Same treatment; `.FileItem`'s own `Status` (Uploaded / Uploading / Error) stays | That's a per-file state, not field validation |

## 4b. Eki's decisions (2026-11-11)

| # | Decision |
|---|---|
| S1 | **Option C**, with a change: Success stays, as a **`Success` boolean** that shows the success message. It works on `Invalid=False` variants that aren't Disabled; on Invalid and Disabled variants it does nothing |
| S2 | Superseded by S1: Success is a boolean, not a variant value |
| S3 | `Invalid` (variant, False / True) |
| S4 | **Done 2026-11-11:** SelectionGroup's `Danger` boolean renamed to `Invalid` (`Invalid#17576:120`, 6 layers bound, overrides kept) |
| S5 | **Red border disappears while editing** (as today): an Invalid field being edited shows the neutral `Border/Contrast` |
| S6 | **Decided (Eki, 2026-11-11): `isInvalid` + `errorMessage`, and `successMessage`**, matching the Figma property and Conventions §1 (boolean → `is<Thing>`); `isInvalid` without a message is allowed (e.g. a date range with one message). Superseded proposal: `error?: string` (red border, Danger message, `aria-invalid`, `aria-describedby`) and **`success?: string`** (Success message, `aria-describedby`; ignored when `error` is set or the input is disabled). To confirm |
| S7, S8 | As recommended |

Also done 2026-11-11 (from the hover plan): the Foundation page's state-layer code note now says `var(--state-layer-color)`, not `currentColor`, and includes the touch rule (`17640:15864`).

## 4c. Step 3: the exact migration (needs "proceed")

**Per input, in this order:**
1. **Copy the Success message into each matching None variant.** The `Message` layer (Notification Inline Success, exposed, with its sample text) is cloned from the Success variant with the same Size / State (/ Type) into the None variant, at the same position, and its visibility is bound to a new **`Success`** boolean (default false).
2. **Re-point the Success instances** (list below) to the matching None variant with `Success` on, keeping any text override.
3. **Delete the Success variants.**
4. **Rename** the variant property `Status` → **`Invalid`**, values `None` → `False`, `Danger` → `True`. Instances keep their variant, so the 14 UI Specs instances (all None) become `Invalid=False` with no override lost.

| Input | Variants now | Success variants deleted | Success layers added | After |
|---|---|---|---|---|
| TextField, TextArea, DateInput, NumberInput, PasswordInput, PhoneInput, Select | 20 each | 6 each (Size M / L × Enabled / Hover / Editing; Select: Enabled / Hover / Open) | 6 each | 14 each |
| FileInput | 28 | 8 (Button Enabled × M / L; Dropzone Enabled / Hover / Drag over × M / L) | 8 | 20 |
| **Total** | **168** | **50** | **50** | **118** |

**Instances re-pointed (9, all docs specimens in EDS Components, "Specifications" frames):**
DateInput `17466:17014` · FileInput `17484:17614` · TextField on the Notification page `17544:17755` · NumberInput `17466:16294` · PasswordInput `17465:16692` · PhoneInput `17466:17566` · Select `17467:17835` · TextArea `17464:16162` · TextField `17467:16150`.

The 9 Danger instances need nothing: they become `Invalid=True` through the rename.

**What can't be undone except through Figma's version history:** the 50 deleted variants. Nothing outside EDS Components uses them (UI Specs: 0 Success instances).

**Order of work:** TextField first, verified by read-back and a screenshot; then the other seven in one pass each.

## 4d. Step 3 result (2026-11-11)

| Input | Variants | Success layers added | Success instances re-pointed | Notes |
|---|---|---|---|---|
| TextField | 20 → 14 | 6 | 2 (`17467:16150`, `17544:17755`) | |
| TextArea | 20 → 14 | 6 | 1 | |
| DateInput | 20 → 14 | 6 | 1 | |
| NumberInput | 20 → 14 | 6 | 1 | |
| PasswordInput | 20 → 14 | 6 | 1 (text "Strong password." kept) | |
| PhoneInput | 20 → 14 | 6 | 1 | |
| Select | 20 → 14 | 6 | 1 | Set height extended so the open menus aren't clipped |
| FileInput | 28 → 20 | 8 | 1 (text "2 files added." kept) | |
| **Total** | **168 → 118** | **50** | **9** | |

Also in each set:
- **Default variant** moved to M / Enabled / `Invalid=False` (FileInput: Button). Before, most sets defaulted to L / Editing / Danger.
- **Empty rows** left by the deleted variants closed up.
- **`Success` boolean** added (default false), bound to the copied `Message` layer, which stays exposed.

**Verified:** 118 variants; no `Status` property left on the 8 inputs; every non-Invalid, non-Disabled variant has the Success layer; the 9 re-pointed specimens show their success message; the 9 Danger specimens are `Invalid=True`; **0 orphaned instances**.

**Cosmetic, left as is:** TextField lists the `Invalid` options as True / False; the other seven list False / True. Figma takes the order from the variants, and it doesn't affect instances. Select reports one more instance than the first count (22 against 21), with nothing orphaned; probably a count difference between the two scans, not a migration effect.

**Step 5 (docs):** Conventions §2 (the `Invalid` and `Success` rows replace `Status`; SelectionGroup's row) and §6 (variant counts, Message row); the skill; audit item 22; the Figma Conventions page (§2 row, §6 Input anatomy, §6i Selection).

## 5. Out of scope

- Info and Warning on inputs (no need has come up).
- Tag and Notification `Status`.
- Validation timing and form-level error summaries (a code concern, later).
- Any code.

## 6. Steps (each needs a "proceed")

| Step | What | Destructive? |
|---|---|---|
| 0 | You decide S1–S8 | – |
| 1 | ~~Spike D~~ (not needed: C chosen): TextField, DateInput (split field) and NumberInput with an `Invalid` border layer; Rest, Hover, Editing; Light and Dark | No (Playground only) |
| 2 | ~~Pick D or C~~ (C chosen) | – |
| 3 ✅ | Migrate one input (TextField) in EDS Components, verify, then the other seven | **Yes:** 100 variants deleted (D) or 50 (C); the 18 docs instances set to Danger / Success are listed first and re-pointed |
| 4 ✅ | SelectionGroup: rename `Danger` → `Invalid` | Renames a property; overrides on it are kept |
| 5 ✅ | Docs: Conventions §2 and §6, the Figma docs pages, skill, audit | No |
| 6 | You publish | Yours |

## 7. Log

- **2026-11-10:** Inspected the 8 inputs, SearchInput, SelectionGroup and instance usage in EDS Components and UI Specs (read-only). Plan drafted.
- **2026-11-11:** Eki chose C with a `Success` boolean; red border disappears while editing; SelectionGroup renamed (done); the exact migration written up in §4c.
- **2026-11-11:** Step 3 done and verified (§4d). Step 5 docs done.
- **2026-11-11:** Eki questioned the code prop names: why `error` and not `invalid` like the Figma property? Options in the session reply; S6 reopened.
- **2026-11-11:** S6 decided: `isInvalid` + `errorMessage`, `successMessage`. Conventions, skill, audit and the Figma Conventions page updated.
