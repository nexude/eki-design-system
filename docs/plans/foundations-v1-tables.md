# Foundations v1: full usage tables

Companion to `foundations-v1.md`. One row per variable and per style. Counted 2026-11-08 over the whole EDS Components file (21,344 layers + 7,527 instance overrides).

**Columns**
- **Comp. total:** bindings inside component definitions. It is the sum of the next two columns:
  - **Direct:** on the component's own layers.
  - **Overrides:** set on instance sublayers inside a component, e.g. an icon colour inside a Button.
- **Docs:** bindings outside components (docs frames, the Foundation page, Overview).
- **#:** distinct component sets that use the token.
- **Components:** the top 6, with binding counts.

Rows with **0** in Comp. total are marked ⚪. Rows that are 0 everywhere are marked ⚫.

## Color (Foundations · modes Light / Dark) · 70

| | Token | Values | Comp. total | Direct | Overrides | Docs | # | Components | Bound to |
|---|---|---|---|---|---|---|---|---|---|
| ⚪ | `Surface/ActiveOverlay` | Monochrome/000@10% / Monochrome/100@10% | **0** | 0 | 0 | 2 | 0 | – | fill |
|  | `Surface/Background` | NeutralTeal/80 / NeutralTeal/05 | **328** | 319 | 9 | 396 | 12 | Table column 240, Hero 27, .Header.Mobilemenu.Parts 12, .Table.Cell 12, Header 9, Tabs 8 | fill,stroke |
|  | `Surface/Brand` | BrandTeal/30 / BrandTeal/60 | **84** | 70 | 14 | 37 | 10 | Hero 29, Calendar 12, Button 9, IconButton 9, Dialog 8, Step-by-step 6 | fill |
| ⚪ | `Surface/BrandActive` | BrandTeal/10 / BrandTeal/80 | **0** | 0 | 0 | 2 | 0 | – | fill |
| ⚪ | `Surface/BrandHover` | BrandTeal/20 / BrandTeal/70 | **0** | 0 | 0 | 2 | 0 | – | fill |
|  | `Surface/BrandSubtle` | BrandTeal/90 / BrandTeal/10 | **89** | 73 | 16 | 76 | 10 | Stepper 25, Table column 18, Footer 14, Hero 12, Notification 6, Step-by-step 6 | fill,stroke |
|  | `Surface/Danger` | StatusRed/40 / StatusRed/60 | **21** | 21 | 0 | 7 | 4 | Button 9, IconButton 9, Dialog 2, .Dropdown.link 1 | fill |
|  | `Surface/DangerSubtle` | StatusRed/90 / StatusRed/05 | **66** | 66 | 0 | 14 | 12 | FileInput 8, DateInput 6, Notification 6, NumberInput 6, PasswordInput 6, PhoneInput 6 | fill |
|  | `Surface/DisabledStrong` | Monochrome/060 / Monochrome/040 | **10** | 9 | 1 | 3 | 3 | Checkbox 7, Toggle 2, .Header.Login 1 | fill |
|  | `Surface/DisabledSubtle` | Monochrome/090 / Monochrome/010 | **48** | 48 | 0 | 11 | 2 | Button 24, IconButton 24 | fill,stroke |
|  | `Surface/Foreground` | NeutralTeal/90 / NeutralTeal/10 | **218** | 205 | 13 | 137 | 12 | Card 98, Table column 48, .Header.NavigationMenu.NavigationItem 28, Hero 13, .Header.LanguageSelector 8, Select 6 | fill |
| ⚪ | `Surface/HoverOverlay` | Monochrome/000@5% / Monochrome/100@5% | **0** | 0 | 0 | 2 | 0 | – | fill |
|  | `Surface/Inverse` | Monochrome/000 / Monochrome/100 | **164** | 164 | 0 | 22 | 13 | Tooltip 48, Hero 36, Tooltip small 16, .Calendar/Day 12, ListItem 12, Button 9 | fill |
| ⚪ | `Surface/ModalOverlay` | Monochrome/000@40% / Monochrome/000@40% | **0** | 0 | 0 | 6 | 0 | – | fill |
| ⚪ | `Surface/NeutralHover` | NeutralTeal/95 / NeutralTeal/20 | **0** | 0 | 0 | 22 | 0 | – | fill |
| ⚪ | `Surface/PrimaryTransparent` | NeutralTeal/95@0% / NeutralTeal/05@0% | **0** | 0 | 0 | 2 | 0 | – | fill |
|  | `Surface/Raised` | NeutralTeal/95 / NeutralTeal/20 | **646** | 634 | 12 | 138 | 39 | FileInput 102, Card 100, .Select/Tags 50, .Accordion/Item 42, CommandPalette 36, Select 32 | fill |
| ⚪ | `Surface/Selected` | BrandTeal/80 / BrandTeal/10 | **0** | 0 | 0 | 2 | 0 | – | fill |
|  | `Surface/Strong` | NeutralTeal/20 / NeutralTeal/80 | **11** | 11 | 0 | 0 | 3 | Checkbox 7, RadioButton 2, Toggle 2 | fill |
|  | `Surface/Success` | StatusGreen/30 / StatusGreen/60 | **18** | 18 | 0 | 7 | 2 | Button 9, IconButton 9 | fill |
|  | `Surface/SuccessSubtle` | StatusGreen/90 / StatusGreen/05 | **63** | 63 | 0 | 12 | 13 | FileInput 8, DateInput 6, Notification 6, NumberInput 6, PasswordInput 6, PhoneInput 6 | fill |
|  | `Surface/Warning` | StatusYellow/70 / StatusYellow/70 | **1** | 1 | 0 | 4 | 1 | .Section status 1 | fill |
|  | `Surface/WarningSubtle` | StatusYellow/90 / StatusYellow/05 | **9** | 9 | 0 | 20 | 3 | Notification 6, Tag 2, .Status labels 1 | fill |
|  | `Text/Brand` | BrandTeal/30 / BrandTeal/60 | **81** | 72 | 9 | 21 | 8 | Button 18, IconButton 18, FileInput 18, Link 6, .Step 6, Tag 6 | fill,stroke |
| ⚪ | `Text/BrandActive` | BrandTeal/10 / BrandTeal/80 | **0** | 0 | 0 | 2 | 0 | – | fill |
| ⚪ | `Text/BrandHover` | BrandTeal/20 / BrandTeal/70 | **0** | 0 | 0 | 2 | 0 | – | fill |
|  | `Text/Danger` | StatusRed/30 / StatusRed/60 | **61** | 61 | 0 | 2 | 6 | Button 18, IconButton 18, ListItem 12, .Menu/Item 9, .FileItem 2, Tag 2 | fill |
|  | `Text/Disabled` | Monochrome/040 / Monochrome/060 | **377** | 377 | 0 | 6 | 23 | Button 72, IconButton 72, ListItem 34, Checkbox 33, FileInput 18, .Menu/Item 16 | fill |
|  | `Text/Inverse` | Monochrome/100 / Monochrome/000 | **203** | 198 | 5 | 27 | 11 | Hero 67, Button 36, IconButton 36, Tooltip 24, .Calendar/Day 12, Tooltip small 8 | fill |
|  | `Text/Primary` | Monochrome/000 / Monochrome/100 | **1597** | 1310 | 287 | 1581 | 72 | Card 152, .Header.LanguageSelector 76, Stepper 75, Footer 73, PhoneInput 72, FileInput 68 | fill,stroke |
|  | `Text/Secondary` | NeutralTeal/40 / NeutralTeal/60 | **700** | 698 | 2 | 183 | 26 | ListItem 80, Card 72, NumberInput 54, TextArea 54, Calendar 52, FileInput 48 | fill |
|  | `Text/Success` | StatusGreen/30 / StatusGreen/60 | **38** | 38 | 0 | 2 | 3 | Button 18, IconButton 18, Tag 2 | fill |
|  | `Text/Warning` | StatusYellow/30 / StatusYellow/60 | **2** | 2 | 0 | 2 | 1 | Tag 2 | fill |
|  | `Graphic/Brand` | BrandTeal/30 / BrandTeal/60 | **308** | 88 | 220 | 381 | 12 | Table 88, IconButton 84, Button 30, CookieConsent 25, FileInput 18, Notification 12 | stroke,fill |
| ⚪ | `Graphic/BrandActive` | BrandTeal/10 / BrandTeal/80 | **0** | 0 | 0 | 2 | 0 | – | fill |
| ⚪ | `Graphic/BrandHover` | BrandTeal/20 / BrandTeal/70 | **0** | 0 | 0 | 2 | 0 | – | fill |
|  | `Graphic/Danger` | StatusRed/30 / StatusRed/60 | **305** | 85 | 220 | 169 | 11 | IconButton 84, Table 80, ListItem 42, Button 30, .Menu/Item 27, Notification 12 | stroke,fill |
|  | `Graphic/Disabled` | Monochrome/040 / Monochrome/060 | **288** | 2 | 286 | 4 | 15 | IconButton 144, ListItem 38, Button 36, FileInput 12, .Menu/Item 12, DateInput 9 | stroke,fill |
|  | `Graphic/Inverse` | Monochrome/100 / Monochrome/000 | **298** | 165 | 133 | 35 | 10 | IconButton 168, Button 60, Hero 21, .Calendar/Day 20, Checkbox 14, .Pagination/Page 4 | stroke,fill |
|  | `Graphic/Primary` | Monochrome/000 / Monochrome/100 | **1902** | 319 | 1583 | 1289 | 60 | Hero 495, Footer 162, .Header.LanguageSelector 108, Koro shape (Default) 95, IconButton 84, Tooltip 72 | stroke,fill |
|  | `Graphic/Secondary` | NeutralTeal/40 / NeutralTeal/60 | **226** | 2 | 224 | 106 | 15 | FileInput 54, .Header.ActionBar.ActionItem 32, ListItem 30, CommandPalette 18, PhoneInput 18, Select 18 | stroke,fill |
|  | `Graphic/Success` | StatusGreen/30 / StatusGreen/60 | **130** | 60 | 70 | 2 | 4 | IconButton 84, Button 30, Notification 12, Tag 4 | fill,stroke |
|  | `Graphic/Warning` | StatusYellow/30 / StatusYellow/60 | **16** | 0 | 16 | 2 | 2 | Notification 12, Tag 4 | stroke,fill |
|  | `Border/Brand` | BrandTeal/50 / BrandTeal/50 | **91** | 91 | 0 | 36 | 10 | Stepper 25, CookieConsent 12, Button 9, IconButton 9, FileInput 6, Highlight 6 | stroke,fill |
| ⚪ | `Border/BrandActive` | BrandTeal/30 / BrandTeal/70 | **0** | 0 | 0 | 2 | 0 | – | fill |
| ⚪ | `Border/BrandHover` | BrandTeal/40 / BrandTeal/60 | **0** | 0 | 0 | 4 | 0 | – | stroke,fill |
|  | `Border/Contrast` | Monochrome/000 / Monochrome/100 | **269** | 259 | 10 | 51 | 27 | Card 88, .Calendar/Day 40, Hero 21, Calendar 12, Button 9, IconButton 9 | stroke,fill |
|  | `Border/Danger` | StatusRed/40 / StatusRed/60 | **148** | 148 | 0 | 10 | 12 | NumberInput 22, DateInput 16, PasswordInput 16, PhoneInput 16, Select 16, FileInput 12 | stroke,fill |
|  | `Border/DisabledStrong` | Monochrome/060 / Monochrome/040 | **46** | 46 | 0 | 0 | 12 | NumberInput 6, Toggle 6, Checkbox 4, DateInput 4, PasswordInput 4, PhoneInput 4 | stroke |
|  | `Border/DisabledSubtle` | Monochrome/090 / Monochrome/010 | **56** | 56 | 0 | 9 | 4 | Button 24, IconButton 24, Tag 6, FileInput 2 | stroke,fill |
|  | `Border/Focus` | BrandRose/40 / BrandRose/60 | **841** | 841 | 0 | 23 | 34 | Button 144, IconButton 144, Card 60, ListItem 60, .Calendar/Day 36, PhoneInput 36 | stroke,fill |
|  | `Border/Input` | NeutralTeal/50 / NeutralTeal/50 | **251** | 237 | 14 | 94 | 26 | NumberInput 28, .Header.LanguageSelector 24, Select 22, CookieConsent 21, Card 16, DateInput 16 | stroke,fill |
|  | `Border/Strong` | NeutralTeal/20 / NeutralTeal/80 | **76** | 76 | 0 | 7 | 17 | Card 16, .Choice/Segment 6, Toggle 6, Checkbox 4, DateInput 4, FileInput 4 | stroke,fill |
|  | `Border/Subtle` | NeutralTeal/70 / NeutralTeal/30 | **573** | 572 | 1 | 446 | 26 | Table column 210, ListItem 82, .Sub level 45, Dialog 30, .Accordion/Item 28, Card 22 | stroke,fill |
|  | `Border/Success` | StatusGreen/40 / StatusGreen/60 | **76** | 76 | 0 | 9 | 12 | Button 9, IconButton 9, FileInput 8, DateInput 6, Notification 6, NumberInput 6 | stroke,fill |
|  | `Border/Warning` | StatusYellow/40 / StatusYellow/60 | **6** | 6 | 0 | 17 | 1 | Notification 6 | stroke,fill |
|  | `Persistent/Black` | Monochrome/000 / Monochrome/000 | **3** | 3 | 0 | 12 | 1 | .Colour example 3 | fill |
|  | `Persistent/ShadowL` | Monochrome/000@20% / Monochrome/000@20% | **21** | 21 | 0 | 29 | 3 | Dialog 10, CommandPalette 6, Drawer 5 | shadow,fill |
|  | `Persistent/ShadowM` | Monochrome/000@10% / Monochrome/000@10% | **32** | 32 | 0 | 32 | 4 | Menu 12, Notification 8, Calendar 6, Select 6 | shadow,fill |
| ⚪ | `Persistent/ShadowS` | Monochrome/000@7% / Monochrome/000@7% | **0** | 0 | 0 | 4 | 0 | – | shadow,fill |
|  | `Persistent/White` | Monochrome/100 / Monochrome/100 | **3** | 3 | 0 | 4 | 1 | .Colour example 3 | fill |
|  | `Opacity/Hover` | 8 / 8 | **414** | 414 | 0 | 6 | 12 | Button 144, IconButton 144, ListItem 40, PhoneInput 20, .Menu/Item 16, .Calendar/Day 12 | opacity |
|  | `Opacity/Pressed` | 12 / 12 | **156** | 156 | 0 | 6 | 11 | Button 36, IconButton 36, .Calendar/Day 24, ListItem 20, Card 12, .Accordion/Item 8 | opacity |
| ⚪ | `Graph/Diverging/Above1` | StatusGreen/70 / StatusGreen/30 | **0** | 0 | 0 | 6 | 0 | – | fill |
| ⚪ | `Graph/Diverging/Above2` | StatusGreen/50 / StatusGreen/50 | **0** | 0 | 0 | 6 | 0 | – | fill |
| ⚪ | `Graph/Diverging/Above3` | StatusGreen/30 / StatusGreen/70 | **0** | 0 | 0 | 6 | 0 | – | fill |
| ⚪ | `Graph/Diverging/Below1` | StatusRed/70 / StatusRed/30 | **0** | 0 | 0 | 6 | 0 | – | fill |
| ⚪ | `Graph/Diverging/Below2` | StatusRed/50 / StatusRed/50 | **0** | 0 | 0 | 6 | 0 | – | fill |
| ⚪ | `Graph/Diverging/Below3` | StatusRed/30 / StatusRed/70 | **0** | 0 | 0 | 6 | 0 | – | fill |
| ⚪ | `Graph/Diverging/Neutral` | Monochrome/090 / Monochrome/020 | **0** | 0 | 0 | 6 | 0 | – | fill |

