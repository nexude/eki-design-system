# EDS Conventions

**Status:** Draft · **Applies to:** every component in EDS Components, and the code library built from it.
This page is the contract between Figma and code. A component that follows it can be coded without guessing, and one that doesn't is flagged rather than copied.

---

## 1. Naming

### Components
| Rule | Example | Not |
|---|---|---|
| Public components: PascalCase, matching the code export | `Button`, `IconButton`, `TextField`, `StatusTag`, `SideNavigation` | "Icon button", "Text field", "Side navigation" |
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
- Directional names are `start`/`end`, never `left`/`right`.

---

## 2. Shared axes

| Property | Values | Code | Notes |
|---|---|---|---|
| `Size` | S / M / L (XL only where needed) | `size="sm" \| "md" \| "lg" \| "xl"` | Each variant sets an explicit mode on the Foundations **Size** collection. |
| `Breakpoint` | XL / L / M / S / XS | layout via CSS media queries | Only for breakpoint-driven components. Each variant sets an explicit **Responsive** mode. Never "Size" with px labels, "Device" or "Desktop/Mobile". |
| `Variant` | Primary / Secondary / Tertiary | `variant` | Button, IconButton. |
| `Color` / `Tone` | Brand / Neutral / Info / Success / Warning / Danger | `tone` | Only the values a component needs. Never Teal, Monochrome, Error, Failure or Alert. |
| `State` | Enabled / Hover / Pressed / Disabled (+ Loading on Button and IconButton) | CSS `:hover`, `:active`, `disabled`; `isLoading` | Never "Default" or "Active". Loading = the disabled look plus a spinning `loader-2`. |
| `Focus` | boolean | `:focus-visible` | Never a State value. |
| `Selected` | True / False | `isSelected` / `aria-selected` | A persistent state, not an interaction. |
| `Status` (inputs) | None / Info / Success / Warning / Danger | `status={{ type, message }}` | Danger sets `aria-invalid`. |

**Never variants:**
- Theme. Light and dark come from the Color collection mode.
- Layout or behaviour mixed into `Type`. Split those into their own properties.

---

## 3. Colour

- **BrandTeal is for interactive things:** clickable, selected or current. Status, info, decoration and structure use NeutralTeal or status tokens.
- **Status vocabulary:** Info, Success, Warning, Danger. Neutral and Brand are tones, not statuses.
- **Info has no tokens of its own:** `Surface/Foreground` (fill), `Graphic/Secondary` (accent and icon), `Text/Primary` (text).
- **Status is never colour alone.** Info, Success, Warning and Danger always come with an icon.
- **Bind every colour to the Foundations Color collection.** Never to primitives, never raw.
- **Icons use the `Graphic/*` counterpart of the label's `Text/*` colour**, e.g. `Text/Inverse` → `Graphic/Inverse`.

---

## 4. Interaction states

| Element | Hover | Pressed | Focus |
|---|---|---|---|
| **Controls** (buttons, IconButton, tags, menu items, tabs, accordion headers, pagination, checkbox and radio) | state layer × `Opacity/Hover` (8) | state layer × `Opacity/Pressed` (12) | `Border/Focus` ring, keyboard only |
| **Text fields, Select** | border `Border/Input` → `Border/Strong` | n/a | border → `Border/Contrast`, inside the field, mouse and keyboard, no outer ring |
| **Links** | 1 px underline at rest, plus a state layer tinted `Graphic/Brand` | same, × `Opacity/Pressed` | `Border/Focus` ring, keyboard only |
| **Disabled** | none | none | not focusable |
| **Loading** (Button, IconButton) | none | none | stays focusable (`aria-disabled` + `aria-busy`), with a ring on keyboard focus |
| **Selected** | `Surface/Selected` + state layer on top | same | same as the control |

### State layer recipe
- **Figma:**
  - A rectangle named `State layer` as the first child.
  - Absolute position, constraints Stretch / Stretch.
  - Fill bound to the **`Graphic/*` counterpart of the control's label colour** (the same variable as its icon), e.g. `Text/Inverse` → `Graphic/Inverse`.
  - Layer opacity bound to `Opacity/Hover` or `Opacity/Pressed`.
  - Hidden in Enabled.
- **Code:**
  - `::before { inset: 0; background: var(--state-layer-color); opacity: var(--opacity-hover) }`. Each tone sets `--state-layer-color` to its `Graphic/*` token (the icon colour). `currentColor` only works where the `Text` and `Graphic` values are identical, which isn't true for Brand, Success and Danger in light mode.
  - Inline links use `background-color: color-mix(in srgb, var(--state-layer-color) var(--opacity-hover), transparent)` with `box-decoration-break: clone`, so the tint follows line wraps.
- **Why the label's colour role:** it always contrasts with the fill, so the change is visible on every tone and on inverse fills. In practice it darkens in light mode and lightens in dark mode.

