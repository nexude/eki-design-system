---
name: "eki-design-system"
description: "Eki Design System (EDS): Eki's personal Figma libraries and code repo. Use for any design, mockup or UI work in Eki's personal projects, and for questions about EDS components, icons or tokens."
---

# Eki Design System (EDS)

## Status
EDS is a work in progress: not fully consistent, and improvement proposals are welcome.
- When you hit an inconsistency (naming, spacing, variants, structure), flag it. Don't silently pick one side or copy it into new work.
- Proposing improvements is part of the job, not overstepping.
- A cleanup is in progress. The rules in this skill are the decided target, and many components don't follow them yet. Don't treat an existing component as an example until you've checked it against these rules. Flag the gaps you find.
- Which components are migrated is tracked in the code repo at `docs/figma-component-audit.md` (plan, decisions and per-component checklists), not in this skill. Read it before changing a component, if the session has repo access. If it doesn't, inspect the component itself.

## Scope
EDS lives in Figma. A code repo exists (`nexude/eki-design-system`), but there are no components in code yet. The code library will be built fresh: the first step is a code PRD. Don't assume a code equivalent exists for any component until the repo has it.

## Origins
EDS started from the Helsinki Design System (HDS). EDS is disengaging from HDS completely, and the code library is not based on HDS.
- Never add HDS assets, copy, color names or patterns, and never reference HDS as a source.
- HDS remnants (Koro shapes, Helsinki logos, City of Helsinki copy, Finnish HDS sample copy, HDS color names like "Bussi" or "Musta") are being removed. If you find one, flag it. Don't reuse it.
- Pattern reference for new conventions: Meta's Astryx (docs at astryx.atmeta.com). Borrow where it fits EDS. Don't copy wholesale. Known deliberate differences: EDS says Danger, not error, and EDS state layers use the label colour, not a mode-based black or white.

## Conventions
The `Conventions` page in EDS Components (after EDS Overview) is the rulebook: naming, shared properties, colour, interaction states, sizing, input anatomy and lifecycle. Check new or changed components against it. Its source text lives in the code repo at `docs/conventions.md`; keep both in sync when either changes (a library edit, so it needs "proceed").
- Documentation frames are 1440 px wide.
- Component lifecycle uses the existing `.Status labels`: Draft / Beta / Stable / Deprecated. The first line of a component description is `Status: <status>`.
- Text styles: `Label/*` styles are UPPERCASE (buttons, tags, tabs); `UI/*` styles are the same sizes in sentence case. They are not duplicates.

## Source of truth
The Figma libraries below are canonical. Eki maintains them.

| Library | Published as | URL | File key |
|---|---|---|---|
| EDS Foundations (variables) | EDS Foundations | https://www.figma.com/design/gkmwNoERrsL3z1OEGu7mY6/EDS-Foundations | gkmwNoERrsL3z1OEGu7mY6 |
| EDS (main: components, styles) | EDS Components | https://www.figma.com/design/iJg1kse3qPPqQuzszoG7Qf/Eki-Design-System | iJg1kse3qPPqQuzszoG7Qf |
| EDS Icons | EDS Icons | https://www.figma.com/design/Xn63fyX82s9iLM0vKOFLiG/EDS-Icons | Xn63fyX82s9iLM0vKOFLiG |

- Dependency direction: Foundations is the bottom layer and depends on nothing. EDS and EDS Icons consume Foundations (including all colors). EDS consumes EDS Icons. EDS Icons must not use anything from EDS.
- The old library (also called "Eki Design System") has been cleaned out of the EDS file and removed from its libraries. Never use it or add it back.
- Query the libraries live through the Figma connector (search_design_system, get_libraries, get_metadata, get_variable_defs) before designing. Don't rely on memory of what exists.
- Look for an existing component or icon before creating anything.
- Every icon in EDS components and docs must be an instance from the EDS Icons library. Never use local icon copies or icons from other libraries.
- Variables must not alias anything outside these libraries.

## Editing rules (hard)
- READ the library files freely.
- WRITE to a library file (components, variables, styles, icons, pages, frames, layer structure, names, annotations) only after Eki explicitly says "proceed" for that specific change.
- Before any edit, show: what changes, which components and instances are affected, and what can't be undone.
- An approval covers one change. It doesn't carry over to later edits.
- Project files that consume EDS are not library files. Normal rules apply there.
- Load the figma-use skill before any use_figma call.
- New or renamed library components and variables only become usable in another file after Eki publishes that library (and, for a new library, enables it in the consuming file). Ask for this before continuing.
- Variables can't be moved between files, only recreated: create in the target, rebind consumers, audit that nothing references the old ones, then delete.
- Deleting a published component: move it to a quarantine page first (this keeps its key, so instances stay linked), check usage in consumer files, publish, and only then delete.