## Size (Foundations · modes M / S / L / XL) · 12

| | Token | Values | Comp. total | Direct | Overrides | Docs | # | Components | Bound to |
|---|---|---|---|---|---|---|---|---|---|
|  | `Component/Gap` | 8 / 4 / 12 / 16 | **554** | 554 | 0 | 123 | 26 | FileInput 108, PhoneInput 52, DateInput 32, .Menu/Item 32, NumberInput 32, PasswordInput 32 | gap |
|  | `Component/Height` | 40 / 24 / 56 / 80 | **2505** | 2505 | 0 | 293 | 42 | Calendar 432, IconButton 360, Card 268, Button 180, Pagination 172, FileInput 92 | height,width,minHeight |
|  | `Component/Padding-X` | 8 / 4 / 16 / 24 | **3263** | 3263 | 0 | 541 | 38 | Button 720, Card 464, ListItem 332, Hero 168, Tag 126, .Menu/Item 112 | padX |
|  | `Component/Padding-Y` | 8 / 4 / 12 / 16 | **336** | 336 | 0 | 98 | 7 | ListItem 164, Checkbox 48, SelectionGroup 40, TextArea 40, Dialog 20, Menu 12 | padY |
|  | `Component/Radius` | R0 / R0 / R0 / R0 | **6788** | 6788 | 0 | 684 | 37 | Button 1440, IconButton 1440, Card 992, Hero 336, Calendar 288, .Select/Tags 232 | radius |
|  | `Component/Stroke` | 1 / 1 / 2 / 2 | **2986** | 2986 | 0 | 516 | 36 | Card 612, Button 240, IconButton 240, NumberInput 188, Hero 168, Select 152 | strokeW,height,width |
|  | `Component/Stroke-Selected` | 2 / 2 / 4 / 4 | **342** | 342 | 0 | 16 | 16 | Card 48, DateInput 24, FileInput 24, NumberInput 24, PasswordInput 24, PhoneInput 24 | strokeW,height |
|  | `Icon/Size` | 24 / 16 / 32 / 32 | **2601** | 2372 | 229 | 71 | 52 | Card 368, Button 360, ListItem 224, IconButton 180, .Menu/Item 160, Tag 130 | height,width |
|  | `Icon/Stroke` | 1 / 1 / 2 / 2 | **734** | 3 | 731 | 1 | 18 | IconButton 372, DateInput 60, NumberInput 60, Pagination 40, PasswordInput 40, Calendar 36 | strokeW |
| ⚫ | `[CONTAINER]/Gap` | 16 / 8 / 24 / 32 | **0** | 0 | 0 | 0 | 0 | – | – |
| ⚫ | `[CONTAINER]/Padding-X` | 24 / 16 / 32 / 48 | **0** | 0 | 0 | 0 | 0 | – | – |
|  | `[CONTAINER]/Padding-Y` | 24 / 16 / 32 / 48 | **12** | 12 | 0 | 12 | 1 | Highlight 12 | padY |

