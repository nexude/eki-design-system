# EDS Components: Figma audit & cleanup plan

**Audited:** 2026-10-31 · **File:** [EDS Components](https://www.figma.com/design/iJg1kse3qPPqQuzszoG7Qf/EDS-Components) (`iJg1kse3qPPqQuzszoG7Qf`) + [EDS Foundations](https://www.figma.com/design/gkmwNoERrsL3z1OEGu7mY6/EDS-Foundations) (Size and Color collections)
**Scope:** components and the tokens they depend on. Docs, examples and spec frames are out of scope, except where they carry HDS branding (Phase 2).
**Method:** read-only Plugin API scan of every variant layer, plus spot screenshots. Nothing in Figma was changed.
**Revision 2:** updated after decisions Q1–Q7, with patterns adopted from [Astryx](https://github.com/facebook/astryx).

> Counts are per layer across all variants. "98 raw spacing values" is a handful of values repeated across 14 variants, so read counts as scale, not as distinct bugs.

---

## Decisions

| # | Decision | What it changes in this plan |
|---|---|---|
| Q1 | **Disengage fully from HDS. Build the code library fresh, borrowing patterns from Astryx where useful.** | Components are *re-specified* against new API conventions (Phase 0), not patched. HDS branding and content get removed (Phase 2). Astryx patterns are listed below. |
| Q2 | **v1 = foundations + 16 core components.** Everything else is cleaned up just before it's coded. | Phases 3–4 only cover the v1 set. Out-of-scope components get only HDS removal and are parked in "Later". |
| Q3 | **Button: `Variant` = Primary / Secondary / Supplementary × `Color` = Brand / Neutral / Success / Danger (full grid).** | 12 combos × 3 sizes × 4 states = 144 variants. IconButton mirrors the same axes. |
| Q4 | **Info / Success / Warning / Danger** everywhere, in components *and* tokens. | `*/Failure` tokens → `*/Danger`. A new `*/Info` token set. Alert → Warning, Error → Danger in all components. |
| Q5 | **Control text scales with viewport. `Component/Height` is fixed per Size mode; width hugs the text.** | Controls move from the old "Icon/Size min/max + Padding-Y" rule to `height = Component/Height`. Padding-Y gets a new, narrower role. See Phase 1.2. |
| Q6 | **Monochrome → Neutral** (and Teal → Brand). | Button and IconButton `Color` values renamed. |
| Q7 | **Remove HDS remnants, but carefully: keep anything that's useful if rebranded.** | Phase 2: inventory, then quarantine before deleting. |

### New open questions (raised by the decisions above)

- [ ] **N1: Info colour.** There's no info palette: primitives only have `StatusRed`, `StatusYellow` and `StatusGreen`. Options:
  - a) Alias Info to the Brand teal ramp. Cheap, but info then looks like a brand action.
  - b) Add a `StatusBlue` primitive ramp. **Recommended: info shouldn't read as "click me".**
- [ ] **N2: Hover and pressed via overlays.** Today every tone has its own hover and active tokens (`Surface/BrandHover`, `Surface/BrandActive`, `Surface/NeutralHover`). Success, Danger and Neutral don't have them, which is the Button bug in 3.2. Astryx draws hover and pressed as a translucent overlay on top of *any* base fill. EDS already has those tokens (`Surface/HoverOverlay`, `Surface/ActiveOverlay`). **Recommend: overlays for all filled controls.** That fixes the bug for 12 colour combos with zero new tokens, and lets `*/BrandHover` / `*/BrandActive` be retired later. The trade-off is less precise control over each hover colour.
- [ ] **N3: Rename "Supplementary"?** It's a mouthful as a prop value (`variant="supplementary"`). The industry names are `ghost` or `tertiary`, and Astryx uses `ghost`. Low stakes, but it's cheapest to change now.
- [ ] **N4: Minimum text size.** With control text scaling down on Tablet and Mobile, `BodyXS` hits 12 px and `BodyXXS` hits **10 px**. Astryx flags anything under 12 px. Also, **input text under 16 px makes iOS Safari zoom the page on focus.** Text field uses `UI/L` (≥ 18 px), so that one's fine. Proposed rules: nothing in v1 below 12 px, and input value text always ≥ 16 px.
- [ ] **N5: Koro shapes.** Replace the artwork with your own patterns (the component architecture is worth keeping), or drop decorative edges entirely? See Phase 2.

