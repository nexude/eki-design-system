# Foundations move v1: type, fonts and styles → EDS Foundations

**Status:** done through step 4 (2026-11-09); Eki publishes EDS Components; docs updated · **Scope:** the `Responsive` and `Brand` collections and all text, effect and grid styles, which today live in EDS Components (`iJg1kse3qPPqQuzszoG7Qf`), move to EDS Foundations (`gkmwNoERrsL3z1OEGu7mY6`) · **Date:** 2026-11-09 · **Decided:** F11 in `foundations-v1.md` (Eki: "they should be moved to foundations for sure")

## Why
- **Foundations should be the single token source.** Today a file that wants the type scale, fonts or shadows has to enable the whole component library.
- **Dependency direction is Foundations → Icons → Components.** Typography is a foundation, but it sits one layer too high.
- **The shadows already split.** The Shadow colours live in Foundations, but the Shadow styles are still in Components.

## What moves (counts from the 2026-11-08 scan)

| Item | In EDS Components today | Uses in components | Uses in docs | Notes |
|---|---|---|---|---|
| `Responsive` collection | 26 variables, modes Desktop / Tablet / Mobile | via text styles + 78 direct | 34 direct | 12 unused (see M2) |
| `Brand` collection | 7 variables, modes Instrument / Timeless | via text styles + 63 direct | 126 direct | 2 unused radii |
| Text styles | 58 | 2,718 | 1,732 | 18 unused anywhere (see M3) |
| Effect styles (Shadow S / M / L) | 3 | 53 | 59 | already bound to Foundations colours |
| Grid styles (XL–XS) | 5 | 42 (Hero only) | 28 | |
| Explicit Responsive modes on layers | – | 25 | 7 | |

**The direct variable bindings** (on text layers or frames, not through a style):

| Binding | Layers |
|---|---|
| `Font/Heading` | 176: Hero 37, `.Header.LanguageSelector` 16, docs 122 |
| `Font/UI` | 13 |
| `Text/Size/*` | 17 |
| `Layout/Gap S` | 31 |
| `Layout/PaddingHorizontal M` | 64 (Stepper) |

**Consumer files** that use EDS Components' styles:
- **Playground:** 1,732 uses of 18 styles. Most are inside library component instances, so they follow the library on their own.
- **Eki's app files:** unknown (see M8).

## Target structure in Foundations

| Collection | Modes | Variables | Scopes | Code syntax |
|---|---|---|---|---|
| Primitives | Value | unchanged | – | – |
| Size | M / S / L / XL | unchanged | – | – |
| Color | Light / Dark | unchanged | – | – |
| **Breakpoint** (was Responsive, see M1) | Desktop / Tablet / Mobile | `Text/Size/*` (14), `Layout/Gap S`, `Layout/PaddingHorizontal M`, plus anything M2 keeps | `FONT_SIZE` for text sizes, `GAP` for Layout | `--text-size-body-m`, `--layout-gap-s` |
| **Brand** | Instrument / Timeless | `Font/UI`, `Font/Body`, `Font/Heading`, `Font/Hero`, `Font/Code` | `FONT_FAMILY` | `--font-ui`, `--font-body` … |

**Styles** go in with the **same names** (so the swap can map them by name, and consumers see no difference), bound to the new collections:
- Text styles: 40, or 58 (see M3).
- Shadow S / M / L.
- The five grids.

## Decisions needed

| # | Question | Recommendation | Why |
|---|---|---|---|
| M1 | Collection names in Foundations | **`Breakpoint`** for Responsive; keep **`Brand`**. | The modes are breakpoints (Desktop / Tablet / Mobile), and "Responsive" doesn't say which axis. It's a new collection either way, so renaming is free now and costly later. |
| M2 | Move the unused Responsive / Brand variables? | **Drop instead of moving:**<br>• `Layout/Gap M`, `Layout/Gap L`, `Layout/PaddingHorizontal S`, `Layout/PaddingHorizontal L`<br>• all four `Layout/PaddingVertical` (the same in every mode)<br>• `DesktopOnly`, `MobileOnly`<br>• Brand `Radius/Minimal` and `Radius/Full`<br>**Keep** `Text/Size/Hero*` and `Font/Hero` for the Hero rework, and `Font/Code` for the code library. | 0 uses, and they'd become public Foundations API. The Layout scale gets redesigned with the Container retry anyway (backlog). |
| M3 | Move the 18 unused text styles? | **Drop them:**<br>• Label Light ×6 (XL, L, M, S, XS, XXS)<br>• `Label/XL Medium`, `Label/L Medium`<br>• `Label/XS Bold`, `Label/XXS Bold`<br>• `UI/XS Medium`, `UI/XS SemiBold`, `UI/XXS Medium`, `UI/XXS SemiBold`<br>• `Body/XL SemiBold`, `Body/L SemiBold`, `Body/M SemiBold`<br>• `Link/S SemiBold`<br>That's **40** text styles in Foundations. Keep the docs-only ones (`Heading/XL`, `Body/S SemiBold`, `UI/XL Medium`, `UI/XXS Regular`). | Never used anywhere; re-adding one takes a minute. Code generates its type matrix from tokens, not from Figma styles. |
| M4 | Fix scopes and code syntax during the move (F10) | **Yes**, as in the target table. | They're being recreated anyway. |
| M5 | Tablet values (= Mobile today) | **Move them as they are.** Tablet tuning stays in the backlog. | Not this pass. |
| M6 | Order of the switch-over | **Additive first, delete last:**<br>• Foundations gets the new set and is published.<br>• Components swaps to it and is published, *with the old local styles still in place*.<br>• Consumer files swap.<br>• Only then are the old local styles and collections deleted. | Consumers never see a missing style. |
| M7 | Docs | Keep the typography / colour docs on the Components "Foundation" page for now; refresh them in step 6. A Foundations docs page is a later nicety. | Scope. |
| M8 | Which consumer files to swap | **The Playground**, plus whichever of your app files use EDS text styles. **You list them;** I run the same swap script in each. | I can't see your other files. |

