# EDS Components: Figma audit & cleanup plan

**Audited:** 2026-10-31 · **File:** [EDS Components](https://www.figma.com/design/iJg1kse3qPPqQuzszoG7Qf/EDS-Components) (`iJg1kse3qPPqQuzszoG7Qf`)
**Scope:** components only: 28 component pages, ~75 component sets and standalone components, plus Graphic Elements, Placeholders and Deprecated. Docs, examples and spec frames are **out of scope**.
**Method:** read-only Plugin API scan of every variant layer (properties, bindings, styles, instances, layout) plus spot screenshots. Nothing in the file was changed.

> How to read the counts: they're per layer *across all variants*, so "98 raw spacing values" on Accordion is the same handful of values repeated in 14 variants. Treat them as a measure of scale, not a count of distinct bugs.

---

## TL;DR

1. **Colors are in good shape.** Almost everything binds to the semantic `Color` collection. Only one raw hex turned up (`.Header.Login.avatar`). No primitive bindings, no missing variables.
2. **Size-token migration is about 30 % done.** Button, IconButton, Tag, Status tag, Tabs, Menu item, Highlight, Linkbox, SearchInput and Stepper follow the pattern. Most of the rest still has raw padding and gap values, and some *look* migrated but aren't (Text field L, Accordion, Dialog).
3. **The real blocker for code is naming and variant modelling, not visuals.** Property names, boolean values, state names, size and breakpoint naming, and the semantic vocabulary (Danger, Error or Failure?) are inconsistent across components. These become your React props, so they need fixing before code, not during.
4. **There are real bugs:** orphaned instances inside live variants, components with duplicate names, a focus ring baked into every Menu variant, Button hover and pressed states that look the same as enabled, a PhoneInput where 12 of 13 props are wired to nothing, and the Loading spinner on the Deprecated page still used by 3 live components.
5. **HDS heritage.** Koro shapes, Helsinki-RU/SV logos, FI/SV/RU logo toggles, Finnish sample copy and "Musta" or "Bussi" layer names all point to the Helsinki Design System as the starting point. That matters for the code plan (see Open questions → Q1).

---

## Open questions (decide before Phase 1)

These change what gets fixed, so they come first. My recommendation is in **bold**.

- [ ] **Q1: Build from scratch or start from `hds-react` / `hds-core`?** HDS is MIT-licensed and EDS still mirrors much of its component set and structure. Your rule is to check what exists before custom-building, so this needs a 1–2 h spike before anyone writes a Button. Counterpoint: your token architecture (Size modes, Foundations layering) has diverged a lot, and retrofitting HDS's CSS might cost more than it saves. **Do the spike, but my guess is: borrow behaviour and a11y patterns (Select, DateInput, Dialog), build styling fresh on your tokens.**
- [ ] **Q2: v1 code scope.** Header, Footer, Hero, CookieConsent, Step-by-step and the Koro shapes are closer to page templates than library primitives. **Ship v1 with foundations plus about 15 core components (Button, IconButton, Link, Tag, Status tag, Checkbox, Radio, Toggle, Text field, Select, Menu, Tabs, Notification, Tooltip, Dialog, Accordion). Clean up only those in Figma first.** Everything else gets cleaned up just before it's coded. Otherwise this housekeeping turns into a month of procrastination.
- [ ] **Q3: Button colour model.** Today it's `Variant` (Primary/Secondary/Supplementary/**Success/Danger**) × `Color` (Teal/Monochrome/**Success/Danger**). Danger and Success appear on both axes, and only 8 of 20 combos exist. Options:
  - a) `Variant` = Primary | Secondary | Supplementary, `Color` = Brand | Neutral | Success | Danger (full grid, 12 combos × states)
  - b) Same as (a), but Success and Danger only for Primary (document the constraint, keep 8)
  - c) Drop `Color`, add `Tone` only where needed
  - **Recommend (b).** It matches what exists and maps to a clean `<Button variant tone>` API.