---

## Patterns borrowed from Astryx

The source is Astryx's [API Conventions](https://github.com/facebook/astryx/wiki/API-Conventions), [Design Conventions](https://github.com/facebook/astryx/wiki/Design-Conventions), [Component Lifecycle](https://github.com/facebook/astryx/wiki/Component-Lifecycle) and [Audit Rubric](https://github.com/facebook/astryx/wiki/Component-Audit-Rubric). Only patterns that fit EDS are listed.

| Astryx pattern | EDS application | Where |
|---|---|---|
| Fixed-height controls via `size`. Variable-height elements (inputs, list rows) use **density** for internal padding. "A md button and a default input share one vertical rhythm." | Matches your Q5 height insight. `Component/Height` is for single-line controls. `Component/Padding-Y` is kept only as density for variable-height things (TextArea, multi-line menu items, Multiselect tags). | Phase 1.2 |
| **Visual size ≠ hit area.** Targets reach 44 px; anything under 20 px is flagged. | Size S (24 px) stays visually. Code extends the hit area with a pseudo-element. Document it on S. | Phase 1.2, code PRD |
| **Hover and pressed as overlays** (`overlay-hover`, `overlay-pressed`, pressed = `scale(0.98)`). | N2. | Phase 1.1, 3.2 |
| **Focus-visible = 2 px accent outline, 3 px offset.** | Keep the Figma `Focus` boolean, but make it one consistent ring (`Border/Focus`, same width and offset everywhere). In code it's `:focus-visible`. | Phase 0 |
| **Status tokens:** `{status}`, `{status}-muted`, `on-{status}`. | EDS has `Surface/{Status}` + `Surface/{Status}Subtle` + `Text`/`Graphic`/`Border`. Missing: the Info set and an explicit `Text/On{Status}` (today `Text/Inverse` is used). | Phase 1.1 |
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

> `astryx.atmeta.com` itself couldn't be fetched from this session (blocked by the network policy), so the patterns above come from Astryx's GitHub wiki.

---

## Phase 0: Conventions page (write once, apply to every v1 component)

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
- [ ] `Focus` is always a boolean, never a State value. One ring style (N2 / Astryx: 2 px, offset).
- [ ] `Status` (inputs) = None / Info / Success / Warning / Danger → `status={{type, message}}`. Danger sets `aria-invalid`.
- [ ] `Tone` / `Color` uses the Q4 vocabulary only: Brand, Neutral, Info, Success, Warning, Danger.
- [ ] Theme is never a variant: light and dark come from the Color mode.
- [ ] Type never mixes layout, size or behaviour (see Notification, Dialog and Toggle in Phase 4).
- [ ] No default property names (`Property 1`, `Property`).

---

## Phase 1: Foundations (before any component work)

These are library edits in EDS Foundations and need publishing before the components can use them.

### 1.1 Color: Q4 vocabulary
- [ ] **Rename `Failure` → `Danger`** (5 variables): `Surface/Failure`, `Surface/FailureSubtle`, `Text/Failure`, `Graphic/Failure`, `Border/Failure`. Renaming keeps variable IDs, so every binding survives. Update the code syntax (`var(--color-*-danger)`) in the same pass.
- [ ] **Add the Info set** (5 variables): `Surface/Info`, `Surface/InfoSubtle`, `Text/Info`, `Graphic/Info`, `Border/Info`. Depends on N1.
- [ ] Optional (Astryx `on-{status}`): `Text/OnStatus`, or per-status `Text/OnDanger` and so on, if `Text/Inverse` doesn't hold 4.5:1 on all four status fills in both modes. **Check contrast first, add only if needed.**
- [ ] If N2 = overlays: confirm `Surface/HoverOverlay` and `Surface/ActiveOverlay` read on every base fill (Brand, Neutral, Success, Danger, in Light and Dark).
- [ ] Rename primitives `StatusRed`/`StatusYellow`/`StatusGreen` to plain hue names (`Red`, `Yellow`, `Green`, plus `Blue` per N1). Optional, but primitives shouldn't encode semantics.