## Space and Radius primitives (Foundations · Primitives, 1 mode) · 20

| | Token | Values | Comp. total | Direct | Overrides | Docs | # | Components | Bound to |
|---|---|---|---|---|---|---|---|---|---|
| ⚫ | `Space/0` | 0 | **0** | 0 | 0 | 0 | 0 | – | – |
| ⚫ | `Space/2` | 2 | **0** | 0 | 0 | 0 | 0 | – | – |
|  | `Space/4` | 4 | **745** | 745 | 0 | 138 | 20 | FileInput 104, Menu 74, Card 72, ListItem 66, DateInput 40, NumberInput 40 | gap,padY,padX |
|  | `Space/8` | 8 | **733** | 733 | 0 | 122 | 31 | Card 100, Pagination 92, FileInput 52, Calendar 48, Select 44, CommandPalette 40 | padY,gap,padX |
|  | `Space/12` | 12 | **471** | 471 | 0 | 26 | 17 | Card 118, .Accordion/Item 56, FileInput 42, PhoneInput 40, Notification 24, DateInput 20 | padX,gap,padY |
|  | `Space/16` | 16 | **351** | 351 | 0 | 0 | 9 | Card 200, .Accordion/Item 74, CommandPalette 30, Dialog 20, Drawer 12, Pagination 8 | padX,padY,gap |
|  | `Space/24` | 24 | **303** | 303 | 0 | 0 | 7 | Card 154, Dialog 50, .Accordion/Item 46, CommandPalette 26, Drawer 24, Menu 2 | padX,padY |
|  | `Space/32` | 32 | **10** | 10 | 0 | 0 | 3 | CommandPalette 4, Menu 4, .Menu/Heading 2 | padX |
| ⚫ | `Space/40` | 40 | **0** | 0 | 0 | 0 | 0 | – | – |
| ⚫ | `Space/48` | 48 | **0** | 0 | 0 | 0 | 0 | – | – |
| ⚫ | `Space/56` | 56 | **0** | 0 | 0 | 0 | 0 | – | – |
| ⚫ | `Space/64` | 64 | **0** | 0 | 0 | 0 | 0 | – | – |
| ⚫ | `Space/80` | 80 | **0** | 0 | 0 | 0 | 0 | – | – |
| ⚫ | `Space/96` | 96 | **0** | 0 | 0 | 0 | 0 | – | – |
| ⚫ | `Space/120` | 120 | **0** | 0 | 0 | 0 | 0 | – | – |
| ⚫ | `Radius/0` | 0 | **0** | 0 | 0 | 0 | 0 | – | – |
| ⚫ | `Radius/4` | 4 | **0** | 0 | 0 | 0 | 0 | – | – |
| ⚫ | `Radius/8` | 8 | **0** | 0 | 0 | 0 | 0 | – | – |
| ⚫ | `Radius/16` | 16 | **0** | 0 | 0 | 0 | 0 | – | – |
|  | `Radius/Full` | 9999 | **48** | 48 | 0 | 0 | 1 | RadioButton 48 | radius |