- [ ] **Q4: One semantic vocabulary.** Today the same intent goes by three names: **Danger** (Button), **Error** (Notification, Status tag, inputs) and **Failure** (`Surface/Failure` token). Likewise **Alert** for warning and **Info** vs **Neutral** (Notification vs Status tag). **Pick Info / Success / Warning / Danger** (or Error, but only one of them) and apply it to components *and* tokens.
- [ ] **Q5: Should control text scale with viewport?** Button label text style `Label/XS Medium` binds `fontSize` to `Responsive: Text/Size/BodyXS`. Control labels therefore change size with the Desktop/Tablet/Mobile mode, independently of the component's `Size`. **Recommend no: control text should follow `Size` only.** Either way, the `Label/*` styles binding to `Body*` size variables is a naming smell.
- [ ] **Q6: What is "Monochrome"?** Is it neutral on a light surface or on-dark/inverse? Today `Primary/Monochrome` uses `Surface/Inverse`. **Rename to Neutral, or Inverse if it's for dark surfaces.** "Teal" also needs a semantic name (Brand).
- [ ] **Q7: Which HDS remnants stay?** Koro shapes, Helsinki logos, FI/SV/RU logo toggles and the language selector's Suomi/English. Keep the ones that are actually yours, delete the rest.

---

## Phase 0: Conventions (write once, apply everywhere)

Decide these, put them on one page in the Figma Overview, then normalise every component against it. Each choice here becomes a code prop name.

- [ ] **Component names** use PascalCase and match the code export: `Button`, `IconButton` (today "Icon button"), `TextField` (today "Text field"), `TextArea`, `SideNavigation` (today "Side navigation"), `StepByStep`, `Tooltip`.
- [ ] **Private subcomponents** use one pattern: `.Parent/Child` or `.ParentChild`. Today four styles coexist: `.Header.ActionBar.SiteTitle`, `.Menu item`, `.Card header`, `.Dropdown.link` (lowercase).
- [ ] **Property names** use one casing and one vocabulary. Today you'll find `Show Label` / `Show label`, `AssistiveText` / `Assistive text`, `Show iconStart` (camelCase), `Show left icon` / `Show left-icon` / `Show icon`, `Placeholder` / `PlaceholderText`, and `Focus` / `Show Focus ring` / `Show focus` / `Focus 2` / `Text focus` / `Focus text`.
  - Suggested pattern: booleans `Show <thing>`, text `<Thing>`, swaps `<Thing> icon`, all sentence case.
- [ ] **Boolean variant values** are all `True | False` (or all `Yes | No`). Today there are four flavours: `True/False` (Accordion, Tag), `true/false` (CookieConsent, DateInput, Select, Multiselect.Tags), `Yes/No` (SideNav, Tooltip, NavigationLink), `On/Off` (Number of steps).
- [ ] **State model:**
  - Resting state is `Enabled` everywhere. Today SideNav menu item, .NavigationLink, ActionItem and Calendar date use `Default`.
  - Pressed state is called `Pressed` *or* `Active`, not both. Today Button says Pressed while Tag, Pagination and inputs say Active. Note that inputs use "Active" to mean *focused*, which is a third meaning.
  - Focus is always a `Focus` boolean, never a State value. Today RadioButton, ToggleButton, ActionItem, NavigationItem and Mobilemenu.Parts put Focus in State, and NavigationItem has `Focus text | Focus button` as states.
  - Error and Success on inputs are either State values (as now) or a separate `Validation` property. Pick one.
  - No hybrid states like `Danger hover` (Menu item). Use `Tone=Danger` plus `State=Hover`.
- [ ] **Breakpoint property** is `Breakpoint = XL | L | M | S | XS` (as in Stepper, the reference). Today you'll find:
  - `Size=Desktop (≥ 768 px)` (Breadcrumb)
  - `Size=XS (≥ 320)` (Footer)
  - `Size=XXL (≥ 1440)` (Header)
  - `Size=XS-M (≥ 320)` (CookieConsent)
  - `Size=XXL Desktop` (Hero)
  - `Size=Desktop (≥ 768)` (Table)
  - `Size=Desktop | Mobile` (Pagination)
  - `Size=Default | Mobile` (SideNav)
  - `Device=Desktop | Mobile` (UniversalBar)
  - `Size=S | XL` (Step-by-step)
- [ ] **No theme variants.** Remove `Theme=Light` (SideNavigation, .Header.Actionbar.Dropdown) and `Theme=Light | Dark` (.Header.Login.avatar). Light and dark come from the `Color` collection mode.
- [ ] **No layout or content mixed into Type.** Split them:
  - ToggleButton `Type=On | Off | On Horizontal | Off Horizontal` → `Checked` × `Orientation`
  - Notification `Type=Basic inline | Small inline | Large inline | Basic toast | Small toast` → `Type=Inline | Toast` × `Size`
  - Dialog `Type=…Scrollable info | Scrollable confirm` → `Type` × `Scrollable`
