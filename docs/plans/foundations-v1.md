# Foundations v1: inventory and plan

**Status:** decisions in (Eki, 2026-11-08); Eki made the first value and cleanup edits; next: Border/Disabled merge, Size re-map, shadow spike, F11 plan · **Scope:** every variable and style in EDS Foundations (`gkmwNoERrsL3z1OEGu7mY6`) and EDS Components (`iJg1kse3qPPqQuzszoG7Qf`) · **Date:** 2026-11-08

**Full per-token tables:** [`foundations-v1-tables.md`](foundations-v1-tables.md): one row per variable, colour primitive and style (281 rows).

## How the numbers were counted
- **Whole Components file:** every page, 21,344 nodes and 6,317 instances (7,527 instance overrides).
- **In components:** bindings on layers inside a component or component set. This covers:
  - direct bindings on the main component's own layers;
  - overrides on instance sublayers inside it, e.g. an icon colour set on the Button's icon instance.

  Layers inherited unchanged from a nested instance are **not** counted again, so a token used once in `.Menu/Item` counts once, not once per Menu.
- **Docs:** the same, on everything outside components (docs frames, the Foundation swatch page, Overview, examples).
- **Components:** the number of distinct component sets that use the token.
- **Text styles:** a styled text layer reports the style's font variables as its own, so those are counted as **style** uses, not variable uses.
- **Primitives:** they're only alias targets for the semantic tokens. "0 direct" doesn't mean unused (e.g. `Space/40` is `Component/Height` M).
- **Caveat:** the counts are bindings, not instances on screens. They measure how widely the system relies on a token, not how many pixels it paints.

## Summary

| Collection / styles | Where | Items | Used in components | Unused anywhere (0 / 0) |
|---|---|---|---|---|
| Primitives (Space, Radius) | Foundations | 20 | 7 directly (the rest via Size aliases) | 9 Space + 4 Radius direct |
| Primitives (Color ramps) | Foundations | 79 | via the Color aliases only (hidden, no scopes) | see the ramp table |
| Size | Foundations | 12 (modes M / S / L / XL) | 9 | 2 (`[CONTAINER]/Padding-X`, `/Gap`) |
| Color | Foundations | 70 (68 colours + 2 opacities, Light / Dark) | 47 | 0 (but 21 have **0 component uses**) |
| Responsive | Components (local) | 26 (Desktop / Tablet / Mobile) | 4 direct (14 text sizes via text styles) | 12 |
| Brand | Components (local) | 7 (Instrument / Timeless) | 2 direct (fonts via text styles) | 5 |
| Text styles | Components | 59 | 41 | 18 |
| Effect styles | Components | 3 | 2 | 0 (Shadow S: docs only) |
| Grid styles | Components | 5 | 5 (Hero only) | 0 |

**Explicit modes set on layers:**
- **Size:** M 1,447 · L 1,120 · S 599 · **XL 2**.
- **Color:** Light 70 · Dark 117 (docs only).
- **Responsive:** 32 (Desktop / Tablet / Mobile).

**Raw values left inside components:**
- **Fills:** 205, mostly the legacy `xx_Dropdown` (159).
- **Spacing:** 2,335 unbound values: Hero 589, `.Header.LanguageSelector` 364, `xx_Dropdown` 184, Footer 123, Tooltip 160, `.SideNavigation/Item` 80, Stepper 75, Step-by-step 72, `.Table.Cell` 67, Breadcrumb 54, CookieConsent 74, **Checkbox 33**.
- **Radii:** 17 (`.Step` 13).
- **Unstyled text layers:** 90 (Hero 37, `.Header.LanguageSelector` 16, `xx_Dropdown` 14, `.Step` 4).

---

## 1. Color (Foundations, 70)

Columns: **In comp.** = bindings in components · **Docs** = bindings outside components · **#** = component sets.

### Surface (23)
| Token | Light / Dark | In comp. | Docs | # | Main use (top components) | Bound to |
|---|---|---|---|---|---|---|
| `Surface/Background` | NeutralTeal/80 / 05 | 328 | 396 | 12 | Table column, Hero, Header parts, `.Table.Cell`, Tabs fade | fill |
| `Surface/Foreground` | NeutralTeal/90 / 10 | 218 | 137 | 12 | Card (Muted), Table column, Header nav items, Hero | fill |
| `Surface/Raised` | NeutralTeal/95 / 20 | 646 | 138 | 39 | FileInput, Card, `.Select/Tags`, Accordion, CommandPalette, inputs | fill |
| `Surface/Strong` | NeutralTeal/20 / 80 | 11 | 0 | 3 | Checkbox / RadioButton / Toggle checked hover | fill |
| `Surface/Inverse` | Monochrome/000 / 100 | 164 | 22 | 13 | Tooltip, Hero, `.Calendar/Day` (selected), ListItem, Checkbox | fill |
| `Surface/Brand` | BrandTeal/30 / 60 | 84 | 37 | 10 | Button / IconButton Primary Brand, Calendar, Hero, Dialog, Step-by-step | fill |
| `Surface/BrandSubtle` | BrandTeal/90 / 10 | 89 | 76 | 10 | Stepper, Table column, Footer, Hero, Notification | fill |
| `Surface/Success` | StatusGreen/30 / 60 | 18 | 7 | 2 | Button / IconButton Success | fill |
| `Surface/SuccessSubtle` | StatusGreen/90 / 05 | 63 | 12 | 13 | Notification, input messages | fill |
| `Surface/Warning` | StatusYellow/70 / **70** | 1 | 4 | 1 | `.Section status` | fill |
| `Surface/WarningSubtle` | StatusYellow/90 / 05 | 9 | 20 | 3 | Notification, Tag | fill |
| `Surface/Danger` | StatusRed/40 / 60 | 21 | 7 | 4 | Button / IconButton Danger, Dialog (Alert) | fill |
| `Surface/DangerSubtle` | StatusRed/90 / 05 | 66 | 14 | 12 | Notification, input messages | fill |
| `Surface/DisabledStrong` | Monochrome/060 / 040 | 10 | 3 | 3 | Checkbox / Toggle checked disabled | fill |
| `Surface/DisabledSubtle` | Monochrome/090 / 010 | 48 | 11 | 2 | Button / IconButton disabled | fill |
| `Surface/ModalOverlay` | Monochrome/000 @40 % (both) | 0 | 6 | 0 | the Dialog / Drawer scrim in docs examples | fill |
| `Surface/Selected` | BrandTeal/80 / 10 | **0** | 2 | 0 | – (Foundation swatch only) | – |
| `Surface/NeutralHover` | NeutralTeal/95 / 20 | **0** | 22 | 0 | – (retired, S1) | – |
| `Surface/HoverOverlay` | 000 @5 % / 100 @5 % | **0** | 2 | 0 | – (retired, S1) | – |
| `Surface/ActiveOverlay` | 000 @10 % / 100 @10 % | **0** | 2 | 0 | – (retired, S1) | – |
| `Surface/BrandHover` | BrandTeal/20 / 70 | **0** | 2 | 0 | – (retired, S1) | – |
| `Surface/BrandActive` | BrandTeal/10 / 80 | **0** | 2 | 0 | – (retired, S1) | – |
| `Surface/PrimaryTransparent` | NeutralTeal/95 @0 % / 05 @0 % | **0** | 2 | 0 | – (an old gradient end) | – |

