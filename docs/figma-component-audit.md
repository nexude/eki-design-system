# EDS Components: Figma audit & cleanup plan

**Audited:** 2026-10-31 · **File:** [EDS Components](https://www.figma.com/design/iJg1kse3qPPqQuzszoG7Qf/EDS-Components) (`iJg1kse3qPPqQuzszoG7Qf`) + [EDS Foundations](https://www.figma.com/design/gkmwNoERrsL3z1OEGu7mY6/EDS-Foundations) (Size and Color collections)
**Scope:** components and the tokens they depend on. Docs, examples and spec frames are out of scope, except where they carry HDS branding (Phase 2).
**Method:** read-only Plugin API scan of every variant layer, plus spot screenshots. Nothing in Figma was changed.
**Revision 3:** decisions Q1–Q7 and N1–N5, patterns adopted from [Astryx](https://github.com/facebook/astryx), and the input-border rule.

> Counts are per layer across all variants. "98 raw spacing values" is a handful of values repeated across 14 variants, so read counts as scale, not as distinct bugs.

---

## Handoff: state on 2026-11-01

**Done:**
- Audit, decisions Q1–Q7, N1–N5, C1–C3 and S1 (interaction state model).
- Playground state test.
- Conventions page in Figma (+ `docs/conventions.md`).
- **Foundations (published):** light-mode `Surface/Brand` and `Surface/Success` are /30, BrandHover /20, BrandActive /10. `Opacity/Hover` 8 and `Opacity/Pressed` 12 added. `*/Failure` renamed `*/Danger`. `Component/Stroke` created. Code syntax on all Size tokens and the Space/Radius primitives.
- **Button fixes (Eki, 2026-11-01, published):** Teal S and M are on the height model.
- **Button rebuild (2026-11-01, not published yet):** all 144 variants, following `docs/plans/button-v1.md`.
- **EDS Components (published 2026-11-01):** Conventions page. `Component/Stroke` bound on SearchInput, NumberInput and Text field. Text field L Size mode fixed.
  - Button and Link were left out of the first publish and published separately the same day. Verified by importing both by key in the Playground: Button is 96 variants, S / M / L, bound to Size + Color, with no `Modes` bindings and no `Musta`. Link has Hover and no `Modes` bindings. The stale-library side finding (S1 spike results) is resolved.

**Scrapped:** `Container/Radius`, moving `Radius/*`, and UI text size variables.

**Next:**
1. ~~Publish EDS Components.~~ Done 2026-11-01.
2. Install the updated skill from `docs/skill-draft/eki-design-system/SKILL.md` (Eki, via claude.ai skill settings).
3. Phase 2: HDS removal (quarantine protocol).
4. Phase 3: v1 bugs.
5. Phase 4: Button and IconButton are rebuilt (items 1–2). **No Spinner component (Eki, 2026-11-01):** loading uses an animated `loader-2` icon (see item 3). Button / IconButton `Loading` done (L2) and the disabled tokens revised. Link rebuilt (item 4). **Tag rebuilt and published 2026-11-04 (item 5, Status tag merged in as item 6).** SegmentedControl built and published 2026-11-05 (item 5b). **Checkbox and RadioButton rebuilt together and published 2026-11-05 (items 7–8).** Toggle rebuilt and published 2026-11-06 (item 9). **Field anatomy (item 10) and TextField (item 11) done and published 2026-11-06.**
6. ✅ **Ghost-binding scan (2026-11-01, read-only, all 37 pages).**
   - **Found:**
     - 1 ghost binding outside Button: `Menu` → `Type=Submenu open` → `Group` (slot, `16941:38666`). Its `paddingTop` / `paddingBottom` (4 px) is bound to the deleted `Responsive/Radius/Minimal`, a radius variable on a padding. Fix it in the Menu rework (Phase 4, item 12) by binding it to the same token as the other Menu variants' Group padding.
     - IconButton is fully clean, with no hidden instances.
   - **Caveat:** a read can't see inside hidden instances, and Button's ghosts were all there. Hidden instances not inspected:
     - Table column 144, Button 288 (already fixed), Hero 84, Footer 72, Linkbox 46
     - SideNavigation 56, Tag 32, Step-by-step 24, Fieldset 20, Select 18, Link 18
     - .Header.ActionBar 18, .Menu item 12, .Table.Cell 12, SelectionGroup 10, SearchInput 10, Accordion 10
     - xx_Dropdown 40, plus a few in docs

     **Rule:** each component's Phase 4 verifier shows its hidden icon slots temporarily and flags `LOCAL` / `MISSING` variables (as Button's did). A file-wide toggle pass would mark every component as changed.
7. ✅ **IconButton rebuild** (2026-11-01): see `docs/plans/iconbutton-v1.md`.
- ~~Conventions page `Component/Stroke` note~~ updated to "Same values as `Icon/Stroke`, set independently" (2026-11-01, not published yet).

**Leftovers:** the Playground Scratch page holds the S1 test, including a local `S1 state test` variable collection. Delete it or keep it as a reference.

---

## Decisions

| # | Decision | What it changes in this plan |
|---|---|---|
| Q1 | **Disengage fully from HDS. Build the code library fresh, borrowing patterns from Astryx where useful.** | Components are *re-specified* against new API conventions (Phase 0), not patched. HDS branding and content get removed (Phase 2). Astryx patterns are listed below. |
| Q2 | **v1 = foundations + 16 core components.** Everything else is cleaned up just before it's coded. | Phases 3–4 only cover the v1 set. Out-of-scope components get only HDS removal and are parked in "Later". |
| Q3 | **Button: `Variant` = Primary / Secondary / Tertiary × `Color` = Brand / Neutral / Success / Danger (full grid).** | 12 combos × 3 sizes × 4 states = 144 variants. IconButton mirrors the same axes. |
| Q4 | **Info / Success / Warning / Danger** everywhere, in components *and* tokens. | `*/Failure` tokens → `*/Danger`. Alert → Warning and Error → Danger in all components. **Info gets no tokens of its own** (N1). |
| Q5 | **Control text scales with viewport. `Component/Height` is fixed per Size mode; width hugs the text.** | Controls move from the old "Icon/Size min/max + Padding-Y" rule to `height = Component/Height`. Padding-Y gets a new, narrower role. See Phase 1.2. |
| Q6 | **Monochrome → Neutral** (and Teal → Brand). | Button and IconButton `Color` values renamed. |
| Q7 | **Remove HDS remnants, but carefully: keep anything that's useful if rebranded.** | Phase 2: inventory, then quarantine before deleting. |

### Follow-up decisions (N1–N5, B1)

| # | Decision | What it changes in this plan |
|---|---|---|
| N1 / C1 | **No separate Info colour. Info uses NeutralTeal.** **BrandTeal is reserved mostly for interactive things.** | No `*/Info` tokens. Info maps to `Surface/Foreground` (fill), `Graphic/Secondary` (accent and icon) and `Text/Primary`. Info and Neutral share a fill, and the icon tells them apart. The "brand = interactive" principle triggers a review of non-interactive BrandTeal usage (Phase 1.1). |
| N2 / C2 | **Superseded by S1**: hover and pressed move to real overlays. | See "Interaction state model" below. |
| C3 | ~~`Component/Stroke` aliases `Icon/Stroke`.~~ **Revised 2026-11-01: independent tokens with the same values.** Both are plain numbers (1 / 1 / 2 / 2) in Foundations, not an alias. Kept that way on purpose, so border and icon stroke can diverge. | Phase 1.2. |
| N3 | **Supplementary → Tertiary.** | Button and IconButton `Variant` value renamed. |
| N4 | **S-size components may fail a11y text checks for now. Variable values stay as they are.** M and L components must use accessible text sizes. Sizing must stay easy to adjust later. | Phase 1.3: an M/L compliance check (passes, with 2 exceptions) and a proposal for control-only text size variables, so S can be fixed later without touching body text. |
| N5 | **Drop the koro shapes entirely.** | Phase 2: koros are deletions, not rebrands. |
| B1 | **Input borders use the Icon/Stroke values: 1 px for S and M, 2 px for L and XL.** | Phase 1.2: bind border weights to a token. Today they're raw (Text field M = 1, L = 2, so the values already match). |

---

## Interaction state model (S1: proposal, needs sign-off)

**The idea:** stop using hand-picked BrandTeal shades for hover and pressed. Draw both as a translucent overlay on top of the control instead: darkening in light mode, lightening in dark mode.

### Verdict: yes, with one correction

**Why it makes sense:**
1. **It fixes the actual bug.** Neutral, Success and Danger buttons have no hover today because nobody drew shades for them. Overlays work on any base colour, so the full 12-combo Button grid gets states with zero new colour tokens.
2. **States compose.** Selected + hover, or danger + pressed, need no extra tokens: the overlay just sits on whatever is underneath. Hand-picked shades need a token per combination.
3. **Themes get cheaper.** A future palette, or a re-tuned BrandTeal, only defines base colours. Today every new colour needs its own hover and active steps.
4. **It's simpler in code.** One shared rule (a pseudo-element with `background: currentColor; opacity: var(--opacity-hover)`) covers every interactive component.
5. **Good timing.** v1 components are being rebuilt anyway. After code ships, this change touches every component twice.

**The correction: tie the overlay to the content colour, not to the mode.**
"Darken in light, lighten in dark" breaks on inverse fills:
- **Primary Neutral** is `Surface/Inverse`: near-black (`NeutralTeal/05`) in light mode, near-white (`NeutralTeal/95`) in dark mode.
- A 5 % black overlay on near-black is invisible, and so is 5 % white on near-white. That's precisely today's no-feedback bug, and a mode-based overlay keeps it.

The robust rule (the one Material uses) is that **the overlay colour is the control's own content colour**, the same variable as its label (CSS `currentColor`).
- The label always contrasts with the fill, so the overlay is always visible.
- For the common case (transparent Secondary and Tertiary controls, menu items, tabs) the label is dark in light mode and light in dark mode, so you get exactly the darken-in-light, lighten-in-dark behaviour you described.
- On a black button with white text, the overlay is white, so the button lightens.

### The risks, said plainly
- **Aesthetics on Brand Primary.** A white or black wash over a saturated teal looks flatter than a hand-picked darker teal. This is the one place you lose craft. The spike decides it. If it looks clearly worse, the fallback is a hybrid (Brand Primary keeps hand-picked shades, everything else uses overlays). That costs you a second mechanism to document and maintain, so only take it if the spike demands it.
- **Contrast drops slightly** in hover and pressed, because the overlay moves the fill toward the label colour. At 8–12 % that's minor, but verify AA for the worst combos (Success and Danger fills with `Text/Inverse`).
- **5 % is too subtle.** Today's `Surface/HoverOverlay` is 5 %, and `ActiveOverlay` is 10 %. Common practice is about 8 % hover and 12 % pressed. Start there and tune in the spike.
- **Overlays can't colour a border or text.** That's fine for buttons (the box tint is the signal), but it needs explicit exceptions (S1-b, S1-c).
- **In code, `<input>` can't have a pseudo-element.** The overlay goes on the field wrapper. That's normal; just know it.

### Rules (proposed)
| Element | Rest | Hover | Pressed |
|---|---|---|---|
| Any interactive control (buttons, IconButton, tags, menu items, tabs, accordion headers, pagination, checkbox and radio halo) | base tokens | **state layer**: content colour × `Opacity/Hover` | content colour × `Opacity/Pressed` |
| Selected (tabs, menu items) | `Surface/Selected` etc., a persistent state token | selected + state layer | selected + state layer |
| Selected tags and segments (2026-11-04, Tag v1) | no fill + `Border/Contrast` on `Component/Stroke-Selected` | adds a `Surface/Raised` fill | n/a |
| Text fields, Select (S1-c, **revised 2026-11-04**) | `Border/Input` | border → `Border/Strong` | n/a. **Focus/editing = no fill + `Border/Contrast` on `Component/Stroke-Selected`** (double weight), inside the field, for mouse *and* keyboard, **plus** the `Border/Focus` ring on keyboard focus only. Also applies when the field is in Danger or Success state: the focus border is neutral, and the status message and icon carry the meaning. |
| Link (inline text) (S1-b, decided) | `Text/Brand` + 1 px underline | state layer (`Text/Brand` × `Opacity/Hover`) | state layer (× `Opacity/Pressed`) |
| Keyboard focus (buttons, links, tabs, checkbox, radio and so on) | n/a | n/a | **Never an overlay.** The `Border/Focus` ring, shown only on `:focus-visible` (keyboard), not on mouse click. Text inputs use their in-field focus border instead. |
| Disabled | `*/Disabled` | no overlay | no overlay |

### Sub-decisions
- [x] **S1-a: Overlay colour = content colour (label colour).** Accepted after the spike. Mode-based black/white breaks Primary Neutral.
  - **Refined 2026-11-01 (Eki), applied to Button and IconButton (all 288 state layers), and the Figma Conventions page (recipe and diagram caption) updated:** the state layer binds to the label's **`Graphic/*` counterpart** (the icon colour), not the `Text/*` variable itself. Same logic, more flexible, because `Text/*` is scoped to text fills only. In code that means `var(--state-layer-color)` set to the tone's graphic token rather than `currentColor`, since Brand, Success and Danger have different Text and Graphic values in light mode.
- [x] **S1-b: Links use the overlay** (decided, test row C): `Text/Brand` with a 1 px underline at rest (that alone fixes the WCAG 1.4.1 failure), plus a state layer tinted `Text/Brand` × `Opacity/Hover` / `Opacity/Pressed`. The text colour never changes, so `Text/BrandHover` / `Text/BrandActive` can retire.
  - **Code note:** an inline link can wrap onto two lines. The usual state-layer trick (an absolutely positioned pseudo-element) would cover the whole bounding box, not the text runs. For links, use a background instead: `background-color: color-mix(in srgb, currentColor var(--opacity-hover), transparent)` with `box-decoration-break: clone`. Same visual, and it follows line wraps.
- [x] **S1-c revised (Eki, 2026-11-04, scratch board 3 + Tag v1):** the active field drops its fill (transparent, like a selected tag) and the border doubles via the new `Component/Stroke-Selected` (2 / 2 / 4 / 4), which supersedes option a) below. The rose `Border/Focus` ring comes back for **keyboard focus only**; code needs input-modality tracking because `:focus-visible` matches text inputs on mouse click too (Conventions §4). Built in the TextField / Select reworks (items 11–12); Conventions already describe the target.
- [x] **S1-c: Inputs use neutral border changes** (decided, test row C as modified by Eki): rest `Border/Input` → hover `Border/Strong` → focus `Border/Contrast`. No state layer on fields and no outer focus ring. Danger and Success fields also take the neutral focus border. `Border/BrandHover` / `BrandActive` can retire.
  - Checked: rest → focus is a 5.0:1 change in light and 4.2:1 in dark (≥ 3:1, meets WCAG 2.4.13). Focus border vs field is 21:1 / 14.5:1.
  - **S1-c2 (decided: accept as is, option c):** hover and focus look almost the same. `Border/Strong` → `Border/Contrast` is only 1.45:1 (light) / 1.41:1 (dark). A mouse user hovering a field and then clicking into it gets very little "you're editing now" feedback. Options:
    - a) Focus border one step thicker (S/M 1 → 2 px, L/XL 2 → 3 px) through a new `Component/Stroke-Focus` size variable. Kept as the fallback if it bothers in use.
    - b) A softer hover via a new `Border/InputHover` between Input and Strong (e.g. NeutralTeal /35).
    - c) Accept it as is.
  - Minor: a dark-mode Danger field changes only 2.66:1 when focused (Success 2.31:1). Fine for AA focus visibility (2.4.7), and a) would make it clearer too.