## Responsive (EDS Components, local · Desktop / Tablet / Mobile) · 26

| | Token | Values | Comp. total | Direct | Overrides | Docs | # | Components | Bound to |
|---|---|---|---|---|---|---|---|---|---|
| ⚫ | `Layout/Gap L` | 24 / 16 / 16 | **0** | 0 | 0 | 0 | 0 | – | – |
| ⚫ | `Layout/Gap M` | 16 / 8 / 8 | **0** | 0 | 0 | 0 | 0 | – | – |
|  | `Layout/Gap S` | 8 / 4 / 4 | **22** | 22 | 0 | 9 | 2 | .Header.LanguageSelector 20, .NavigationLink 2 | gap |
| ⚫ | `Layout/PaddingHorizontal L` | 32 / 24 / 24 | **0** | 0 | 0 | 0 | 0 | – | – |
|  | `Layout/PaddingHorizontal M` | 24 / 16 / 16 | **50** | 50 | 0 | 14 | 1 | Stepper 50 | padX |
| ⚫ | `Layout/PaddingHorizontal S` | 16 / 8 / 8 | **0** | 0 | 0 | 0 | 0 | – | – |
| ⚫ | `Layout/PaddingVertical L` | 32 / 32 / 32 | **0** | 0 | 0 | 0 | 0 | – | – |
| ⚫ | `Layout/PaddingVertical M` | 24 / 24 / 24 | **0** | 0 | 0 | 0 | 0 | – | – |
| ⚫ | `Layout/PaddingVertical S` | 16 / 16 / 16 | **0** | 0 | 0 | 0 | 0 | – | – |
| ⚫ | `Layout/PaddingVertical XS` | 8 / 8 / 8 | **0** | 0 | 0 | 0 | 0 | – | – |
|  | `Text/Size/BodyL` | 20 / 18 / 18 | **2** | 2 | 0 | 2 | 1 | Table 2 | fontSize |
|  | `Text/Size/BodyM` | 18 / 16 / 16 | **4** | 4 | 0 | 2 | 1 | Table 4 | fontSize |
| ⚪ | `Text/Size/BodyS` | 16 / 14 / 14 | **0** | 0 | 0 | 2 | 0 | – | fontSize |
| ⚫ | `Text/Size/BodyXL` | 24 / 20 / 20 | **0** | 0 | 0 | 0 | 0 | – | – |
| ⚫ | `Text/Size/BodyXS` | 14 / 12 / 12 | **0** | 0 | 0 | 0 | 0 | – | – |
| ⚫ | `Text/Size/BodyXXS` | 12 / 10 / 10 | **0** | 0 | 0 | 0 | 0 | – | – |
| ⚫ | `Text/Size/HeadingL` | 48 / 40 / 40 | **0** | 0 | 0 | 0 | 0 | – | – |
| ⚪ | `Text/Size/HeadingM` | 32 / 24 / 24 | **0** | 0 | 0 | 5 | 0 | – | fontSize |
| ⚫ | `Text/Size/HeadingS` | 24 / 20 / 20 | **0** | 0 | 0 | 0 | 0 | – | – |
| ⚫ | `Text/Size/HeadingXL` | 64 / 52 / 52 | **0** | 0 | 0 | 0 | 0 | – | – |
| ⚫ | `Text/Size/HeadingXS` | 18 / 16 / 16 | **0** | 0 | 0 | 0 | 0 | – | – |
| ⚫ | `Text/Size/HeroA` | 80 / 80 / 80 | **0** | 0 | 0 | 0 | 0 | – | – |
| ⚫ | `Text/Size/HeroB` | 64 / 64 / 64 | **0** | 0 | 0 | 0 | 0 | – | – |
| ⚫ | `Text/Size/HeroC` | 48 / 48 / 48 | **0** | 0 | 0 | 0 | 0 | – | – |
| ⚫ | `DesktopOnly` | true / false / false | **0** | 0 | 0 | 0 | 0 | – | – |
| ⚫ | `MobileOnly` | false / true / true | **0** | 0 | 0 | 0 | 0 | – | – |