### Text (11)
| Token | Light / Dark | In comp. | Docs | # | Main use | Bound to |
|---|---|---|---|---|---|---|
| `Text/Primary` | Monochrome/000 / 100 | 1,597 | 1,581 | 72 | every label and value: Card, inputs, Stepper, Footer, Header | fill |
| `Text/Secondary` | NeutralTeal/40 / 60 | 700 | 183 | 26 | descriptions, placeholders, counts: ListItem, Card, inputs, Calendar | fill |
| `Text/Inverse` | Monochrome/100 / 000 | 203 | 27 | 11 | Primary buttons, Tooltip, Hero, selected `.Calendar/Day` | fill |
| `Text/Brand` | BrandTeal/30 / 60 | 81 | 21 | 8 | Secondary / Tertiary Brand buttons, Link, FileInput, `.Step` | fill |
| `Text/Disabled` | Monochrome/040 / 060 | 377 | 6 | 23 | every disabled label | fill |
| `Text/Success` | StatusGreen/30 / 60 | 38 | 2 | 3 | Success buttons (Secondary / Tertiary), Tag | fill |
| `Text/Warning` | StatusYellow/30 / 60 | 2 | 2 | 1 | Tag Warning | fill |
| `Text/Danger` | StatusRed/30 / 60 | 61 | 2 | 6 | Danger buttons, ListItem / Menu destructive items, `.FileItem` | fill |
| `Text/BrandHover` | BrandTeal/20 / 70 | **0** | 2 | 0 | – (retired, S1) | – |
| `Text/BrandActive` | BrandTeal/10 / 80 | **0** | 2 | 0 | – (retired, S1) | – |

### Graphic (11)
| Token | Light / Dark | In comp. | Docs | # | Main use | Bound to |
|---|---|---|---|---|---|---|
| `Graphic/Primary` | Monochrome/000 / 100 | 1,902 | 1,289 | 60 | icons everywhere; the state layer fill (Opacity/Hover / Pressed) | fill, stroke |
| `Graphic/Secondary` | NeutralTeal/40 / 60 | 226 | 106 | 15 | input icons (search, calendar, chevrons), ListItem / CommandPalette icons | fill, stroke |
| `Graphic/Inverse` | Monochrome/100 / 000 | 298 | 35 | 10 | icons on Primary buttons, checkbox check, selected day | fill, stroke |
| `Graphic/Brand` | BrandTeal/30 / 60 | 308 | 381 | 12 | Brand button icons and state layers, Table, CookieConsent, FileInput | fill, stroke |
| `Graphic/Disabled` | Monochrome/040 / 060 | 288 | 4 | 15 | disabled icons | fill, stroke |
| `Graphic/Success` | StatusGreen/30 / 60 | 130 | 2 | 4 | Success buttons, Notification, Tag icons | fill |
| `Graphic/Warning` | StatusYellow/30 / 60 | 16 | 2 | 2 | Notification, Tag icons | fill |
| `Graphic/Danger` | StatusRed/30 / 60 | 305 | 169 | 11 | Danger buttons, Table, destructive menu items, Notification | fill, stroke |
| `Graphic/BrandHover` | BrandTeal/20 / 70 | **0** | 2 | 0 | – (retired, S1) | – |
| `Graphic/BrandActive` | BrandTeal/10 / 80 | **0** | 2 | 0 | – (retired, S1) | – |

### Border (15)
| Token | Light / Dark | In comp. | Docs | # | Main use | Bound to |
|---|---|---|---|---|---|---|
| `Border/Input` | NeutralTeal/50 / **50** | 251 | 94 | 26 | rest border of inputs, tags, segments, Checkbox, Toggle | stroke |
| `Border/Strong` | NeutralTeal/20 / 80 | 76 | 7 | 17 | hover border (inputs, Card Selectable, segments, Toggle) | stroke |
| `Border/Contrast` | Monochrome/000 / 100 | 269 | 51 | 27 | selected / active border (Card, `.Calendar/Day`, tags, inputs) | stroke |
| `Border/Subtle` | NeutralTeal/70 / 30 | 573 | 446 | 26 | dividers: Table, ListItem, Dialog header / footer, Accordion, Card Raised | stroke |
| `Border/Brand` | BrandTeal/50 / **50** | 91 | 36 | 10 | Secondary Brand buttons, Link tag, Stepper, CookieConsent, Highlight | stroke |
| `Border/Focus` | BrandRose/40 / 60 | 841 | 23 | 34 | the keyboard focus ring, on every interactive component | stroke |
| `Border/Success` | StatusGreen/40 / 60 | 76 | 9 | 12 | Secondary Success buttons, Notification edge | stroke |
| `Border/Warning` | StatusYellow/40 / 60 | 6 | 17 | 1 | Notification edge | stroke |
| `Border/Danger` | StatusRed/40 / 60 | 148 | 10 | 12 | Danger fields, Notification edge, Danger buttons | stroke |
| `Border/DisabledStrong` | Monochrome/060 / 040 | 46 | 0 | 12 | disabled inputs, Checkbox, Toggle | stroke |
| `Border/DisabledSubtle` | Monochrome/090 / 010 | 56 | 9 | 4 | disabled Secondary buttons, Tag | stroke |
| `Border/BrandHover` | BrandTeal/40 / 60 | **0** | 4 | 0 | – (retired, S1) | – |
| `Border/BrandActive` | BrandTeal/30 / 70 | **0** | 2 | 0 | – (retired, S1) | – |