## Steps (each needs a "proceed")

0. **Dry run** in EDS Components, read-only. It produces the exact swap list:
   - main layers and instance overrides, per style (including mixed-style text segments);
   - direct variable bindings;
   - explicit Responsive modes;
   - any font that isn't loadable.
1. **Foundations, additive.** Nothing in Components changes yet, so no risk. **Eki publishes Foundations.**
   - Create `Breakpoint` and `Brand` with the kept variables, the same values and modes, and the `Layout/*` aliases pointing at the local `Space/*` primitives.
   - Create the text, effect and grid styles: same names and properties, bound to the new variables. The Shadow styles bind the local `Shadow/*` colours.
   - Verify: every style resolves to the same font, size, weight, line height, letter spacing, case and decoration as its Components twin, in all three Breakpoint modes and both Brand modes.
2. **Components swap**, in page batches. Each layer's original style or variable is recorded in shared plugin data first, so every batch can be rolled back.
   - **Text styles by name:** main layers first, then the remaining instance overrides. Mixed text is swapped per range.
   - **Effect and grid styles.**
   - **Direct bindings:** `Font/*`, `Text/Size/*`, `Layout/*` → the Foundations variables.
   - **Explicit modes:** the 32 Responsive mode settings → `Breakpoint` (clear first, then set).
   - **Verify:** 0 layers on local styles or local variables; screenshots of Button, Tag, inputs, Card, Hero and Stepper at Desktop and Mobile, unchanged.
   - **Eki publishes Components** (the old local styles still exist, now unused).
3. **Consumer swaps:** the Playground and the files listed in M8. The same name-mapped swap, for layers styled directly with Components' styles. Text inside library instances follows the library on its own once you accept the update.
4. **Delete the old set in Components** (**destructive**):
   - the 58 local text styles, 3 effect and 5 grid styles;
   - the `Responsive` and `Brand` collections.

   Right before deleting, recheck that they have 0 references. **This can't be undone**: deleted styles and variables come back only through version history. Then **Eki publishes Components.**
5. **Optional cleanup:** the Playground "Shadow spike" page.
6. **Docs:**
   - Conventions §5 (sizing / type) and a new "Token sources" note.
   - The skill's Tokens section, which today says "Responsive and Brand are still in the EDS file".
   - The Foundation page in Components.
   - The audit's Phase 1.3.

## Risks and how they're handled
- **Thousands of writes and Figma call timeouts.** Page batches with recorded originals, as in the Size re-map. A timed-out call is checked before it's re-run.
- **Style IDs change.** Anything that stored a Components style ID is affected, i.e. other files' links. That's why consumers swap before the delete (M6). There's no Code Connect yet, so nothing else depends on them.
- **Mixed-style text** (several styles in one layer) is swapped range by range.
- **Fonts:** creating styles needs the default-mode fonts (IBM Plex Sans / Condensed) loaded in Foundations. The Timeless fonts (PT Serif, Rajdhani, HWT Artz) only need to exist on machines that switch to that mode.
- **Same-key lesson from the Size re-map:** the new collections have new keys, so there's no shared-key trap. The swap is set-new-then-remove-old **per binding**, never clear-both.

## Log
- **2026-11-09 · Plan drafted.** Counts from the 2026-11-08 scan. Playground checked read-only: 1,732 uses of 18 Components text styles.
- **2026-11-09 · Decisions (Eki):** **keep everything and mirror the structure as it is in Components.**
  - All 58 text styles, all 26 Responsive and all 7 Brand variables.
  - The collection keeps the name `Responsive`.
  - So M1, M2 and M3 are "no": no rename, nothing dropped.
  - M4 (scopes and code syntax) applied, because it doesn't change the structure. M5 and M6 as recommended.
  - M8: only the Playground is known so far.