- [ ] **No default names in properties:** `Property 1/3/4` (.Header.MobileMenu), `Property 1` (TimeInput), `Property=Horizontal|Vertical` (SelectionGroup → `Orientation`).

---

## Phase 1: Bugs (fix first, regardless of scope)

### 1.1 Duplicate component names (blocks Code Connect and makes search ambiguous)
- [ ] Two sets called **`Menu`**: `16925:10301` (Size × Type) and `13082:59168` (Multiselect/Select/Submenu open). Merge them, or rename one (e.g. `SelectMenu`).
- [ ] Two sets called **`.Menu item`**: `16925:9758` (Menu page) and `1166:26099` (SideNavigation page). Rename the SideNav one (`.SideNavigation/Item`).

### 1.2 Orphaned instances inside live variants
These point to definitions that no longer exist. Per your skill notes they can only be fixed as overrides or by swapping.
- [ ] **Menu `Size=XS`** (4 variants) uses orphaned `.Menu item/XS/*` (16 instances). The skill rules also say XS isn't allowed. **Remove the XS size from Menu.** Side effect today: in XS the check mark sits on the left, while in S–L it's on the right.
- [ ] **Table `Row type=Zebra rows`** uses 10 orphaned `.Table.Column/Dark/*/Zebra` instances. Swap to `Table column` with `Row type=Zebra`.
- [ ] **.Select menu** uses 12 orphaned `.Menu heading/Default/Enabled`. Swap to `.Menu heading`.
- [ ] **SelectionGroup** (`Type=Checkbox, Property=Horizontal`) has an orphaned `Checkbox/Selected/Focus/Bussi`. Swap to `Checkbox`.
- [ ] **Footer `Size=M`** has orphaned `Helsinki-RU` and `Helsinki-SV` logos. Delete them (see Q7).
- [ ] **Header family** (already known): `.Header.LanguageSelector/*`, `.Header.ActionBar.SiteTitle/*`, `.Header.NavigationMenu.NavigationItem/*`, `.Header.MobileMenu/*`, `.Header.Mobilemenu.Parts/*`, `.Header.MobileMenu.Login/*`, `.NavigationLink/*` (in LanguageSelector ×16, ActionItem ×1), and `.Header.NavigationMenu/XL|L` and `.Header.UniversalBar/XL|L` in Header. About 60 orphan instances in total. Live definitions exist for most of them, so swap to the current ones.
- [ ] Orphaned `Button/Loading/{S,M,L}/Enabled/Musta` definitions still exist somewhere (they host Loading spinner instances). Find where they're used and remove them.

### 1.3 Visual and state bugs
- [ ] **Button: no hover or pressed feedback** on `Primary/Monochrome`, `Success` and `Danger`. Enabled, Hover and Pressed all use the same fill token (`Surface/Inverse`, `Surface/Success`, `Surface/Failure`). Confirmed visually: Success and Danger rows look identical. Needs hover and pressed tokens or a state overlay.
- [ ] **Button: inconsistent hover tokens.** Teal Secondary/Supplementary hover uses `Surface/NeutralHover`, Monochrome uses `Surface/HoverOverlay`. Pick one.
- [ ] **Button: inconsistent disabled state.** `Primary/Monochrome/Disabled` uses `Surface/DisabledStrong` + `Text/Primary`. All the others use `Surface/DisabledSubtle` + `Text/Disabled`.
- [ ] **Menu: focus ring baked in.** All 16 variants of `Menu` (`16925:10301`) have one `.Menu item` with `Focus=true`, so every placed Menu shows a pink focus outline. Set it to false.
- [ ] **IconButton covers only 1 state and 1 colour** (`State=Enabled`, `Color=Monochrome`). It needs Hover, Pressed, Disabled, Focus and the same Color axis as Button before it can be coded with parity.
- [ ] **.Tab has only `State=Enabled`.** Add Hover and Disabled.
- [ ] **Tag has no Disabled state.**
- [ ] **Notification `Large inline`:** the close button sits in the far top-right corner, while in `Basic inline` it's aligned to the title row (absolute-positioned). Align them.

### 1.4 Size-mode bugs (looks migrated, isn't)
- [ ] **Text field:** the `Size=L` variants (7) have **no Size mode**. Only `Size=M` sets `Size=M`, so L silently renders with M tokens. M also exists only in `State=Enabled` (8 of 14 combos).
- [ ] **Accordion:** `Size=S|M|L` but no variant sets a Size mode. All 3 sizes depend on raw values.
- [ ] **Dialog:** `Size=M|S` with no modes.
- [ ] **Notification:** `Size=Default|M`, where `M` exists only on `Small inline` and `Default` isn't a size. Remove this property in favour of the Type split (Phase 0).