### Persistent, Opacity, Graph (14)
| Token | Light / Dark | In comp. | Docs | # | Main use | Bound to |
|---|---|---|---|---|---|---|
| `Persistent/White` | Monochrome/100 (both) | 3 | 4 | 1 | `.Colour example` (docs part) | fill |
| `Persistent/Black` | Monochrome/000 (both) | 3 | 12 | 1 | `.Colour example` | fill |
| `Persistent/ShadowS` | 000 @7 % | **0** | 4 | 0 | Shadow S style (unused) | effect |
| `Persistent/ShadowM` | 000 @10 % | 32 | 32 | 4 | Shadow M: Menu, Notification (Toast), Calendar, Select menu | effect |
| `Persistent/ShadowL` | 000 @20 % | 21 | 29 | 3 | Shadow L: Dialog, CommandPalette, Drawer | effect |
| `Opacity/Hover` | 8 / 8 | 414 | 6 | 12 | state layers: Button, IconButton, ListItem, `.Menu/Item`, PhoneInput | layer opacity |
| `Opacity/Pressed` | 12 / 12 | 156 | 6 | 11 | state layers: Button, IconButton, `.Calendar/Day`, ListItem, Card | layer opacity |
| `Graph/Diverging/Above3…Below3` (7) | StatusGreen 30–70 / Monochrome / StatusRed 30–70 | **0** | 6 each | 0 | Foundation docs only; no chart component yet | – |

### Colour primitives (79, hidden, alias targets only)
| Ramp | Steps | Referenced by semantic tokens | Never referenced |
|---|---|---|---|
| NeutralTeal | 05–95 (11) | 05, 10, 20, 30, 40, 50, 60, 70, 80, 90, 95 | – |
| BrandTeal | 05–95 (11) | 10, 20, 30, 40, 50, 60, 70, 80, 90 | 05, 95 |
| BrandRose | 05–95 (11) | 40, 60 (focus only) | 9 steps |
| Monochrome | 000–100 (13) | 000, 010, 020, 040, 060, 090, 100 | 005, 030, 050, 070, 080, 095 |
| StatusRed | 05–95 (11) | 05, 30, 40, 50, 60, 70, 90 | 10, 20, 80, 95 |
| StatusYellow | 05–95 (11) | 05, 30, 40, 60, 70, 90 | 10, 20, 50, 80, 95 |
| StatusGreen | 05–95 (11) | 05, 30, 40, 50, 60, 70, 90 | 10, 20, 80, 95 |

Unreferenced steps are fine in a palette. They only matter if a ramp has gaps that force odd picks (see C4).

---

## 2. Size (Foundations, 12 · modes M / S / L / XL)
| Token | M / S / L / XL | In comp. | Docs | # | Main use | Bound to |
|---|---|---|---|---|---|---|
| `Component/Height` | 40 / 24 / 56 / 80 | 2,505 | 293 | 42 | every control's height; square IconButton width; Calendar cells | height, width, min-height |
| `Component/Padding-X` | 8 / 4 / 16 / 24 | 3,263 | 541 | 38 | Button, Card, ListItem, Hero, Tag, `.Menu/Item` | padding-x |
| `Component/Padding-Y` | 8 / 4 / 12 / 16 | 336 | 98 | 7 | density: ListItem, Checkbox, SelectionGroup, TextArea, Dialog | padding-y |
| `Component/Gap` | 8 / 4 / 12 / 16 | 554 | 123 | 26 | inside controls: FileInput, PhoneInput, DateInput, `.Menu/Item` | gap |
| `Component/Radius` | 0 (all) | 6,788 | 684 | 37 | every radius (a theming hook: always 0 today) | radius |
| `Component/Stroke` | 1 / 1 / 2 / 2 | 2,986 | 516 | 36 | input and outline borders: Card, Button, IconButton, inputs, Hero | stroke weight |
| `Component/Stroke-Selected` | 2 / 2 / 4 / 4 | 342 | 16 | 16 | selected / active border: Card, inputs, tags, segments | stroke weight |
| `Icon/Size` | 24 / 16 / 32 / 32 | 2,601 | 71 | 52 | every icon instance | width, height |
| `Icon/Stroke` | 1 / 1 / 2 / 2 | 734 | 1 | 18 | icon line width (IconButton, input buttons, Pagination) | stroke weight |
| `[CONTAINER]/Padding-X` | 24 / 16 / 32 / 48 | **0** | 0 | 0 | – | – |
| `[CONTAINER]/Padding-Y` | 24 / 16 / 32 / 48 | 12 | 12 | 1 | Highlight only | padding-y |
| `[CONTAINER]/Gap` | 16 / 8 / 24 / 32 | **0** | 0 | 0 | – | – |