**Rules:**
- **Links:**
  - **The Link component** (standalone links, navigation) follows the height model: `Component/Height`, `Component/Gap`, S / M.
  - Its label uses `UI/S Medium Underline` / `UI/M Medium Underline`, which are text styles with a built-in 1 px underline. Underline overrides don't survive on text bound to a component property.
  - **Inline links** in running text are not components. Select the range in the body text and apply `Text/Brand` + underline at 1 px; the body text style stays. Code: `text-decoration: underline; text-decoration-thickness: 1px`.
  - **Hover / pressed area (K3):** the Link component tints its full bounds (24 / 40 px, like buttons). Inline links tint **only the text row** (the line box of each line), via the `color-mix` background on the inline element.
  - Visited isn't drawn; the browser handles it.
- **Loading:**
  - The disabled look, plus `loader-2` in the start icon (IconButton: in place of the icon) and a context label ("Saving…").
  - In code, never the HTML `disabled` attribute: use `aria-disabled` + `aria-busy` and ignore activation while busy.
  - The loader spins (motion token) and is `aria-hidden`. Reduced motion slows or stops it.
- Focus is never an overlay.
- Text, graphic and border colours don't change on hover. The overlay is the signal.
- Inputs are the exception: they change border colour.
- Don't use `*/BrandHover`, `*/BrandActive`, `Surface/NeutralHover`, `Surface/HoverOverlay` or `Surface/ActiveOverlay` in new work. They are being retired.

---

## 5. Sizing

| Token (Size collection) | S | M | L | XL | Use |
|---|---|---|---|---|---|
| `Component/Height` | 24 | 40 | 56 | 80 | Height of single-line controls |
| `Component/Padding-X` | 4 | 8 | 16 | 24 | Horizontal padding of controls |
| `Component/Padding-Y` | 4 | 8 | 12 | 16 | **Density:** vertical padding of variable-height elements only (TextArea, multi-line rows) |
| `Component/Gap` | 4 | 8 | 12 | 16 | Gap inside controls |
| `Component/Radius` | 0 | 0 | 0 | 0 | Control corners |
| `Component/Stroke` | 1 | 1 | 2 | 2 | Border width of inputs and outlined controls (e.g. Secondary buttons). Same values as `Icon/Stroke`, set independently. |
| `Icon/Size` | 16 | 24 | 32 | 32 | Icon frame |
| `Icon/Stroke` | 1 | 1 | 2 | 2 | Icon stroke |
| `Container/Padding-X` / `-Y` | 16 | 24 | 32 | 48 | Cards, dialogs, callouts |
| `Container/Gap` | 8 | 16 | 24 | 32 | Gap inside containers |

**Controls:**
- Height = `Component/Height`, with content centred vertically and no vertical padding.
- Text scales with the viewport (Responsive text sizes) while the height stays fixed, and the width hugs the text.
- **Token groups:** controls use `Component/*`, containers use `Container/*`, icons use `Icon/*`. Don't add component-specific tokens; flag a component that can't fit.
- **Off-scale values:** snap to the nearest step, ties round down. Negative gaps, 1 px border compensation and large layout insets stay raw.
- **Hit area:** S controls are below touch-target size. Code extends the hit area to 44 px, and the visual size stays.

**Text size:**
- Typography goes through text styles only. Never set a font size or family directly on a layer.
- **M, L and unsized components:** text ≥ 12 px at every breakpoint. Input value text ≥ 16 px (prevents iOS zoom on focus).
- **S components:** may go below this for now. Known and accepted, to be fixed later through the text size variables, not per component.

---

## 6. Input anatomy

Every input (TextField, TextArea, Select, NumberInput, DateInput, …) uses the same parts:

1. **Label.** Required. `Show label` = False hides it visually but keeps it for screen readers.
2. **Required / optional indicator.**
3. **Field.** Height `Component/Height`, border `Component/Stroke`, states per section 4.
4. **Description.** Optional helper text.
5. **Status message.** With an icon, shown when `Status` ≠ None.

These live once as private parts (`.Field/Label`, `.Field/Message`) and are reused. They aren't rebuilt per input.

---

## 7. Lifecycle

| Status | Meaning |
|---|---|
| **Draft** | Being specified or rebuilt. Don't use it in projects. |
| **Beta** | Built to these conventions, but hasn't passed the readiness check yet. |
| **Stable** | Passed the readiness check, and it's safe to build code from it. |
| **Deprecated** | Being removed. It names its replacement. |

The first line of every component description is `Status: <status>`.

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

---

### Migration notes (remove when done)
- `Component/Stroke` is bound on Button (Secondary), SearchInput, NumberInput and Text field. Other inputs keep raw borders until their rework.
- Most components don't follow this page yet. The audit plan (`docs/figma-component-audit.md`) tracks them one by one.