## Figma API pitfalls (learned the hard way)
- Cloning a variant drops its layers' `componentPropertyReferences` (text, boolean, instance-swap links). After cloning, copy the references from the source variant matched by **type + name** (never by index: a `Label` frame and its `Label` text share a name and shift the order) and verify against the source.
- A component boolean can only show or hide a layer, not change a stroke width or side. For toggleable borders, use thin layers (e.g. `Divider`) linked to the boolean.
- Sizing set on a **hidden** auto-layout child (e.g. Fill) doesn't stick. Show it, set the sizing, hide it again. Moving hidden layers between frames can also turn them absolute: check `layoutPositioning`.
- An instance doesn't expose its hidden children (`findOne` returns null). Read their state from `componentProperties`.
- Component descriptions are stored as rich text: `<`, `>` and quotes get HTML-escaped, and again on every rewrite (`&amp;lt;`). Write code notes in descriptions without angle brackets.
- **An instance can report no child layers through the API while it's perfectly fine** (its layers aren't loaded yet). Judge by size against the main component, not by `children.length`. After restructuring a component, look for instances whose **size** is off (an old size override can squeeze them) and fix those: `resetOverrides()` + restoring `componentProperties` re-syncs them but drops all their other overrides, so record those first and use it only where needed.
- **Icon colour overrides only cover the default icon's vectors.** A component colours its icon by overriding each vector of the default icon; after a swap, vectors beyond that count keep the icon's own `Graphic/Primary`. Use a default icon with several vectors (IconButton, IconTag and Tag's start / end icons use `dots-vertical`, 3), not `check` (1).
- Inside an instance's slot, `node.parent.children` returns different JS objects from the ones you hold, so `indexOf` gives −1. Compare by `id`, or read the slot by ID and work by position.
- `getInstancesAsync` only finds instances on **loaded** pages. Load every page (`page.loadAsync()`) before counting or fixing instances, or the survey misses whole pages.
- When converting a component in place, check its old height first: a component that grows (e.g. 24 → 40 px rows) resizes every instance and every parent that hugs it.
- Swapping an instance invalidates handles to its old nested layers. Collect top-level instances first and swap those only.
- **A `use_figma` script that throws is rolled back as a whole**, including the edits made before the error. Keep fixes and fragile reads in separate calls, and read back after writing.
- New nodes (review frames, test instances) are created on the **current page**, not next to the component. `setCurrentPageAsync` to the target page first.
- After `swapComponent`, don't set vertical sizing to Hug on a height-bound component: it overrides the `Component/Height` binding and the instance collapses to its content.
- Assigning a variable-bound paint resets its opacity to 1. To get a tint (e.g. 8 %), assign the paint, then copy `fills`, set `opacity`, and assign again.
- A screenshot of a whole component set can render with mixed modes (transparent variants vanish, fills look dark). Review through instances in a frame with an explicit Color mode.
- Hidden instances have no child layers until shown. To bind or recolor layers inside a hidden icon slot, set it visible, edit, then restore `visible`. Verify on the component, not only on test instances (test instances can mask the problem).
- Bind every vector in an icon instance, not only the ones with a visible stroke.
- When swapping instances, skip nested instances that only inherit from an editable local definition (fix the definition instead). Swap nested ones whose definition is remote or orphaned, as overrides.
- Some EDS private subcomponents (e.g. `.Header.NavigationMenu.NavigationItem`, `.Header.LanguageSelector`, `.Menu item/XS/*`, `.Table.Column/Dark/*`, `.Menu heading/Default/Enabled`) are orphaned: their definitions no longer exist on any page. Their instances can only be changed as overrides, or swapped to a live component.
- Text layers can't take min/max-height bindings. To cap a text layer's height, wrap it in an auto-layout frame and bind the wrapper. If the text carried a boolean visibility link, move that link to the wrapper.
- A wrapper set to FILL inside a parent that hugs (e.g. a tab in a Hug-width set) collapses and truncates its text. Wrappers around labels should hug; let the parent's alignment center them.
- Screenshots render without the page's color mode, so light-on-dark text can look missing. Check fills before calling it a regression.
- After a library publish, a consuming file can keep pointing at an older copy of a component until Eki accepts the update. `importComponentByKeyAsync` always returns the latest published version, so it's the safe swap target. Instances whose old key no longer exists in the library (e.g. pre-rename icons) need an explicit swap to the current component.
- The same library variable collection can show up under different local IDs in one file (stale vs fresh import). Match explicit modes by collection key, not by ID.
- Moving a variant out of its set keeps its component key, so instances stay linked.
- Rebinding at scale: walk every node in every context (top level, local instances, remote-instance sublayers as overrides, mixed-fill text via `setRangeFills`, effects, explicit modes) and match old variables by collection key, since library copies carry their own local IDs. Rewriting an instance's paint regenerates its sublayers and makes node handles from an earlier `findAll` stale (writes silently no-op). Loop the pass until a round fixes 0, then verify in a separate read-only call.
- Variant option order can't be changed through the API (reordering layers or renaming values keeps the old order). Ask Eki to drag the options in the Properties panel.
- A text layer with a text style reports the style's variable bindings (`fontFamily`, `fontSize`) in its own `boundVariables`. That isn't a direct override; don't strip or "fix" it.
- Renaming a variable keeps its ID, so every binding survives a rename. Update its code syntax in the same pass.
- A frame or component with a **locked aspect ratio** can't keep both width and height bound to variables: binding one silently drops the other. Unlock it first (`unlockAspectRatio()`), then bind both.
- The same library variable can be imported under several local IDs. Compare bindings by variable **key**, not ID.
- **Text bound to a component text property shares its formatting across variants.** Writing a text style, underline or range formatting to one bound label pushes it to every label bound to that property. Re-linking (`componentPropertyReferences = { characters }`) resets range-level formatting. To give variants different styles: unlink them, set each style, reset the property default to plain text, then re-link. Put formatting that must survive (e.g. a link underline) in the text style itself (`UI/S|M Medium Underline`). The same goes for strikethrough: `Body/S Regular Strikethrough` exists for the Checkbox To-do label.

- `figma.saveVersionHistoryAsync` isn't supported through the MCP. Ask Eki to name a version before library edits, or note that autosave history is the fallback.
- A **hidden** layer reports `layoutSizingHorizontal: FIXED` in the main component even after setting Fill; instances that show it do fill (check `layoutGrow` or test on an instance).
- Switching an instance to a variant whose nested instance is a different node (e.g. the TextField Message at M vs L) drops that nested instance's overrides, and switching back doesn't restore them. Read the override first and reapply it.

- Binding an **instance's** width / height to a Size token resolves in the instance's own explicit Size mode (an IconButton S makes `Component/Height` = 24), not the parent's. Use fixed sizes or the parent mode.
- **Slots:** `set.addComponentProperty(name, 'SLOT', '', { preferredValues, description })`, then link a direct child frame with `componentPropertyReferences = { slotContentId }`; in instances, find the slot via `findAllWithCriteria({ types: ['SLOT'] })`, remove / append children (re-find appended nodes through `slot.children`).
- A nested instance's `layoutPositioning` can't be overridden ("stack-positioning"); `swapComponent` keeps the existing positioning, so don't set it after a swap.
- Cloning a **whole component set** keeps every property link and gives new keys: the fastest way to start a sibling component (TextArea, SearchInput… were cloned from TextField). Cloning single **variants** drops the links (see above).
- A text layer whose name was never set follows its text: changing a text property's default can rename the layer (e.g. `Placeholder` → "Search"). Set layer names explicitly after changing defaults.
- The **default variant** is the top-left one on the canvas, not the first child. Re-grid a set after cloning or reordering so the default lands top-left.
- A frame moved out of a horizontal wrapper can keep **Fill** height; in a hugging vertical parent that pins the parent at its old height. Set moved children to Hug.
- Cloning a frame that contains a component set clones the set too (a new duplicate set); remove it from the clone straight away.

- **Replacing a main component's slot contents wipes instance overrides** on those slot layers (labels, selection). Before touching a main's default slot children, record each live instance's slot content and rebuild it afterwards.
- **One-line truncation on a text layer:** set `layoutSizingHorizontal='FILL'`, then `textAutoResize='HEIGHT'`, then `textTruncation='ENDING'`, then `maxLines=1`, in that order. Setting truncation on an auto-width text flips it to a fixed `TRUNCATE` box. A text with `layoutAlign='STRETCH'` refuses `WIDTH_AND_HEIGHT` until it's set to `INHERIT`.
- **Gradient stops bound to colour variables become opaque** (the variable's alpha wins). For a tokenised fade, put a token-filled rectangle under an alpha-gradient mask (`isMask`, `maskType='ALPHA'`).
- The EDS text styles bind `Font/UI` and `Text/Size/*`, so every styled text reports `fontFamily` / `fontSize` bound variables. That's not a raw binding.

- **Before converting a heavily used set in place, record every live instance's state** (variant, text properties, booleans, width) in shared plugin data (`setSharedPluginData`; `setPluginData` isn't available), restructure, then re-apply. This is how Notification's 178 instances moved to a new variant model with 0 failures.

- **Cloning a variant turns its SLOT back into a FRAME.** Re-bind it on the clone: `frame.componentPropertyReferences = {slotContentId: key}` (it becomes a SLOT again).
- **Component sets inside auto layout** can get `layoutSizingHorizontal = FILL` and clip their variants. Set FIXED, then resize the set to its children's bounds.
## Tokens
Variables live in four layers:

1. **Primitives** (Foundations `Primitives`):
   - `Space/0, 2, 4, 8, 12, 16, 24, 32, 40, 48, 56, 64, 80, 96, 120`
   - `Radius/0, 4, 8, 16, Full`
   - The color palette `Color/*`: 79 variables in the ramps `NeutralTeal`, `BrandTeal`, `BrandRose`, `Monochrome`, `StatusRed`, `StatusYellow` and `StatusGreen` (code syntax e.g. `var(--color-brand-teal-50)`).
   - Color primitives are hidden from publishing and have no scopes: they exist only as alias targets for the semantic `Color` collection. Never bind components directly to primitives.
2. **Responsive** (in Foundations since 2026-11-09; modes Desktop / Tablet / Mobile):
   - `Layout/*`: layout-level spacing that changes with the viewport (aliases Foundations `Space/*`)
   - `Text/Size/*` for typography, and `Radius/*`
   - Used by breakpoint-driven components (Header, Footer, Hero, Stepper and so on), and by all text styles.
   - Text sizes shrink or stay equal from Desktop to Mobile (e.g. BodyXS 14 / 12 / 12, BodyXXS 12 / 10 / 10).
   - **Don't change Responsive values without Eki's say-so.**
3. **Size** (in Foundations; modes M / S / L, with M first (XL removed 2026-11-11) because the first mode is the default), shared by all components:

   | Variable | S | M | L |
   |---|---|---|---|
   | `Component/Height` | 24 | 40 | 56 |
   | `Component/Padding-X` | 4 | 8 | 16 |
   | `Component/Padding-Y` (density, see below) | 4 | 8 | 12 |
   | `Component/Gap` | 4 | 8 | 12 |
   | `Component/Radius` | 0 | 0 | 0 |
   | `Icon/Size` | 16 | 24 | 32 |
   | `Icon/Stroke` | 1 | 1 | 2 |

   `Component/Stroke` (border width of inputs and outlined controls such as Secondary buttons, S 1 · M 1 · L 2) has the same values as `Icon/Stroke`, but it's a separate variable, not an alias, so the two can diverge. `Component/Stroke-Selected` (S 2 · M 2 · L 4) is double `Component/Stroke`: the border of an active input, the selected radio ring, the tab indicator and the selectable card ring. Every Size token and the `Space/*` / `Radius/*` primitives have code syntax (`var(--component-height)`, `var(--space-16)` …).
4. **Color** (in Foundations; modes Light / Dark): 66 semantic colors that alias `Color/*` primitives.
   - Groups: `Surface/*`, `Text/*`, `Graphic/*` (icon and illustration color), `Border/*`, `Persistent/*` (mode-independent, including shadow colors), `Graph/Diverging/*`.
   - Light-mode `Surface/Brand` and `Surface/Success` are step /30 (darkened 2026-10-31 so state layers keep ≥ 4.5:1). `Surface/BrandHover` / `BrandActive` moved to /20 and /10 and are being retired.
   - The Color collection also holds `Opacity/Hover` and `Opacity/Pressed` (number variables).
   - Every color has code syntax in the form `var(--color-<group>-<name>)`.
   - Bind all component and docs colors to this collection. Switch Light/Dark by setting an explicit mode on the `Color` collection.
   - The old EDS-local `Modes` and `Primitives` collections were deleted on 2026-10-25. Anything still bound to them gets rebound to this collection. The old → new name map is in the audit doc.
5. **Motion** (in Foundations since 2026-11-10; modes Default / Reduced): `Duration/*`, `Distance/Nudge`, `Scale/Enter`, `Easing/*`. Code-facing: no scopes, nothing in Figma binds to them. See Interaction › Motion below.

**Breakpoints** (2026-11-09): Phone ≥ 0 (design at 360), Tablet ≥ 600, Laptop ≥ 1024, Wide ≥ 2400. Grid styles in Foundations with the same names; Responsive modes Mobile / Tablet / Desktop / Desktop. The `Legacy/*` grids (320–1248) are for Hero only.

**Typography and effects live in Foundations** (moved 2026-11-09):
- `Responsive` and `Brand` are Foundations collections. `Brand` holds the fonts (modes Instrument / Timeless).
- All 58 text styles, Shadow S / M / L and the 5 layout grids are Foundations styles. EDS Components has no local styles or variables left.
- Code syntax: `--text-size-*`, `--layout-*`, `--font-*`, `--brand-radius-*`.
- Shadows are two layers bound to `Shadow/Ambient` + `Shadow/Key` (per-mode Light / Dark).

## Vocabulary (use these names everywhere)
- **Status / tone:** Info, Success, Warning, Danger (plus Neutral and Brand as non-status tones). Never Error, Failure, Alert or Critical.
  - The danger color tokens are `Surface/Danger`, `Surface/DangerSubtle`, `Text/Danger`, `Graphic/Danger` and `Border/Danger` (renamed from `*/Failure` on 2026-10-31).
  - **Info has no tokens of its own. It uses NeutralTeal:** `Surface/Foreground` (fill), `Graphic/Secondary` (accent and icon), `Text/Primary` (text). Info and Neutral share a fill; the icon tells them apart.
- **BrandTeal is for interactive things** (clickable, selected, current). Status, info, decoration and structure use NeutralTeal or status tokens. Flag non-interactive Brand usage rather than copying it.
- **Button / IconButton:** `Variant` = Primary / Secondary / Tertiary, × `Color` = Brand / Neutral / Success / Danger. IconButton has a hidden `Label` text property that holds its accessible name (`aria-label` in code). Always fill it in when you place one.
- **State:** Enabled / Hover / Pressed / Disabled. Never "Default" or "Active" for these.
- **Focus** is a boolean property, never a State value. One ring style, bound to `Border/Focus`.
- **Input validation:** `Invalid` False / True (variant: red border + Danger message) and a `Success` boolean (success message only). Code: `isInvalid` + `errorMessage`, `successMessage`. SelectionGroup: an `Invalid` boolean.
- **Breakpoint-driven components:** a `Breakpoint` property = Phone / Tablet / Laptop / Wide (from 0 / 600 / 1024 / 2400 px). Never "Size" with px labels, "Device" or "Desktop/Mobile".
- **Icons in components:** `Start icon` / `End icon`, never left/right.
- **Property naming:** sentence case. Booleans are `Show <thing>`. Descriptive text is `Description` (not AssistiveText or its variants). Input text is `Value`.
- **Boolean variant values:** `True` / `False`.
- **Theme is never a variant.** Light and dark come from the Color mode.
- No default property names (`Property 1`).
- **Old names still found in components** (use the new name, flag the old one): Teal → Brand, Monochrome → Neutral, Supplementary → Tertiary, Alert → Warning, Error / Failure → Danger, AssistiveText → Description, InputText → Value, `iconStart` / `Left icon` → `Start icon`.

## Interaction states
- **The hover rule:** hover moves the changing part towards the content colour, with two targets only: a **tint** (state layer) on anything with a fill or an area, checked and selected controls included, and a **border** change on outlined entry controls at rest. In code, hover styles sit inside `@media (hover: hover)`; pressed applies to every pointer.
- **Controls (buttons, IconButton, Link tags, menu items, tabs, accordion headers and so on): hover and pressed are a state layer**, not a different colour. It's a layer over the control whose fill is the **`Graphic/*` counterpart of the control's label colour** (the same variable as its icon; `Graphic/*` has a wider scope than `Text/*`) and whose layer opacity is bound to `Opacity/Hover` / `Opacity/Pressed`. It works on every tone and on inverse fills, and stacks on top of Selected. `Opacity/Hover` (8) and `Opacity/Pressed` (12) live in the Foundations Color collection (number variables, scope Opacity; layer opacity takes percent values).
- **Border model: text fields, Select, and unselected tags.** No state layer. Rest `Border/Input` → hover `Border/Strong` (both on `Component/Stroke`) → active (editing) = **no fill** + `Border/Contrast` on `Component/Stroke-Selected` (2 px at S / M, 4 px at L). Drawn inside, for mouse and keyboard. **Selected tags are filled** (Eki, 2026-11-14): `Surface/Inverse`, **Bold** `Text/Inverse` label, no border; hover = a `Graphic/Inverse` state layer; disabled `Surface/DisabledSubtle` + `Text/Disabled`. Danger and Success fields also take the neutral active border; the status message and icon carry the meaning. Danger fields keep `Border/Danger` on hover (no change). **Keyboard focus adds the `Border/Focus` ring** on top (inputs too, keyboard only: code tracks input modality, because `:focus-visible` matches text inputs on mouse click). Tag, IconTag and every input have it (code: `data-modality`, from 0.7.0).
- **Tag:** `Variant` Informative (static, `Surface/Raised`, `Text/Secondary`) / Link (`Border/Brand` outline + `Graphic/Brand` state layer) / Selectable (unselected: the border model above; selected: filled `Surface/Inverse`, Bold label), `Selected`, `Status` None / Success / Warning / Danger (Informative only: `Surface/{Status}Subtle`, `Text/{Status}`, a fixed, always-visible status icon). Square, uppercase. There is no separate status tag (`Status tag` is deprecated). `Variant=Removable` = the Informative look + a separate Tertiary IconButton `x` ("Remove <label>"). Selectable tags have `Show start border` (default on) for joined groups; in code they reserve their Bold selected width (Conventions §4). Don't put Neutral Secondary buttons next to tags: their outline reads as a selected tag. Code: `Tag`, `IconTag` and `Choice` in `@nexude/eds` from 0.4.0 (`docs/plans/code-tag-v1.md`).
- **IconTag** (2026-11-15, Tag page): Tag's variants minus Removable, as a `Component/Height` square with one `Icon` (default `dots-vertical`, like IconButton) and a hidden `Label` (the accessible name). Status variants show their fixed status icon. Use it for icon-only toggles and view modes (a `Choice` of IconTags).
- **Checkbox and RadioButton:** a fixed 24 px box / circle; rows 40 px (M) / 24 px (S). A box without a visible label (tables, menu items, cookie toggles) is S. Checkbox `Format`: Short (uppercase, hugs, S / M) / Long (sentence-case `Body/S`, wraps, 320 px, M only); RadioButton has no Format (options are always short). Selection is neutral: checked checkbox `Surface/Inverse` + white check, selected radio 2 px `Border/Contrast` ring + `Surface/Inverse` dot. **Hover:** unchecked = `Border/Strong`; checked / selected = the rest look plus a state layer (checkbox box `Graphic/Inverse`, radio circle and switch track `Graphic/Primary`). `Surface/SelectedHover` is retired. No error message on either (errors live on SelectionGroup or the form); `Required` only on a standalone Checkbox. Flat anatomy: the root is the row (indicator + Text). `Checked` (not `Selected`) is the property; Checkbox also has `Format=To-do`, a markdown-style task item (wrapping `Body/S` label, struck through in `Text/Secondary` when checked; M only) for notes and task lists, not forms. Gap: `Component/Gap` at M, the `Space/8` primitive at S.
- **Switch** (renamed from Toggle 2026-11-12): applies immediately (submitted forms use Checkbox). Label above only; sharp track M 80 × 40 / S 48 × 24 with a half-width thumb. Off: thumb at the start with `x`, Raised track and thumb, `Border/Input`. On: thumb at the end, Raised with a `check` (`Graphic/Primary`), the half it left filled `Surface/Inverse`, `Border/Contrast`; the fill never carries the check, so it can't be mistaken for a checked checkbox. Hover off `Border/Strong`, hover on a `Graphic/Primary` state layer on the track. No description, required or error. Code: `Switch`, `role="switch"`.
- **TextField and the input anatomy:** `Size` M / L × `State` Enabled / Hover / Editing / Disabled × `Invalid` False / True (14 variants), plus a `Success` boolean. Layers Label (`Text label` + `RequiredIndicator`) › Field (`Focus`, `Placeholder`, `Value`) › Message › Description, built into each input (no nested `.Field/*` parts: Eki dropped them). Label `Label/S` / `Label/M Medium`, value `UI/M` / `UI/L`, description `UI/S` / `UI/M` in `Text/Secondary`, gaps `Space/4`, field padding `Space/12` (M) / `Component/Padding-X` (L). The status message is a Notification Inline with title and dismiss off (exposed; edit its text there). Properties `Label`, `Show label`, `Required` (default false), `Placeholder`, `Show placeholder`, `Value`, `Show value`, `Description`, `Show description`, `Focus`. **No Read-only:** show fixed values as text. Every input now uses this anatomy (Conventions §6 has the per-input table): TextArea (120 / 160 px field, optional counter), SearchInput (no Status, label off, clear button), PasswordInput (exposed show / hide button), NumberInput (unit, steppers), DateInput (calendar button), PhoneInput (country-code segment), Select (State Open, menu inside the open variants), SelectionGroup (options instead of a field). Buttons sit inside the field (Eki, 2026-11-17; the split fields are gone): the bordered `Field` › `Text` (Clear at its end), IconButtons one size down (S / M, `Graphic/Primary`, no borders of their own, each its own focus stop), then a decorative icon; whatever sits at an edge is as far from that border as from the top and bottom (Conventions §6); Select's open menu is absolute below the field. Code: every input in `@nexude/eds` on one shared field layer (`docs/plans/code-inputs-v1.md`). Descriptions are off by default. Decorative icons sit one Size mode down. No TimeInput: TextField with `hh:mm`. **FileInput** (2026-11-07): `Type` Button (Secondary Brand "Choose file" + selection text; Enabled / Disabled) or Dropzone (dashed `Border/Input`, "Drag files here or browse"; Enabled / Hover / Drag over (2 px `Border/Contrast` dash, "Drop to upload") / Disabled), field anatomy, and a `Files` list of exposed `.FileItem` rows (borderless `Surface/Raised`, file / spinner / alert-octagon icon, name + status text, IconButtons at the row's size). The state matrix is sparse: switch Type via Enabled.
- **Menu and ListItem (2026-11-07):** one `Menu` (raised surface + `Border/Input` + Shadow M; an `Items` slot for `.Menu/Item`, `.Menu/Heading`, `.Menu/Divider`; `Show search`; `Content` Items / Loading / Empty / Error) for actions, selects and Select's dropdown. `.Menu/Item`: uppercase label, optional icon / shortcut / check (Selected) / submenu chevron, `Tone` Danger, `Type` Checkbox for multi select, state-layer hover, inset focus ring. **`ListItem`** for permanent lists (settings, navigation): Trailing None / Chevron / Value (`Show chevron`) / Switch / Checkbox / Radio / **Action** (an exposed IconButton, e.g. close a tab; 2026-11-16) (+ Tag on Static), State incl. **Static** (informational), Tone Danger, Selected (leading bar + Bold label); rows hug with a 40 / 56 minimum. Labels are uppercase in Figma; a content label (page title) overrides the text case, code sets `labelCase="asTyped"`. For page rows, swap an emoji into `Icon`. Code: `ListItem`, `Checkbox`, `RadioButton` and `Switch` in `@nexude/eds` from 0.5.0 (`docs/plans/code-listitem-v1.md`). Shared row anatomy in Conventions §6b. Use Menu inside popovers, ListItem on pages. Menu also has `.Menu/Spacer` (a gap between groups) and `Level 2` on Checkbox items (nested options). Code: `Menu` in `@nexude/eds` from 0.7.0, no library; content labels and emoji leads are code-only (`labelCase="asTyped"`, a `start` snippet) (`docs/plans/code-menu-v1.md`).
- **Calendar (2026-11-08):** `Calendar` with `Size` M / L × `Surface` None (inline) / Raised (popover, like Menu) × `View` Days / Months / Years (a decade, 2 × 5); `Show week numbers` and `Show footer` both off. Every view has the same size.
    - Title button: a start icon per view, no chevron. Days outside the month are blank; the grid always has 6 rows.
    - `.Calendar/Day`: Selected `Surface/Inverse`; In range a `Graphic/Primary` band at `Opacity/Pressed`; `Today` is a variant (Bold + 1 px outline); `Marker` dot; inset `Focus`.
    - Set the View first, then the cells: switching View drops cell overrides.
