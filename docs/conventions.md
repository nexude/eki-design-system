# EDS Conventions

**Status:** Draft · **Applies to:** every component in EDS Components, and the code library built from it.
This page is the contract between Figma and code. A component that follows it can be coded without guessing, and one that doesn't is flagged rather than copied.

**This file is the one home of the Conventions.** The Conventions page in EDS Components keeps only what Figma can show (the state-layer and size specimens) and links here; it holds no copy of these rules. Token values live in `tokens/*.json`, shown on the demo site's [Tokens page](https://nexude.github.io/eki-design-system/tokens/): this page names the tokens, not their values.

---

## 1. Naming

### Components
| Rule | Example | Not |
|---|---|---|
| Public components: PascalCase, matching the code export | `Button`, `IconButton`, `TextField`, `Tag`, `SideNavigation` | "Icon button", "Text field", "Side navigation" |
| Private subcomponents: `.Parent/Part` | `.Menu/Item`, `.Tabs/Tab`, `.Field/Label` | `.Menu item`, `.Card header`, `.Dropdown.link`, `.Header.ActionBar.SiteTitle` |
| Names are unique across the file | one `Menu` | two sets called `Menu` |
| Layers have meaningful names | `Label`, `State layer`, `Focus ring` | `Frame 11`, `Ellipse 1`, `Text` |

### Properties (Figma → code)
| Kind | Figma | Code |
|---|---|---|
| Boolean toggle | `Show <thing>` | `has<Thing>` / `is<Thing>` |
| Icons | `Start icon`, `End icon` + `Show start icon`, `Show end icon` | `startIcon`, `endIcon` |
| Main text | `Label` | `label` (required on interactive components) |
| Helper text | `Description` | `description` |
| Input content | `Value`, `Placeholder` | `value`, `placeholder` |
| Boolean variant values | `True` / `False` | boolean |

- Property names are sentence case: no camelCase, and no default names (`Property 1`).
- **Icon-only controls carry their name in a hidden `Label`** (IconButton, IconTag): it's the accessible name (`aria-label` in code), so fill it in on every instance.
- **Old names** still found in older components: use the new name and flag the old one. Teal → Brand, Monochrome → Neutral, Supplementary → Tertiary, Alert → Warning, Error / Failure → Danger, AssistiveText → Description, InputText → Value, `iconStart` / `Left icon` → `Start icon`.
- Directional names are `start`/`end`, never `left`/`right`.

---

## 2. Shared axes