### 1.2 Size: Q5 height model
Current Size collection (verified): `Component/Height` 24 / 40 / 56 / 80 · `Padding-X` 4 / 8 / 16 / 24 · `Padding-Y` 4 / 8 / 12 / 16 · `Gap` 4 / 8 / 12 / 16 · `Icon/Size` 16 / 24 / 32 / 32 · `Icon/Stroke` 1 / 1 / 2 / 2.

**The rule:**
- Single-line controls: `height = Component/Height`, content centred vertically, `padding-x = Component/Padding-X`, no vertical padding.
- Text scales with viewport through the Responsive text sizes, and width hugs. All Responsive text values shrink or stay the same from Desktop to Mobile, so nothing can overflow the fixed height.
- `Component/Padding-Y` = density, only for variable-height elements (TextArea, multi-line list rows, tag wrap areas).

**Checklist:**
- [ ] Write the rule on the Conventions page.
- [ ] **Code syntax is missing** on `Component/*` and `Icon/*` (only `Container/*` has it). Add `var(--component-height)` and the rest.
- [ ] Add `Container/Radius` (radius roles).
- [ ] Move `Radius/Minimal|Rounded|Full` out of the EDS-local Responsive collection into Foundations. They have the same value in every mode.
- [ ] Add motion tokens (duration fast / medium / slow, one standard easing). Code-first. In Figma just document them.

**Migration status of v1 controls** (bound `height` → `Component/Height`):

| Status | Components |
|---|---|
| ✅ Height-bound | IconButton (9/9), Status tag (4/4), .Tab (4/4), SearchInput (5/5), NumberInput (13/13) |
| ⚠️ Partial | **Button: 27 of 96 variants. Size L isn't migrated and its root has no Padding-X binding at all.** Tag 8/16. Text field 1/8. Select 1/6. |
| ⏳ Old min/max + Padding-Y rule | Button (remaining 69 variants), .Menu item, Tabs, Accordion, PasswordInput, DateInput, FileInput, .Multiselect.Tags |
| ❌ Raw | Checkbox, RadioButton, ToggleButton, Notification, Tooltip, Dialog, Link (inline, exempt from the size pattern) |
| ❓ Check | Fieldset has 6 `Component/Height` bindings. A fieldset isn't a control, so this is probably a mis-bind. |