- **2026-11-09 · Step 1 done** (Foundations, additive; nothing in Components changed):
  - **`Responsive`** collection (Desktop / Tablet / Mobile), 26 variables, same values.
    - `Layout/*` alias the local `Space/*` primitives.
    - Scopes: `Text/Size/*` → Font size, `Layout/*` → Gap.
    - Code syntax: `--text-size-body-m`, `--layout-gap-s`, `--layout-padding-horizontal-m` …
    - The booleans `DesktopOnly` / `MobileOnly` have no CSS.
  - **`Brand`** collection (Instrument / Timeless), 7 variables.
    - Fonts are scoped to Font family (`--font-ui`, `--font-heading` …).
    - Radii are scoped to Corner radius (`--brand-radius-minimal`, `--brand-radius-full`). The prefix keeps them apart from the primitive `Radius/Full` (`--radius-full`).
  - **58 text styles:** same names, order and folders; bound to Brand `Font/*` and Responsive `Text/Size/*`.
  - **Shadow S / M / L:** bound to the local `Shadow/Ambient` and `Shadow/Key`.
  - **5 grid styles.**
  - **Verified:** a field-by-field dump of all 66 styles in both files is identical (font, weight, size, line height, letter spacing, case, decoration, paragraph spacing, description, bound variables; shadow layers; grids).
- **2026-11-09 · Step 2 done** (EDS Components switched to the Foundations set; Foundations published by Eki):
  - **Setup:** imported the 66 library styles and 33 library variables, and mapped local → library by name. Modes map by name: Desktop / Tablet / Mobile, Instrument / Timeless. The map is stored in `eds.move` / `map`.
  - **Pass A** (the components' own layers and docs layers, 4 page batches, 0 errors):
    - 4,263 text layers and 7 mixed-style texts;
    - 53 effect and 47 grid styles;
    - 85 direct variable bindings;
    - 27 Responsive / Brand mode settings (set the library mode, then clear the local one; the keys differ, so there's no shared-key trap).
  - **Pass B** (overrides inside instances, 0 errors): 910 text, 6 mixed, 8 grid.
  - **Range pass:** 206 font / size bindings on unstyled text ranges (Stepper labels, the old type specimens), which text reports as lists.
  - **Every original is recorded** in shared plugin data (`eds.move` / `A_*`, `B_*`, `C_*`).
  - **Check:** 0 layers on local styles, local modes or visible local bindings. Button labels report `Label/S Medium` from Foundations, at the same width.
  - **Exception: 20 mixed texts** keep a layer-level reference to a local `Font/*` / `Text/Size/*` that no range shows. They're in:
    - EDS Overview (Time period, Location, Theme, the Header / Footer XS Mobile labels);
    - the Stepper docs;
    - three Table description cells.

    Their visible ranges are now on Foundations variables. The hidden reference detaches when the local collections are deleted (step 4), with no visible change.
  - **Visible change in 7 of those docs texts:** ranges that rendered in **Rajdhani** (the Timeless font) now render in **IBM Plex**. The Rajdhani was a stale render: their bound `Font/*` has resolved to IBM Plex in Instrument mode all along. Re-applying even the *original* local binding shows IBM Plex, so it was not restorable as a binding. If Rajdhani was intended there, it has to be a raw font.
- **2026-11-09 · Step 3, consumer files (direct pass done):**
  - **Files:** the Playground and **UI-Specs** (`AvZzdjGKcv8ebU8GrkziNk`). Eki: the only real project besides the Playground.
  - **Mapping:** old EDS Components style key → Foundations style key, and old variable / collection key → Foundations by name. Stored in each file's `eds.move` / `map`; originals in `eds.move` / `D_*`.
  - **UI-Specs** (Foundations already enabled; 14,200 layers outside instances): 144 text + 1 mixed + 5 shadows + 250 variable bindings + 2 mode settings. 0 errors.
  - **Playground** (15,722 layers): 1,686 text (mostly the spike pages) + 50 shadows + 5 variable bindings. 0 errors.
  - **Not touched yet:** text inside library instances that still shows the old styles (UI-Specs 1,774). These follow the library once Eki accepts the EDS Components / Foundations updates in each file. Switching them by hand would create overrides that stop following the library.

    **After the updates are accepted:** re-scan and switch only what's left (real overrides).
- **2026-11-09 · Step 3 finished:** Eki accepted the library updates in both files. A sweep then switched the remaining overrides:
  - **UI-Specs:** 1,774 → 329 left after the update; switched 324 text + 5 mixed + 29 range bindings.
  - **Playground:** 827 text (Scratch 585, plus the spike pages' local components).
- **2026-11-09 · Step 4 done (destructive, Eki said proceed):**
  - **Pre-check, all pages loaded:**
    - EDS Components: 0 visible references.
    - UI-Specs (25,349 layers): 0.
    - Playground (28,206 layers): 0.
    - Hidden-only layer-level references: Components 20, UI-Specs 7. They detach invisibly.
  - **Deleted from EDS Components:** 58 text, 3 effect and 5 grid styles, and the `Responsive` (26) and `Brand` (7) collections. The file now has **0 local styles and 0 local variables**.
  - **Check:** Button labels still use `Label/S Medium` from Foundations, at the same width.
  - **Undo** only through version history.
- **Docs:** the skill's Tokens section now says type and effects live in Foundations. The Conventions text ("Responsive mode", text styles only) still holds as written.
- **Open (small):** the EDS Overview and Stepper docs texts that changed from a stale Rajdhani render to IBM Plex (see step 2), if Rajdhani was intended.