- [x] **S1-d: Opacity values: Hover 8 %, Pressed 12 %** (decided after the spike), the same in Light and Dark. Kept as per-mode values so dark can be tuned later.

### Token impact
- **Add (Foundations, `Color` collection, FLOAT, scope OPACITY):** `Opacity/Hover` and `Opacity/Pressed`, with per-mode values and code syntax `var(--opacity-hover)` / `var(--opacity-pressed)`. They're bound to the state layer's *layer opacity*, while the layer's fill binds to the content colour variable. Two tokens total, regardless of how many colours exist.
- **Retire after migration** (11). Mark them deprecated in the description first, hide them from publishing, check usage, then delete:
  - `Surface/BrandHover`, `Surface/BrandActive`, `Surface/NeutralHover`
  - `Text/BrandHover`, `Text/BrandActive` (S1-b decided: links don't change colour)
  - `Graphic/BrandHover`, `Graphic/BrandActive`
  - `Border/BrandHover`, `Border/BrandActive` (S1-c decided: inputs use neutral borders)
  - `Surface/HoverOverlay`, `Surface/ActiveOverlay` (replaced by the opacity tokens; today only Button uses them)
- **Keep:** `Surface/Selected` (a persistent state, not interaction), `Surface/ModalOverlay` (a scrim), `Border/Focus`.

**Today's users of the tokens to retire** (scan): Button, Tag, Checkbox, RadioButton, ToggleButton, Link, .Menu item and Menu, .Pagination number, Text field, TextArea, SearchInput, NumberInput, TimeInput, PhoneInput, PasswordInput, DateInput, Select, FileInput, .FileContainer. The Later-scope ones (Pagination, FileInput and most inputs) keep the old tokens alive, so **retirement happens last**, not when v1 is done.

### Spike results (2026-10-31)
Built in [Design System Playground → Scratch](https://www.figma.com/design/P3tJzfMttPWdnjek2lki6Y9x/Design-System-Playground?node-id=898-4849). It has local test components and opacity variables (`S1 state test`: Hover 8, Pressed 12; edit them live). Variants tested: A = today, B = label-colour state layer, B′ = B + darker light-mode Primary Brand and Success fills, C = mode-based state layer.
- **Mechanics work.** Layer opacity binds to a number variable in **percent** (value 8 reads back as 0.08). Library Light/Dark modes switch per frame. Overlay layers behave inside instances.
- **Buttons:**
  - A has no hover or pressed change on Primary Neutral, Success and Danger (ΔE 0).
  - B gives visible feedback everywhere (ΔE 4–14), **but light-mode Primary Brand and Success drop below AA** (rest 4.96 → hover 4.31 → pressed 4.02), because their rest contrast is already borderline.
  - **B′ fixes it:** fills at /30 instead of /40 give rest 6.7 → hover 5.6 → pressed 5.1, and they still pass at 10 / 16 %.
  - C is invisible on Primary Neutral (ΔE 0.2–1.2), which confirms S1-a.
  - Overlays are subtler than today's Brand shades (hover ΔE 4 vs 9).
- **Text field:**
  - State-layer hover is visible (ΔE 7–8), but the **dark-mode placeholder drops to 4.20**. That needs a lower dark opacity or a stronger placeholder colour.
  - Border-change hover is very visible (ΔE 35 with `Border/Strong` as the stand-in).
- **Links:** **today's link fails WCAG 1.4.1.** There's no underline, link vs body text is 3.14 (light) and 2.35 (dark), and hover only changes colour. An underline at rest fixes it whatever the decision on hover.
- **Side finding:** the **published** Button and Link still bind to the old `Modes` collection. The published Button has sizes Small / Default (56 px) / Icon and a `Loading/Musta` variant, and the published Link has no Hover state. Consumers get the pre-migration versions until EDS Components is published again.

### Plan
1. - [x] **Sign off S1.** S1-a…d are all decided. Also decided: **darken light-mode `Surface/Brand` and `Surface/Success` one step (/40 → /30)** so label-colour overlays stay ≥ 4.5:1.
   - [x] Foundations edit F1 (done 2026-10-31, **not published yet**), Light mode only:
     - `Surface/Brand` /40 → /30
     - `Surface/Success` /40 → /30
     - `Surface/BrandHover` /30 → /20 and `Surface/BrandActive` /20 → /10, so today's components keep a visible hover until they move to overlays.
   - [x] Foundations edit F2 (done 2026-10-31, **not published yet**): created `Opacity/Hover` (8) and `Opacity/Pressed` (12) in the Color collection: FLOAT, scope OPACITY, code syntax `var(--opacity-hover)` / `var(--opacity-pressed)`.
   - [ ] Publish EDS Foundations (Eki).
   - [ ] Follow-ups from F1: Toggle's black icon on the brand fill (now 3.14:1, fix in the Toggle rework), and Radio's selected dot is `Graphic/Brand` (/40) while a checked Checkbox is `Surface/Brand` (/30); align them in the Radio rework.
2. - [x] **Spike** in a scratch file, not the library. Button with all 12 combos × Enabled / Hover / Pressed × Light / Dark. Compare 3 versions: today's shades, the content-colour overlay, and the mode overlay. Also check the Figma mechanics: the units for opacity-variable binding on layers, clipping and radius on the state layer, and overrides on nested instances. **Output:** a screenshot grid plus contrast numbers. If it fails, stop here.
3. - [ ] **Tokens:** add `Opacity/Hover` and `Opacity/Pressed` with the spike values → publish.
4. - [ ] **Write the rule** on the Conventions page and in the EDS skill.
5. - [ ] **Migrate per component** inside each v1 component's Phase 4 pass, not as a separate sweep. Many components already have a `state-layer` frame (Accordion, Menu item, Breadcrumb, Header parts) to reuse.
6. - [ ] **Contrast check** of hover and pressed per component (readiness rubric, A11y line).
7. - [ ] **Retire the 11 tokens** once no component (v1 or Later) references them.

---

## Patterns borrowed from Astryx

The source is Astryx's [API Conventions](https://github.com/facebook/astryx/wiki/API-Conventions), [Design Conventions](https://github.com/facebook/astryx/wiki/Design-Conventions), [Component Lifecycle](https://github.com/facebook/astryx/wiki/Component-Lifecycle) and [Audit Rubric](https://github.com/facebook/astryx/wiki/Component-Audit-Rubric). Only patterns that fit EDS are listed.

| Astryx pattern | EDS application | Where |
|---|---|---|
| Fixed-height controls via `size`. Variable-height elements (inputs, list rows) use **density** for internal padding. "A md button and a default input share one vertical rhythm." | Matches your Q5 height insight. `Component/Height` is for single-line controls. `Component/Padding-Y` is kept only as density for variable-height things (TextArea, multi-line menu items, Multiselect tags). | Phase 1.2 |
| **Visual size ≠ hit area.** Targets reach 44 px; anything under 20 px is flagged. | Size S (24 px) stays visually. Code extends the hit area with a pseudo-element. Document it on S. | Phase 1.2, code PRD |
| **Hover and pressed as overlays** (`overlay-hover`, `overlay-pressed`, pressed = `scale(0.98)`). | Proposed as the single state mechanism (S1), with the overlay tinted by the content colour. | Interaction state model |
| **Focus-visible = 2 px accent outline, 3 px offset.** | Keep the Figma `Focus` boolean, but make it one consistent ring (`Border/Focus`, same width and offset everywhere). In code it's `:focus-visible`. | Phase 0 |
| **Status tokens:** `{status}`, `{status}-muted`, `on-{status}`. | EDS has `Surface/{Status}` + `Surface/{Status}Subtle` + `Text`/`Graphic`/`Border` for success, warning and danger. Info maps onto teal tokens (N1, C1). There's no explicit `Text/On{Status}`; today `Text/Inverse` is used. | Phase 1.1 |
| **Status prominence tiers:** muted (banners, inline), inverted solid (badges, urgent toasts), temporal (inverted neutral for toasts and tooltips). | The basis for the Notification redesign (`Type` = Inline / Toast, `Emphasis` = Subtle / Strong) and Status tag. | Phase 4 |
| **Status never by colour alone**, always with an icon. | Status tag's `Show status icon` toggle goes away. The icon is mandatory for info, success, warning and danger, and absent for neutral. | Phase 4 |
| **Radius roles:** inner / element / container / full. Nested radius = parent radius − gap. | `Component/Radius` (element) exists. Add `Container/Radius`. Move `Radius/*` out of the Responsive collection: it doesn't vary by viewport today. | Phase 1.1 |
| **Typography as roles**, with a 1.25× step between adjacent sizes and body line-height ≥ 1.3. | Collapse the duplicate `UI/*` and `Label/*` scales into one. | Phase 1.3 |
| **Booleans `is`/`has`, `start`/`end` (never left/right), `size: sm/md/lg`, slots passed through.** | In Figma: `Show <thing>` booleans, `Start icon` / `End icon`, S/M/L. Code maps them 1:1. | Phase 0 |
| **Input anatomy:** `label`, `isLabelHidden`, `description`, `isRequired`/`isOptional`, `status: {type, message}`, `disabledMessage`. | One shared field anatomy for all inputs. It replaces today's mix of `AssistiveText` / `Assistive text` / `InfoText` / `ErrorText` / `SuccessText` / `Required`. | Phase 0, 4 |
| **Layered components** (Dialog, Popover, Menu, Tooltip) own `open`/`onOpenChange`. Non-layer components don't. | Figma "Open" variants exist only on layered components. Tooltip's `Hide tooltip` variant goes. | Phase 4 |
| **`disabledMessage`:** a disabled control explains why (tooltip, `aria-disabled` + focusable). | Add as an optional pattern on Button. Cheap, and good UX. | Code PRD |
| **Lifecycle tiers** (`lab` → `core`) gated by an **audit rubric** (a11y, theming, API, behaviour, docs). | A status badge per Figma component (Lab / Stable / Deprecated) plus a lightweight rubric (see "Readiness rubric"). This replaces the ad-hoc Deprecated page. | Phase 5 |
| **One system for humans and AI:** strong conventions plus machine-readable docs. | You build with Claude, so this matters. Conventions page + component descriptions + Code Connect = what an agent needs. | Phase 0, 5 |

**Not borrowed:**
- **StyleX.** It's a compile-time, Meta-specific build dependency. Plain CSS custom properties are enough. That's a code-PRD decision.
- **Async `*Action` props and `xstyle`.** React-19 and StyleX specifics. Revisit in the code PRD.
- **150+ component scope.**
- **Seven themes.** EDS already has Brand (Neon/Timeless) × Color (Light/Dark).

> The patterns above came from Astryx's GitHub wiki. `astryx.atmeta.com` is reachable since 2026-11-01 (the GitHub wiki no longer is, because sessions are scoped to this repo). Spot check against the site:
> - **Overlays:** Astryx's `--color-overlay-hover` / `-pressed` are mode-based (black 5 % / 10 % light, white dark). EDS deliberately uses the content colour instead (S1-a), so this is a known divergence, not a mismatch.
> - **Status:** Astryx says `error`; EDS says Danger (Q4). Same structure (`{status}`, `-muted`, `on-{status}`).
> - **Shape:** roles are now inner / element / container / page / chat / full. No impact, `Container/Radius` was scrapped.
> - **Motion:** 9 durations in fast / medium / slow bands (min / base / max) plus 4 easings (standard, entrance, move, exit). Use as the reference for the EDS motion token item (1.2).
> - **Field anatomy:** Astryx ships `Field`, `Field Label` and `Field Status` as components, which backs the `.Field/*` plan (Phase 4, item 10).
> - **AI context:** Astryx's CLI generates an `AGENTS.md` / `CLAUDE.md` for consuming projects. Worth copying in the code PRD.

---

## Phase 0: Conventions page (write once, apply to every v1 component)

**Done 2026-10-31.** It's the `Conventions` page in EDS Components (right after EDS Overview), at 1440 px, built with the existing documentation kit. The source text is `docs/conventions.md`; keep the two in sync. Doc frames are **1440 px** from now on. The older 1600 px templates on the Documentation page are unchanged for now.

One frame on the Overview page. This doubles as the API spec for the code PRD.

**Names**
- [ ] Component names in PascalCase, matching the code export: `Button`, `IconButton`, `TextField`, `TextArea`, `StatusTag`, `Select`, `Menu`, `Tabs`, `Notification`, `Tooltip`, `Dialog`, `Accordion`, `Checkbox`, `Radio`, `Toggle`, `Link`, `Tag`.
- [ ] Private subcomponents named `.Parent/Part` (e.g. `.Menu/Item`, `.Tabs/Tab`, `.Field/Label`). Today four naming styles coexist.

**Properties** (Figma name → code prop)
- [ ] Booleans: `Show <thing>` → `has<Thing>` / `is<Thing>`
- [ ] Icons: `Start icon` / `End icon` (+ `Show start icon` / `Show end icon`) → `startIcon` / `endIcon`. Today Button has `iconStart`/`iconEnd`, Tag has `Left icon`/`Right icon`, Menu item has `Icon` as a boolean, and SideNav has `Show left-icon`.
- [ ] Text: `Label`, `Description` (replaces AssistiveText and all its spellings), `Placeholder`, `Value` (replaces InputText).
- [ ] Sentence case for all property names, no camelCase in Figma.
- [ ] Boolean variant values are all `True` / `False`. Today: True/False, true/false, Yes/No and On/Off.

**Shared axes**
- [ ] `Size` = S / M / L (XL only where needed) → `size="sm" | "md" | "lg"`
- [ ] `Breakpoint` = XL / L / M / S / XS for breakpoint-driven components (Later scope)
- [ ] `State` = Enabled / Hover / Pressed / Disabled. "Active" means pressed nowhere, and "Default" means resting nowhere.
- [ ] `Focus` is always a boolean, never a State value. One ring style (`Border/Focus`, same width and offset everywhere).
- [ ] **Hover and pressed:** a state layer in the content colour × `Opacity/Hover` / `Opacity/Pressed`. No per-tone hover colours. Exceptions for Link, inputs and focus are set by S1 (see "Interaction state model").
- [ ] **BrandTeal = interactive.** Non-interactive UI (status, info, decoration, structure) uses NeutralTeal or status tokens.
- [ ] `Status` (inputs) = None / Info / Success / Warning / Danger → `status={{type, message}}`. Danger sets `aria-invalid`.
- [ ] `Tone` / `Color` uses the Q4 vocabulary only: Brand, Neutral, Info, Success, Warning, Danger.
- [ ] Button and IconButton `Variant` = Primary / Secondary / Tertiary.
- [ ] **Input borders** (Text field, Select, Checkbox, Radio and so on) take their width from the Size mode: 1 px at S and M, 2 px at L and XL (B1, C3).
- [ ] Theme is never a variant: light and dark come from the Color mode.
- [ ] Type never mixes layout, size or behaviour (see Notification, Dialog and Toggle in Phase 4).
- [ ] No default property names (`Property 1`, `Property`).

---

## Phase 1: Foundations (before any component work)

These are library edits in EDS Foundations and need publishing before the components can use them.

### 1.1 Color: Q4 vocabulary
- [x] **Rename `Failure` → `Danger`** (5 variables; done 2026-10-31, code syntax updated): `Surface/Failure`, `Surface/FailureSubtle`, `Text/Failure`, `Graphic/Failure`, `Border/Failure`. Renaming keeps variable IDs, so every binding survives. Update the code syntax (`var(--color-*-danger)`) in the same pass.
- [ ] **No Info tokens** (N1). Info = `Surface/Foreground` fill, `Graphic/Secondary` accent and icon, `Text/Primary` text. Notification Info currently uses `Surface/BrandSubtle` + `Graphic/Brand`, so rebind it. Check the icon's non-text contrast (`NeutralTeal/40` on `/90` in light, `/60` on `/10` in dark) is ≥ 3:1.
- [ ] **Review non-interactive BrandTeal usage** ("brand = interactive"). From the scan:
  - **v1:** Notification (Info: rebind as above), Dialog (`Surface/Brand` ×8, `Border/Brand` ×16, `Graphic/Brand` ×12, probably the Info/Confirm accent), Accordion (`Text/Brand` / `Graphic/Brand` ×2: fine if it's the clickable header).
  - **Later scope** (review when their turn comes): Stepper and .Step (indicators), Table column (`Graphic/Brand` ×88, `Surface/BrandSubtle` header), Hero (`Surface/Brand` backgrounds ×15), Footer and .Header.NavigationMenu (`Surface/BrandSubtle`), Highlight (`Border/Brand` accent), Text card, Section card and .Card header, CookieConsent, Step-by-step, Scrollbar thumb, Login avatar.
  - Rule of thumb: if it's clickable or shows a selected or current state, it stays Brand. Otherwise it moves to NeutralTeal.
- [x] **Dark-mode disabled tokens (Eki, 2026-11-01, published).** `Text/Disabled` and `Graphic/Disabled` are Light `040` / Dark `060`. Fills and borders are Light `090` / Dark `010`, kept deliberately conservative. Loading labels: 5.84 / 6.34.
  - Problem: `Surface/DisabledSubtle` and `Border/Disabled` are `#121212` on the `#081413` background (about 1.1:1), so disabled controls nearly vanish in Dark. Loading reuses the disabled look (L2), so the button the user just clicked would disappear.
  - Also review the disabled label contrast: 3.6–4.1:1 in Light, technically exempt, but loading labels are status text.
  - Next: propose values (e.g. lift the dark disabled fill / border a few ramp steps), check them against the background, then Eki decides. This is a Foundations edit and publish.
- [ ] Optional (Astryx `on-{status}`): `Text/OnStatus`, or per-status `Text/OnDanger` and so on, if `Text/Inverse` doesn't hold 4.5:1 on all the status fills in both modes. **Check contrast first, add only if needed.**
- [ ] **State tokens (S1):** add `Opacity/Hover` and `Opacity/Pressed` after the spike. Retire the 11 hover and active colour tokens last (see "Interaction state model").
- [ ] Optional: rename primitives `StatusRed`/`StatusYellow`/`StatusGreen` to plain hue names. Primitives shouldn't encode semantics.

### 1.2 Size: Q5 height model
Current Size collection (verified): `Component/Height` 24 / 40 / 56 / 80 · `Padding-X` 4 / 8 / 16 / 24 · `Padding-Y` 4 / 8 / 12 / 16 · `Gap` 4 / 8 / 12 / 16 · `Icon/Size` 16 / 24 / 32 / 32 · `Icon/Stroke` 1 / 1 / 2 / 2.

**The rule:**
- Single-line controls: `height = Component/Height`, content centred vertically, `padding-x = Component/Padding-X`, no vertical padding.
- Text scales with viewport through the Responsive text sizes, and width hugs. All Responsive text values shrink or stay the same from Desktop to Mobile, so nothing can overflow the fixed height.
- `Component/Padding-Y` = density, only for variable-height elements (TextArea, multi-line list rows, tag wrap areas).

**Checklist:**
- [ ] Write the rule on the Conventions page.
- [x] **Input border width (B1, C3 decided):** `Component/Stroke` (S 1 · M 1 · L 2 · XL 2) created with the same values as `Icon/Stroke` (done 2026-10-31). It's a plain value, not an alias (C3 revised).
  - [x] **2b (done 2026-10-31, EDS Components not published yet):** bound the Field borders of SearchInput (5), NumberInput (13) and Text field (8). For Text field, also set Size = L on its 7 L variants (fixes bug 1.4) and pin the nested Notification in Error/Success L to Size = M. No visual change. TextArea, TimeInput, PhoneInput, PasswordInput, DateInput, Select, Checkbox and RadioButton stay raw (2 px) until their Phase 4 rework. Bind every input border weight to it. Today they're raw numbers (Text field M = 1, L = 2), so this is a binding change with no visual change.
- [x] **Code syntax** added to `Component/*`, `Icon/*` and the `Space/*` / `Radius/*` primitives (done 2026-10-31), e.g. `var(--component-height)`, `var(--icon-stroke)`, `var(--space-16)`, `var(--radius-full)`.
- [x] ~~Add `Container/Radius`.~~ **Scrapped (2026-11-01, Eki):** adds complexity without a current need. Containers keep `Component/Radius` (0).
- [x] ~~Move `Radius/Minimal|Rounded|Full` into Foundations.~~ **Scrapped (2026-11-01, Eki).** They're used nowhere in EDS Components (all 1,070 radius bindings use `Component/Radius`), so they stay untouched in the Responsive collection for now.
- [x] **Motion tokens** (done 2026-11-10, `docs/plans/motion-v1.md`): the Foundations `Motion` collection (Default / Reduced), 4 durations + Loader, Nudge, Scale/Enter, 4 easings. Plus the `Motion/*` styles in Components and `Motion/Loader` in `loader-2`.

**Migration status of v1 controls** (bound `height` → `Component/Height`):

| Status | Components |
|---|---|
| ✅ Height-bound | **Button (144/144, 2026-11-01)**, **IconButton (144/144, 2026-11-01)**, **Tag (28/28, 2026-11-04)**, Status tag (4/4, deprecated), .Tab (4/4), SearchInput (5/5), NumberInput (13/13) |
| ⚠️ Partial | Text field 1/8. Select 1/6. |
| ⏳ Old min/max + Padding-Y rule | .Menu item, Tabs, Accordion, PasswordInput, DateInput, FileInput (.Multiselect.Tags done: now `.Select/Tags`, 2026-11-08) |
| ❌ Raw | Checkbox, RadioButton, ToggleButton, Notification, Tooltip, Dialog, Link (inline, exempt from the size pattern) |
| ❓ Check | Fieldset has 6 `Component/Height` bindings. A fieldset isn't a control, so this is probably a mis-bind. |

### 1.3 Typography
- [ ] ~~Merge `UI/*` and `Label/*`.~~ **Correction (2026-10-31):** they are *not* duplicates. Every `Label/*` style is set to UPPERCASE, while `UI/*` is sentence case. They share fonts, sizes and line-height, but the casing is deliberate. Keep both, and document when to use each (uppercase labels on buttons, tags and tabs; `UI/*` for everything else).
- [x] ~~Give controls their own text size variables.~~ **Scrapped (2026-11-01, Eki):** adds complexity. The UI/Label styles keep the `Text/Size/Body*` variables. A later S-size fix goes through those variables or by remapping the styles.
- [ ] **M/L text size check (N4).** Rule used: ≥ 12 px at every breakpoint, and input value text ≥ 16 px (stops iOS Safari zooming on focus). Responsive minimums (Mobile): XXS 10 · XS 12 · S 14 · M 16 · L 18.

  | v1 component (M/L, or unsized) | Text styles | Result |
  |---|---|---|
  | Button M / L | Label/S, Label/M | ✅ |
  | Tag M, Status tag M | Label/S | ✅ |
  | Checkbox, Radio, Toggle | UI/M (+ UI/S error) | ✅ |
  | Text field M / L | Label S/M, value UI/M / UI/L (16 / 18 px), description UI/S / UI/M | ✅ value ≥ 16 |
  | Select | Label/M, value UI/L, **plus `Label/XXS` (10 px on mobile) from the Tag S instances inside `.Select/Tags` M** (still open after the 2026-11-08 pass: M fields use Removable Tag S, L fields Tag M), and one unstyled text layer | ❌ Use Tag M inside Select, and style the stray layer |
  | Menu item M / L | UI/M / UI/M | ✅. **L doesn't scale up from M** (both UI/M, unlike Button L = Label/M). Decide whether that's intentional. |
  | Tabs M / L | Label/S, Label/M | ✅ |
  | Notification, Tooltip | UI/M bold title, UI/S body | ✅ |
  | Dialog | body UI/M, **title has no text style** | ❌ Give the title a text style |
  | Accordion M / L | Heading/S–M, UI/M–L | ✅ |
  | Link M / L | UI/M, UI/L | ✅ |

  S variants (Button Label/XS, Tag Label/XXS = 10 px, Menu item UI/XS, Link UI/S) are knowingly below the rule. That's accepted for now.
- [ ] Don't change any Responsive values (N4).
- [x] ~~Remove direct font bindings on text layers.~~ **Retracted (2026-10-31):** a text layer with only a text style reports the style's variable bindings as its own `boundVariables` (verified with a fresh test node). The "direct bindings" were the style showing through, not overrides, so there's nothing to strip.
- [ ] Hardcoded fonts with no text style, in v1 components: Dialog title (×10), plus the inputs in Later scope (see Phase 6).

---

## Phase 2: HDS removal (Q7)

EDS is documented in-file as "heavily based on the Helsinki Design System". Everything below was found by scanning layer names and text on all pages except Documentation.

### Protocol (because deletes in a published library break consumer files)
1. **Quarantine, don't delete.** Create a `🧊 Quarantine` page and move candidate components there. Moving keeps the component key, so instances stay linked.
2. **Check usage** in Figma's library analytics (Assets → Libraries → EDS Components → usage), or by opening the consuming files.
3. **Publish**, wait until consumers have accepted the update or been swapped, then delete. Version history is the only undo after a delete.
4. **Rename before reuse.** Anything kept gets a generic EDS name *and* its HDS-specific content replaced, in one pass.

### Inventory

| Item | Where | Verdict |
|---|---|---|
| **Koro shapes**: `Koro shape (Default / Dense / Angled)` + 6 pattern sets (Basic, Beat, Calm, Pulse, Vibration, Wave), plus the `koro-shape-*` frames | Graphic Elements. Used in Footer (6), Hero (39 + 3 angled), Overview, Navigation Pattern. | **Delete (N5).** First remove the instances from Footer and Hero (below), then quarantine the 9 sets and check usage in consumer files, then delete. That empties the Graphic Elements page; delete the page too. |
| Hero `Type=diagonalKoros` + koro instances in the other Hero types | Hero (5 variants of that type, 39 instances across the others) | Delete the `diagonalKoros` type. Remove the koro layers from the other types and check the layout doesn't collapse. |
| Footer koro | Footer (6) | Remove. Footer is in Later scope, but the koro dependency has to go before the koro sets can be deleted. |
| `Logo-Helsinki` (×10), `Helsinki-favicon` | Icons page (local) | **Delete** after a usage check. Brand logos only. |
| `Helsinki-RU`, `Helsinki-SV` logos | Footer (orphaned instances) | **Delete.** They're already orphaned. |
| `© City of Helsinki 2023` | Footer (×6) | Replace with an `© {Owner} {Year}` text property. |
| `.Header.ActionBar.SiteTitle`: `Show logo FI / SV / RU` | Header | Replace with a single `Logo` instance-swap slot. The multilingual-logo idea is Helsinki-specific. |
| Language selector: Suomi / Svenska | Header (`.Header.LanguageSelector`, ActionBar) | **Keep the component**, since it's a generic i18n pattern. Change the sample languages to Suomi / English, or neutral placeholders. |
| CookieConsent copy: "Used by hel.fi Drupal…", "CookieHub" | CookieConsent, .CookieConsent.Selection | **Keep the component** and replace the copy with neutral sample text. |
| Finnish sample copy "Tutustu vammaispalveluihin täällä" | Step-by-step | Replace with neutral sample copy. |
| HDS colour names: "Bussi", "Musta", "Suomenlinna", "Engel", "Kupari" (Helsinki palette names) | Button page (text), Checkbox and RadioButton page frames, Overview colour scale | Rename to EDS token names. Docs-level, but it's HDS branding. |
| Orphaned `Button/Loading/{S,M,L}/Enabled/Musta` and `Checkbox/Selected/Focus/Bussi` (all `Checkbox/*/Bussi` instances swapped to Checkbox 2026-11-05) | Defined nowhere, still instanced | Swap and delete (Phase 3.1). |
| Overview page text: "heavily based on HDS", "City of Helsinki brand", hel.fi Slack and e-mail contact, HDS 12-column grid text, `HDS Foundations` | EDS Overview, Foundation (shadow guidance), Deprecated page note | Rewrite or delete. Docs are out of scope otherwise, but these are explicit HDS claims. |
| Placeholder image fills | Placeholders | **Verify the source and rights** of the photos. Replace if they're HDS or City of Helsinki imagery. |
| **Structural HDS inheritance**: Header family (UniversalBar, ActionBar, NavigationMenu, MobileMenu), Footer, Hero, Step-by-step, CookieConsent | Later scope | Not remnants as such, but they're HDS's site-shell model. Per Q1, re-spec them from scratch when their turn comes rather than porting them. |

- [ ] Run the protocol for each row. Start with the logos (pure deletes), then remove the koros from Hero and Footer, then quarantine the koro sets, then the content swaps.

---

## Phase 3: Bugs that touch v1

### 3.1 Integrity
- [ ] **Duplicate names:** two `Menu` sets (`16925:10301`, `13082:59168`) and two `.Menu item` sets (Menu page `16925:9758`, SideNavigation page `1166:26099`). Merge or rename them: `Menu` plus `SelectMenu`, and `.SideNavigation/Item`.
- [ ] **Menu `Size=XS`** (4 variants) uses orphaned `.Menu item/XS/*` (16 instances), and the check mark sits on the opposite side from S–L. **Remove XS.**
- [ ] **.Select menu** uses 12 orphaned `.Menu heading/Default/Enabled` instances. Swap them.
- [ ] **Loading spinner** (Deprecated page) is still used by FileInput, .Select menu, .Header.Login and the Overview page. **Replace it with an animated `loader-2` icon instance** in each component's rework (decision L1, item 3). No v1 `Spinner` component.
- [ ] Orphaned `Button/Loading/*/Musta`: find where it's used and swap it to the new Button with `Loading` on.

### 3.2 Behaviour
- [ ] **Button has no hover or pressed feedback** on Neutral Primary, Success and Danger. Enabled, Hover and Pressed share one fill token. Fix it with overlays (N2) as part of the Q3 rebuild.
- [ ] **Button has inconsistent hover and disabled tokens.** Brand uses `Surface/NeutralHover` for hover, Neutral uses `Surface/HoverOverlay`. `Primary/Monochrome/Disabled` uses `DisabledStrong` + `Text/Primary`, while all the others use `DisabledSubtle` + `Text/Disabled`.
- [ ] **Menu has a focus ring baked in.** All 16 variants of `16925:10301` have an item with `Focus=true`.
- [ ] **IconButton covers only 1 state and 1 colour.** It needs parity with Button: the Q3 grid × 4 states.
- [ ] **.Tab has `State=Enabled` only.** (Tag got Disabled in Tag v1, 2026-11-04.)
- [x] **Text field `Size=L` has no Size mode.** It silently renders M tokens. M exists only in `State=Enabled`. (Fixed: TextField v1, every variant sets its Size mode.)
- [ ] **Accordion (S/M/L) and Dialog (M/S) have Size variants but no Size modes.**

### 3.3 Dead properties in v1 components
Verified with a deep scan, including nested instances.
- [ ] Button: `Icon` (instance swap; `iconStart` and `iconEnd` already cover it)
- [ ] `.Menu heading`: all 9 properties are dead (copy-pasted from Menu item). Replace with one wired `Label`.
- [ ] Link: `Swap icon` (top-level scan)

---

## Phase 4: v1 components, in coding order

For each component: **spec (Phase 0 names) → tokens (Phase 1) → Figma rebuild or normalise → readiness rubric → publish → code → Code Connect.** Use the per-component notes below during the spec step.

1. - [x] **Button.** Rebuilt in Figma 2026-11-01 following `docs/plans/button-v1.md`. Waiting for Eki to reorder the `Color` options and publish.
   - 144 / 144 variants: Primary / Secondary / Tertiary × Brand / Neutral / Success / Danger × S / M / L × Enabled / Hover / Pressed / Disabled.
   - One structure for all of them: the height model, the S1 state layer, a 2 px Focus ring, Secondary borders on `Component/Stroke`, and one Disabled rule.
   - Icons use the `Graphic/*` counterpart of the label colour. No retired or ghost `Modes` bindings are left.
   - Properties: `Start icon`, `End icon`, `Show start icon`, `Show end icon`, `Label`, `Focus`.
   - Contrast passes AA in every state, in Light and Dark. The minimum is 4.78:1 (Danger Primary Pressed, Light).
   - [x] `Loading` state (2026-11-01, `docs/plans/loading-state.md`): disabled look + `loader-2`, keeps the Focus ring. Set is 180 variants.
   - [ ] Still open: Code Connect. Set the description's first line to `Status: Beta`.
2. - [x] **IconButton.** Rebuilt 2026-11-01 following `docs/plans/iconbutton-v1.md`. Waiting for Eki to reorder the `Color` options and publish.
   - 144 / 144 variants on the same axes as Button. The set is renamed `IconButton` (key unchanged) and laid out as a grid.
   - Square, with width and height on `Component/Height`. State layer, 2 px Focus (none in Disabled), Secondary border on `Component/Stroke`.
   - Every colour comes from the matching Button variant, and icons use the `Graphic/*` counterpart.
   - Properties: `Icon`, `Focus`, and `Label`. `Label` is a hidden text layer that holds the accessible name (`aria-label` in code).
   - Icon contrast is ≥ 3:1 in every state, in Light and Dark. The minimum is 3.92 (Brand Secondary / Tertiary Pressed, Light).
   - [x] `Loading` state (2026-11-01): disabled look, Icon fixed to `loader-2`, keeps the Focus ring. Set is 180 variants.
   - [ ] Still open: Code Connect, and `Status: Beta` as the first line of the description.
3. - [ ] **Loading indicator: animated `loader-2` icon, not a Spinner component** (decision L1, Eki, 2026-11-01).
   - **What it is:** an instance of the EDS Icons `loader-2` (key `d96b34eb…`), placed by each component that has a loading state. Like any icon:
     - size on `Icon/Size`, stroke on `Icon/Stroke`
     - colour = the `Graphic/*` counterpart of the label colour
   - **Why:**
     - no new component to maintain
     - it reuses the icon size, stroke and colour rules
     - it's one Tabler path, so a colour override survives an icon swap
   - **Figma:** `Motion/Loader` is built into `loader-2` in EDS Icons (2026-11-10), so every loader spins on play. It survives publishing and nesting (checked by Eki).
   - **Code:**
     - `animation: spin var(--duration-loader) linear infinite` on the icon. Add the duration to the motion tokens (Phase 1.2).
     - Honour `prefers-reduced-motion`: slow the rotation down a lot, or stop it, and keep the text cue.
     - The icon is decorative (`aria-hidden`). The control gets `aria-busy="true"`, and the action's name stays available (e.g. "Saving…").
   - **Per component:**
     - **Button:** a `Loading` boolean shows a centred `loader-2` and hides the label and icons with opacity 0, so the width doesn't jump. Pressing is disabled while loading.
     - **IconButton:** `Loading` swaps the icon for `loader-2`.
     - **Select / Menu / FileInput:** an inline `loader-2` replaces the old spinner.
   - Each one is decided in that component's own pass.
4. - [x] **Link.** Rebuilt 2026-11-01 following `docs/plans/link-v1.md`. Waiting for Eki to publish.
   - S / M × Enabled / Hover / Pressed (no L, no Visited), on the height model with `Component/Gap`.
   - Labels on the new `UI/S Medium Underline` / `UI/M Medium Underline` (1 px underline built in, because text-property propagation rules out underline overrides).
   - State layer `Graphic/Brand`, standard Focus ring.
   - Properties: `Label`, `Show start icon` / `Show end icon`, `Start icon` / `End icon`, `Focus` (default False).
   - Label contrast ≥ 5.27 (Light) / 6.63 (Dark).
   - `.NavigationLink` deprecated: 648 instances to swap in the Header, Footer, Breadcrumb and docs reworks.
   - Inline links: a range recipe, no component (Conventions §4).
5. - [x] **Tag.** Rebuilt 2026-11-04 following `docs/plans/tag-v1.md`. Published 2026-11-04.
   - **28 variants:** Informative (S / M × Status None / Success / Warning / Danger), Link (S / M × Enabled / Hover / Pressed / Disabled), Selectable (S / M × Enabled / Hover / Disabled × Selected).
   - **New look:** Selectable = `Surface/Raised` + `Border/Input`, hover `Border/Strong`; Selected = no fill + `Border/Contrast` on the new `Component/Stroke-Selected`, hover adds `Surface/Raised`; Link = `Border/Brand` outline + `Graphic/Brand` state layer. Square corners and uppercase labels kept.
   - Height model, `Start icon` / `End icon`, standard Focus, Disabled added; `Action` → `Selectable`, `Active` → removed (converted to Disabled in place).
   - Verifier 28 / 28. Contrast: all labels ≥ 4.77; the one sub-3:1 value is the Link tag's `Border/Brand` on Light Foreground (2.90, a token question shared with Secondary Brand buttons).
   - Follow-ups: Eki tunes `Border/Strong` (hover vs selected is only 1.45:1); the Tag page's examples and docs text still describe the old Action / Status label look (docs pass).
5b. - [x] **SegmentedControl** (new v1 component, Eki 2026-11-04). Built and published 2026-11-05 following `docs/plans/segmented-control-v1.md`.
   - `SegmentedControl` (Size S / M × Width Hug / Fill; `Label`, `Show label`, `Required`, `Focus`, `Show segment 3–5`; 5 exposed segment instances) and the private `.SegmentedControl/Segment` (Size × State Enabled / Hover / Disabled × Selected; `Label`, `Show label`, `Show start icon`, `Start icon`, `Show divider`, `Show start border`).
   - Tag Selectable look and border model; the divider before the selected segment is toggled off; disabled segments keep `Border/Input` (G7b); the focus ring wraps the segments (Figma) / the individual segment (code).
   - Verifier 4 / 4 + 12 / 12; usage notes on the page; Conventions §4 bullet.
   - **Superseded 2026-11-08** (item 18): SegmentedControl → private `.Choice` (Segments slot, Size S / M) inside SelectionGroup `Type=Tag`; `.Segment` → `.Choice/Segment`. The SegmentedControl page is deleted.
6. - [x] **StatusTag → merged into Tag** (2026-11-04). `Variant = Informative` + `Status` = None / Success / Warning / Danger (no Info or Neutral; a plain Informative tag covers them). Status fill `Surface/{Status}Subtle`, label `Text/{Status}`, icon fixed and always shown. The `Status tag` set is deprecated; 31 of its 32 direct instances were swapped (393 → 1). The last one is a count badge in Header › `.Dropdown.link`, which needs a Badge in the Header rework before the set can be quarantined.
7. - [x] **Checkbox.** Rebuilt 2026-11-05 with RadioButton, following `docs/plans/checkbox-radio-v1.md`; published 2026-11-05.
   - 33 variants: Short (S / M), Long (M) and To-do (M, Checked False / True) × `Checked` False / True / Indeterminate × `State` Enabled / Hover / Disabled. Fixed 24 px box; rows 40 (M) / 24 (S). Short = uppercase label, hugs; Long = sentence-case `Body/S`, wraps, 320 px.
   - Neutral selection (`Surface/Inverse` + `Graphic/Inverse` check), 1 px `Border/Input` rest, `Border/Strong` hover, `Surface/Strong` on checked hover (Eki replaced the state layer, 2026-11-06), `Border/DisabledStrong` disabled, standard focus ring.
   - **To-do format (Eki, 2026-11-05):** this item originally said to remove `Type=Done` as to-do app logic. Eki wants a markdown-style to-do item in his projects, built as **`Format=To-do`** (M only, Checked False / True): `Body/S` label that wraps, struck through in `Text/Secondary` when checked via the new text style `Body/S Regular Strikethrough`.
   - Description and Required kept; **no error message** (errors live on the group / form, Eki 2026-11-05); flat anatomy (root = Box + Text, no Row). 547 instances in the file: 341 box-only ones set to S (old 24 × 24 footprint), 206 labelled at M; menu option rows now 40 px; orphaned `Checkbox/*/Bussi` instances swapped (SelectionGroup + the spec table).
8. - [x] **Radio.** Rebuilt with Checkbox: 12 variants (`Size` × `Checked` × `State`; no Long format, no Indeterminate), `State=Focus` → `Focus` boolean, circle radius on `Radius/Full`, selected = 2 px `Border/Contrast` ring + `Graphic/Primary` dot. No Required / error (group-level, C9).

9. - [x] **Toggle** (now **Switch**, item 24). Rebuilt and published 2026-11-06 following `docs/plans/toggle-v1.md`. Renamed `ToggleButton` → `Toggle`; 12 variants (`Size` × `Checked` × `State`), `Focus` boolean; label above only; sharp track M 80 × 40 / S 48 × 24 with a half-width thumb (x / check); hover via `Surface/Strong`; no description / required / error.
10. - [x] **Field anatomy.** Done 2026-11-06 following `docs/plans/field-textfield-v1.md`. Nested `.Field/*` parts were prototyped in the Playground and **dropped** (Eki): the anatomy is a standard built into each input (Conventions §6: layer names, styles per size, tokens, property names), checked by a verifier. Status message = the Notification Small inline component. The other inputs adopt it in their reworks.
11. - [x] **TextField.** Done 2026-11-06 following `docs/plans/field-textfield-v1.md`, published 2026-11-06. Renamed `Text field` → `TextField`, converted in place (keys kept): **20 variants**, `Size` M / L × `State` Enabled / Hover / Editing / Disabled × `Status` None / Danger / Success. **Read-only dropped** (fixed values are text). `Show label` added, `Tags` dropped, `InputText` → `Value`, `AssistiveText` → `Description`, `Required` default false. Border model per S1-c revised, `Focus` = keyboard ring. Verifier and contrast in the plan log.
11b. - [x] **Inputs v1** (`docs/plans/inputs-v1.md`, published 2026-11-07). Rebuilt from scratch on the TextField anatomy (new keys): **TextArea, SearchInput, PasswordInput, NumberInput, DateInput, PhoneInput, SelectionGroup**; **TimeInput dropped** (TextField + `hh:mm`); **Select converted in place** (keys kept, 20 variants, `State` Open). Old sets and their docs deleted after every instance was swapped. Each input has its own page (component frame, Specifications, Usage); InputField split into TextField / Select / FileInput / Fieldset pages. Shared verifier 0 / 5,122 fails.
11c. - [x] **FileInput v1** (`docs/plans/fileinput-v1.md`, published 2026-11-07). Rebuilt from scratch: 28 variants (`Type` Button / Dropzone, sparse states, `Size` M / L, `Status`), field anatomy, dashed dropzone with Drag over, a `Files` list of the new private `.FileItem` (Uploading / Uploaded / Error). Old FileInput and `.FileContainer` deleted; no deprecated spinner, no retired tokens.
12. - [x] **Menu + ListItem v1** (`docs/plans/menu-listitem-v1.md`, published 2026-11-07). One **`Menu`** (12 variants: Size × Content Items / Loading / Empty / Error, an `Items` slot, `Show search`) with **`.Menu/Item`** (36), **`.Menu/Heading`**, **`.Menu/Divider`**; a new public **`ListItem`** (82 variants: Trailing, State incl. Static, Tone Danger, Selected). Shared row anatomy (Conventions §6b). Select's open menus swapped; both old Menu sets, `.Select menu`, the old item / heading / divider and their docs deleted; SideNavigation's item renamed `.SideNavigation/Item`.
    - Original item text: **Select + Menu.** Select's trigger done in Inputs v1 (11b); left: the menu. Resolve the duplicates (3.1). Menu: S / M / L only, no baked-in focus. Replace `State=Danger hover` with `Tone=Danger`. Replace `Focus 2`. Rename the `Group` slot. Select: matrix 6/16, no description, uses `.Select menu` and Spinner. Decide one `Menu` primitive that Select, the Header dropdown and context menus all reuse.
12b. - [x] **Calendar v1** (`docs/plans/calendar-v1.md`, published 2026-11-08). Rebuilt from scratch as a public **`Calendar`** with its own page:
    - 12 variants: Size M / L × Surface None / Raised × View Days / Months / Years (a decade).
    - Week numbers and the footer are optional.
    - A private **`.Calendar/Day`** (42 variants: State × Selection None / Selected / In range × Today, Bold).
    - Neutral selection. The in-range band follows the state-layer recipe.
    - The old Calendar and `.Calendar date number` are deleted. `Year browser` is kept as a draft for its own pass; it was later folded into Pagination (12c).
12c. - [x] **Pagination v1** (`docs/plans/pagination-v1.md`, published 2026-11-08). Rebuilt from scratch on Astryx's Pagination model:
    - `Pagination`: 20 variants, `Type` Pages / Count / Compact / Input / Dots × Size × `Width` Hug / Fill; page size and first / last options; Pages and Dots slots.
    - Private `.Pagination/Page` (Calendar-style cell, Ellipsis state) and `.Pagination/Dot` (hollow / filled, 24 / 32 px target).
    - **Year browser = `Type=Compact`.**
    - The old Pagination (Desktop / Mobile axis, brand selection, retired tokens), `.Pagination number` and `Year browser` are deleted.
13. - [x] **Tabs v1** (`docs/plans/tabs-v1.md`, published 2026-11-08). Converted in place (keys kept: Card and EDS Overview nest it):
    - Neutral underline (option A of four, chosen in the Playground).
    - `.Tab`: 14 variants (Size × Selected × State); optional icon and Informative Tag count; inset focus.
    - `Tabs`: `Show divider` rail, `Show overflow` (a masked fade replacing the raw-gradient scroll button).
    - Fill truncates labels in Figma; in code, Fill shares leftover space and a tab's min width is its bold width.
    - Original item text: Add `.Tab` states. The scroll-button gradient stops need Color bindings. Height model on Tabs (today min/max).
14. - [x] **Notification v1** (`docs/plans/notification-v1.md`, published 2026-11-08). Converted in place (keys kept):
    - 24 variants: `Type` Inline / Banner / Toast × `Status` Info / Success / Warning / Danger × `Size` M / L.
    - Eki's thin 1 px status edge per type; filled status icon; title / text; exposed action Button; IconButton dismiss.
    - All 178 instances re-applied (115 field messages, Stepper, Header, Card, CookieConsent).
    - Strong emphasis deferred to v2 (needs on-status tokens).
    - Original item text: Replace `Type` (5 values) × `Size=Default|M` with `Type` = Inline / Toast × `Status` = Info / Success / Warning / Danger × `Emphasis` = Subtle / Strong (Astryx tiers). Align the close button.
15. - [ ] **Tooltip.** The component today is a 24 px trigger icon with the bubble absolutely positioned. Build the **bubble** as the component, with a `Placement` property. Remove the `Hide tooltip` variant, merge "Tooltip small" in as `Size`, apply the `Shadow` style (raw today).
16. - [x] **Dialog v1** (`docs/plans/dialog-v1.md`, published 2026-11-08). Rebuilt after Astryx with a shared overlay standard (Conventions §6h):
    - **`Dialog`** (Standard / Alert × Width × Overflow × Tone).
    - New **`Drawer`** (End / Start / Bottom × Width).
    - New **`CommandPalette`** (Size × Results / Empty / Loading, reusing Menu items).
    - The old Dialog and the orphan SearchModal are deleted; 16 instances swapped.
    - Original item text: Split `Type` into `Tone` (Neutral / Danger) and `Show scroll`. Use the `Scrollbar` component instead of the hand-drawn 3.5 px handle. Give the title a text style (hardcoded IBM Plex Sans today). Size modes.
17. - [x] **Card + Accordion v1** (`docs/plans/card-accordion-v1.md`, published 2026-11-08). Rebuilt from scratch with a shared container standard (Conventions §6g):
    - **`Card`** (76 variants): Content (Surface Raised / Outline / Muted × Interaction Static / Clickable / Selectable × Layout × Size) + Panel (strong dashboard header; Outline / Muted).
    - **`Accordion`** + **`.Accordion/Item`**: Flush / Contained, Open, full states, Body / Items slots.
    - Text card, Image card, Section card, `.Card header`, Linkbox (and its page) and the old Accordion are deleted; 19 instances swapped.
    - Original item text: Size modes. `Style=Header` exists only at S (14/18). Rename `Show Focus ring` → `Focus`. Height model for the header row.

18. - [x] **Select tags + SelectionGroup Tag v1** (`docs/plans/select-tags-v1.md`, published 2026-11-08):
    - **Tag** gains `Variant=Removable` (S / M × Enabled / Disabled): the Informative look + a Tertiary IconButton `x`.
    - **`.Multiselect.Tags` → `.Select/Tags`** (converted in place, keys kept): `Size` M / L × `Expanded` × `State`; Tertiary Neutral "Show all (n)" / "Show less" / "Clear all".
    - **SelectionGroup** gains `Type=Tag` (Size M / S; Items slot of Tag Selectable, `.Choice` and an add IconButton). Eki restructured the set to 6 variants: `Size` axis, `Status` → a `Danger` boolean.
    - **SegmentedControl → `.Choice`** (Segments slot, Size S / M; `Width` dropped by Eki), `.Segment` → `.Choice/Segment`; both on the SelectionGroup page. The SegmentedControl page (docs only, no live instances) is deleted.
    - ~~Backlog: status as a boolean~~ **Done 2026-11-11 as item 22** (Eki, 2026-11-08). SelectionGroup's `Danger` boolean is a deliberate exception to §2. Later, consider a `Status` boolean (default Danger, type switched on the nested Notification Inline) for every input, which would halve the variants. Check first that no field needs a per-status look, such as a Danger border at rest.
    - Docs: SelectionGroup Specifications (Tag + Subcomponents rows) and Usage (+ In Figma); Tag state table (Removable row); Select page `.Select/Tags` header; stale SegmentedControl mentions fixed on 7 pages; Conventions §6i.
19. - [x] **Foundations pass** (2026-11-09): `docs/plans/foundations-v1.md`, `foundations-move-v1.md`, `focus-ring-v1.md`, `foundation-docs-v1.md`.
    - **Tokens:** disabled tokens, `Border/Disabled` merge, shadows rebuilt (`Shadow/Ambient` / `Key`), focus tokens.
    - **Hygiene:** retired tokens removed, stale Size collection re-mapped.
    - **Move:** type, fonts and styles moved to Foundations.
    - **Focus:** two-tone ring with the `.Focus` component (756 rings).
    - **Breakpoints:** 4 (Phone / Tablet / Laptop / Wide).
    - **Docs:** the Foundation page rebuilt live.
    - **Open / backlog:** Container tokens, Tablet type sizes, and Hero onto the new grids. (Size XL: removed 2026-11-11, item 23.) (Hover model: done, item 21.)
20. - [x] **Motion v1** (2026-11-10): `docs/plans/motion-v1.md`.
    - **Tokens:** the Foundations `Motion` collection, modes Default / Reduced (11 tokens, code syntax, no scopes).
    - **Figma:**
      - 12 `Motion/*` custom animation styles in Components (Menu, Tooltip, Toast, Dialog, Scrim and Drawer, each enter and exit);
      - `Motion/Loader` built into `loader-2` (Icons).
      - Main components carry no motion (MO8).
    - **Docs:** a Motion section on the Foundation page (generated token table, patterns, live examples, reduced motion, rules); the Interaction placeholder replaced; Conventions §4 Motion; the skill.
    - **Backlog:** Drawer Placement=Start styles; Reduced styles in Figma if prototypes ever need them; delete the Playground spike pages.
21. - [x] **Hover model v1** (2026-11-10): `docs/plans/hover-model-v1.md`.
    - **Rule:** hover moves towards the content colour; two targets (tint, border). Four mechanisms became two.
    - **Figma:** 15 Hover variants migrated to the state layer (Checkbox 7, RadioButton 2, Toggle (now Switch) 2, Tag 2, `.Choice/Segment` 2). This supersedes the `Surface/Strong` checked hover noted under Checkbox and Toggle above (the token was `Surface/SelectedHover`). Pressed variants stay. Danger fields keep their border on hover.
    - **Token:** `Surface/SelectedHover` retired; Eki deletes it.
    - **Code:** hover behind `@media (hover: hover)`; pressed on every pointer.
    - **Docs:** Conventions §4, the Figma Conventions and Foundation pages, the skill.
    - **Not done:** Header parts and SideNavigation keep their old hovers until their reworks.
22. - [x] **Input status v1** (2026-11-11): `docs/plans/input-status-v1.md`.
    - **Figma:** 8 inputs moved from `Status` None / Danger / Success to an `Invalid` variant (False / True) plus a `Success` boolean: 168 → 118 variants (50 Success variants deleted after their message layers were copied into the matching None variants). Default variant set to M / Enabled / not Invalid. SelectionGroup's `Danger` boolean renamed `Invalid`.
    - **Instances:** 9 Success specimens re-pointed (`Success` on, text kept); 9 Danger specimens became `Invalid=True` through the rename; no orphaned instances. UI Specs uses none of the removed variants.
    - **Code:** `isInvalid` + `errorMessage`, `successMessage` (Eki, 2026-11-11).
    - **Docs:** Conventions §2 and §6, the skill, the Figma Conventions page.
23. - [x] **Size XL removed** (2026-11-11): `docs/plans/size-xl-removal-v1.md`. The XL mode deleted from the Foundations `Size` collection (now M / S / L); its only users were 2 `stack-2` icons in `.Documentation subheading` (moved to L, same size). XL columns removed from the Size tables on the Foundation and Conventions pages and in the repo docs. Component-specific XL values (Step-by-step, `.Header.ActionBar`, Koro shapes, Placeholder image, Stepper's old breakpoint names) stay until their reworks.
24. - [x] **Switch** (Eki, 2026-11-12): Toggle renamed Switch (page and doc frame) so it isn't confused with toggleable tags and navigation items, and the on state restyled so it doesn't read as a checked checkbox: the thumb (Raised, `check` in `Graphic/Primary`) moves to the end and the half it left is filled `Surface/Inverse`. Docs updated: the component description, the Switch usage notes (which also still described the old `Surface/Strong` hover), the Conventions, Foundation and Overview pages, Conventions §2 / §3 / §4 / §6b, the skill.
    - **Fixed after review:** Eki renamed the component set to `Switch` (`400:6060`) and showed the M on-hover state layer. ListItem's `Trailing` value renamed `Toggle` → `Switch` (8 variants; its 4 instances follow), with the ListItem docs and Conventions §6b.
25. - [x] **Accordion item simplified** (Eki, 2026-11-14): `.Accordion/Item` 28 → 16 variants. `Open` moved from the variant matrix to a boolean that shows the Body slot; the header lost its description; the title is `Body/M` / `L` SemiBold. Docs updated: the item description, the Accordion usage notes, Conventions §6g (Figma and repo), the skill.
    - **Chevron (Eki, 2026-11-14): left as it is.** It stays `chevron-down` on open items in Figma (a boolean can't swap it); code turns it 180° when open.
26. - [x] **Selected tags and segments filled** (Eki, 2026-11-14): Tag (Selectable) and `.Choice/Segment` Selected = `Surface/Inverse` fill, **Bold** `Text/Inverse` label, no border; hover = a `Graphic/Inverse` state layer; disabled `Surface/DisabledSubtle` + `Text/Disabled`. They leave the border model, which now covers inputs and unselected tags and segments; `Component/Stroke-Selected` is for active inputs, the radio ring, the tab indicator and the selectable card ring. Docs: Conventions §4 / §5 / §6i and the note (repo and Figma), the Foundation page, the Tag description (the old HDS text replaced; no `Status:` line yet), the SelectionGroup and `.Choice/Segment` descriptions (`Danger` → `Invalid`), the skill. Stale `Container/*` rows removed from the Size tables (repo, Figma, skill).

---

## Phase 5: Readiness rubric (lightweight Astryx-style)

Before a component's Figma status goes from **Lab** to **Stable**, each line must pass. Put the status in the component description's first line (`Status: Lab`).

- [ ] **API:** names follow Phase 0, no dead properties, and no default layer or property names.
- [ ] **Tokens:** no raw colour, spacing or radius. Size mode or Breakpoint mode set on every variant. Text uses styles only.
- [ ] **States:** every state the code will support is drawn: Enabled, Hover, Pressed, Disabled, Focus, plus Loading or Status where relevant.
- [ ] **A11y:** contrast passes in Light and Dark, hit area is noted for S, status isn't conveyed by colour alone, and the focus ring is consistent.
- [ ] **Docs:** description written (purpose, when not to use), Code Connect mapped.
- [ ] **No orphans and no deprecated dependencies.**

---

## Phase 6: Later (out of v1 scope, cleaned up just before each is coded)

Findings are kept here so nothing gets lost. Per Q1, re-spec these rather than port them.

- **Header family:** about 60 orphaned instances (LanguageSelector, ActionBar.SiteTitle, NavigationItem, MobileMenu parts, `.NavigationLink/*`, `.Header.NavigationMenu/XL|L`), `Property 1/3/4`, `Theme=Light` variants, hardcoded fonts (LanguageSelector ×16, SiteTitle ×3, Dropdown ×1), and dead props (`Show log in`, `Show logo SV/RU`, `Show right-aligned item`). `.Header.Login.avatar` should become an `Avatar` component, and `.Header.Actionbar.Dropdown` should reuse Menu. Uses ~360 `.NavigationLink` instances (deprecated 2026-11-01), many inside orphaned definitions: swap them to Link.
- **Footer:** orphaned logos, 83 hidden layers without booleans, koro dependency. Uses 186 `.NavigationLink` instances (deprecated): swap them to Link.
- **Hero:** 42 variants, 676 raw spacing values, 37 unstyled headings, koro dependency. Probably a template, not a component.
- **Step-by-step:** `Size=S|XL`, groups, Finnish copy. Confusing next to Stepper.
- **CookieConsent:** no description. `Show Notification (page usage only)` leaks docs into the API.
- **Inputs:**
  - **PhoneInput: 12 of 13 props dead.**
  - DateInput: 6 dead props, hardcoded font
  - PasswordInput: 3 dead props, hardcoded Rajdhani ×24
  - TextArea: 2 dead props, gap 5
  - ~~FileInput: `Show File 2–5` dead, deprecated spinner~~ (fixed in FileInput v1, 2026-11-07)
  - TimeInput: `Property 1`, no text props
  - NumberInput: matrix 13/24
  - SearchInput: matrix 5/8
  - SelectionGroup: `Property` → Orientation, orphaned `Checkbox/…/Bussi`, Rajdhani ×8
  - Fieldset: suspect Height binding
- **Table:** Zebra variants use 10 orphaned `.Table.Column/Dark/*`, 144 hidden cells.
- [x] ~~**Pagination:** dead `Show 2nd row`, gaps 60 / 1 px, radius 40/48.~~ Done in Pagination v1 (12c).
- **Breadcrumb:** sizes named with px, padding 18/20, matrix 5/9. Uses 26 `.NavigationLink` instances (deprecated 2026-11-01): swap them to Link in the rework.
- [x] ~~**Cards:** Text, Image and Section card overlap with Linkbox. Decide on one Card with slots.~~ Done: one `Card` (17).
- **SideNavigation:** `Theme=Light`, duplicate `.Menu item`, matrix 6/18.
- **Stepper, Highlight:** already the reference implementations (Linkbox merged into Card, 17). Only `.Step label` needs a text style.
- **Breakpoint naming:** applies to all of the above. Today there are ten formats, e.g. `Desktop (≥ 768 px)`, `XS (≥ 320)`, `XXL Desktop`, `XS-M (≥ 320)`, `Device=Desktop`.

---

## Phase 7: Housekeeping (alongside, never blocking)

- [ ] Off-scale raw values in v1 components: 10 (Toggle, Menu item label gap), 5 (TextArea), 15 (.Select menu).
- [ ] Hidden layers with no boolean: turn them into booleans or slots, or delete them.
- [ ] Default layer names (`Text` frames, `Ellipse 1`, `Frame 1`, `Frame 11`).
- [ ] Descriptions on everything public (they feed Dev Mode, Code Connect and Claude).
- [ ] Purge the Deprecated page after 3.1. `xx_Dropdown` is used only on that page, but check consumers first.

---

## Execution order

1. Sign off **S1** (interaction state model) and run its spike. It shapes every interactive component, so it comes before the Phase 4 work.
2. **Phase 0** conventions page.
3. **Phase 1** foundations → publish.
4. **Phase 2** HDS quarantine → usage check → publish → delete.
5. **Phase 3** bugs.
6. **Phase 4**, one component at a time, in the listed order, each passing the Phase 5 rubric. Code starts at Button as soon as Button passes, and doesn't wait for all 17.
7. **Before writing any code:** a code-library PRD covering stack, styling approach, packaging, a11y testing, Code Connect and the Astryx code conventions (refs as props, rest-spreading, `onOpenChange`, `disabledMessage`).

Every Figma step is a library edit. Each one gets its own impact summary and an explicit "proceed" before anything gets written.

---

## Appendix: colour renames (2026-10-25)

The old EDS-local `Modes` and `Primitives` collections were deleted on 2026-10-25. Moved here from the skill. Old → current names:
- `Surface/SurfacePrimary`, `Surface/Primary` → `Surface/Background`
- `Surface/NeutralEnabled`, `Surface/Secondary` → `Surface/Foreground`
- `Border/Medium` → `Border/Input`
- `Border/Primary` → `Border/Subtle`
- `Text/InputEnabled`, `Text/Enabled` → `Text/Brand`

Swatches on the Foundation docs page that showed primitives are raw values now, not bindings.