## Brand (EDS Components, local · Instrument / Timeless) · 7

| | Token | Values | Comp. total | Direct | Overrides | Docs | # | Components | Bound to |
|---|---|---|---|---|---|---|---|---|---|
| ⚫ | `Font/Body` | IBM Plex Sans / Rajdhani | **0** | 0 | 0 | 0 | 0 | – | – |
| ⚫ | `Font/Code` | IBM Plex Mono / Fira Mono | **0** | 0 | 0 | 0 | 0 | – | – |
|  | `Font/Heading` | IBM Plex Sans / PT Serif | **54** | 54 | 0 | 122 | 3 | Hero 37, .Header.LanguageSelector 16, .NavigationLink 1 | fontFamily |
| ⚫ | `Font/Hero` | Doto / HWT Artz | **0** | 0 | 0 | 0 | 0 | – | – |
|  | `Font/UI` | IBM Plex Sans Condensed / Rajdhani | **9** | 9 | 0 | 4 | 3 | .Step 4, Table 4, .NavigationLink 1 | fontFamily |
| ⚫ | `Radius/Full` | 0 / 40 | **0** | 0 | 0 | 0 | 0 | – | – |
| ⚫ | `Radius/Minimal` | 0 / 8 | **0** | 0 | 0 | 0 | 0 | – | – |

## Colour primitives (Foundations · Primitives, hidden, no scopes) · 79

Never bound directly in components. "Referenced by" lists the semantic tokens that alias the step: (L) = Light, (D) = Dark, no letter = both.

| | Primitive | Hex | Referenced by |
|---|---|---|---|
| ⚫ | `BrandRose/05` | `#450018` | – |
| ⚫ | `BrandRose/10` | `#630026` | – |
| ⚫ | `BrandRose/20` | `#830035` | – |
| ⚫ | `BrandRose/30` | `#a40044` | – |
|  | `BrandRose/40` | `#c60054` | Border/Focus(L) |
| ⚫ | `BrandRose/50` | `#f40069` | – |
|  | `BrandRose/60` | `#ff6b8f` | Border/Focus(D) |
| ⚫ | `BrandRose/70` | `#fd9eb0` | – |
| ⚫ | `BrandRose/80` | `#fdc5ce` | – |
| ⚫ | `BrandRose/90` | `#fee1e5` | – |
| ⚫ | `BrandRose/95` | `#fef2f3` | – |
| ⚫ | `BrandTeal/05` | `#002824` | – |
|  | `BrandTeal/10` | `#003c37` | Surface/BrandSubtle(D), Text/BrandActive(L), Surface/BrandActive(L), Surface/Selected(D), Graphic/BrandActive(L) |
|  | `BrandTeal/20` | `#00524a` | Text/BrandHover(L), Surface/BrandHover(L), Graphic/BrandHover(L) |
|  | `BrandTeal/30` | `#00685f` | Text/Brand(L), Graphic/Brand(L), Surface/Brand(L), Border/BrandActive(L) |
|  | `BrandTeal/40` | `#007e73` | Border/BrandHover(L) |
|  | `BrandTeal/50` | `#009c8f` | Border/Brand(L), Border/Brand(D) |
|  | `BrandTeal/60` | `#10bdaf` | Text/Brand(D), Graphic/Brand(D), Border/BrandHover(D), Surface/Brand(D) |
|  | `BrandTeal/70` | `#55d6c7` | Text/BrandHover(D), Surface/BrandHover(D), Border/BrandActive(D), Graphic/BrandHover(D) |
|  | `BrandTeal/80` | `#93e9dd` | Text/BrandActive(D), Surface/BrandActive(D), Surface/Selected(L), Graphic/BrandActive(D) |
|  | `BrandTeal/90` | `#c9f4ed` | Surface/BrandSubtle(L) |
| ⚫ | `BrandTeal/95` | `#e9f9f7` | – |
|  | `Monochrome/000` | `#000000` | Text/Primary(L), Graphic/Primary(L), Surface/Inverse(L), Border/Contrast(L), Text/Inverse(D), Graphic/Inverse(D), Persistent/Black, Surface/ModalOverlay, Persistent/ShadowS/M/L, Surface/HoverOverlay(L), Surface/ActiveOverlay(L) |
| ⚫ | `Monochrome/005` | `#121212` | – |
|  | `Monochrome/010` | `#1a1a1a` | Surface/DisabledSubtle(D), Border/DisabledSubtle(D) |
|  | `Monochrome/020` | `#282828` | Graph/Diverging/Neutral(D) |
| ⚫ | `Monochrome/030` | `#3e3e3e` | – |
|  | `Monochrome/040` | `#5a5a5a` | Text/Disabled(L), Graphic/Disabled(L), Surface/DisabledStrong(D), Border/DisabledStrong(D) |
| ⚫ | `Monochrome/050` | `#7a7a7a` | – |
|  | `Monochrome/060` | `#9c9c9c` | Text/Disabled(D), Graphic/Disabled(D), Surface/DisabledStrong(L), Border/DisabledStrong(L) |
| ⚫ | `Monochrome/070` | `#bcbcbc` | – |
| ⚫ | `Monochrome/080` | `#d8d8d8` | – |
|  | `Monochrome/090` | `#ececec` | Surface/DisabledSubtle(L), Border/DisabledSubtle(L), Graph/Diverging/Neutral(L) |
| ⚫ | `Monochrome/095` | `#f8f8f8` | – |
|  | `Monochrome/100` | `#ffffff` | Text/Primary(D), Graphic/Primary(D), Surface/Inverse(D), Border/Contrast(D), Text/Inverse(L), Graphic/Inverse(L), Persistent/White, Surface/HoverOverlay(D), Surface/ActiveOverlay(D) |
|  | `NeutralTeal/05` | `#081413` | Surface/Background(D), Surface/PrimaryTransparent(D) |
|  | `NeutralTeal/10` | `#091e1c` | Surface/Foreground(D) |
|  | `NeutralTeal/20` | `#132e2a` | Surface/Raised(D), Surface/Strong(L), Border/Strong(L), Surface/NeutralHover(D) |
|  | `NeutralTeal/30` | `#254541` | Border/Subtle(D) |
|  | `NeutralTeal/40` | `#41615d` | Text/Secondary(L), Graphic/Secondary(L) |
|  | `NeutralTeal/50` | `#62827d` | Border/Input(L), Border/Input(D) |
|  | `NeutralTeal/60` | `#87a39f` | Text/Secondary(D), Graphic/Secondary(D) |
|  | `NeutralTeal/70` | `#abc2be` | Border/Subtle(L) |
|  | `NeutralTeal/80` | `#cfdcd9` | Surface/Background(L), Surface/Strong(D), Border/Strong(D) |
|  | `NeutralTeal/90` | `#e7eeec` | Surface/Foreground(L) |
|  | `NeutralTeal/95` | `#f6f9f9` | Surface/Raised(L), Surface/NeutralHover(L), Surface/PrimaryTransparent(L) |
|  | `StatusGreen/05` | `#062919` | Surface/SuccessSubtle(D) |
| ⚫ | `StatusGreen/10` | `#033d26` | – |
| ⚫ | `StatusGreen/20` | `#005334` | – |
|  | `StatusGreen/30` | `#006943` | Text/Success(L), Surface/Success(L), Graphic/Success(L), Graph/Diverging/Above3(L), Graph/Diverging/Above1(D) |
|  | `StatusGreen/40` | `#008053` | Border/Success(L) |
|  | `StatusGreen/50` | `#109f69` | Graph/Diverging/Above2 |
|  | `StatusGreen/60` | `#2fc183` | Text/Success(D), Surface/Success(D), Graphic/Success(D), Border/Success(D) |
|  | `StatusGreen/70` | `#63d89f` | Graph/Diverging/Above3(D), Graph/Diverging/Above1(L) |
| ⚫ | `StatusGreen/80` | `#9aebbf` | – |
|  | `StatusGreen/90` | `#cbf6dd` | Surface/SuccessSubtle(L) |
| ⚫ | `StatusGreen/95` | `#e8fbef` | – |
|  | `StatusRed/05` | `#430705` | Surface/DangerSubtle(D) |
| ⚫ | `StatusRed/10` | `#620b07` | – |
| ⚫ | `StatusRed/20` | `#81130d` | – |
|  | `StatusRed/30` | `#a21c14` | Text/Danger(L), Graphic/Danger(L), Graph/Diverging/Below3(L), Graph/Diverging/Below1(D) |
|  | `StatusRed/40` | `#c02d22` | Surface/Danger(L), Border/Danger(L) |
|  | `StatusRed/50` | `#e24a3c` | Graph/Diverging/Below2 |
|  | `StatusRed/60` | `#fb7666` | Surface/Danger(D), Text/Danger(D), Graphic/Danger(D), Border/Danger(D) |
|  | `StatusRed/70` | `#ff9f91` | Graph/Diverging/Below1(L), Graph/Diverging/Below3(D) |
| ⚫ | `StatusRed/80` | `#ffc4ba` | – |
|  | `StatusRed/90` | `#ffe0da` | Surface/DangerSubtle(L) |
| ⚫ | `StatusRed/95` | `#fff1ef` | – |
|  | `StatusYellow/05` | `#331b01` | Surface/WarningSubtle(D) |
| ⚫ | `StatusYellow/10` | `#4d2900` | – |
| ⚫ | `StatusYellow/20` | `#673800` | – |
|  | `StatusYellow/30` | `#814800` | Text/Warning(L), Graphic/Warning(L) |
|  | `StatusYellow/40` | `#9c5900` | Border/Warning(L) |
| ⚫ | `StatusYellow/50` | `#c16f00` | – |
|  | `StatusYellow/60` | `#e68c1e` | Text/Warning(D), Graphic/Warning(D), Border/Warning(D) |
|  | `StatusYellow/70` | `#ffa642` | Surface/Warning(L), Surface/Warning(D) |
| ⚫ | `StatusYellow/80` | `#ffc582` | – |
|  | `StatusYellow/90` | `#ffe0b9` | Surface/WarningSubtle(L) |
| ⚫ | `StatusYellow/95` | `#fff1df` | – |