## 3. Space and Radius primitives (Foundations, 20)
| Token | Direct in comp. | Docs | # | Main direct use | Also reached via |
|---|---|---|---|---|---|
| `Space/4` | 745 | 138 | 20 | gaps in FileInput, Menu, Card, ListItem, inputs (field anatomy `Space/4`) | Size S |
| `Space/8` | 733 | 122 | 31 | Card, Pagination, Calendar, Select, CommandPalette, SelectionGroup tags | Size M |
| `Space/12` | 471 | 26 | 17 | Card, Accordion, FileInput, PhoneInput, Notification (field padding M) | Size L |
| `Space/16` | 351 | 0 | 9 | **container padding**: Card, Accordion, CommandPalette, Dialog, Drawer | Size L / XL |
| `Space/24` | 303 | 0 | 7 | **container padding**: Card, Dialog, Accordion, CommandPalette, Drawer | Size M / XL |
| `Space/32` | 10 | 0 | 3 | CommandPalette, Menu, `.Menu/Heading` indents | Size L |
| `Space/0, 2, 40, 48, 56, 64, 80, 96, 120` | 0 | 0 | 0 | – | 40 / 56 / 80 via `Component/Height`, 48 via Container XL |
| `Radius/Full` | 48 | 0 | 1 | RadioButton circle | – |
| `Radius/0, 4, 8, 16` | 0 | 0 | 0 | – | `Radius/0` via `Component/Radius` |

## 4. Responsive (EDS Components, local, 26 · Desktop / Tablet / Mobile)
| Token | Desktop / Tablet / Mobile | Direct in comp. | Docs | Via text styles | Note |
|---|---|---|---|---|---|
| `Text/Size/HeroA / B / C` | 80 / 64 / 48, same in every mode | 0 | 0 | **no style uses them** | Hero sets raw sizes (37 unstyled layers) |
| `Text/Size/HeadingXL…XS` (5) | 64→52, 48→40, 32→24, 24→20, 18→16 | 0 (HeadingM 5 docs) | 5 | Heading/XL–XS | |
| `Text/Size/BodyXL…XXS` (6) | 24→20, 20→18, 18→16, 16→14, 14→12, 12→10 | Table 6 | 4 | every UI / Label / Body / Link style | Tablet = Mobile for **all 14 text sizes** |
| `Layout/Gap S` | 8 / 4 / 4 | 22 | 9 | – | `.Header.LanguageSelector`, `.NavigationLink` |
| `Layout/PaddingHorizontal M` | 24 / 16 / 16 | 50 | 14 | – | Stepper |
| `Layout/Gap M, L`, `PaddingHorizontal S, L`, `PaddingVertical XS–L` (8) | | **0** | 0 | – | PaddingVertical is the same in every mode |
| `DesktopOnly`, `MobileOnly` (boolean) | | **0** | 0 | – | |
| `Text/Size/HeadingXXS` | – | – | – | **deleted, but `Heading/XXS` still binds it** | |

None has code syntax or scopes (ALL_SCOPES).