### 1.5 Dead properties (defined but wired to no layer)
Verified with a deep scan including nested instances (✓) or a top-level scan (~).
- [ ] ✓ **PhoneInput: 12 of 13 properties are dead** (`Show Assistive text`, `Placeholder`, `Show Placeholder`, `InputText`, `Show InputText`, `AssistiveText`, `ErrorText`, `SuccessText`, `PhoneLabel`, `Phonenumber`, `Required`, `Focus number`). The component can't be configured. Rewire it or rebuild it.
- [ ] ✓ **.Menu heading:** all 9 properties are dead (copy-paste from Menu item). Delete them and add a `Label` text property that's actually wired.
- [ ] ✓ DateInput: `ErrorText`, `SuccessText`, `Month option`, `Year option`, `Show Select button`, `Show Close button`
- [ ] ✓ PasswordInput: `SuccessText`, `ErrorText`, `IconSwap`
- [ ] ✓ TextArea: `ErrorText`, `SuccessText`
- [ ] ✓ FileInput: `Show File 2`–`Show File 5`
- [ ] ✓ Button: `Icon` (instance swap; `iconStart` and `iconEnd` already exist)
- [ ] ~ Link: `Swap icon` · Pagination: `Show 2nd row` · SideNav `.Menu item`: `Show external link icon` · .Header.ActionBar: `Show log in` · .Header.ActionBar.SiteTitle: `Show logo SV`, `Show logo RU` · .Header.Actionbar.Dropdown: `Show right-aligned item`

### 1.6 Deprecated components still in use
- [ ] **Loading spinner** (Deprecated page) is used by **FileInput** (2), **.Select menu** (1), **.Header.Login** (1), the Overview page (2) and the orphaned Button/Loading variants. You need a non-deprecated `Spinner` (and a decision on a Button `Loading` state) before you can delete it.
- [ ] `xx_Dropdown` and `.xx_Dropdown.Option` are used only on the Deprecated page itself in this file. They're probably safe to delete, **but check consuming project files first**. Deleting a published library component breaks instances elsewhere, and recovering means restoring from version history.

---

## Phase 2: Token & style hygiene

### 2.1 Size-pattern migration status

| Status | Components |
|---|---|
| ✅ Migrated (reference) | Button, IconButton, Tag, Status tag, .Tab/Tabs, Menu `.Menu item`, Highlight, Linkbox, Stepper (Breakpoint) |
| ⚠️ Broken or partial | Text field, Notification, Accordion, Dialog (see 1.4). SearchInput and NumberInput set Size modes, but inner parts (Field padding, stepper controls) are still raw. |

Even the reference components have leftovers: Button's and Tag's inner `Label` wrapper uses a raw gap or padding (16 and 4). That's low impact, but code will copy whatever's there.
| ❌ Raw spacing | Checkbox, RadioButton, ToggleButton, SelectionGroup, TextArea, TimeInput, PhoneInput, PasswordInput, DateInput, Select, FileInput, Fieldset, Tooltip, Tooltip small, Pagination, Breadcrumb, Text card, Image card, Section card, Table family, SideNavigation `.Menu item`, Step-by-step, CookieConsent, Header family, Footer, Hero |

- [ ] Migrate the ❌ components in v1 scope (Q2) to `Component/*` or `Container/*` + `Icon/*` with explicit Size modes.
- [ ] Breakpoint components (Breadcrumb, Footer, Header, Hero, Table, Pagination, SideNav, Step-by-step, CookieConsent): rename to `Breakpoint` + Responsive modes + `Layout/*` spacing.

### 2.2 Off-scale raw values (snap to the scale or flag)
Scale: 0, 2, 4, 8, 12, 16, 24, 32, 40, 48, 64, 80, 96, 120.
- [ ] **10:** ToggleButton padding, `.Menu item` Label gap, .Header.MobileMenu, Mobilemenu.Parts, MobileMenu.Login
- [ ] **5:** TextArea gap · **15:** .Select menu padding-right · **18 / 20:** Breadcrumb padding · **60** and **1:** Pagination mobile gaps · **66:** LanguageSelector padding-right
- [ ] Negative gaps (-1 in Menu/MobileMenu, -64 in Hero) stay raw per your rules. Just confirm they're intentional.