| Property | Values | Code | Notes |
|---|---|---|---|
| `Size` | S / M / L | `size="s" \| "m" \| "l"`, which sets `data-size` (the attribute in `tokens.css`) | Changed from `sm` / `md` / `lg` on 2026-11-15 (code Icon plan, I1). Each variant sets an explicit mode on the Foundations **Size** collection. XL was removed 2026-11-11. |
| `Breakpoint` | Phone / Tablet / Laptop / Wide (from 0 / 600 / 1024 / 2400 px) | layout via CSS media queries (mobile first) | Only for breakpoint-driven components (Header, Footer, Hero, Stepper). Each variant sets an explicit **Responsive** mode: Phone → Mobile, Tablet → Tablet, Laptop and Wide → Desktop, and binds its layout spacing to `Layout/*` (which also switches the responsive text sizes). Grid styles: Phone (4 col), Tablet (8), Laptop (12), Wide (12 centred, content ≤ 1600). The old XS–XL (320–1248) grids are `Legacy/*`, Hero only. Never "Size" with px labels or "Device". |
| `Variant` | Primary / Secondary / Tertiary | `variant` | Button, IconButton. (Tag: Informative / Link / Selectable / Removable; code also has Dropdown, below.) |
| `Color` / `Tone` | Brand / Neutral / Info / Success / Warning / Danger | `tone` | Only the values a component needs. Never Teal, Monochrome, Error, Failure, Alert or Critical. |
| `State` | Enabled / Hover / Pressed / Disabled (+ Loading on Button and IconButton). Text inputs: Enabled / Hover / **Editing** / Disabled | CSS `:hover`, `:active`, `disabled`; `isLoading`; Editing = the input has focus | Never "Default" or "Active". Loading = the disabled look plus a spinning `loader-2`. Editing = the user is typing (mouse or keyboard). No Read-only state: show a fixed value as text (exception: RatingInput, §6). |
| `Focus` | boolean | `:focus-visible` | Never a State value. |
| `Selected` | True / False | `isSelected` / `aria-selected` | A persistent state, not an interaction. |
| `Checked` | False / True / Indeterminate (Checkbox), False / True (RadioButton, Switch) | `checked`, `indeterminate` | Form controls use `Checked`, not `Selected`. |
| `Format` | Short / Long (Checkbox only) | `format="short" \| "long" \| "todo"` | Checkbox: Short = uppercase label, hugs, S or M. Long = sentence-case `Body/S` label that wraps, S box only, fixed width (320 default). **To-do** = Long with `Checked=Done` in Figma, `format="todo"` in code: a markdown-style task item for notes and task lists (not forms), struck through in `Text/Secondary` when checked (text style `Body/S Regular Strikethrough`). RadioButton has no `Format`. One format per group. |
| `Invalid` (inputs) | False / True (variant) | `isInvalid` + `errorMessage` | 2026-11-11. Separate from `State` (an invalid field can be hovered or edited). True = `Border/Danger` on the input and its buttons, plus the Danger message (Notification **Inline**, title and dismiss off). No Disabled variant. Code: `isInvalid` sets `aria-invalid`; `errorMessage` is linked with `aria-describedby`. While editing, the field shows the neutral active border. |
| `Success` (inputs) | boolean | `successMessage` | Shows the Success message (Notification Inline). The field itself doesn't change. Works on `Invalid=False` variants that aren't Disabled; on the others it does nothing (Figma can't hide a property per variant). Code: `successMessage` is linked with `aria-describedby` and ignored when `isInvalid` is set or the input is disabled. |
| `Invalid` (SelectionGroup) | boolean | `isInvalid` + `errorMessage` | Shows the error message on the group; the options don't change, so it's a boolean, not a variant. Renamed from `Danger` 2026-11-11. |
| `Status` (Tag) | None / Success / Warning / Danger | `status` | Informative tags only. Not Info or Neutral: a plain Informative tag covers both. The status icon is fixed and always shown. |

**Never variants:**
- Theme. Light and dark come from the Color collection mode.
- Layout or behaviour mixed into `Type`. Split those into their own properties.

---

## 3. Colour

- **BrandTeal is for interactive things:** clickable or current (buttons, links). **Selection is neutral:** selected tags, checkboxes, radios and switches use `Border/Contrast` / `Surface/Inverse`, not brand. Status, info, decoration and structure use NeutralTeal or status tokens. Flag a non-interactive use of Brand rather than copying it.
- **Status vocabulary:** Info, Success, Warning, Danger. Neutral and Brand are tones, not statuses.
- **Info has no tokens of its own:** it's neutral. `Surface/Raised` (fill), `Border/Input` (edge), `Graphic/Secondary` (icon and accent), `Text/Primary` (text).
- **Status is never colour alone.** Info, Success, Warning and Danger always come with an icon. In Figma the status icon layer is unlinked from the icon properties, so it can't be hidden or swapped.
- **Status tags** (Tag, `Status` ≠ None): `Surface/{Status}Subtle` fill, `Text/{Status}` label, `Graphic/{Status}` icon.
- **Bind every colour to the Foundations Color collection.** Never to primitives, never raw.
- **Icons use the `Graphic/*` counterpart of the label's `Text/*` colour**, e.g. `Text/Inverse` → `Graphic/Inverse`. `Text/*` variables are scoped to text only, so a shape or icon can't take them.
- **Disabled:** `Surface/DisabledSubtle` (fills), `Text/Disabled`, `Graphic/Disabled`, `Border/Disabled`, and no state layer.

---

## 4. Interaction states

**The hover rule (2026-11-10):** hover moves the part that changes **towards the content colour**. There are two targets and nothing else:
- **Tint:** anything with a fill or an area gets a state layer in its content colour (the `Graphic/*` counterpart of its label or mark). This includes checked and selected controls.
- **Border:** outlined entry controls at rest (text fields, Select, unchecked boxes, unselected tags) change `Border/Input` → `Border/Strong`.

In practice that darkens in light mode and lightens in dark mode, except on filled controls, where it moves towards the label.

| Element | Hover | Pressed | Focus |
|---|---|---|---|
| **Controls** (buttons, IconButton, Link tags, menu items, tabs, accordion headers, pagination) | state layer × `Opacity/Hover`. Secondary buttons also: corners → full border (below) | state layer × `Opacity/Pressed`. Secondary buttons also: full border | `Border/Focus` ring, keyboard only |
| **Checkbox, RadioButton, Switch** | unchecked / off: border `Border/Input` → `Border/Strong`. Checked / on: the rest look plus a state layer × `Opacity/Hover`: on the checkbox box (`Graphic/Inverse`), the whole radio circle (`Graphic/Primary`), the switch track (`Graphic/Primary`). No fill or border swap. | n/a | `Border/Focus` ring around the box / circle / track, keyboard only |
| **RatingInput** | previews the rating a click would give: stars up to the pointer filled, with a `Graphic/Inverse` state layer × `Opacity/Hover`, the other outlines `Border/Strong` | n/a | one `Border/Focus` ring around the row, keyboard only |
| **Selectable tags** (Tag, IconTag) | border `Border/Input` → `Border/Strong`, same weight | n/a (a click toggles Selected) | `Border/Focus` ring, keyboard only |
| **Text fields, Select** | border `Border/Input` → `Border/Strong`, same weight | n/a | **Editing** (`State=Editing`): no fill + `Border/Contrast` on `Component/Stroke-Selected`, inside the field, mouse and keyboard. **Plus** the `Border/Focus` ring on keyboard focus only (see below). |
| **Links** | 1 px underline at rest, plus a state layer tinted `Graphic/Brand` | same, × `Opacity/Pressed` | `Border/Focus` ring, keyboard only |
| **Disabled** | none | none | not focusable |
| **Loading** (Button, IconButton) | none | none | stays focusable (`aria-disabled` + `aria-busy`), with a ring on keyboard focus |
| **Selected** (tags; Eki, 2026-11-14) | `Surface/Inverse` fill, **Bold** `Text/Inverse` label, no border; hover adds a state layer (`Graphic/Inverse`); disabled `Surface/DisabledSubtle` + `Text/Disabled`. A menu-trigger tag (below) shows it while a filter is applied | n/a | same as the control |
| **Selected** (menu items, single select) | a trailing `check`, no fill; hover / pressed = the state layer | same | inset ring |
| **Selected** (ListItem, navigation lists) | a 2 px leading bar + Bold label (SideNavigation: a `Graphic/Primary` bar + SemiBold, §6m; ListItem: `Surface/Inverse` + Bold); hover / pressed = the state layer | same | inset ring |
| **Selected** (tabs) | Bold `Text/Primary` label + a `Graphic/Primary` indicator (§6e); hover / pressed = the state layer | same | same as the control |

### Bold selected labels keep their width (Eki, 2026-11-15)
A label that turns **Bold** when selected (Selectable Tag, Tab, ListItem) must not change the control's width: selecting it would push its neighbours (in a `Choice`, a tab strip, a wrapping tag row).
- **Code:** the label reserves its Bold width. It holds the text in a span and a hidden Bold copy, stacked, so it takes the wider of the two:
  ```css
  .label { display: inline-flex; flex-direction: column; }
  .label::after { content: attr(data-label); font-weight: 700; height: 0; overflow: hidden; visibility: hidden; }
  ```
  `data-label` repeats the label text; `visibility: hidden` keeps the copy out of the accessibility tree. The unselected control is as wide as its selected state.
- **Figma** can't reserve it: Selected variants are a few px wider, so a Figma row shifts slightly on selection. Accepted; code is the reference.
- IconTag has no visible label and is a fixed square, so the rule doesn't apply.

### State layer recipe
- **Figma:**
  - A rectangle named `State layer` as the first child.
  - Absolute position, constraints Stretch / Stretch.
  - Fill bound to the **`Graphic/*` counterpart of the control's label colour** (the same variable as its icon), e.g. `Text/Inverse` → `Graphic/Inverse`.
  - Layer opacity bound to `Opacity/Hover` or `Opacity/Pressed` (number variables in the Foundations Color collection, scoped to opacity; layer opacity takes percent values).
  - Hidden in Enabled.
- **Code:**
  - `::before { inset: 0; background: var(--state-layer-color); opacity: var(--opacity-hover) }`. Each tone sets `--state-layer-color` to its `Graphic/*` token (the icon colour). `currentColor` only works where the `Text` and `Graphic` values are identical, which isn't true for Brand, Success and Danger in light mode.
  - **Touch:** hover styles go inside `@media (hover: hover)`, so a tap never leaves a stuck hover. Pressed (`:active`) applies to every pointer. Border-model controls have no pressed state: on touch, the focus or the toggle is the feedback.
  - Inline links use `background-color: color-mix(in srgb, var(--state-layer-color) var(--opacity-hover), transparent)` with `box-decoration-break: clone`, so the tint follows line wraps.
- **Why the label's colour role:** it always contrasts with the fill, so the change is visible on every tone and on inverse fills. In practice it darkens in light mode and lightens in dark mode.

**Rules:**
- **Links:**
  - **The Link component** (standalone links, navigation) follows the height model: `Component/Height`, `Component/Gap`, S / M.
  - Its label uses `UI/S Medium Underline` / `UI/M Medium Underline`, which are text styles with a built-in 1 px underline. Underline overrides don't survive on text bound to a component property.
  - **Inline links** in running text are not components. Select the range in the body text and apply `Text/Brand` + underline at 1 px; the body text style stays. Code: `text-decoration: underline; text-decoration-thickness: 1px`.
  - **Hover / pressed area (K3):** the Link component tints its full bounds (`Component/Height`, like buttons). Inline links tint **only the text row** (the line box of each line), via the `color-mix` background on the inline element.
  - Links are always underlined at rest: a link told apart by colour alone fails WCAG 1.4.1.
  - Visited isn't drawn; the browser handles it.
- **Loading:**
  - There's no Spinner component: loading is an instance of the EDS Icons `loader-2` icon.
  - The disabled look, plus `loader-2` in the start icon (IconButton: in place of the icon) and a context label ("Saving…").
  - In code, never the HTML `disabled` attribute: use `aria-disabled` + `aria-busy` and ignore activation while busy.
  - The loader spins and is `aria-hidden`: `animation: spin var(--duration-loader) var(--easing-linear) infinite` (one turn per `Duration/Loader`, slower under reduced motion). In Figma, `Motion/Loader` is built into `loader-2` (EDS Icons), so it spins on play.
- **Border model** (inputs, and unselected tags; selected tags are filled, see the table above):

  | Rest | Hover | Active (editing) | Keyboard focus |
  |---|---|---|---|
  | `Border/Input` on `Component/Stroke` | `Border/Strong` on `Component/Stroke` | `Border/Contrast` on `Component/Stroke-Selected`, no fill | the `Border/Focus` ring |

  The weights follow the Size mode, so L borders are heavier than S and M.
- **Keyboard-only ring on text inputs (code):** `:focus-visible` also matches a text input on mouse click, so it can't be used there. Track input modality instead: a `keydown` listener sets `data-modality="keyboard"` on `<html>`, a `pointerdown` listener sets `"pointer"`, and the ring shows on `[data-modality="keyboard"] .field:focus-within`. Select triggers are buttons, so plain `:focus-visible` works for them. The `Border/Contrast` active border is the focus indicator for everyone either way (WCAG 2.4.7).
- **A tag that opens a menu** (a filter such as "All topics"; #77, 2026-12-02): drawn in Figma as a Selectable tag with a `chevron-down` end icon (no variant of its own, Eki). In code it's Tag `variant="dropdown"`: Menu's trigger, no `aria-pressed`, never toggles itself; the app shows Selected while a filter is applied, and the chevron points up while the menu is open.
- **Tags vs buttons:** the Link tag looks like a hovered Secondary Brand button (accepted; at rest the button has corners only). Avoid Neutral Secondary buttons next to tags: on hover their outline reads as an unselected tag. The add button in a SelectionGroup is a Tertiary IconButton.
- **Checkbox and RadioButton:** the box / circle is `Component/Height` (so the row is the box): at M the text is centred beside it, `Space/16` apart, the check / minus is an L icon and the radio dot 24 px; at S the text is top-aligned, `Space/8` apart, an M icon and a 12 px dot (Eki, 2026-11-29). A box without a visible label (tables, menu items, cookie toggles) uses S; a labelled one uses M, or S in dense contexts. In SelectionGroup, checkbox and radio options are S: `Component/Gap` apart in a vertical group, `Space/24` in a horizontal one. Rest: `Surface/Raised` + 1 px `Border/Input`. Checked checkbox: `Surface/Inverse` + `Graphic/Inverse` check / minus. Selected radio: no fill, 2 px `Border/Contrast` (`Component/Stroke-Selected`) + a `Surface/Inverse` dot. Hover on a checked / selected control keeps the rest look and adds a state layer (box: `Graphic/Inverse`; radio circle: `Graphic/Primary`). Disabled: `Border/Disabled` outline (Eki, 2026-11-16: Figma is right), checked `Surface/DisabledStrong` + `Graphic/Disabled`, `Text/Disabled` label. Neither has an error message: errors live on the group (SelectionGroup, also around a single consent checkbox, `fieldset` / `legend` in code) or in the form. `Required` exists on a standalone Checkbox only; radios and grouped checkboxes take it from the group label.
- **Switch** (renamed from Toggle 2026-11-12, so it isn't confused with toggleable tags and navigation items; ListItem's `Trailing` value too): a setting that applies immediately (in a form that's submitted later, use Checkbox). Label above the track (`Label/S` / `Label/XS`); track `Component/Height` tall with a raw width (M 80 / S 48), sharp, 1 px border; a half-width thumb.
  - **Off:** thumb at the start with an `x` (`Graphic/Primary`); track and thumb `Surface/Raised`; `Border/Input` border and thumb divider.
  - **On:** thumb at the end, `Surface/Raised` with no border and a `check` (`Graphic/Primary`); the half it left (`Space`) is filled `Surface/Inverse`; track border `Border/Contrast`. The fill never carries the check, so an on switch doesn't read as a checked checkbox.
  - **Hover:** off `Border/Strong`; on a `Graphic/Primary` state layer over the track. **Disabled:** `Border/Disabled`, the filled half `Surface/DisabledStrong`, icons `Graphic/Disabled`, `Text/Disabled` label.
  - No description, required or error. Code: `Switch`, `role="switch"` + `aria-checked`.
- **Joined groups (`Choice`, on its own or inside SelectionGroup `Type=Tag`; 2026-11-15):** a pick-one group of 2+ **Tag or IconTag** items, `Variant=Selectable` (a scale or a mode of the same content; Tabs switch content panels, a single Tag or IconTag is an on / off toggle). Items keep their own look: unselected follow the border model above, the selected one is filled. **Every item but the first turns `Show start border` off**, so neighbouring borders don't double. **Figma** leaves a hovered middle item's start edge in its neighbour's grey; **code** overlaps items by the border width and raises the hovered or focused item, so hover and the focus ring go around the individual item. Code: `role="radiogroup"` with its own name, items `role="radio"` + `aria-checked`, roving tabindex, arrow keys move focus and selection. `.Choice/Segment` is deprecated (2026-11-15); SegmentedControl is retired (2026-11-08).
- Focus is never an overlay.
- **The focus ring is two-tone** (2026-11-09): a `Border/Focus` ring `Focus/Width` wide plus a `Border/FocusHalo` band `Focus/Offset` wide (light in Light, dark in Dark) between the ring and the component.
  - Rose faces the surroundings; the halo faces the component's own fill. So the ring keeps ≥ 3:1 on any fill: Brand, status, Inverse, photos. On a normal page the halo blends in and looks like a gap.
  - **Outset (default):** standalone controls, including Card, `.Calendar/Day` and `.Pagination/Page` / `Dot`. Halo in the gap, ring outside it.
  - **Inset:** items that span their container edge to edge, or sit in a clipping / scrolling container: ListItem, `.Menu/Item`, `.Tab`, `.Accordion/Item`. Ring at the edge, halo inside it.
  - **Figma:** the private `.Focus` component (`Type` Outset / Inset), placed absolutely at the item's exact bounds with Stretch constraints. Its visibility is linked to the component's `Focus` boolean. Round controls (RadioButton) override both bands' radius to full. Never draw a ring rectangle by hand.
  - **Code:**
    - outset: `outline: var(--focus-width) solid var(--color-border-focus); outline-offset: var(--focus-offset); box-shadow: 0 0 0 var(--focus-offset) var(--color-border-focus-halo)`;
    - inset: two inset box-shadows (ring, then ring + offset in the halo colour);
    - the focused cell in a touching grid (Calendar, Pagination) gets `z-index` so its ring isn't covered.
  - Later-scope components (Header parts, SideNavigation, `.Step`, `.NavigationLink`) still have the old single ring until their reworks.
- Text and graphic colours don't change on hover. The tint is the signal.
- **Secondary buttons** (Button, IconButton; Eki, 2026-12-26) show only the four **corners** of their border at rest, and in Disabled and Loading. On hover and press the corners grow into the full border, in the same colour, and snap back at once when it ends, the tint with them. Corner length = `Component/Gap`, width = `Component/Stroke`. Without hover (touch) the full border shows only during the press. In Figma it's one boolean layer (the border minus two bars pinned to the edges) in a `Corners` frame, so the corners keep their length at any width; a flattened vector would stretch them.
- Outlined entry controls at rest are the exception: they change border colour (the second target of the hover rule).
- **Invalid fields keep `Border/Danger` on hover** (no change): the neutral hover border would hide the error. A field with a success message uses the neutral border and follows the border model.
- `Surface/SelectedHover` is retired (2026-11-10). Nothing replaces it: checked and selected hovers are state layers.
- Don't use `*/BrandHover`, `*/BrandActive`, `Surface/NeutralHover`, `Surface/HoverOverlay` or `Surface/ActiveOverlay` in new work. They are being retired.

### Content loading (2026-12-26)
Show what you have at once and fill in the rest. A page is split into parts, and each part loads, fails and retries on its own. Titles, toolbars and filters are never placeholders.

| State | When | What shows |
|---|---|---|
| Waiting | the first 300 ms | the space is reserved, nothing is drawn, so fast loads don't flash |
| Loading | after that | `Skeleton`s if the layout is known, with one `LoadStatus` for the part; a `LoadStatus` alone if it isn't |
| Slow | after 10 seconds | the same, plus a note and Retry; the request keeps running |
| Partly loaded | one source is in, another isn't | what's ready, skeletons for the rest, and the `LoadStatus` |
| Ready | late content would move what's being read | a button that lets it in ("Show 2 shared items") |
| Failed | the request gave up | an Inline Notification that names what's missing, with Retry; what loaded stays |
| Refreshing | content is already on screen | the old content stays, no skeletons, also when the refresh fails |

- **Late content never moves what's being read.** It fills reserved space or goes at the end. If it belongs higher up, it goes straight in only when the reader hasn't scrolled or used that part yet; otherwise it waits for a click.
- **Counts and empty states** wait too: "4 so far" until everything is in, and no "Nothing found" while a source is still loading or has failed.
- **Put the status line where it can come and go** without moving the content, such as a toolbar row.
- **`Skeleton`:** `Surface/Subtle`, sharp. Block takes the size of what it stands for; Text is a bar inside one line of the text's own line height.
- **The pulse** is in code only (Figma shows skeletons at rest): the fill holds, snaps to a lower opacity, holds, and fades back, linear. The two holds and the fade are equally long, a multiple of `Duration/Fast`. Every skeleton on the page pulses together. Text, icons and surfaces never pulse. Still under reduced motion.
- **Components:** Card `State=Loading` (`isLoading`, Static only), Table `Content=Loading` and `Show load status` (`loadStatus`). Panel has no loading state: its header always shows, and the Body holds the skeletons or the `LoadStatus`.
- **Accessibility:** skeletons are `aria-hidden`, so a text status always goes with them. Each part says one "loading" and one "loaded" or "failed", not one per skeleton.
- **In code** `LoadRegion` does the timing, the hold, Retry, focus and the announcements; the app passes the request's status and draws the content.

### Motion (2026-11-10)
- **Tokens:** the Foundations `Motion` collection, modes **Default / Reduced**. Code switches to Reduced under `prefers-reduced-motion: reduce`.
  - Durations, shortest first: `Duration/Fast` · `Medium` · `Slow` · `Slower`, plus `Duration/Loader` (longer under Reduced).
  - `Distance/Nudge` and `Scale/Enter`: Reduced turns both into no movement.
  - Easings: `Easing/Standard`, `Enter`, `Exit`, `Linear`, all cubic-béziers. No springs.
  - The values are on the [Tokens page](https://nexude.github.io/eki-design-system/tokens/).
  - No scopes: they're code-facing.
- **Patterns:**

  | What | Enter | Exit |
  |---|---|---|
  | State layer, borders, checks | Fast · Standard | Fast · Standard |
  | Secondary button corners → full border | Medium · Standard (Reduced: no drawing) | none: snaps back at once |
  | Switch thumb, tab indicator, accordion / card expand | Medium · Standard | Medium · Standard |
  | Menu, Select menu, popover | Medium · Enter, fade + Nudge from the trigger side | Fast · Exit, fade |
  | Tooltip | Fast · Enter, fade + Nudge | Fast · Exit |
  | Toast | Slow · Enter, fade + Nudge from its edge | Medium · Exit |
  | Dialog, CommandPalette (+ scrim) | Slow · Enter, fade + `Scale/Enter` | Medium · Exit, fade |
  | Drawer, bottom sheet | Slower · Enter, slide from its edge (Reduced: fade) | Slow · Exit |
  | Loader | `Duration/Loader` · Linear, infinite | – |
  | Skeleton | Linear fade back from a lower fill opacity; the drop snaps, with holds, infinite (Reduced: still) | – |

- **Rules:**
  - Exits are one step shorter than enters (the Secondary button border has none), and nothing that responds to the user takes longer than `Slower`.
  - **Never animate the focus ring** or layout shifts.
  - Reduced keeps the fades and removes the movement.
- **Figma:**
  - The `Motion/*` custom animation styles (EDS Components) hold the overlay patterns. Apply them in prototype or video frames when an overlay opens or closes.
  - Main components carry no motion, except `loader-2`.
  - Frames that show a loader get a whole-second timeline.
  - The styles hold Default values only and aren't bound to the variables: when a token changes, update the style by hand.

---

## 5. Sizing

The Foundations **Size** collection has one mode per size (S / M / L); a component variant sets its mode explicitly. Its values are on the [Tokens page](https://nexude.github.io/eki-design-system/tokens/) ("Size, space and radius"); this table holds the rules.

| Token (Size collection) | Use |
|---|---|
| `Component/Height` | Height of single-line controls |
| `Component/Padding-X` | Horizontal padding of controls |
| `Component/Padding-Y` | **Density:** vertical padding of variable-height elements only (TextArea, multi-line rows) |
| `Component/Gap` | Gap inside controls |
| `Component/Radius` | Control corners |
| `Component/Stroke` | Border width of inputs and outlined controls (e.g. Secondary buttons). Set independently of `Icon/Stroke`. |
| `Component/Stroke-Selected` | Border width of an active input, the selected radio ring, the tab indicator and the selectable card ring. Double `Component/Stroke`. |
| `Icon/Size` | Icon frame |
| `Icon/Stroke` | Icon stroke |
| `Focus/Width`, `Focus/Offset` | The focus ring and its halo (§4) |

**Controls:**
- Height = `Component/Height`, with content centred vertically and no vertical padding.
- **Figma recipe** (as on the Button M variants): an auto-layout root, width Hug × height fixed, content centred; height `Component/Height`, horizontal padding `Component/Padding-X`, vertical padding 0, icons on `Icon/Size`, and an explicit Size mode. A variant then differs from the other sizes only by its mode and its text style; size variants with a genuinely different structure stay separate.
- Text scales with the viewport (Responsive text sizes) while the height stays fixed, and the width hugs the text.
- **Token groups:** controls use `Component/*`, containers use `Space/*` (there are no Container tokens), icons use `Icon/*`. Don't add component-specific tokens; flag a component that can't fit.
- **Off-scale values:** snap to the nearest step, ties round down. Negative gaps, 1 px border compensation, large layout insets and decorative fixed elements (e.g. a fixed accent inset) stay raw.
- **Hit area:** S controls are below touch-target size. Code extends the hit area to 44 px, and the visual size stays.

**Text size:**
- Typography goes through text styles only. Never set a font size or family directly on a layer.
- **M, L and unsized components:** text ≥ 12 px at every breakpoint. Input value text ≥ 16 px (prevents iOS zoom on focus).
- **S components:** may go below this for now. Known and accepted, to be fixed later through the text size variables, not per component.

---

## 6. Input anatomy

Every input (TextField, TextArea, Select, NumberInput, DateInput, …) uses the same parts, **built into each input** (not nested components: tried and dropped 2026-11-06). Same layer names, styles, tokens and property names everywhere; a verifier checks them. TextField is the reference.

| Part (layer) | M | L | Colour | Property |
|---|---|---|---|---|
| `Label` › `Text label` | `Label/S Medium` | `Label/M Medium` | `Text/Secondary` | `Label`, `Show label` (off = visually hidden, stays the accessible name) |
| `Label` › `RequiredIndicator` (`*`) | same as the label | same | `Text/Primary` | `Required` (default false) |
| `Field` | height `Component/Height`, padding `Space/12` | height `Component/Height`, padding `Component/Padding-X` | states per section 4 | `State`, `Focus` |
| `Field` › `Placeholder` / `Value` | `UI/M Regular` | `UI/L Regular` | `Text/Secondary` / `Text/Primary` | `Placeholder`, `Show placeholder`, `Value`, `Show value` |
| `Message` | Notification **Inline** (Danger / Success), `Show title` and `Show dismiss` off, exposed | same | from Notification | `Invalid` (Danger message) or `Success` (Success message); edit the text on the exposed layer |
| `Description` | `UI/S Regular` | `UI/M Regular` | `Text/Secondary` | `Description`, `Show description` |

- Order: Label › Field › Message › Description, gaps `Space/4`, default width 320 (Fill in forms). `Show description` is **off by default** (Eki, 2026-11-07).
- Disabled: every text in `Text/Disabled`, field without fill, `Border/Disabled`, no Focus layer.
- A value the user can't change is text, not an input (label above, value below). RatingInput is the exception: its `Read only` shows the stars.
- **Buttons sit inside the field** (Eki, 2026-11-17; replaces the 2026-11-07 split fields): the bordered `Field` holds the `Text` (its own padding; SearchInput's and Select's `Clear` sits at its end), the buttons, then any decorative icon. Buttons are IconButton Tertiary Neutral **one size down** (S in M fields, M in L), `Graphic/Primary`, no borders of their own. NumberInput's steppers sit on each side, − at the start and + at the end (Eki, 2026-12-26; before, together at the end). While they show, the placeholder and value are centered on the whole field and the unit stays at the end, before the +; without them the text starts at the field's padding. Tab order follows the screen: −, the input, +. **Edge rule** (Eki, 2026-11-17): whatever sits at the field's edge (a button, the search icon, a chevron) is as far from that border as from the top and bottom ones; text at the edge keeps the field's start padding (the Enabled variants are the reference). Figma strokes inside the box, so in code the padding takes the stroke off. Each button is its own focus stop; clicking the text or the button can do the same thing (DateInput opens the calendar either way). PhoneInput's country code is still a leading segment with its own border, hover state layer and `Focus country code` ring. Hover / Editing / Open apply to the `Input`; in code, Editing follows the text control's focus, so a focused button shows only its own ring.
- **Decorative icons** (search, chevron, PhoneInput's chevron) sit inside the field, last, on `Icon/Size` one step down (an explicit Size mode on the icon), `Graphic/Secondary` / `Graphic/Disabled`.
- **Code (2026-11-17, `code-inputs-v1.md`):** one shared layer (`field.css` + a private `Field`) under every input. Props: `label`, `hasLabel`, `required`, `description`, `error` / `success` (message strings: `error` sets `aria-invalid`), `size` M / L (default M, never inherited), `disabled`; other attributes go to the control. Inputs fill their container. The message comes first in `aria-describedby`, then the description; no live role (focus the first invalid field on submit). The keyboard-only ring comes from `data-modality` on `<html>` (`trackModality`, installed by the first field).
- **Per input** (all on this anatomy, 2026-11-06):

  | Input | Variants | Its own parts |
  |---|---|---|
  | TextField | 14 | none: the reference |
  | TextArea | 14 | field 120 / 160 px, `Padding-Y`, wraps; `Footer` row with `Description` + optional `Counter` |
  | SearchInput | 8 (no `Invalid` / `Success`) | a `Clear` button (`Show clear`, `circle-x`), then the search icon; label off by default |
  | PasswordInput | 14 | a show / hide button inside, exposed (swap its icon to `eye-off`); value dots by default |
  | NumberInput | 14 | `Show unit` / `Unit` suffix, a − / + button on each side (`Show steppers`, which also centers the text through the `Center start` spacer); placeholder 0 |
  | DateInput | 14 | a calendar button inside (both it and the input open the calendar); placeholder `d.m.yyyy`; opens `Calendar` (Surface Raised, same Size) below the field |
  | PhoneInput | 14 | `Country code` button segment (own border, hover, `Focus country code`) + the number `Input` |
  | Select | 14 (`State` Open instead of Editing) | `Show overflow` (Tag), `Clear` (`circle-x`), then the chevron, `Show tags` (`.Select/Tags`, §6i), the `.Select menu` in Open: **absolute, right below the field, covers what's under it** (`Show menu`). No leading icon. |
  | SelectionGroup | 6 (`Type` Checkbox / Radio × `Direction`, M; `Type` Tag Horizontal × `Size` M / S); `Invalid` is a boolean | `Options` (2–5 Checkbox / RadioButton, `Show option 3–5`) instead of a field; Tag: an `Items` slot (§6i) |

  | FileInput | 20 (sparse: `Type` Button: Enabled / Disabled; Dropzone: Enabled / Hover / Drag over / Disabled) | Button (Secondary Brand, Choose file) + `Selection` text, or a dashed Dropzone (Drag files here or browse); `Files` list of exposed `.FileItem` rows (Uploading / Uploaded / Error) |

  Time: TextField with `hh:mm` (no TimeInput).
- **RatingInput** (Eki, 2026-12-29; #115): five stars instead of a field, 0.5 to 5 in half steps, or no rating. `State` Enabled / Hover / Disabled / Read only × `Size` M / S; the stars are `Icon/Size` wide without gaps, in a row of `Component/Height` with `Component/Padding-X` on both sides, in every state.
  - **Anatomy:** Label › Stars › Message › Description. `Invalid` is a boolean that shows the error message; the stars don't change (as SelectionGroup).
  - **Stars:** the private `.RatingInput/Star` (`Fill` Empty / Half / Full × `State`), drawn from the `star` icon's outline. They are the control's own marks, like a radio dot, not icons: `star-filled` is larger than `star`, so swapping icons would make the stars jump. All three fills share one outline.
  - **Colours:** empty `Surface/Raised` + a `Graphic/Secondary` outline; filled `Graphic/Primary` (neutral: a value, not an action). Disabled: a `Border/Disabled` outline without a fill, `Graphic/Disabled` for the value. Read only: `Graphic/Secondary` for the value and the outlines, empty stars without a fill, so it's quieter than a rating you can set (Eki, 2026-12-29).
  - **Hover:** each star has two zones, the first half a half star and the second a full one, also when lowering a rating. Figma draws one example. In `.RatingInput/Star`, `Fill` is the star before the hover: Empty hovered shows half, Half hovered shows full.
  - **Read only** (Eki, 2026-12-29): a rating that can't be changed there, in a row, on a card or as an average. It's the one exception to "a fixed value is text", because the stars are how the value reads, and one component keeps them the same everywhere. Only the label and the stars, in the same box as the input, so it lines up with Tags and controls of its size; no hover, focus, required, message or description. With `Show label` off only the stars are left.
  - **Half stars at both sizes.** The zones are half an `Icon/Size` wide, so prefer M on touch.
  - **Code:** one native range input over the row (`role="slider"`), so it is one focus stop. Arrows step by half a star, Home and End go to 0.5 and 5, Delete and Backspace clear, and so does a click on the current rating. No rating is `null`, never 0, and submits nothing. On touch, drag along the stars; a vertical drag still scrolls. A slider can't carry `aria-required`: say what's missing with `error`. `readOnly` renders no input but one image named by the label and the value ("Rating: 3.5 out of 5"); a value between the steps is drawn to the nearest half star and named as it is.

---

## 6b. Row anatomy (Menu items, ListItem)

`.Menu/Item` (inside `Menu`) and `ListItem` (permanent lists) share one row anatomy, built into each (2026-11-07):

| Part | Menu item | ListItem |
|---|---|---|
| Height | `Component/Height`, fixed | hugs; min `Component/Height` (40 / 56), `Component/Padding-Y` above / below |
| Padding | on the row and on the label block, root gap 0, so the label starts where a `.Menu/Heading` starts: `Component/Padding-X` at M, **`Space/12` at L** (as ListItem), the row `Space/8` at S (Eki, 2026-11-16); Checkbox items the same | `Component/Padding-X` at M; **`Space/12` at L** (Eki, 2026-11-16: balance, and more room for the label). Wider at the end: control rows at L `Space/16`; Static Value rows `Space/12` (M) / `Space/16` (L) |
| Leading icon | `Icon/Size`, `Graphic/Primary` (Danger `Graphic/Danger`) | same (Static: `Graphic/Secondary`) |
| Label | uppercase `Label/XS` / `S` / `M Medium`, truncates | uppercase `Label/S` / `M Medium` (Bold when Selected; content labels such as page titles: code `labelCase="asTyped"`, Figma overrides the text case) + optional Description `UI/S` / `UI/M` `Text/Secondary` (max two lines; one line next to a Value or Tag) |
| Trailing | shortcut (`Text/Secondary`), `check` (Selected), `chevron-right` (Submenu) | Chevron (`Graphic/Primary`, like the leading icon; Danger / Disabled follow the row), Value (+ chevron; `Show chevron` off when the value doesn't navigate), Switch S, Checkbox S, RadioButton S, **Action** (an IconButton Tertiary Neutral: S in M rows, M in L rows, 8 px from the end; a second target such as close or remove) or any controls and short content in its **Actions slot** (`Space/8` apart), on Static rows too; Static: Value, Tag |
| States | Enabled / Hover / Pressed (state layer) / Disabled; `Tone` Danger | same + **Static** (informational: no states, no focus, `Text/Secondary` label) |
| Focus | inset `Border/Focus` ring | same |
| Divider | `.Menu/Divider` (1 px `Border/Subtle`, `Space/4` around); `.Menu/Spacer` (the same space, no line) | `Show divider`: full-width 1 px `Border/Subtle` |

- **Menu:** one component for actions, single / multi select and Select's dropdown: `Surface/Raised`, `Border/Input` on `Component/Stroke`, Shadow M, sharp; an **`Items` slot** (`.Menu/Item`, `.Menu/Heading`, `.Menu/Divider`, `.Menu/Spacer`); `Show search`; `Content` Items / Loading / Empty / Error. Each size has its own default width, and a menu is never narrower than its trigger. Multi select (Checkbox items) is M and L only; `Level 2` indents an option under a parent option, with a guide line; the parent shows checked, unchecked or indeterminate from its options, and toggling it checks or clears them all (Eki, 2026-11-17). Opened menus are absolutely positioned under their trigger and cover what's below.
- **Menu in code (2026-11-16):** no library. `role="menu"` in the top layer (`popover="manual"`); items are `menuitem` (a link is an `<a>`), `menuitemradio` in a single select, `menuitemcheckbox`. Roving focus: hovering an item focuses it, so hover and keyboard share the state layer, and the inset ring shows for the keyboard only. ↑ / ↓ / Home / End / type-ahead skip headings, separators and disabled items; → opens a submenu (hover too), ← goes back; Enter / Space choose. Choosing closes the menu, except checkbox items. Esc, Tab, a press outside, a page scroll and a resize close it, and focus returns to the trigger. It opens below (or above, when only that fits), clamped 8 px inside the screen; a taller menu scrolls.
- **ListItem in code (2026-11-16):** an Action row is two sibling targets (the row link / button and the IconButton), never a button inside a button. `actions` takes any content beside the row's target (#127): the row's hover, focus ring and press still cover the whole row, and only the controls in it take their own clicks. At most three IconButtons. When less than 160 px is left for the icon and label, the actions go on their own line below; on phones, drop what isn't needed first. A Switch / Checkbox / Radio row is a `<label>` holding the control: clicking anywhere toggles it, the row shows the hover and the inset focus ring, and the control drops its own. Static rows are a plain `div`, not focusable.
- **Menu item vs ListItem:** transient choice from a trigger → Menu; part of the page (settings, navigation lists) → ListItem.

## 6c. Calendar

`Calendar` (public) and `.Calendar/Day` (private cell), 2026-11-08:
- **Calendar:** `Size` M (280 × 320) / L (392 × 440), cells `Component/Height` × `Surface` None (inline) / Raised (popover: `Surface/Raised`, `Border/Input` on `Component/Stroke`, Shadow M, `Space/8` padding) × `View` Days / Months / Years (a decade). `Show week numbers` (off; ISO, a 24 / 32 px column) and `Show footer` (off; Today / Cancel / Apply). Every view has the same size.
- **Header:** Tertiary title button with a start icon for the current view (`calendar-week` / `calendar-month` / `calendar-time`), no chevron; it switches Days › Months › Years. Previous / next Tertiary IconButtons.
- **Grid:** weekdays `Label/XS` / `S` Medium `Text/Secondary`, Monday first; always 6 rows; days outside the month are **blank**; no gaps between cells.
- **Cell:** `State` Enabled / Hover / Pressed / Disabled / Blank × `Selection` None / Selected / In range × `Today` False / True. Number `Label/S` / `M` Medium (Bold when Today). **Selected** `Surface/Inverse` + `Text/Inverse` (neutral). **In range** a `Graphic/Primary` band at `Opacity/Pressed`. Hover / Pressed the state layer (`Graphic/Inverse` on Selected). **Today** bold + 1 px inset `Border/Contrast`. `Marker` a 4 px dot. `Focus` an inset ring.
- **Selection:** set on the cells (single, range = Selected ends + In range, multiple). In Figma, set the View first, then the cells: switching View drops the cells' overrides. Applies on click; the footer is for confirm-style pickers.

## 6d. Pagination

`Pagination` (public) with `.Pagination/Page` and `.Pagination/Dot` (private), 2026-11-08, after Astryx's Pagination:
- **Axes:** `Type` Pages / Count / Compact / Input / Dots × `Size` M / L × `Width` Hug / Fill.
  - `Show page size` (Pages, Count): "ITEMS PER PAGE" + a Select.
  - `Show first / last` (Compact, Input): off by default; turn it on for Input.
  - Texts `Range`, `Readout`, `Page`, `Total`.
- **Arrows:** icon-only IconButtons, Tertiary Neutral (`chevron-left` / `-right`, `chevrons-left` / `-right`). Readouts are `UI/S` / `UI/M`.
- **Page cell:** the Calendar day-cell style.
  - Square from `Component/Height`, hugging wider numbers. `Label/S` / `M Medium`.
  - Selected `Surface/Inverse` + `Text/Inverse`. State layer for hover / pressed; inset `Focus`.
  - `State=Ellipsis` "…" is not interactive.
- **Slots:** Pages and Dots are slots. Slot contents keep their own Size, so set the cells' Size when you switch.
- **Dots:** 8 / 12 px in a 24 / 32 px target. The current dot is filled `Graphic/Primary`; the others are hollow `Graphic/Secondary` rings.
- **Period stepper (the old Year browser):** `Type=Compact` with the `Readout` text ("2026", "November 2026"). Width Fill puts the arrows at the edges. Table footers use Hug.
- **Code:** `Pagination` with `type`. A `nav` landmark; the current page `aria-current="page"`; arrows disabled at the ends. Pages shows at most 7 cells (first, last, the current ±1, ellipses), so the width stays steady. Input commits on Enter or blur, clamped. A stepper without `pages` has no end (`onprevious` / `onnext`). `href` makes pages and arrows links.

## 6e. Tabs

`Tabs` and `.Tab` (converted in place, keys kept), 2026-11-08. Neutral underline (option A), after Astryx:
- **`.Tab`:** `Size` M / L × `Selected` False / True × `State` Enabled / Hover / Pressed / Disabled.
  - Parts: optional `Start icon` › `Label` › optional `Count` (an exposed Informative Tag, Size S).
  - Label: uppercase `Label/S` / `M` Medium in `Text/Secondary`. Selected: **Bold** `Text/Primary` + a `Graphic/Primary` indicator on `Component/Stroke-Selected`. Never brand.
  - State layer for hover / pressed; inset `Focus` ring; Disabled = `Text/Disabled` with no state layer.
- **`Tabs`:** `Size` × `Width` Hug / Fill; a `Tabs` slot.
  - `Show divider` (on): one `Border/Subtle` rail drawn by the strip, not by each tab.
  - `Show overflow` (off): an end fade (`Surface/Background` under an alpha mask) + a "More tabs" IconButton. Use `Surface/Raised` inside cards.
- **Width:**
  - In Figma, Fill = equal widths with one-line, truncated labels.
  - In code, Fill shares the leftover space (`flex: 1 1 auto`).
  - **A tab's minimum width is its selected (bold) width**, so selection never shifts the layout (a hidden bold copy of the label reserves it).
- **Tabs vs `Choice`:** Tabs switch views or sections. A `Choice` group (SelectionGroup Tag) switches a mode or filter of the same content.
- **Code:** `Tabs` with `items`. Without hrefs, a `tablist` (one Tab stop, arrows / Home / End select at once); with hrefs, a `nav` of links (`aria-current="page"`). Show overflow is automatic: when the tabs don't fit, the row scrolls under the end fade and "More tabs" opens a Menu of the hidden ones. In a Panel header, the panel's size and no rail (`divider={false}`).

## 6f. Notification

`Notification` (converted in place, keys kept), 2026-11-08. **One component in Figma and in code** (`Notification` with `type`; toasts through `Toaster` + `toast()`, 2026-11-17):
- **Axes:** `Type` Inline / Banner / Toast × `Status` Info / Success / Warning / Danger × `Size` M / L. Subtle only; **Strong** (solid status fills) is v2 and needs on-status text tokens first (white on `Surface/Warning` is 1.95:1).
- **Anatomy:** a filled status icon (`Graphic/{Status}`) › `Title` (`UI/S` / `M` SemiBold, `Show title`) + `Text` (`UI/S` / `M`, wraps); the first line is centred on the icon › `Action` (an exposed Button Tertiary Neutral S, `Show action`) › `Dismiss` (IconButton Tertiary Neutral S, `Show dismiss`). The action and dismiss buttons are S at both sizes.
- **Spacing:** padding `Space/8` × `Component/Padding-X` at M, `Space/12` all round at L. No gap between the parts: the text block carries its own start and end padding (`Component/Padding-X` at M, `Space/12` at L), so the end keeps its space when there's no action or dismiss, and the action and dismiss sit side by side.
- **Surface:** `Surface/{Status}Subtle` with a `Border/{Status}` edge on `Component/Stroke`, drawn **outside** the box (it takes no space from the layout; code draws it on a `::before`):
  - Inline: start edge.
  - Banner: bottom edge.
  - Toast: top edge + Shadow M.

  Info is neutral (§3): `Surface/Raised`, a `Border/Input` edge and a `Graphic/Secondary` icon.
- **Field status message:** Inline with `Show title` and `Show dismiss` off, at the field's size.
- **Banners:** usually not dismissible.
- **Toasts:**
  - Bottom end, max 5 at a time.
  - Info / Success auto-hide after 5 s; Warning / Danger stay. Pause on hover and focus.
  - Never the only place an error is shown.
- **Code (2026-11-17):** Inline and Banner have no live role unless the app passes `role="status"` (or `"alert"` when urgent) for one that appears after load. The dismiss button exists only when there's a dismiss handler. `Toaster` is a labelled region in the top layer with a polite live list; Warning and Danger toasts are alerts. Hover or focus in the stack pauses every timer; an action also dismisses its toast. Toasts fade in from the bottom and fade out.

## 6g. Containers (Card, Panel, Accordion)

`Card`, `Panel` (its own component since 2026-11-16), `Accordion` and `.Accordion/Item` (rebuilt 2026-11-08) share one container standard, built into each, not nested. Each component's description and its page's Usage frame hold the anatomy; this section holds the shared rules:
- **Surface:** sharp, no shadow (shadows are for floating things).
  - **Raised:** `Surface/Raised` + 1 px `Border/Subtle`.
  - **Outline:** no fill + a border only.
  - **Card border at rest:** `Border/Subtle` when Static, `Border/Input` when Clickable or Selectable (2026-11-16). Panel: `Border/Subtle`.
  - **Muted:** `Surface/Foreground`, no border.
- **Card header:** optional start icon › title `UI/M` / `L` **SemiBold**, sentence case + description `UI/S` / `M` `Text/Secondary` › trailing parts (an exposed Informative Tag S; an IconButton menu; a Radio indicator, an arrow, or a chevron).
- **Panel header:** title `Label/M` / `L` **Bold**, uppercase, `Text/Secondary`, with the link arrow after it (`Interaction=Link`) or a Tabs row after it filling the header's height (`Interaction=Tabs`; code `tabs`), and the fold chevron before it (`Show accordion`; code `collapsible`) › Tag › Action (Primary Brand) › menu; controls S in M, M in L. The title keeps its width; the tab row gives way. Then a full-width divider (Muted: a `Surface/Background` gap line). `Open` (Accordion) shows the divider and Body.
- **Body:** a slot. **Footer:** exposed Buttons at the container's size. **Panel's footer** is different (`Show footer` / `footer`, #75): a bar after the content that mirrors the header (`Component/Height`, `Space/8` inline, the header's divider above it), for actions that stay put while the body scrolls; controls S in M, M in L. It folds with the content. In Figma, Body and Footer are slots, the footer's divider shown with it. A Panel grows with its content and is no scroll container, so the wheel scrolls the page (#107). Only a Panel of fixed height scrolls its content, on request (`scrolls`), with the EDS scrollbar at the panel's edge in the end padding (Width S in M panels, M in L; the end padding gives up the scrollbar's width, so nothing moves when it appears).
- **Size:** M / L. Padding `Space/16` / `Space/24`; gaps `Space/12` / `Space/16`. Accordion headers are `Component/Height` (padding and gap `Space/12` / `Space/16`, icon to title `Space/4` / `Space/8`).
- **Interaction:**
  - **Clickable card:** state layer + `Border/Strong` on hover / pressed; outset `Focus`. The only nested control allowed is the overflow menu (no footer).
  - **Clickable card arrow:** `Graphic/Secondary` (it isn't a control); on by default (`Show arrow` / `hasArrow`); turn it off when the end holds a menu or other content. Its icon swaps (`Arrow icon` / `arrowIcon`, default `arrow-right`), e.g. `external-link` on a card that opens another site. A card that opens a new tab says so to screen readers (`isExternal`); the icon alone doesn't.
  - **Selectable card:** an always-visible RadioButton (or Checkbox); Selected adds an inset `Border/Contrast` ring on `Component/Stroke-Selected`.
  - **Accordion header:** the whole header is the toggle, except the controls in its Actions.
- **Accordion styles:** **Flush** = rows with `Border/Subtle` rails. **Outline** (Contained until 2026-12-29) = each item in its own `Border/Input` border, no fill, `Space/8` / `Space/12` apart. Slot items keep their own Style / Size. A disabled Flush item keeps its `Border/Subtle` rail (the rail is the boundary with the next item); a disabled Outline item's own border is `Border/Disabled` (2026-12-01).
- **Accordion is not for navigation** (Eki, 2026-12-01): an app sidebar needs a current-view state and nav-legend headers, so it gets its own component, not an Accordion size.
- **`.Accordion/Item`** (simplified by Eki, 2026-11-14): 16 variants, `Style` × `Size` × `State` (Enabled / Hover / Pressed / Disabled).
  - **`Open`** is a boolean that shows the `Body` slot, not a variant. It has no effect on Disabled (a disabled item stays closed).
  - **Header:** chevron › optional start icon › title `UI/M` / `UI/L` **SemiBold** (no description; the Card header keeps its description) › optional Actions slot (any component; by default a Tag and an IconButton, both S in M and M in L). Chevron and start icon are `Graphic/Secondary`.
  - **Chevron:** one Size step below the item (S in M, M in L). Figma always shows `chevron-down`, open or not; code turns it 180° when open (Medium · Standard).
- **Code:**
  - Card and Panel titles and accordion headers sit in headings at the right level (`headingLevel`: Card `h3`, Panel `h2` by default).
  - A clickable card has one stretched link or button on its title; the menu sits above it as its own target.
  - A selectable card's input is named by the title; a label over the whole card toggles it, so body text there isn't selectable and holds no links.
  - The Body spaces its parts with the Content gap (code only; Figma's slot has none).
  - A folded Panel hides its Body but keeps it mounted.
  - Accordion items are buttons with `aria-expanded` / `aria-controls`, in `single` or `multiple` mode. Figma's `Style` is `variant` in code (`style` is an HTML attribute).
  - A closed Accordion body stays mounted, `hidden="until-found"` where the browser has it, so in-page search and text links open the item; a URL hash that names an item, or an element in its body, opens it too.
  - An Accordion header grows when its title wraps; the chevron, icon and actions stay on the first line. Figma cuts a long title to one line; code doesn't truncate (Eki, 2026-12-29).
  - Accordion actions sit next to the toggle button, not inside it: a button can't hold another one. An IconButton there takes its size from the header; a Tag always sets its own, so give it `size="m"` in an L accordion.

## 6h. Overlays (Dialog, Drawer, CommandPalette)

`Dialog`, `Drawer` and `CommandPalette` (2026-11-08) share one overlay standard, after Astryx. Menu and Toast are lighter overlays (Shadow M, no scrim).
- **Surface:** `Surface/Raised` + 1 px `Border/Subtle` + **Shadow L**, sharp, on a **`Surface/ModalOverlay`** scrim (a dim, no blur).
- **Header bar:** `Component/Height`, a bottom `Border/Subtle` divider, title `UI/M` SemiBold, close IconButton S. Dialog (2026-12-09): an optional back IconButton S before the title (`Show back` / `onback`), the header starts at `Space/8` with no gap and the title padded `Space/8` on each side, and its header and footer dividers sit outside the bars.
- **Body:** a slot, `Space/24` padding.
- **Footer bar:** 64 tall, a top divider. Optional start control, then the secondary and primary actions at the end. **Primary actions are Brand** (Danger in a destructive Alert).
- **Width:** the only size axis.
  - Dialog: S 400 / M 560 / L 720.
  - Drawer: M 400 / L 560.
  - The content is always M.
  - Note: `Width` S / M / L means a fixed width here; elsewhere, `Width` Hug / Fill means sizing behaviour.
- **Dismissal by purpose:**
  - info: close button, Escape or a scrim click;
  - form: ignores the scrim click while there's unsaved input;
  - Alert (`alertdialog`): only its actions.

  Focus moves in on open, stays inside, and returns to the opener on close.
- **Dialog in code (2026-11-17):** a native `<dialog>` opened with `showModal()`; the page behind is inert and doesn't scroll. The secondary action closes it; the primary only runs, and the app closes it when the work is done. A dialog with `dirty` ignores the scrim click. Focus goes to an `autofocus` field, else an Alert's Cancel, else the title. Long content scrolls the body, so there's no Overflow prop. A toast shows above an open dialog but can't be clicked until it closes (the page is inert).
- **Drawer:** `Placement` End / Start / Bottom (start / end mirror in RTL). Bottom = the mobile sheet with a drag handle and a full-width primary.
- **CommandPalette:** results reuse `.Menu/Item` / `.Menu/Heading` / `.Menu/Divider`. Key hints are Informative Tags S. Content Results / Empty / Loading / Error. The header is a SearchInput (label hidden) and a close IconButton the field's size, the field's padding all round (Eki, 2026-11-17). On phones it's a bottom sheet like Drawer's Bottom: handle, a header with the title and close, the results, then the search at the bottom; no key hints.
- **Overlays in code (2026-11-17, `code-drawer-palette-v1.md`):** Dialog, Drawer and CommandPalette share one modal base and `overlay.css` (header, body, footer). **Drawer:** modal only; End / Start leave at least `Space/48` of scrim on narrow screens, and `--eds-drawer-width` overrides the width; Bottom hugs up to 90 % of the screen, shows the primary only, and drags down to close (not while `dirty`). **CommandPalette:** a combobox input and a listbox; the app supplies and filters the results; arrows wrap and skip disabled results, Enter runs and closes, Escape clears the query, then closes; no built-in shortcut. Below 600 px it's the bottom sheet, which drags down to close.

## 6i. Selection (SelectionGroup Tag, .Select/Tags)

SelectionGroup `Type=Tag` and the removable tags under a multi-select Select (2026-11-08). SegmentedControl is retired: its joined groups live on as `Choice` (public, built from Tag and IconTag, 2026-11-15), on its own or inside SelectionGroup.
- **SelectionGroup `Type=Tag`** (Size M / S, Horizontal only):
  - The field anatomy (Label + required, Message, Description) around a wrapping **`Items` slot** (`Space/8` both ways).
  - The slot mixes **Tag or IconTag (Selectable)** for single on / off toggles, **`Choice`** for joined pick-one groups, and a **Tertiary IconButton** (add). Everything takes the group's size.
  - `Invalid` is a boolean that shows the error message (renamed from `Danger`, 2026-11-11).
- **`IconTag`** (2026-11-15, Tag page): Tag's variants minus Removable, as a `Component/Height` square with one `Icon` (default `dots-vertical`) and a hidden `Label`. Status variants show their fixed status icon. For icon-only toggles and view modes.
- **`Choice`** (public since 2026-11-15, Tag page; `Type` Tag / IconTag = code `iconOnly`, `Size` S / M): 2+ Tag or IconTag items (`Variant=Selectable`) in its `Items` slot, one selected, or at most one when the group is deselectable (see §4 Joined groups). A single toggle is a Tag or IconTag, never a one-item `Choice`. View modes (List / Grid / Map) are a `Choice` of IconTags; their hidden `Label` is the accessible name.
- **Code** (`Tag`, `IconTag`, `Choice` in `@nexude/eds`): toggles are buttons with `aria-pressed`; a Selectable tag with `href` is the current-page link (`aria-current`); `Choice` is a named `radiogroup` whose items are radios (one Tab stop, arrows move focus and selection, skipping disabled). `deselectable` (2026-11-29, #68): activating the selected item clears the group, for values that can be "not recorded"; arrows never clear. `layout="stacked"` (#69, code only so far): items share the row's width and show their icon or emoji above the label, `2 × Component/Height` tall, for scales such as mood. Inside a `Choice`, the 44 px hit area at S grows only vertically, so neighbours don't overlap: prefer M groups on touch. The add button needs a label ("Add topic").
- **`.Select/Tags`** (Size M / L follows the field):
  - Removable Tags S (M fields) / M (L fields) in a wrapping list.
  - Collapsed shows the first rows + "Show all (n)" (`chevron-down`); Expanded shows every pick + "Show less" (`chevron-up`); "Clear all".
  - Actions are **Tertiary Neutral**: clearing a filter isn't destructive.
  - Disabled: disabled tags, no remove buttons, no actions.
- **Removable Tag:** the Informative look + a separate Tertiary IconButton `x` (accessible name "Remove <label>"), its own focus stop. The tag itself isn't interactive (after Astryx Token).

## 6j. Scrollbar

`Scrollbar` (2026-11-17): `Orientation` Vertical / Horizontal × `State` Enabled / Hover × `Width` M / S.
- **Anatomy:** M (the default) is a 16 track with `Space/4` around an 8 thumb; S (2026-12-03) an 8 track with `Space/2` around a 4 thumb, for narrow places such as a SideNavigation, where it fits in an 8 px padding. The thumb is `Border/Input`, `Radius/Minimal`. No arrow buttons.
- **When it shows:** while the scrolling area is hovered or holds focus; the thumb is transparent at rest. Hovering the scrollbar adds the state layer (`Graphic/Primary` at `Opacity/Hover`) over the whole track; dragging, `Opacity/Pressed`.
- **Motion** (Eki, 2026-11-17): the thumb and the track's state layer fade in with `Easing/Enter` and out with `Easing/Exit`, Medium. The track's state layer waits 200 ms first, so crossing the scrollbar quickly doesn't flash it; Pressed starts at once.
- **Room:** scrollable content keeps room for it, so the content doesn't move when it appears. An overlay body's padding already holds it.
- **In code:** the browser's own scrollbars, styled by `scrollbar.css`: `.eds-scroll` on a scrolling element or `<html>`; `data-scroll="x"` for a sideways-only area (no side gutter); `data-scroll-width="s"` for Width S. Browsers don't delay or animate the scrollbar's own hover, so the delayed track hover needs the `scrollbar` action (`use:scrollbar`); without it, the hover is instant. Chromium and Safari get the exact sizes, Firefox a thin scrollbar in the same colours; touch screens and forced colours keep the system's.

## 6k. Table

`Table` (2026-11-22): a list of records in rows and columns. Not a layout grid, and not a spreadsheet.
- **Anatomy:** a header row (`Surface/Raised`, `Label` text in `Text/Secondary`) over body rows; one `Border/Subtle` rule under every row on `Component/Stroke`, drawn inside the row so a row stays `Component/Height`. `Column rule` (code `columnRules`) adds vertical rules. No zebra rows.
- **Cells** (`.Table/Cell` `Kind`): Header, Lead (the row's name, UI Medium, an optional icon or emoji), Text, Meta (`Text/Secondary`), Number (end-aligned, tabular figures), Tag, Checkbox, Actions (fixed width, end-aligned). A cell's secondary value sits on the same line at S and M and on a second line at L: use L when a column needs two lines.
- **S is dense and draws some kinds its own way:** the tag is a plain `Label/XXS` label, the checkbox a 16 px box, Actions have no padding.
- **Rows:** Hover and Pressed are the state layer recipe (§4) on rows that link; Selected is a 2 px `Surface/Inverse` bar on the start edge (neutral, no fill); keyboard focus is the inset ring over the whole row.
- **States:** Empty / Error replace the body with one block under the header (Error has a Retry Tertiary Button), like Menu and CommandPalette. Loading shows skeleton rows (each cell kind has its own, `Loading` on `.Table/Cell`) and a `LoadStatus` row; `Show load status` adds that row under loaded rows while more are coming (§4, Content loading).
- **In code:** a native `<table>` (not a grid: links, checkboxes and buttons in cells are ordinary Tab stops), named by its caption. The lead cell is the row header and holds the row's one link; a stretched link makes the whole row the click target, with controls above it. Sorting is controlled (the app sorts; the header shows `aria-sort`). Long text truncates with an ellipsis; the full text shows in a tooltip when it's cut off (§6l). A `Border/Subtle` frame closes the table (the last row draws no rule of its own); its scrollbars sit inside the frame, set off from the rows by a rule. The header sticks: inside the table when the table scrolls both ways, or to the view around it when the table doesn't scroll (`scroll`, Table scroll plan T1). A table scrolls sideways when it's too wide, with no room kept for a vertical scrollbar, and can keep its first column in view.

## 6l. Tooltip (2026-12-02)

`Tooltip`: a short plain-text label or hint for the control next to it. The component is the bubble; its description holds the look.
- **Three uses, one bubble:**
  - **Label:** an icon-only control's name. IconButton and IconTag (Link, Selectable) show their `label` by default (`tooltip={false}` turns it off); the bubble is `aria-hidden`, because `aria-label` is already the name.
  - **Hint:** extra information for a focusable control, linked with `aria-describedby`.
  - **Truncation:** the full text of a cut-off label, only when it's actually cut off; `aria-hidden`, since the full text is in the page. ListItem `truncate`, Table cells and headings, Select's value, Menu item labels and FileInput file names have it built in.
- **Toggletip:** the same bubble on click, from an IconButton Tertiary Neutral `info-circle`, for explanation people open on purpose, also on touch. Its text is announced through a status region.
- **The trigger must be focusable** (a dev warning otherwise): hover-only content can't be reached by keyboard or touch. Static extra information is shown as text or put in a Toggletip. Truncation is the exception.
- **Plain text only,** a sentence at most, never the only place for essential information or errors.
- **`Placement`** Top (default) / Bottom / Start / End: the side of the trigger; the arrow tip sits `Space/4` from it. Code flips to the opposite side when it doesn't fit and keeps 8 px from the viewport edge; start / end mirror in RTL. Scrolling moves it with its trigger.
- **Timing:** hover opens after 500 ms; keyboard focus at once (a mouse click doesn't open it). Once one is open, the next opens at once. The pointer can move onto the bubble (100 ms grace). Escape, a press on the trigger and blur close it. No tooltip on touch. Motion: Fast · Enter, fade + Nudge; Fast · Exit (§4 Motion).

## 6m. SideNavigation (2026-12-03)

`SideNavigation`: app navigation in a sidebar. The anatomy lives in the component descriptions and the page's Usage frame; the rules:
- **Parts:** an optional header, the sections (they scroll and fill the height), an optional footer pinned to the bottom. A section is an uppercase legend (`Label` Medium, `Text/Secondary`) over its rows; it can collapse (the legend is the toggle) and have an action (default `plus`). One level only: no nested sections.
- **Rows:** `Component/Height` (M or L, one size per navigation), an optional icon or emoji, a one-line UI Medium label (an ellipsis and the overflow tooltip when it's cut off), an optional count, an optional action after the row (never inside it).
- **The current view:** exactly one row: a 2 px `Graphic/Primary` bar at the start + SemiBold label, no fill. Code: `current` sets `aria-current="page"`; the app decides which row is current.
- **Semantics:** a `nav` landmark with a label; each section a list named by its legend, which is a label, not a heading; a collapsible legend is a button with `aria-expanded`, its list stays mounted when closed.
- **Phones:** below the Laptop breakpoint (1024 px), the same navigation goes in a Drawer (Start), opened by a menu IconButton; picking a row closes it.
- **Not for:** in-page tabs (Tabs), collapsible content (Accordion), lists of records (ListItem, Table). App-specific looks, such as boxed sections, stay in the app (Eki, 2026-12-03).

## 7. Lifecycle

| Status | Meaning |
|---|---|
| **Draft** | Being specified or rebuilt. Don't use it in projects. |
| **Beta** | Built to these conventions, but hasn't passed the readiness check yet. |
| **Stable** | Passed the readiness check, and it's safe to build code from it. |
| **Deprecated** | Being removed. It names its replacement. |

The first line of every component description is `Status: <status>`. That line is the only place a component's status is kept: doc frames carry no status label. The list of every component and its status is generated from those lines: [`component-status.md`](component-status.md).

**Readiness check (Beta → Stable):**
- [ ] **API:** names follow this page, no dead properties, no default names.
- [ ] **Tokens:** no raw colour, spacing or radius. A Size or Breakpoint mode is set on every variant. Text uses styles.
- [ ] **States:** every state the code supports is drawn.
- [ ] **Accessibility:** contrast passes in Light and Dark (including hover and pressed), status is never colour alone, and the S hit area is noted.
- [ ] **Docs:** description written (purpose, when not to use), Code Connect mapped.
- [ ] **No orphaned or deprecated dependencies.**

**Deprecating:**
1. Set the status to Deprecated and name the replacement.
2. Move the component to the quarantine page. That keeps its key, so instances stay linked.
3. Check usage in consuming files.
4. Publish.
5. Delete only after consumers have moved.

---

## 8. Don'ts

- No theme variants, no default names, no raw values.
- No local icon copies. Icons come from EDS Icons only.
- No HDS assets, copy or colour names.
- No new hover or pressed colour tokens. Use the state layer.
- No icon-only Button. Use IconButton.
- No native `title` attribute for tooltips. Use Tooltip (§6l).

---

### Migration notes (remove when done)
- `Component/Stroke` is bound on Button (Secondary), Tag and every input on the section 6 anatomy.
- `Component/Stroke-Selected` is bound on RadioButton and every input on the section 6 anatomy (selected Tag and IconTag are filled since 2026-11-14).
- `Year browser` is now Pagination `Type=Compact`.
- `Status tag` is deprecated (use Tag). One instance remains: the count badge in Header › `.Dropdown.link`.
- The old control height rule (a content area with min / max height bound to `Icon/Size` plus `Padding-Y`) is being replaced by the §5 recipe. Don't copy it; migrate it when you touch the component.
- Most components don't follow this page yet; they are brought in line one by one.