## 5. Brand (EDS Components, local, 7 · Instrument / Timeless)
| Token | Instrument / Timeless | Direct in comp. | Docs | Via text styles |
|---|---|---|---|---|
| `Font/UI` | IBM Plex Sans Condensed / Rajdhani | 9 (`.Step`, Table) | 4 | UI/*, Label/* (40 styles) |
| `Font/Body` | IBM Plex Sans / Rajdhani | 0 | 0 | Body/*, Link/* (13) |
| `Font/Heading` | IBM Plex Sans / PT Serif | 54 (Hero 37, LanguageSelector 16) | 122 | Heading/* (6) |
| `Font/Hero` | Doto / HWT Artz | **0** | 0 | none |
| `Font/Code` | IBM Plex Mono / Fira Mono | **0** | 0 | none (no code style) |
| `Radius/Minimal` | 0 / 8 | **0** | 0 | – (scope also includes Font variations) |
| `Radius/Full` | 0 / 40 | **0** | 0 | – (same name as the primitive `Radius/Full`) |

## 6. Text styles (EDS Components, 59)
Font family and size come from Brand / Responsive variables (sizes are the Desktop values).

| Style | Spec | In comp. | Docs | # | Main use |
|---|---|---|---|---|---|
| `UI/XL Regular` | Regular 24/120 % | 29 | 102 | 3 | Hero, CommandPalette input |
| `UI/XL Medium` | Medium 24 | 0 | 2 | 0 | – |
| `UI/XL Bold` | SemiBold 24 | 9 | 302 | 2 | Footer; docs titles |
| `UI/L Regular` | Regular 20 | 208 | 23 | 15 | L input values (NumberInput, PhoneInput, DateInput, Select…) |
| `UI/L Medium` | Medium 20 | 2 | 1 | 1 | `.Header.Login.avatar` |
| `UI/L Bold` | SemiBold 20 | 57 | 3 | 7 | Card / Accordion L titles, Header |
| `UI/M Regular` | Regular 18 | 593 | 90 | 33 | M input values, Card / ListItem text, TextArea |
| `UI/M Medium` | Medium 18 | 40 | 20 | 4 | FileInput, `xx_Dropdown`, `.Step` |
| `UI/M Medium Underline` | Medium 18 underline | 23 | 0 | 2 | Link M, FileInput "browse" |
| `UI/M Bold` | SemiBold 18 | 94 | 11 | 11 | Card / Accordion / Dialog / Drawer titles, Notification title |
| `UI/S Regular` | Regular 16 | 363 | 208 | 27 | descriptions, Tooltip, Checkbox labels, Accordion body |
| `UI/S Medium` | Medium 16 | 1 | 6 | 1 | Header site title |
| `UI/S Medium Underline` | Medium 16 underline | 3 | 0 | 1 | Link S |
| `UI/S Bold` | SemiBold 16 | 13 | 26 | 2 | Notification S title |
| `UI/XS Regular` | Regular 14 | 44 | 1 | 5 | CommandPalette hints, S checkbox / radio, `.Menu/Item` S |
| `UI/XS Medium`, `UI/XS Bold`, `UI/XXS Regular / Medium / Bold` | 14 / 12 | **0** | 0–1 | 0 | – |
| `Label/M Medium` | Medium 18 UPPER | 376 | 7 | 18 | Button / IconButton L, ListItem, input labels L |
| `Label/S Medium` | Medium 16 UPPER | 463 | 31 | 25 | Button M, input labels M, Tag M, Calendar |
| `Label/XS Medium` | Medium 14 UPPER | 186 | 29 | 9 | Button S, Calendar weekdays, Checkbox S |
| `Label/XXS Medium` | Medium 12 UPPER | 23 | 0 | 3 | Tag S, `.Choice/Segment` S, `.Menu/Heading` |
| `Label/M Bold`, `Label/S Bold` | Bold 18 / 16 UPPER | 20 / 20 | 3 / 0 | 4 | selected `.Tab`, today `.Calendar/Day`, `.Table.Header`, ListItem |
| `Label/L Bold`, `Label/XL Bold` | Bold 20 / 24 UPPER | 2 / 2 | 0 | 1 | Card Panel header |
| `Label/* Light` (6), `Label/XL / L Medium`, `Label/XS / XXS Bold` | | **0** | 0 | 0 | – |
| `Heading/XL` | Bold 64/100 % | 0 | 1 | 0 | – |
| `Heading/L` | Bold 48 | 22 | 156 | 4 | Stepper, Hero; docs headers |
| `Heading/M` | Bold 32 | 30 | 151 | 3 | Stepper, CookieConsent; docs subheadings |
| `Heading/S` | Bold 24 | 31 | 53 | 7 | Step-by-step, Stepper, Footer, CookieConsent |
| `Heading/XS` | Bold 18 | 11 | 23 | 7 | CookieConsent, Footer, Highlight |
| `Heading/XXS` | **Bold 20** (bigger than XS) | 2 | 0 | 1 | FieldSet legend |
| `Body/XL / L / M Regular` | Regular 24 / 20 / 18, 150 % | 1 / 8 / 1 | 0 / 0 / 85 | 1–2 | Highlight; docs body text |
| `Body/S Regular` | Regular 16/150 % | 18 | 279 | 1 | Checkbox Long / To-do; docs text |
| `Body/S Regular Strikethrough` | strikethrough | 3 | 0 | 1 | Checkbox To-do (checked) |
| `Body/XL / L / M Bold` | SemiBold | **0** | 0 | 0 | – |
| `Body/S Bold` | SemiBold 16 | 0 | 117 | 0 | docs only |
| `Link/L / M / S Regular` | underline, 150 % | 4 / 11 / 2 | 0–1 | 1–4 | Header nav, `.NavigationLink`, `.SideNavigation/Item`, Step-by-step |
| `Link/L / M Bold` | SemiBold underline | 2 / 3 | 0 | 2 | SideNavigation / Header current item |
| `Link/S Bold` | | **0** | 0 | 0 | – |

## 7. Effect and grid styles (EDS Components)
| Style | Spec | In comp. | Docs | # | Main use |
|---|---|---|---|---|---|
| `Shadow S` | y2 blur 10, ShadowS 7 % | **0** | 2 | 0 | – |
| `Shadow M` | **y2 blur 10** (same geometry as S), ShadowM 10 % | 32 | 30 | 4 | Menu, Toast, Calendar popover, Select menu |
| `Shadow L` | y2 blur 20, ShadowL 20 % | 21 | 27 | 3 | Dialog, CommandPalette, Drawer |
| `XL / L / M / S / XS` grids (≥ 1248 / 992 / 768 / 576 / 320) | layout grids | 7–14 each | 1–10 | 1 | Hero only |

---

## 8. Contrast check (resolved values)
| Pair | Target | Light | Dark |
|---|---|---|---|
| `Text/Primary` on `Surface/Background` | 4.5 | 14.89 | 18.75 |
| `Text/Secondary` on `Surface/Background` | 4.5 | 4.82 | 6.94 |
| `Text/Secondary` on `Surface/Raised` | 4.5 | 6.41 | 5.35 |
| `Text/Disabled` on `Surface/Raised` | (exempt) | **6.51** | 5.27 |
| `Text/Brand` on `Surface/Background` | 4.5 | 4.73 | 7.97 |
| `Text/{Danger, Success, Warning}` on their `Subtle` surface | 4.5 | 6.24 / 5.73 / 5.81 | 6.20 / 6.78 / 6.27 |
| `Text/Inverse` on `Surface/{Brand, Success, Danger}` | 4.5 | 6.68 / 6.77 / 5.77 | 8.92 / 9.08 / 7.89 |
| `Text/Inverse` on `Surface/Warning` | 4.5 | **1.95 ❌** | 10.79 |
| `Text/Primary` on `Surface/Warning` | 4.5 | 10.79 | **1.95 ❌** |
| `Border/Input` on `Surface/Raised` | 3 | 3.96 | 3.45 |
| `Border/Input` on `Surface/Background` | 3 | **2.97 ❌** | 4.47 |
| `Border/Brand` on `Surface/Raised` | 3 | 3.22 | 4.24 |
| `Border/Brand` on `Surface/Background` | 3 | **2.42 ❌** | 5.49 |
| `Border/Focus` on `Surface/Raised` / `Background` | 3 | 5.62 / 4.22 | 5.34 / 6.92 |
| `Border/Focus` on `Surface/Brand` (inset ring on Primary Brand buttons) | 3 | **1.12 ❌** | **1.15 ❌** |
| `Border/Strong` vs `Border/Input` (hover step) | – | 3.45 | 2.97 |
| `Surface/DisabledSubtle` / `Border/DisabledSubtle` vs `Surface/Background` | – | 1.19 | **1.08** |
| `Surface/Raised` vs `Surface/Foreground` | – | 1.11 | 1.20 |

---

## 9. Findings

### A. Broken or wrong (fix with no visual change)
1. **Duplicate code syntax:**
   - `Surface/Strong` outputs `var(--color-surface-inverse)`, the same as `Surface/Inverse`.
   - `Border/DisabledStrong` and `Border/DisabledSubtle` both output `var(--color-border-disabled)`.

   In code, one silently overrides the other.
2. **`[CONTAINER]/*`** is a malformed group name (brackets, upper case). Its code syntax says `--container-*`.
3. **Stale import copies** (same library key, two IDs):
   - **Size collection:** 2,919 explicit Size-mode settings point at the old copy, which has the old S-first mode order.
   - `Surface/Foreground`: 6 docs bindings.
   - `Component/Radius`: 16 docs bindings.

   They render correctly today because the mode IDs match, but they're the "duplicate Size collection" from the backlog.
4. **`Heading/XXS`:**
   - It binds a **deleted** variable (`Text/Size/HeadingXXS`).
   - It is **20 px, larger than `Heading/XS` (18)**.
   - It's only used in the FieldSet legend (2).
5. **Brand collection:**
   - `Radius/Full` shares its name with the primitive `Radius/Full` (0 / 40 vs 9999).
   - `Radius/Minimal`'s scopes include Font variations.
   - The mode is called **Instrument**, while the skill and docs say Neon.
6. **Responsive and Brand** have no code syntax and no scopes (ALL_SCOPES), so every picker shows them everywhere.

### B. Dead weight (0 component uses)
1. **The S1 retired tokens are now unused.** None of these 11 tokens has a component binding; only the Foundation swatch page shows them:
   - `Surface/BrandHover`, `Surface/BrandActive`
   - `Text/BrandHover`, `Text/BrandActive`
   - `Graphic/BrandHover`, `Graphic/BrandActive`
   - `Border/BrandHover`, `Border/BrandActive`
   - `Surface/NeutralHover`, `Surface/HoverOverlay`, `Surface/ActiveOverlay`

   S1 said "retire last", and that point has come.
2. **Also 0:**
   - `Surface/Selected`: Brand-coloured selection contradicts the neutral selection rule.
   - `Surface/PrimaryTransparent`.
   - `Persistent/ShadowS` and the `Shadow S` style.
3. **Container tokens:** `[CONTAINER]/Padding-X` and `/Gap` are 0, and Padding-Y is used only by Highlight. **Meanwhile the containers hard-pick primitives:** Card, Dialog, Drawer, Accordion and CommandPalette use `Space/16` / `Space/24` 654 times for padding and gaps. That's exactly what Container/* was made for.
4. **Responsive:** 12 of 26 are unused.
   - Layout M / L, PaddingHorizontal S / L, and all four PaddingVertical (identical in every mode).
   - `DesktopOnly` / `MobileOnly`.
   - `Text/Size/Hero*`: no style uses them.
5. **Brand:** `Font/Hero` and `Font/Code` have no style; `Radius/Minimal` and `Radius/Full` are unused.
6. **Text styles:** 18 are unused:
   - all six `Label/* Light`;
   - `Label/XL / L Medium`, `Label/XS / XXS Bold`;
   - `UI/XS / XXS Medium / Bold`;
   - `Body/* Bold` (XL–M);
   - `Link/S Bold`.

   `Heading/XL` and `Body/S Bold` are docs only.
7. **Size XL:** only 2 layers set it. `Icon/Size` XL = L (32).

### C. Inconsistencies and gaps
1. **Contrast failures (section 8):**
   - **The focus ring disappears on Brand buttons** (1.12:1). This is the most important finding, an accessibility bug on the most-used control.
   - `Surface/Warning` is the same in both modes, so one text colour fails in each mode. It needs an on-warning text token, or mode-specific values.
   - `Border/Input` (2.97) and `Border/Brand` (2.42) fail 3:1 on `Surface/Background` in Light. They pass on Raised, which is where inputs usually sit.
2. **Disabled reads as strong as secondary.** `Text/Disabled` (6.5:1 on Raised) is darker than `Text/Secondary` (6.4:1). A disabled label looks like an enabled description. In Dark, disabled fills and borders are 1.08:1 against the background (already on the backlog).
3. **"Bold" means two weights.** UI / Body / Link Bold = **SemiBold 600**; Label / Heading Bold = **Bold 700**. Label also has Light (unused), and UI has no Light.
4. **Shadows:** S and M share geometry (y2 blur 10); only the opacity differs. That's not an elevation scale, and S is unused.
5. **Tablet = Mobile** for every text size, so the Tablet mode changes nothing for type.
6. **Brand leaks into non-interactive UI** (the "brand = interactive" review, Phase 1.1):
   - `Surface/BrandSubtle` ×89: Stepper, Table column, Footer, Hero, Notification.
   - `Graphic/Brand` on Table ×88.
   - `Border/Brand` on Stepper / CookieConsent / Highlight.

   **Notification still has 6 `Surface/BrandSubtle`**, which needs checking against N1 (Info = Foreground).
7. **Where things live:** Responsive (type sizes), Brand (fonts) and all text, effect and grid styles are in **EDS Components**, not Foundations. Icons, and any other file, can't use the type scale without pulling in the whole component library. Foundations has no styles at all.
8. **Missing:**
   - motion tokens (backlog);
   - focus ring width and offset;
   - a code text style (`Font/Code` exists);
   - breakpoint values, which only exist as grid style names;
   - z-index / elevation levels;
   - an on-status text token (see C1).
9. **Leftovers outside the system:**
   - 90 unstyled text layers, 2,335 raw spacing values, 205 raw fills and 17 raw radii in components.
   - Almost all are in Later-scope components (Hero, Header parts, Footer, Stepper, Step-by-step, Table, Tooltip, CookieConsent) or legacy (`xx_Dropdown`, `xx Parts xx`, `.testComponent`).
   - **v1 exceptions:** Checkbox (33 raw spacing values) and Tooltip.

### D. Putting tokens to better use
- **Container/*:** use it for Card, Dialog, Drawer, Accordion, CommandPalette and Notification padding and gaps, so container density follows the Size mode like controls do.
- **Layout/*:** use it in the Header / Footer / Hero reworks (the breakpoint-driven components). Drop the unused steps or fold them into a smaller set.
- **`Graph/Diverging/*`:** keep it for a future chart pattern, or move it out until there is one.
- **Text styles:** give Hero proper text styles (`Text/Size/Hero*` + `Font/Hero` were made for it).

---

## Decisions needed

| # | Question | Recommendation | Why |
|---|---|---|---|
| F1 | Fix the A-list (code syntax, `[CONTAINER]` name, stale imports, `Heading/XXS`, Brand `Radius/Full` name and scopes) | **Yes, now.** No visual change. Rename to `Container/*`. Re-point the 2,919 mode settings to the current Size collection. `Heading/XXS`: rebind to `Text/Size/HeadingXS` and make it 16, **or** delete it and use `Heading/XS` in FieldSet (2 layers). | Correctness; code output collides. |
| F2 | Delete the 11 retired S1 tokens + `Surface/Selected`, `Surface/PrimaryTransparent` | **Yes.** List them on the Foundation page first, remove the swatches, then delete in Foundations and publish. | 0 component uses; removes wrong choices from the pickers. |
| F3 | Focus ring on Brand surfaces | **Two-tone ring:** 2 px `Border/Focus` outside + 1 px `Surface/Raised` (or `Text/Inverse`) inner line, so it shows on any fill. Alternative: an outer (outset) ring instead of inset. | Fails 1.12:1 on Primary Brand; affects 144 Button + 144 IconButton bindings. |
| F4 | `Surface/Warning` | Add **`Text/OnWarning`** (= Monochrome/000 in both modes), or make `Surface/Warning` darker in Light and keep `Text/Inverse`. Warning fills are used once today, so it's cheap either way. | 1.95:1 in one mode. |
| F5 | `Border/Input` / `Border/Brand` in Light | Move `Border/Input` Light to NeutralTeal/**40** (≈ 4:1 on Background), and `Border/Brand` Light to BrandTeal/**40**. Spike in the Playground first: it darkens every input outline. | 3:1 non-text contrast on the page background. |
| F6 | Disabled vs Secondary | Lighten `Text/Disabled` / `Graphic/Disabled` in Light (Monochrome/050–060, ≈ 3–3.5:1, still exempt) so disabled reads disabled. Pair it with the Dark disabled-fill fix from the backlog. | Disabled looks enabled. |
| F7 | Container/* | **Adopt it** in the containers (Card, Dialog, Drawer, Accordion, CommandPalette, Notification) in place of `Space/16` / `24`. Check the values match per Size mode first (M 24 / 16 gap). | The tokens exist for exactly this; 654 primitive picks today. |
| F8 | Unused text styles (18) and Shadow S | Delete the six Label Light, `UI/XS–XXS Medium / Bold`, `Body/XL–M Bold` and `Link/S Bold`. **Keep** `Label/XL / L Medium` only if a Hero / Header use is planned. Rebuild the shadows as a real scale: S = y1 blur 4, M = y2 blur 10, L = y8 blur 24, or delete S. | Smaller pickers; a meaningful elevation scale. |
| F9 | "Bold" naming | Rename to the real weight: UI / Body / Link **SemiBold**, Label / Heading **Bold**. Style IDs survive a rename. | One word, one weight. |
| F10 | Responsive collection | Keep the three modes but **decide the Tablet values** (today = Mobile), add code syntax and scopes, and delete the unused Layout / boolean variables (12). Don't change the Desktop / Mobile values (N4) without your call. | It's half dead; Tablet is a no-op. |
| F11 | Move type + effects to Foundations | **Yes, later (v2).** Move Responsive, Brand and the text / effect / grid styles into Foundations, so Foundations is the single token source and Icons can use it. It's a big move (every text style rebinds), so do it after F1–F10. | Dependency direction (Foundations → Icons → Components). |
| F12 | Size XL | Keep it (Hero CTA / kiosk) but give `Icon/Size` XL its own value (40), or drop XL from the docs until it's needed. 2 uses today. | XL = L for icons today. |
| F13 | Missing tokens | Add **motion** (duration fast / medium / slow + one easing, code-first) and **focus ring** (`Focus/Width` 2, `Focus/Offset` 0 / 2) now. Add `Code` text styles only when a component needs them. | Code library needs them; focus ring is F3. |
| F14 | Brand mode name | The modes are **Instrument / Timeless**, not Neon: update the docs and skill (no Figma change). | Docs drift. |

## Out of scope
- **The Later-scope components' raw values** (Hero, Header, Footer, Stepper, Step-by-step, Table, Tooltip, CookieConsent). They get fixed in their own reworks. This pass only lists them.
- **`xx_Dropdown`, `xx Parts xx` and `.testComponent`:** they belong to Phase 2 (HDS / legacy removal).
- **Changing Responsive Desktop / Mobile type sizes (N4).**

## Steps (each needs a "proceed")
1. **Decisions** F1–F14 (this doc).
2. **Spike** in the Playground: the focus ring options on every Button tone (F3); the Light border values (F5); disabled vs secondary (F6); the shadow scale (F8). Light / Dark.
3. **Hygiene** (F1, F9, F14): renames, code syntax, scopes, re-point the stale imports, `Heading/XXS`. No visual change. Foundations publish + Components publish.
4. **Value changes** (F3–F6, F12, F13) in Foundations, then publish, then check the components.
5. **Cleanup** (F2, F8, F10): deletions. **Destructive**: list each item, check usage again right before, and wait for an explicit proceed.
6. **Container adoption** (F7) across the six containers.
7. **Docs:** the Foundation page in EDS Components, Conventions (§3 Colour, §5 Sizing, a new tokens section), the skill's token tables, and the audit Phase 1.
8. **Later (v2):** move type and effects to Foundations (F11).

## Log
- **2026-11-08 · Inspection.**
  - Inventoried both files: 3 Foundations collections (181 variables), 2 local collections (33), 59 text, 3 effect and 5 grid styles.
  - Usage scan: 21,344 nodes + 7,527 instance overrides, results stored in shared plugin data (`eds.audit` / `foundscan1–3`, `foundscanOv`).
  - Contrast computed for 36 pairs.
- **2026-11-08 · Eki's decisions and edits** (verified in Foundations):
  - **Surface/Warning:** fine as is. Text on it is black in both modes, so it needs a mode-fixed black (`Persistent/Black`), not `Text/Primary`.
  - **Light values changed:** `Border/Input` Light → NeutralTeal/40 (4.82 on Background) and `Border/Brand` Light → BrandTeal/40 (3.52). Eki adjusted these directly, without a spike.
  - **Disabled:** `Text/Disabled` and `Graphic/Disabled` → Monochrome/050 in both modes. On Raised that's 4.05 Light / 3.37 Dark, now clearly weaker than Secondary (6.41 / 5.35).
  - **`Surface/Strong` → `Surface/SelectedHover`** (temporary; the hovers still need working out).
  - **Deleted:**
    - `[CONTAINER]/*` (Highlight's 12 bindings detached to raw values);
    - the `Heading/XXS` style;
    - the S1 hover / active tokens (`*/BrandHover`, `*/BrandActive`, `Surface/NeutralHover`).
  - **Renamed:** UI / Body / Link "Bold" → **SemiBold**. Label and Heading keep Bold (700).
  - **Primitives:** keep them all (agreed).
  - **F11:** move type and styles to Foundations. **Yes.**
  - **Scan after the edits:** 0 bindings to deleted variables in EDS Components (21,344 layers).
- **Still open after Eki's edits:**
  - `Surface/HoverOverlay` and `Surface/ActiveOverlay` still exist (0 component uses).
  - `Surface/SelectedHover` still outputs `var(--color-surface-inverse)`.
  - `Surface/Selected` (Brand, 0 uses) sits next to the neutral `Surface/SelectedHover`.
  - `Surface/PrimaryTransparent`: 0 uses.
- **Asked of Claude:**
  - **Merge** `Border/DisabledStrong` + `Border/DisabledSubtle` → one **`Border/Disabled`** with the DisabledStrong values (Monochrome/060 / 040).
  - **Re-map the stale Size collection copy.** Dry run:
    - 2,919 explicit Size-mode settings (2,430 in components, 489 in docs) point at the old copy `…/4:61`. Another 2,481 instance sublayers inherit it.
    - 485 nodes also have the current copy `…/12:1` set, always with the same mode (0 conflicts).
    - The mode IDs are identical, so the fix is: set the same mode on `…/12:1`, then clear `…/4:61`.
  - **Propose a better shadow scale** for Light and Dark.
- **Backlog (Eki):**
  - **Container tokens:** try again later; the containers keep `Space/*` for now.
  - **Tablet type sizes:** today they're the same as Mobile.
  - **Hover model:** for `Surface/SelectedHover` and checked / selected hovers.
- **2026-11-09 · Border/Disabled merge (done):**
  - EDS Components: every `Border/DisabledSubtle` binding rebound to `DisabledStrong`. Button 24 + IconButton 24 + Tag 6 + FileInput 2 + docs; 0 left.
  - Foundations:
    - `Border/DisabledStrong` → **`Border/Disabled`** (`--color-border-disabled`, Monochrome/060 / 040).
    - `Border/DisabledSubtle` **deleted**.
    - `Surface/SelectedHover` code syntax → `--color-surface-selected-hover`.
  - **Visible change:** disabled Secondary buttons, tags and FileInput now have a clear grey outline.
- **2026-11-09 · Size collection re-map:**
  - **Incident in the first test, on the Tag page only.** Both copies share a key, so set-then-clear wiped the mode: the Tag S variants rendered M.
    - Restored from the last published library version (read through the Playground): 32 variants + 2 Remove buttons + 1 Notification instance.
    - The page is back to 84 Size settings, and the heights check out.
  - **The working method is clear-then-set** (clear the old copy, then set the same mode on the current one).
    - 1,629 settings re-mapped in 4 page batches + a second pass, with 0 errors.
    - Originals are saved in shared plugin data (`eds.audit` / `sizeRemap_*`).
    - Button (180 variants), IconButton and Tag heights all match their Size.
  - **70 settings still report the old copy ID even after re-setting**, in:
    - `.Menu/Heading` (M / L / S, inside Menu and CommandPalette);
    - the Select instances in Pagination;
    - the deprecated NumberInput on EDS Overview.

    They have the same key and the same mode, so they render correctly. They probably stick because those components still bind variables from the old import. Leave them; recheck after the next Components publish.
- **2026-11-09 · Shadow spike** (Playground page "Shadow spike", Light and Dark on `Surface/Background`):
  - **Rows:**
    - current S / M / L;
    - proposed with a 1 px `Border/Subtle`;
    - proposed shadow-only;
    - in context: hover card S, menu M, dialog L.
  - **The proposal is two layers per level:**
    - Ambient: Light NeutralTeal/05 @ 6 %, Dark black @ 32 %.
    - Key: Light NeutralTeal/05 @ 10 %, Dark black @ 48 %.
    - S = 0 0 1 / 0 1 3 · M = 0 1 2 / 0 4 12 −2 · L = 0 2 4 / 0 16 40 −8.
  - The spike uses raw colours. The build would make `Shadow/Ambient` and `Shadow/Key` per-mode variables and edit the styles in place (style IDs kept).
- **2026-11-09 · Shadows built in** (Eki approved the spike):
  - Foundations:
    - `Persistent/ShadowM` → **`Shadow/Ambient`** (Light NeutralTeal/05 @ 6 %, Dark black @ 32 %; `--color-shadow-ambient`).
    - `Persistent/ShadowL` → **`Shadow/Key`** (Light NeutralTeal/05 @ 10 %, Dark black @ 48 %; `--color-shadow-key`).
    - Both are scoped to effect colour. The renames kept their keys.
    - `Persistent/ShadowS` deleted (0 uses).
  - EDS Components: **Shadow S / M / L edited in place** (style IDs kept), each an ambient + key drop shadow bound to the two variables:
    - S: 0 0 1 / 0 1 3
    - M: 0 1 2 / 0 4 12 −2
    - L: 0 2 4 / 0 16 40 −8

    The descriptions carry the CSS. The 53 component uses (Menu, Notification, Calendar, Select → M; Dialog, CommandPalette, Drawer → L) update automatically.
  - Shadow S has no component use yet. It's meant for hover lift (clickable Card) and sticky bars.
- **2026-11-09 · F11 done:** type, fonts and all styles moved to Foundations (see `foundations-move-v1.md`).
- **2026-11-09 · F3 / F13 (focus part) done:** the two-tone focus ring, `Border/FocusHalo`, `Focus/Width`, `Focus/Offset` and the `.Focus` component (see `focus-ring-v1.md`). F3's original finding (an inset ring on Brand buttons) was wrong; the real failures were coloured surfaces and inset rings on Inverse fills.