## Text styles (EDS Components) · 59

| | Style | Spec | Variables | Comp. total | Direct | Overrides | Docs | # | Components |
|---|---|---|---|---|---|---|---|---|---|
|  | `UI/XL Bold` | Plex Sans Condensed SemiBold 24/120% | Font/UI · BodyXL | **9** | 9 | 0 | 302 | 2 | Footer 6, .Colour example 3 |
| ⚪ | `UI/XL Medium` | Plex Sans Condensed Medium 24/120% | Font/UI · BodyXL | **0** | 0 | 0 | 2 | 0 | – |
|  | `UI/XL Regular` | Plex Sans Condensed Regular 24/120% | Font/UI · BodyXL | **29** | 29 | 0 | 102 | 3 | Hero 22, CommandPalette 6, .NavigationLink 1 |
|  | `UI/L Bold` | Plex Sans Condensed SemiBold 20/120% | Font/UI · BodyL | **57** | 57 | 0 | 3 | 7 | Card 36, .Accordion/Item 14, .Header.MobileMenu.Login 2, Table 2, .Header.Actionbar.Dropdown 1, .Header.NavigationMenu.NavigationItem 1 |
|  | `UI/L Medium` | Plex Sans Condensed Medium 20/120% | Font/UI · BodyL | **2** | 2 | 0 | 1 | 1 | .Header.Login.avatar 2 |
|  | `UI/L Regular` | Plex Sans Condensed Regular 20/120% | Font/UI · BodyL | **208** | 208 | 0 | 23 | 15 | NumberInput 30, PhoneInput 30, DateInput 20, Hero 20, PasswordInput 20, Select 20 |
|  | `UI/M Bold` | Plex Sans Condensed SemiBold 18/120% | Font/UI · BodyM | **94** | 94 | 0 | 11 | 11 | Card 36, .Accordion/Item 14, Notification 12, Dialog 10, .Header.LanguageSelector 8, Drawer 5 |
|  | `UI/M Medium` | Plex Sans Condensed Medium 18/120% | Font/UI · BodyM | **40** | 40 | 0 | 20 | 4 | FileInput 20, xx_Dropdown 14, .Step 4, .Header.Mobilemenu.Parts 2 |
|  | `UI/M Medium Underline` | Plex Sans Condensed Medium 18/120% underline | Font/UI · BodyM | **23** | 23 | 0 | 0 | 2 | FileInput 20, Link 3 |
|  | `UI/M Regular` | Plex Sans Condensed Regular 18/120% | Font/UI · BodyM | **593** | 593 | 0 | 90 | 33 | Card 74, ListItem 46, NumberInput 40, PhoneInput 40, TextArea 40, FileInput 38 |
|  | `UI/S Bold` | Plex Sans Condensed SemiBold 16/120% | Font/UI · BodyS | **13** | 13 | 0 | 26 | 2 | Notification 12, .Section status 1 |
|  | `UI/S Medium` | Plex Sans Condensed Medium 16/120% | Font/UI · BodyS | **1** | 1 | 0 | 6 | 1 | .Header.ActionBar.SiteTitle 1 |
|  | `UI/S Medium Underline` | Plex Sans Condensed Medium 16/120% underline | Font/UI · BodyS | **3** | 3 | 0 | 0 | 1 | Link 3 |
|  | `UI/S Regular` | Plex Sans Condensed Regular 16/120% | Font/UI · BodyS | **363** | 363 | 0 | 208 | 27 | Card 74, ListItem 46, Checkbox 24, Tooltip 24, .Accordion/Item 20, TextArea 20 |
| ⚫ | `UI/XS Bold` | Plex Sans Condensed SemiBold 14/120% | Font/UI · BodyXS | **0** | 0 | 0 | 0 | 0 | – |
| ⚫ | `UI/XS Medium` | Plex Sans Condensed Medium 14/120% | Font/UI · BodyXS | **0** | 0 | 0 | 0 | 0 | – |
|  | `UI/XS Regular` | Plex Sans Condensed Regular 14/120% | Font/UI · BodyXS | **44** | 44 | 0 | 1 | 5 | CommandPalette 18, Checkbox 9, .Menu/Item 8, RadioButton 6, Menu 3 |
| ⚫ | `UI/XXS Bold` | Plex Sans Condensed SemiBold 12/120% | Font/UI · BodyXXS | **0** | 0 | 0 | 0 | 0 | – |
| ⚫ | `UI/XXS Medium` | Plex Sans Condensed Medium 12/120% | Font/UI · BodyXXS | **0** | 0 | 0 | 0 | 0 | – |
| ⚪ | `UI/XXS Regular` | Plex Sans Condensed Regular 12/120% | Font/UI · BodyXXS | **0** | 0 | 0 | 1 | 0 | – |
|  | `Label/XL Bold` | Plex Sans Condensed Bold 24/120% UPPER | Font/UI · BodyXL | **2** | 2 | 0 | 0 | 1 | Card 2 |
| ⚫ | `Label/XL Light` | Plex Sans Condensed Light 24/120% UPPER | Font/UI · BodyXL | **0** | 0 | 0 | 0 | 0 | – |
| ⚫ | `Label/XL Medium` | Plex Sans Condensed Medium 24/120% UPPER | Font/UI · BodyXL | **0** | 0 | 0 | 0 | 0 | – |
|  | `Label/L Bold` | Plex Sans Condensed Bold 20/120% UPPER | Font/UI · BodyL | **2** | 2 | 0 | 0 | 1 | Card 2 |
| ⚫ | `Label/L Light` | Plex Sans Condensed Light 20/120% UPPER | Font/UI · BodyL | **0** | 0 | 0 | 0 | 0 | – |
| ⚫ | `Label/L Medium` | Plex Sans Condensed Medium 20/120% UPPER | Font/UI · BodyL | **0** | 0 | 0 | 0 | 0 | – |
|  | `Label/M Bold` | Plex Sans Condensed Bold 18/120% UPPER | Font/UI · BodyM | **20** | 20 | 0 | 3 | 4 | .Calendar/Day 10, ListItem 6, .Tab 3, .Table.Header 1 |
| ⚫ | `Label/M Light` | Plex Sans Condensed Light 18/120% UPPER | Font/UI · BodyM | **0** | 0 | 0 | 0 | 0 | – |
|  | `Label/M Medium` | Plex Sans Condensed Medium 18/120% UPPER | Font/UI · BodyM | **376** | 376 | 0 | 7 | 18 | Button 60, IconButton 60, ListItem 35, FileInput 28, DateInput 20, NumberInput 20 |
|  | `Label/S Bold` | Plex Sans Condensed Bold 16/120% UPPER | Font/UI · BodyS | **20** | 20 | 0 | 0 | 4 | .Calendar/Day 10, ListItem 6, .Tab 3, .Table.Header 1 |
| ⚫ | `Label/S Light` | Plex Sans Condensed Light 16/120% UPPER | Font/UI · BodyS | **0** | 0 | 0 | 0 | 0 | – |
|  | `Label/S Medium` | Plex Sans Condensed Medium 16/120% UPPER | Font/UI · BodyS | **463** | 463 | 0 | 31 | 25 | Button 60, IconButton 60, ListItem 35, FileInput 28, Calendar 26, DateInput 20 |
| ⚫ | `Label/XS Bold` | Plex Sans Condensed Bold 14/120% UPPER | Font/UI · BodyXS | **0** | 0 | 0 | 0 | 0 | – |
| ⚫ | `Label/XS Light` | Plex Sans Condensed Light 14/120% UPPER | Font/UI · BodyXS | **0** | 0 | 0 | 0 | 0 | – |
|  | `Label/XS Medium` | Plex Sans Condensed Medium 14/120% UPPER | Font/UI · BodyXS | **186** | 186 | 0 | 29 | 9 | Button 60, IconButton 60, Calendar 26, Checkbox 18, .Menu/Item 8, RadioButton 6 |
| ⚫ | `Label/XXS Bold` | Plex Sans Condensed Bold 12/120% UPPER | Font/UI · BodyXXS | **0** | 0 | 0 | 0 | 0 | – |
| ⚫ | `Label/XXS Light` | Plex Sans Condensed Light 12/120% UPPER | Font/UI · BodyXXS | **0** | 0 | 0 | 0 | 0 | – |
|  | `Label/XXS Medium` | Plex Sans Condensed Medium 12/120% UPPER | Font/UI · BodyXXS | **23** | 23 | 0 | 0 | 3 | Tag 16, .Choice/Segment 6, .Menu/Heading 1 |
| ⚫ | `Body/XL Bold` | Plex Sans SemiBold 24/150% | Font/Body · BodyXL | **0** | 0 | 0 | 0 | 0 | – |
|  | `Body/XL Regular` | Plex Sans Regular 24/150% | Font/Body · BodyXL | **1** | 1 | 0 | 0 | 1 | Highlight 1 |
| ⚫ | `Body/L Bold` | Plex Sans SemiBold 20/150% | Font/Body · BodyL | **0** | 0 | 0 | 0 | 0 | – |
|  | `Body/L Regular` | Plex Sans Regular 20/150% | Font/Body · BodyL | **8** | 8 | 0 | 0 | 2 | Highlight 7, .Documentation header 1 |
| ⚫ | `Body/M Bold` | Plex Sans SemiBold 18/150% | Font/Body · BodyM | **0** | 0 | 0 | 0 | 0 | – |
|  | `Body/M Regular` | Plex Sans Regular 18/150% | Font/Body · BodyM | **1** | 1 | 0 | 85 | 1 | Highlight 1 |
| ⚪ | `Body/S Bold` | Plex Sans SemiBold 16/150% | Font/Body · BodyS | **0** | 0 | 0 | 117 | 0 | – |
|  | `Body/S Regular` | Plex Sans Regular 16/150% | Font/Body · BodyS | **18** | 18 | 0 | 279 | 1 | Checkbox 18 |
|  | `Body/S Regular Strikethrough` | Plex Sans Regular 16/150% strikethrough | Font/Body · BodyS | **3** | 3 | 0 | 0 | 1 | Checkbox 3 |
|  | `Link/L Bold` | Plex Sans SemiBold 20/150% underline | Font/Body · BodyL | **2** | 2 | 0 | 0 | 2 | .Header.NavigationMenu.NavigationItem 1, .SideNavigation/Item 1 |
|  | `Link/L Regular` | Plex Sans Regular 20/150% underline | Font/Body · BodyL | **4** | 4 | 0 | 0 | 3 | .NavigationLink 2, .Header.NavigationMenu.NavigationItem 1, .SideNavigation/Item 1 |
|  | `Link/M Bold` | Plex Sans SemiBold 18/150% underline | Font/Body · BodyM | **3** | 3 | 0 | 0 | 2 | .SideNavigation/Item 2, .Header.NavigationMenu.NavigationItem 1 |
|  | `Link/M Regular` | Plex Sans Regular 18/150% underline | Font/Body · BodyM | **11** | 11 | 0 | 0 | 4 | .Header.NavigationMenu.NavigationItem 4, .NavigationLink 3, .SideNavigation/Item 2, Step-by-step 2 |
| ⚫ | `Link/S Bold` | Plex Sans SemiBold 16/150% underline | Font/Body · BodyS | **0** | 0 | 0 | 0 | 0 | – |
|  | `Link/S Regular` | Plex Sans Regular 16/150% underline | Font/Body · BodyS | **2** | 2 | 0 | 1 | 1 | .NavigationLink 2 |
| ⚪ | `Heading/XL` | Plex Sans Bold 64/100% ls-1px | Font/Heading · HeadingXL | **0** | 0 | 0 | 1 | 0 | – |
|  | `Heading/L` | Plex Sans Bold 48/100% ls-1px | Font/Heading · HeadingL | **22** | 22 | 0 | 156 | 4 | Stepper 15, Hero 5, .Documentation header 1, .Colour example 1 |
|  | `Heading/M` | Plex Sans Bold 32/100% ls-0.4px | Font/Heading · HeadingM | **30** | 30 | 0 | 151 | 3 | Stepper 25, CookieConsent 4, .Documentation subheading 1 |
|  | `Heading/S` | Plex Sans Bold 24/100% ls-0.2px | Font/Heading · HeadingS | **31** | 31 | 0 | 53 | 7 | Step-by-step 12, Stepper 10, Footer 4, CookieConsent 2, .Header.ActionBar.SiteTitle 1, Highlight 1 |
|  | `Heading/XS` | Plex Sans Bold 18/100% | Font/Heading · HeadingXS | **11** | 9 | 2 | 23 | 7 | .CookieConsent.Selection 2, Footer 2, Highlight 2, .Documentation Logo, name, version 2, .Header.ActionBar.SiteTitle 1, CookieConsent 1 |
|  | `Heading/XXS` | Plex Sans Bold 20/100% | Font/Heading · HeadingXXS (deleted) | **2** | 2 | 0 | 0 | 1 | FieldSet 2 |