### 2.3 Radius
- [ ] Pill and circle shapes use raw numbers: RadioButton 20, ToggleButton 16/18, Pagination number 40/48, .Step 40, Scrollbar 100, scrollbar handles 3.5 (Dialog, SearchModal). Bind them to `Radius/Full` (or `Radius/4` for the handle).

### 2.4 Typography
- [ ] **Text with no text style (hardcoded font).** These won't follow the `Brand` font switch (Neon/Timeless):
  - Hero heading ×37 (IBM Plex Sans 64)
  - PasswordInput ×24 (Rajdhani 18)
  - LanguageSelector header ×16
  - Dialog title ×10 (IBM Plex Sans SemiBold 18)
  - SelectionGroup ×8 (Rajdhani)
  - DateInput ×6
  - Login.avatar ×6
  - .Step label ×4 (IBM Plex Sans Condensed)
  - .NavigationLink XXL ×3
  - SiteTitle hover ×3
  - Actionbar.Dropdown subheading ×1
- [ ] **Redundant direct bindings.** Text layers carry the style's `fontFamily` and `fontSize` variables *as direct node bindings* on top of the text style. Button's label is one example: style `Label/XS Medium` plus node-bound `Font/UI` and `Text/Size/BodyXS`. The pattern looks systemic: Brand and Responsive binding counts equal the number of text layers on most components. A direct binding overrides the style, so a future style change won't propagate. Strip them so the style is the single source.
- [ ] Image card meta rows (Language, Theme, Location, Time period) use mixed text styles in one layer. Split them or pick one style.

### 2.5 Effects
- [ ] Tooltip `Content` uses a raw shadow (×24). Apply `Shadow S` or `Shadow M`.
- [ ] Tabs scroll-button uses a gradient fill. Check that the gradient stops are bound to Color variables.

---

## Phase 3: Structure & API clean-up per component

Only the items that change the code API or cause real problems. Layer naming is in Phase 4.

**Actions**
- [ ] **Button:** resolve Q3. Rename `Teal`/`Monochrome` (Q6). Decide on a `Loading` state. Delete `Icon`.
- [ ] **IconButton:** reach parity with Button (1.3). Add a description.
- [ ] **Link vs .NavigationLink:** two link components with different size scales (S/M/L vs Small…Extra extra large) and different states (Unvisited/Visited/Hover vs Default/Hover). Make `.NavigationLink` a private variant of Link, or document why it's separate. Also 18 of 40 combos.
- [ ] **Tag:** add Disabled. Use State vocabulary per Phase 0.

**Selection controls**
- [ ] **Checkbox:** `Type=Done` (strikethrough) is a to-do-app feature, not a checkbox state. Move it to a separate pattern or the consuming app. Error is a boolean here but a State value on inputs, so align them.
- [ ] **RadioButton:** move Focus out of State. Add Error to match Checkbox.
- [ ] **ToggleButton:** split Type (Phase 0). Move Focus out of State.
- [ ] **SelectionGroup:** rename `Property` → `Orientation`. Swap the orphan (1.2). Hidden Checkbox and Radio rows have no booleans, so use a slot.

**Inputs**
- [ ] **Text field:** fill the M/L × State matrix (1.4). Add `Show label`, which every other input has. Reconsider the `Tags` boolean, since a multiselect inside Text field is really Select's job.
- [ ] **Shared input anatomy:** Label row, RequiredIndicator, Field, Assistive text and validation message are rebuilt separately in 9 input components. Consider private `.Field/Label` and `.Field/Message` subcomponents. This maps 1:1 to a shared `<Field>` wrapper in code and kills most of the naming drift.
- [ ] **TimeInput:** rename `Property 1`. Add text properties (20 text layers without them).
- [ ] **PhoneInput:** rewire or rebuild (1.5).
- [ ] **Select:** 6 of 16 combos. Add a description. Decide the relationship to `Menu` (13082:59168) and `.Select menu`.
- [ ] **NumberInput** (13/24) and **SearchInput** (5/8): fill the matrix or document the gaps.

**Overlays & feedback**
- [ ] **Menu:** fix the duplicates (1.1), remove XS (1.2), turn off baked-in focus (1.3). Replace `.Menu item` `State=Danger hover` and `Focus 2` per Phase 0. Rename the `Group` slot.
- [ ] **Tooltip / Tooltip small:** the component is the 24×24 trigger icon with the bubble absolute-positioned off it. For code you want a **bubble component** (Tooltip) separate from the trigger. `Hide tooltip=Yes|No` is a demo state, not a variant. Merge the small one in as `Size`.
- [ ] **Notification:** split Type × Size (Phase 0). Align the close button (1.3).
- [ ] **Dialog:** split out `Scrollable`. Use the `Scrollbar` component instead of the hand-drawn handle. The Info type has a hidden Button with no boolean. Add Size modes.