- **Pagination (2026-11-08, Astryx model):** `Type` Pages / Count / Compact / Input / Dots × `Size` M / L × `Width` Hug / Fill.
    - Icon-only arrows; `Show page size` (Pages, Count); `Show first / last` (Compact, Input).
    - Pages and Dots are slots of `.Pagination/Page` (the Calendar cell look; `State=Ellipsis`) and `.Pagination/Dot` (filled current, hollow others). Slot cells keep their own Size.
    - **Year browser / period stepper = `Type=Compact`** with `Readout` "2026" / "November 2026", usually Width Fill. Table footers use Hug.
- **Tabs (2026-11-08):** neutral underline.
    - `.Tab`: `Selected` + `State`; optional icon; Count = Informative Tag S. Selected = Bold + `Graphic/Primary` indicator (`Component/Stroke-Selected`).
    - `Tabs`: Hug / Fill, a slot, `Show divider`, `Show overflow` (fade + "More tabs"; `Surface/Raised` in cards).
    - In code, Fill = `flex: 1 1 auto`, and a tab reserves its Bold width (Conventions §4, "Bold selected labels keep their width"). Tabs switch views; a `Choice` group switches modes.
- **Notification (2026-11-08):** one component in Figma and in code: `Notification` (`type` inline / banner / toast), with `Toaster` + `toast()` for the toast stack, in `@nexude/eds` from 0.7.0 (`docs/plans/code-notification-v1.md`). Title SemiBold.
    - `Type` Inline / Banner / Toast × `Status` Info / Success / Warning / Danger × `Size` M / L.
    - Subtle surface with a 1 px status edge: Inline start, Banner bottom, Toast top + Shadow M.
    - Props `Show title`, `Show action` (exposed Button), `Show dismiss` (IconButton). Field messages = Inline with title and dismiss off. Strong is v2.