## Effect styles (EDS Components) · 3

| | Style | Spec | Variables | Comp. total | Direct | Overrides | Docs | # | Components |
|---|---|---|---|---|---|---|---|---|---|
| ⚪ | `Shadow S` | drop x0 y2 blur10 spread0 | Persistent/ShadowS | **0** | 0 | 0 | 2 | 0 | – |
|  | `Shadow M` | drop x0 y2 blur10 spread0 | Persistent/ShadowM | **32** | 32 | 0 | 30 | 4 | Menu 12, Notification 8, Calendar 6, Select 6 |
|  | `Shadow L` | drop x0 y2 blur20 spread0 | Persistent/ShadowL | **21** | 21 | 0 | 27 | 3 | Dialog 10, CommandPalette 6, Drawer 5 |

## Grid styles (EDS Components) · 5

| | Style | Spec | Variables | Comp. total | Direct | Overrides | Docs | # | Components |
|---|---|---|---|---|---|---|---|---|---|
|  | `XL Desktop (≥ 1248)` | 12 columns, gutter 24, margin 24 | – | **14** | 14 | 0 | 3 | 1 | Hero 14 |
|  | `L Desktop (≥ 992)` | 12 columns, gutter 24, margin 24 | – | **7** | 7 | 0 | 5 | 1 | Hero 7 |
|  | `M Tablet (≥ 768)` | 8 columns, gutter 24, margin 24 | – | **7** | 7 | 0 | 1 | 1 | Hero 7 |
|  | `S Mobile(≥ 576)` | 4 columns, gutter 16, margin 16 | – | **7** | 7 | 0 | 9 | 1 | Hero 7 |
|  | `XS Mobile (≥ 320)` | 4 columns, gutter 16, margin 16 | – | **7** | 7 | 0 | 10 | 1 | Hero 7 |