**Structure**
- [ ] **Accordion:** `Style=Header` exists only at S (14 of 18 combos). Rename `Show Focus ring` → `Focus`. Add Size modes.
- [ ] **Tabs / .Tab:** add states (1.3).
- [ ] **Table:** fix Zebra (1.2). `Table column` is public but not dot-prefixed; decide. Use slots instead of 144 hidden cells.
- [ ] **Pagination:** delete the dead prop. Fix the mobile gap values. `.Pagination number` has no `Disabled + Selected` (fine, but document it).
- [ ] **Card:** Text card, Image card, Section card and Linkbox overlap. Decide on one `Card` with slots vs separate components *before* coding. Section card and `.Card header` have no description.

**Site patterns (only if in v1 scope)**
- [ ] **Header family:** orphans (1.2), Property 1/3/4, Theme variants. `.Header.Login.avatar` → a real `Avatar` component. `.Header.Actionbar.Dropdown` + `.Dropdown.link` → reuse `Menu`.
- [ ] **Footer:** orphan logos. 83 hidden layers without booleans.
- [ ] **Hero:** 7 Types × 6 sizes = 42 variants with 676 raw spacing values and 37 unstyled headings. Probably a template, not a component (Q2).
- [ ] **Step-by-step vs Stepper:** the names are confusingly close. Step-by-step uses `Size=S|XL` (skipping M/L), group layers and HDS Finnish sample copy.
- [ ] **CookieConsent:** no description. The `Show Notification (page usage only)` prop leaks doc concerns into the component.

---

## Phase 4: Housekeeping (low risk, do alongside)

- [ ] **Hidden layers with no boolean:** Table column 144, Footer 83, Linkbox 36, SideNav .Main level 36 / .Sub level 27, Tooltip 24, Fieldset 18, Accordion 16, and others. Some are intentional (manual toggles for designers), but many should be booleans or slots.
- [ ] **Default layer names:** `Text` frames (Hero ×42, Linkbox, Highlight, Card), `Ellipse 1` (Step-by-step), `Frame 11` (Calendar), `Frame 1` (Menu), `star` (ActionItem), `Ellipse 3` (Login.avatar).
- [ ] **Groups** inside components (Step-by-step `phase-number`) → frames.
- [ ] **Text layers without text properties** where users will obviously edit them: RequiredIndicator across inputs (fine to keep as `*`), TimeInput, CookieConsent body copy, Calendar weekday labels (fine).
- [ ] **Missing descriptions** (these feed Dev Mode and Code Connect): IconButton, Select, both Menus, `.Menu*`, Tooltip small, CookieConsent, Step-by-step, Section card, Calendar, Year browser, SearchModal, Scrollbar, `.Pagination number`, Table subcomponents.
- [ ] **HDS leftovers** (Q7): Koro shapes, Helsinki logos, `Show logo FI/SV/RU`, Finnish sample copy ("Tutustu vammaispalveluihin täällä"), "Musta" and "Bussi".
- [ ] **Deprecated page:** purge after 1.6.

---

## Known-intentional patterns (not bugs)

- **Absolute-positioned focus rings** on almost every interactive component. A consistent pattern, fine. In code it's `:focus-visible`, so the Figma `Focus` boolean is documentation only.
- **Slots** (Section card Body, Card header Actions, Table columns, Tabs, Menu Items, Sub level). Good: they map to `children` or composition in code.
- **Negative gaps and 1 px border compensation:** keep raw per the snapping rule.

---

## Suggested execution order

1. **Answer Q1–Q7.** These are short decisions. Q1 is a 1–2 h spike.
2. **Phase 0 conventions page** in Figma (one frame on the Overview page).
3. **Phase 1 bugs** across the whole file (~1 day). They're cheap, and leaving them poisons consumer files.
4. **Then per component, in the order you'll code them:** Phase 0 rename → Phase 2 tokens → Phase 3 API → publish → build in code → Code Connect.
5. Phase 4 runs alongside and never blocks code.

Every Figma edit in this list is a library edit. Per the EDS rules, each one gets its own impact summary and an explicit "proceed" before anything gets written.