### 1.3 Typography
- [ ] **Merge `UI/*` and `Label/*`.** They're identical (same font var, same size var, same 120 % line-height) apart from weight names (Regular vs Light). Keep one family, e.g. `Label/{size} {weight}`.
- [ ] The `Label/*` and `UI/*` styles bind to `Text/Size/Body*` variables. Rename the size variables to neutral steps (`Text/Size/XS` … `XL`), or add `Text/Size/Label*`. Either way, label styles shouldn't point at "Body".
- [ ] N4: decide the minimum sizes. Then fix `BodyXXS` (10 px on Tablet and Mobile) and decide whether XXS stays in v1 at all.
- [ ] **Remove direct font bindings on text layers.** Text layers carry `fontFamily` and `fontSize` variables directly on top of their text style (Button's label: style `Label/XS Medium` + node-bound `Font/UI` + `Text/Size/BodyXS`). It's systemic, and direct bindings override the style. Strip them so the style is the single source.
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
| **Koro shapes**: `Koro shape (Default / Dense / Angled)` + 6 pattern sets (Basic, Beat, Calm, Pulse, Vibration, Wave) | Graphic Elements. Used in Footer (6), Hero (39 + 3 angled), Overview, Navigation Pattern. | **Rebrand-keep the architecture, replace the art (N5).** A breakpoint-aware decorative edge with a swappable pattern is a nice primitive. The koro artwork, though, is a City of Helsinki identity element, and renaming doesn't make it yours. Quarantine until new artwork exists. Suggested name: `DecorativeEdge`. |
| Hero `Type=diagonalKoros` | Hero (5 variants) | Remove the type, or re-point it to `DecorativeEdge` once that exists. |
| `Logo-Helsinki` (×10), `Helsinki-favicon` | Icons page (local) | **Delete** after a usage check. Brand logos only. |
| `Helsinki-RU`, `Helsinki-SV` logos | Footer (orphaned instances) | **Delete.** They're already orphaned. |
| `© City of Helsinki 2023` | Footer (×6) | Replace with an `© {Owner} {Year}` text property. |
| `.Header.ActionBar.SiteTitle`: `Show logo FI / SV / RU` | Header | Replace with a single `Logo` instance-swap slot. The multilingual-logo idea is Helsinki-specific. |
| Language selector: Suomi / Svenska | Header (`.Header.LanguageSelector`, ActionBar) | **Keep the component**, since it's a generic i18n pattern. Change the sample languages to Suomi / English, or neutral placeholders. |
| CookieConsent copy: "Used by hel.fi Drupal…", "CookieHub" | CookieConsent, .CookieConsent.Selection | **Keep the component** and replace the copy with neutral sample text. |
| Finnish sample copy "Tutustu vammaispalveluihin täällä" | Step-by-step | Replace with neutral sample copy. |
| HDS colour names: "Bussi", "Musta", "Suomenlinna", "Engel", "Kupari" (Helsinki palette names) | Button page (text), Checkbox and RadioButton page frames, Overview colour scale | Rename to EDS token names. Docs-level, but it's HDS branding. |
| Orphaned `Button/Loading/{S,M,L}/Enabled/Musta` and `Checkbox/Selected/Focus/Bussi` | Defined nowhere, still instanced | Swap and delete (Phase 3.1). |
| Overview page text: "heavily based on HDS", "City of Helsinki brand", hel.fi Slack and e-mail contact, HDS 12-column grid text, `HDS Foundations` | EDS Overview, Foundation (shadow guidance), Deprecated page note | Rewrite or delete. Docs are out of scope otherwise, but these are explicit HDS claims. |
| Placeholder image fills | Placeholders | **Verify the source and rights** of the photos. Replace if they're HDS or City of Helsinki imagery. |
| **Structural HDS inheritance**: Header family (UniversalBar, ActionBar, NavigationMenu, MobileMenu), Footer, Hero, Step-by-step, CookieConsent | Later scope | Not remnants as such, but they're HDS's site-shell model. Per Q1, re-spec them from scratch when their turn comes rather than porting them. |

- [ ] Run the protocol for each row. Start with the logos (pure deletes), then the koro quarantine, then the content swaps.

---

## Phase 3: Bugs that touch v1

### 3.1 Integrity
- [ ] **Duplicate names:** two `Menu` sets (`16925:10301`, `13082:59168`) and two `.Menu item` sets (Menu page `16925:9758`, SideNavigation page `1166:26099`). Merge or rename them: `Menu` plus `SelectMenu`, and `.SideNavigation/Item`.
- [ ] **Menu `Size=XS`** (4 variants) uses orphaned `.Menu item/XS/*` (16 instances), and the check mark sits on the opposite side from S–L. **Remove XS.**
- [ ] **.Select menu** uses 12 orphaned `.Menu heading/Default/Enabled` instances. Swap them.
- [ ] **Loading spinner** (Deprecated page) is still used by FileInput, .Select menu, .Header.Login and the Overview page. **Build a v1 `Spinner`**: it's needed for Button `Loading` and Select loading anyway.
- [ ] Orphaned `Button/Loading/*/Musta`: find where it's used and swap it to the new Button + Spinner.

### 3.2 Behaviour
- [ ] **Button has no hover or pressed feedback** on Neutral Primary, Success and Danger. Enabled, Hover and Pressed share one fill token. Fix it via N2 (overlays) as part of the Q3 rebuild.
- [ ] **Button has inconsistent hover and disabled tokens.** Brand uses `Surface/NeutralHover` for hover, Neutral uses `Surface/HoverOverlay`. `Primary/Monochrome/Disabled` uses `DisabledStrong` + `Text/Primary`, while all the others use `DisabledSubtle` + `Text/Disabled`.
- [ ] **Menu has a focus ring baked in.** All 16 variants of `16925:10301` have an item with `Focus=true`.
- [ ] **IconButton covers only 1 state and 1 colour.** It needs parity with Button: the Q3 grid × 4 states.
- [ ] **.Tab has `State=Enabled` only.** Tag has no Disabled.
- [ ] **Text field `Size=L` has no Size mode.** It silently renders M tokens. M exists only in `State=Enabled`.
- [ ] **Accordion (S/M/L) and Dialog (M/S) have Size variants but no Size modes.**

### 3.3 Dead properties in v1 components
Verified with a deep scan, including nested instances.
- [ ] Button: `Icon` (instance swap; `iconStart` and `iconEnd` already cover it)
- [ ] `.Menu heading`: all 9 properties are dead (copy-pasted from Menu item). Replace with one wired `Label`.
- [ ] Link: `Swap icon` (top-level scan)

---

## Phase 4: v1 components, in coding order

For each component: **spec (Phase 0 names) → tokens (Phase 1) → Figma rebuild or normalise → readiness rubric → publish → code → Code Connect.** Use the per-component notes below during the spec step.

1. - [ ] **Button.** Q3 grid (Primary / Secondary / Supplementary × Brand / Neutral / Success / Danger), N2 states, Height model (finish L), `Start icon` / `End icon`, `Loading` (uses Spinner), delete `Icon`. A raw 16 px gap remains in the Label wrapper.
2. - [ ] **IconButton.** Same axes as Button. `Icon` swap property. `Label` property, which becomes `aria-label` in code. Add a description.
3. - [ ] **Spinner** (new). S / M / L via `Icon/Size`, colour follows `currentColor`.
4. - [ ] **Link.** Inline: no Size pattern, icon follows text size. `State` = Enabled / Hover / Visited. Delete the dead `Swap icon`. `.NavigationLink` (18 of 40 combos, sizes named Small to "Extra extra large") either becomes a Link option or moves to Later with Header and Footer.
5. - [ ] **Tag.** Height model (8/16 done). Add Disabled. `Start icon` / `End icon` (today Left/Right). Raw 4 px label padding.
6. - [ ] **StatusTag.** Status = Neutral / Info / Success / Warning / Danger (today Neutral / Success / Alert / Error). Icon mandatory for non-neutral. Only `Size=M` exists, so decide whether S is needed.
7. - [ ] **Checkbox.** Remove `Type=Done` (strikethrough is to-do app logic, not checkbox). Move it to the consuming app. Field anatomy (Label, Description, Status). Raw spacing (120).
8. - [ ] **Radio.** Move Focus out of State. Add Status. Bind the circle radius to `Radius/Full` (raw 20 today).
9. - [ ] **Toggle.** Split `Type=On | Off | On Horizontal | Off Horizontal` into `Checked` × `Label position`. Move Focus out of State. Raw padding 10, radius 16/18.
10. - [ ] **Field anatomy** (private: `.Field/Label`, `.Field/Message`). Label + required/optional indicator, Description, status message with icon. Built once and reused by every input, it replaces about 9 copies of the same thing.
11. - [ ] **TextField.** Fill the Size × State matrix (today 8/14), fix the L mode bug, add `Show label` (visually hidden), `Status`. Drop the `Tags` boolean (that's Select's job). Value text ≥ 16 px (N4).
12. - [ ] **Select + Menu.** Resolve the duplicates (3.1). Menu: S / M / L only, no baked-in focus. Replace `State=Danger hover` with `Tone=Danger`. Replace `Focus 2`. Rename the `Group` slot. Select: matrix 6/16, no description, uses `.Select menu` and Spinner. Decide one `Menu` primitive that Select, the Header dropdown and context menus all reuse.
13. - [ ] **Tabs.** Add `.Tab` states. The scroll-button gradient stops need Color bindings. Height model on Tabs (today min/max).
14. - [ ] **Notification.** Replace `Type` (5 values) × `Size=Default|M` with `Type` = Inline / Toast × `Status` = Info / Success / Warning / Danger × `Emphasis` = Subtle / Strong (Astryx tiers). Align the close button.
15. - [ ] **Tooltip.** The component today is a 24 px trigger icon with the bubble absolutely positioned. Build the **bubble** as the component, with a `Placement` property. Remove the `Hide tooltip` variant, merge "Tooltip small" in as `Size`, apply the `Shadow` style (raw today).
16. - [ ] **Dialog.** Split `Type` into `Tone` (Neutral / Danger) and `Show scroll`. Use the `Scrollbar` component instead of the hand-drawn 3.5 px handle. Give the title a text style (hardcoded IBM Plex Sans today). Size modes.
17. - [ ] **Accordion.** Size modes. `Style=Header` exists only at S (14/18). Rename `Show Focus ring` → `Focus`. Height model for the header row.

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

- **Header family:** about 60 orphaned instances (LanguageSelector, ActionBar.SiteTitle, NavigationItem, MobileMenu parts, `.NavigationLink/*`, `.Header.NavigationMenu/XL|L`), `Property 1/3/4`, `Theme=Light` variants, hardcoded fonts (LanguageSelector ×16, SiteTitle ×3, Dropdown ×1), and dead props (`Show log in`, `Show logo SV/RU`, `Show right-aligned item`). `.Header.Login.avatar` should become an `Avatar` component, and `.Header.Actionbar.Dropdown` should reuse Menu.
- **Footer:** orphaned logos, 83 hidden layers without booleans, koro dependency.
- **Hero:** 42 variants, 676 raw spacing values, 37 unstyled headings, koro dependency. Probably a template, not a component.
- **Step-by-step:** `Size=S|XL`, groups, Finnish copy. Confusing next to Stepper.
- **CookieConsent:** no description. `Show Notification (page usage only)` leaks docs into the API.
- **Inputs:**
  - **PhoneInput: 12 of 13 props dead.**
  - DateInput: 6 dead props, hardcoded font
  - PasswordInput: 3 dead props, hardcoded Rajdhani ×24
  - TextArea: 2 dead props, gap 5
  - FileInput: `Show File 2–5` dead, deprecated spinner
  - TimeInput: `Property 1`, no text props
  - NumberInput: matrix 13/24
  - SearchInput: matrix 5/8
  - SelectionGroup: `Property` → Orientation, orphaned `Checkbox/…/Bussi`, Rajdhani ×8
  - Fieldset: suspect Height binding
- **Table:** Zebra variants use 10 orphaned `.Table.Column/Dark/*`, 144 hidden cells.
- **Pagination:** dead `Show 2nd row`, gaps 60 / 1 px, radius 40/48.
- **Breadcrumb:** sizes named with px, padding 18/20, matrix 5/9.
- **Cards:** Text, Image and Section card overlap with Linkbox. Decide on one Card with slots.
- **SideNavigation:** `Theme=Light`, duplicate `.Menu item`, matrix 6/18.
- **Stepper, Highlight, Linkbox:** already the reference implementations. Only `.Step label` needs a text style.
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

1. Answer **N1–N5**.
2. **Phase 0** conventions page.
3. **Phase 1** foundations → publish.
4. **Phase 2** HDS quarantine → usage check → publish → delete.
5. **Phase 3** bugs.
6. **Phase 4**, one component at a time, in the listed order, each passing the Phase 5 rubric. Code starts at Button as soon as Button passes, and doesn't wait for all 17.
7. **Before writing any code:** a code-library PRD covering stack, styling approach, packaging, a11y testing, Code Connect and the Astryx code conventions (refs as props, rest-spreading, `onOpenChange`, `disabledMessage`).

Every Figma step is a library edit. Each one gets its own impact summary and an explicit "proceed" before anything gets written.