- **Card, Panel and Accordion (Conventions §6g; anatomy in each component's description and Usage frame):**
    - **`Card`:** one unit of content. `Surface` Raised / Outline / Muted × `Interaction` Static / Clickable / Selectable × `Layout` × `Size`. Title UI SemiBold. Code: `Card`.
    - **`Panel`** (its own component since 2026-11-16): a section or dashboard tile. Uppercase Label Bold title, Link (arrow) or Accordion (chevron, `Open`), Tag, Action, menu, divider, Body. Code: `Panel`.
    - **`Accordion`:** Flush / Contained with an Items slot of `.Accordion/Item`: 16 variants (Style × Size × State), an `Open` boolean that shows the Body slot, `Focus`, start icon › title `Body/M` / `L` SemiBold (no description) › Tag › chevron (always `chevron-down` in Figma; code turns it when open).
    - Text card / Image card / Section card / LinkBox / the old Accordion no longer exist.
- **Overlays (2026-11-08, Conventions §6h):** Raised + Border/Subtle + Shadow L on a `Surface/ModalOverlay` scrim; header bar (title UI/M SemiBold, close S), body slot, footer bar (Brand primary at the end).
    - **`Dialog`:** `Type` Standard / Alert (no close; Tone Danger) × `Width` S / M / L × `Overflow`. Code: `Dialog` (native `<dialog>`) in `@nexude/eds` from 0.7.0 (`docs/plans/code-dialog-v1.md`).
    - **`Drawer`:** `Placement` End / Start / Bottom × `Width` M / L. Code: `Drawer` in `@nexude/eds` from 0.7.0 (`docs/plans/code-drawer-palette-v1.md`).
    - **`CommandPalette`:** input row + a Results slot of Menu items + Tag key hints; `Content` Results / Empty / Loading / Error; `Show value` / `Show placeholder`. Code: `CommandPalette` in `@nexude/eds` from 0.7.0; the app supplies the results.
    - **`Scrollbar`:** `Orientation` × `State`; a 16 track, an 8 `Border/Input` thumb, shows on hover / focus. Code: `.eds-scroll` (`scrollbar.css`) in `@nexude/eds` from 0.7.0.
    - No `Kbd` component: use Tag S.
- **SelectionGroup `Type=Tag`** (2026-11-08, Conventions §6i): Size M / S, Horizontal; a wrapping `Items` slot (`Space/8`) of Tag or IconTag Selectable (on / off toggles), `Choice` (a joined pick-one group, public on the Tag page since 2026-11-15: `Type` Tag / IconTag × `Size` S / M, an `Items` slot of Tag or IconTag Selectable; use it on its own for scales and view modes) and a Tertiary IconButton (add). `Invalid` is a boolean. In a `Choice`, every item but the first turns `Show start border` off; each item has its own Focus. A single toggle is a Tag or IconTag, never a one-item `Choice`. `.Choice/Segment` is deprecated (2026-11-15). Code: toggles `aria-pressed`, each `Choice` a named radiogroup. **SegmentedControl no longer exists.**
- **`Table`** (2026-11-22, Conventions §6k; Status Beta): `Content` Rows / Loading / Empty / Error × `Size` S / M / L, built from `.Table/Row` (`Type` Header / Body × `State` × `Selected` × `Size`, a Cells slot, a state layer, a 2 px selected bar, `Focus`) and `.Table/Cell` (`Kind` Header / Lead / Text / Meta / Number / Tag / Checkbox / Actions × `Size`; `Show secondary`, `Column rule`, `Show sort`). Secondary values stack only at L; S draws the tag as a plain label, the checkbox as a 16 px box and Actions without padding. The old `xx_Table` parts are deprecated and still used by CookieConsent. Code: `Table` (`columns` + `rows`, controlled sorting, row links, selection) in `@nexude/eds` from 0.8.0 (`docs/plans/table-v1.md`).
- **`.Select/Tags`:** Removable Tags (S in M fields, M in L) + Tertiary Neutral "Show all (n)" / "Show less" / "Clear all"; Disabled has no actions.
- **Keyboard focus on everything else** is the `Border/Focus` ring, shown only for keyboard focus (`:focus-visible`), never on mouse click, and never an overlay.
- **The focus ring is two-tone** (2026-11-09): 2 px `Border/Focus` + a 2 px `Border/FocusHalo` band toward the component (`Focus/Width`, `Focus/Offset`). Use the private `.Focus` instance (`Type` Outset for standalone controls, Card, Calendar day, Pagination page / dot; Inset for ListItem, Menu item, Tab, Accordion header) at the item's bounds, with Stretch constraints and visibility linked to `Focus`. Never draw a ring rectangle by hand.
- **Motion** (2026-11-10, Conventions §4 Motion):
  - **Tokens:** the Foundations `Motion` collection (Default / Reduced; code switches under `prefers-reduced-motion`): `Duration/Fast` 100 · `Medium` 200 · `Slow` 300 · `Slower` 400 · `Loader` 1000 ms, `Distance/Nudge` 4 px, `Scale/Enter` 0.98, `Easing/Standard` · `Enter` · `Exit` · `Linear` (cubic-beziers, no springs).
  - **Patterns:** state changes Fast · Standard; overlays enter with Enter (fade, plus a Nudge or scale) and exit one step shorter with Exit.
  - **In Figma:** apply the `Motion/*` custom animation styles (EDS Components) to overlays in prototype or video frames. Don't put motion inside main components; `loader-2` already spins (`Motion/Loader`, EDS Icons). Never animate the focus ring.
- **Disabled:** `Surface/DisabledSubtle` (fills), `Text/Disabled`, `Graphic/Disabled`, `Border/Disabled`. No state layer.
- **Links:** `Text/Brand` with a 1 px underline at rest, always (no-underline links fail WCAG 1.4.1). Hover and pressed use the same state layer as controls (tinted `Graphic/Brand`). The text colour never changes. In code it's a background on the link, not a pseudo-element, so it follows line wraps.
- **Being retired:** `*/BrandHover`, `*/BrandActive`, `Surface/NeutralHover`, `Surface/HoverOverlay`, `Surface/ActiveOverlay`. Don't use them in new work. Existing components keep them until they're migrated.
- Input state naming: the typing state is `State=Editing`, not `Active` (in CSS, "active" means pressed); `Focus` is the separate keyboard-ring boolean.

## Component sizing pattern
- Components keep a `Size` variant property with values S / M / L. XL and XS are not available.
- Each size variant sets an explicit mode on the Foundations Size collection. Height, padding, gap, radius, icon size and stroke inside are bound to Size tokens, so a variant differs only by its mode (plus its text style).
- **Control height model:** single-line controls (buttons, tags, tabs, menu items, input fields) bind their height to `Component/Height` (S 24 · M 40 · L 56). The label text scales with the viewport (Responsive text sizes), so the height stays fixed across breakpoints and the width hugs the text.
  - Recipe (as on the Button M variants): an auto-layout root with hug width × fixed height and centred content. `height` = `Component/Height`, padding-X = `Component/Padding-X`, padding-Y = 0, icons on `Icon/Size`, and an explicit Size mode.
  - The old rule (a content area with min/max-height bound to `Icon/Size` plus `Padding-Y`) is being replaced. Don't copy it. Migrate it when you touch the component.
- **`Component/Padding-Y` is density:** use it only for variable-height elements (TextArea, multi-line list rows, wrapping tag areas). Single-line controls don't use it.
- **Input and outlined-control borders** (text fields, Select, Secondary buttons…) use the same widths as `Icon/Stroke`: **1 px at S and M, 2 px at L.** Bind them to `Component/Stroke`.
- Pick the token group by component type:
  - Controls (buttons, tags, menu items, tabs, inputs) use `Component/*`.
  - Containers (Highlight, cards, dialogs) use `Space/*`; there are no Container tokens.
  - Icons always use `Icon/*`.
- Values are shared across components on purpose. Harmonize a component to the shared scale rather than adding component-specific tokens. If a component genuinely can't fit, flag it.
- Typography stays on text styles. Each size variant picks its own text style. Never set font size or family directly on a layer.
- **Text size rules:**
  - M and L (and unsized) components: text ≥ 12 px at every breakpoint, and input value text ≥ 16 px (prevents iOS Safari zoom on focus).
  - S components may go below this for now (known, accepted). Don't "fix" it by changing variable values.
  - Keep control text going through text styles bound to variables, so a later fix is a variable or style change, not a per-component one.
- Size variants with genuinely different structure stay as real variants.
- Decorative fixed elements (e.g. Linkbox's 32 px arrow, Highlight's 24 px accent inset) stay raw rather than following the Size mode.
- **Link component:** follows the height model (S / M, `Component/Height`, `Component/Gap`, icons on `Icon/Size`). Label style `UI/S Medium Underline` / `UI/M Medium Underline` (underline built into the style). `.NavigationLink` is deprecated: use Link.
- **Inline links** in body text are not components. Select the range and apply `Text/Brand` + underline (1 px thickness); the body style stays. Inline hover / pressed tints only the text row; the Link component tints its full 24 / 40 px bounds.
- **Breakpoint-driven components:**
  - The property is called `Breakpoint`, not `Size`.
  - Each variant sets an explicit Responsive mode (Phone → Mobile, Tablet → Tablet, Laptop and Wide → Desktop) and binds layout spacing to `Layout/*`. This also switches the responsive text sizes.
  - Reference: Stepper.
- **Snapping rule for off-scale values:** nearest step, ties round down. Negative gaps, 1 px border compensation and large layout insets stay raw.
- Icons inside a component use the `Graphic/*` counterpart of the label's `Text/*` variable (`Text/Inverse` → `Graphic/Inverse`, `Text/Brand` → `Graphic/Brand`), never a fixed icon colour. `Text/*` variables are scoped to text only.
- **Ghost bindings:** the old EDS-local `Modes` collection was deleted, but its variables still resolve through existing bindings, and only ever to their Light value. A layer that looks right in Light and wrong in Dark is usually bound to one of them; check that the variable is `remote` (from Foundations) before trusting it.
- Visual size isn't the hit area. S controls (24 px) are below touch-target size; code extends the hit area. Document it rather than enlarging the visual.

Reference implementations: **Highlight** and **Linkbox** (containers, S/M/L) and **Stepper** (Breakpoint; still on the old XL…XS values until its rework). For controls, use the recipe above and check the audit doc for which ones are migrated.

Icon-only buttons are always IconButton, never a Button size.

**Loading states** use an instance of the EDS Icons `loader-2` icon, animated (spinning) in code. There's no Spinner component. Button and IconButton have `State = Loading`: the disabled look plus `loader-2` (Button: in the start icon slot, so write a context label like "Saving…"; IconButton: in place of the icon, so set the hidden `Label`). In code it's `aria-disabled` + `aria-busy`, never HTML `disabled`. Size and colour follow the normal icon rules. The old "Loading spinner" on the Deprecated page is being replaced; don't use it.

## When a project needs something EDS doesn't cover
First decide whether it belongs in EDS at all.

**A local one-off is fine when** the need is specific to that project and wouldn't generalize, for example a one-time hero or a domain-specific visualization. Build it in the project file from EDS tokens and primitives where possible. Say in chat that it's local and why it doesn't belong in EDS (one line).

**Write a proposal when** it's an adjustment to an existing component, or something likely to recur across projects.

### Proposal, in chat (full version)
1. **Need:** what the project requires and why.
2. **Overlap check:** existing components or icons that come close. For each, explain why it falls short, or whether a variant, prop or state on it would cover the need.
3. **Recommendation:** pick one: use as-is / extend existing (variant, prop, state) / new component / keep local. Default to extending over adding.
4. **Impact:** affected components and instances, plus naming or token implications.
5. **Interim:** what to use in the project until Eki decides.
6. **Annotation draft:** the short annotation text and the target node (see below). End with: "Reply proceed to add the annotation."

### Proposal, as a Figma annotation (short version)
- Pin it to the most specific relevant node in the library: the component set or component, not the page.
- Start the label with "Proposal:". Keep it to 3 lines max: what changes, why, and the overlap verdict. Example: "Proposal: add `size=xs` to Button. Needed for dense tables in [project]. Overlaps IconButton, but that has no label."
- Adding an annotation is a library edit: write it only after "proceed". It's easy to undo, so a plain "proceed" for the proposal is enough; no separate impact list is needed.
- Never touch existing annotations, and never apply the proposed change itself, without separate approval.

## Icons
- The icons are Tabler Icons. Names follow current Tabler names exactly (kebab-case, as in the @tabler/icons package). Filled versions use the `-filled` suffix.
- Organization: icons are grouped only with frames inside the "Tabler" frame on the icons page of the EDS Icons file, in this order: Placeholder, Core (the icons EDS components actually use), the official Tabler categories A–Z (Animals … Zodiac), then Custom (icons with no current Tabler equivalent, kept under their own names).
- A new Tabler icon goes in the frame of its official Tabler category. A non-Tabler icon goes in Custom.
- No slash paths in icon names.
- Renaming an icon is allowed only to its current Tabler name, with Eki's approval. Never invent names.
- Sizes come from variables, not variants. Every icon is a single component (drawn at 24 px) with width and height bound to `Icon/Size` and every stroke bound to `Icon/Stroke`, so it takes the Size mode of whatever contains it:
  - `S` = 16 px, 1 px stroke
  - `M` = 24 px, 1 px stroke (the collection's default mode, so a loose icon is M)
  - `L` = 32 px, 2 px stroke
  Filled icons have no stroke; they only scale. Stroke color stays bound to the icon color variable. Proportion lock is off on icon components, so both dimensions can be bound.
- Choosing a size for a loose icon (in a project, or in a component without the Size pattern): set the instance's Size mode in the layer panel. Don't resize it by hand, because the stroke won't follow.
- Inside a component that sets its own Size mode: an icon whose size matches the component's `Icon/Size` follows the component (no explicit mode on the icon, size bound). A deliberately fixed-size icon gets an explicit mode matching its size (16 → S, 32 → L), e.g. Menu item's 16 px check mark and caret, Linkbox's 32 px arrow.
- Icons larger than 32 px: explicit L mode, then resize the instance (the stroke stays 2).
- Exception: **grip-vertical** keeps a variant set with a hand-drawn `Size=S`. It's the only icon with variants. Don't add new variant sets for icons; an icon that genuinely needs a redrawn small size is a proposal.
- Never add a new icon with S/L variants. A new icon is one 24 px component, bound to `Icon/Size` and `Icon/Stroke` before publishing.
- Logos aren't icons. Helsinki logos and favicons are HDS remnants scheduled for deletion.
- Moving or renaming icons is a library edit: propose the plan first and wait for "proceed".
- When placement or naming looks inconsistent with the rules above, flag it rather than fixing it silently.
