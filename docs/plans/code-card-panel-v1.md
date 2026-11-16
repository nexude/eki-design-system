# Card and Panel (Figma fixes + code), v1

**Status:** Plan, 2026-11-16. On `feat/card-panel`. Code PRD step 6, Card is next in D12b. Eki (2026-11-16): Panel is now its own component on its own page; build Card and Panel together.

**Eki's answers (2026-11-16):** everything as recommended. F6 note: the **Panel title is Bold and stays Bold** (`Label/M` / `L Bold`, uppercase); only the Card title is SemiBold. The Usage texts say so.

**Goal:** ship `Card` and `Panel` in `@nexude/eds` 0.6.0 on class-based CSS (`card.css`, `panel.css`, D1), with demo pages and tests, after the Figma fixes below. Second Brain's `SectionCard` (dashboard widgets, Shopping lists) and `BoardCard` (project board) can then retire, view by view (D13b).

## 1. What I inspected

- **Figma, read live** (EDS Components, published 2026-11-16):
  - **`Card`** (`17551:20538`, Card page): 72 variants, `Surface` Raised / Outline / Muted × `Interaction` Static / Clickable (Enabled / Hover / Pressed) / Selectable (Selected False / True) × `Layout` Vertical / Horizontal × `Size` M / L.
    - Anatomy: root (vertical, or horizontal in Horizontal layout; gap 0) › `Media` (hidden; `Surface/Foreground` + a `photo` placeholder; 16:9 on top, or a fixed start column 120 / 160 wide in Horizontal) › `Content` (padding `Space/16` / `Space/24`, gap `Space/12` / `Space/16`) › `Header` (gap `Space/12`: `Start icon` › `Title block` (gap `Space/4`: Title, Description) › Tag › Menu, Arrow or Indicator) › `Body` slot (gap 0) › `Footer` (gap `Space/8`: Button Secondary + Tertiary Neutral at the card's size). Clickable adds a `State layer` (`Graphic/Primary`, `Opacity/Hover` / `Pressed`); Selected adds a `Selection` rectangle (2 px `Component/Stroke-Selected`, `Border/Contrast`, inside); `.Focus` **Outset** on interactive variants.
    - Text: Title `UI/M SemiBold` / `UI/L SemiBold` `Text/Primary`; Description `UI/S` / `UI/M Regular` `Text/Secondary`; body sample `UI/S` / `UI/M Regular`.
    - Surfaces: Raised `Surface/Raised` + `Component/Stroke` border; Outline no fill + border; Muted `Surface/Foreground`, no border. Sharp corners, no shadow.
    - Border colour by variant: Static `Border/Subtle`; Clickable Enabled `Border/Input`; Hover / Pressed `Border/Strong`; Selectable **Raised `Border/Subtle`, Outline `Border/Input`** (see F4).
    - Trailing: Static has the Menu (IconButton Tertiary Neutral `dots-vertical`), Clickable an `arrow-right` icon (24 / 32, not a button), Selectable a RadioButton S.
  - **`Panel`** (`17771:79608`, Panel page, new): 8 variants, `Surface` Outline / Muted × `Interaction` Link / Accordion × `Size` M / L (`State` and `Layout` have one value each).
    - Anatomy: `Header` (height `Component/Height`, padding-x 8, space-between) › a full-width `Divider` (`Component/Stroke`, `Border/Subtle`; Muted: `Surface/Background`, a gap line) › `Content` (padding `Space/16` / `Space/24`, gap `Space/12`; Body slot, Footer).
    - Header start: Link = Title › `arrow-right` IconButton; Accordion = `chevron-down` IconButton › Title. Header end: Tag › Action (Button Primary Brand S / M) › Menu. Controls are IconButton S in M, M in L.
    - Title: `Label/M Bold` / `Label/L Bold`, uppercase, `Text/Secondary`, in its own `Component/Padding-X` box.
    - No `Focus`, hover or collapsed state on the Panel itself; the header controls are IconButtons with their own.
- **Card page Usage frame** (`17556:18884`): still describes Panel as a type of Card, and differs from the component in places (F6).
- **Conventions §6g** and the **skill draft** (Card and Accordion) also describe Panel as `Card Type = Panel`, and Outline as "`Border/Input` (Content) or `Border/Subtle` (Panel)".
- **Issue #30** (open): the Body slot has no gap; Panel lacks Raised. Second Brain's redesign chose **Panel Muted** for widgets (R15).
- **Second Brain:** `SectionCard.svelte` is the dashboard widget and the Shopping list (title + → link, outline / filled action buttons, ⋮ menu, collapse that keeps the body mounted, inline notification, loading / error). `BoardCard.svelte` is the project board card (EDS Card Content Outline Clickable in the redesign).
- **Code:** there's no Menu component yet (after Notification in D12b), so a card can't ship a working overflow menu by itself. Patterns to reuse: Button / IconButton / Tag, ListItem's stretched hit area and `control` rows, the private `ControlBox`.

## 2. Figma fixes; each needs its own "proceed"

| # | Fix | Recommendation | Why |
|---|---|---|---|
| F1 | Panel `Title` property | Link the Title text to `Title` in the 7 variants where it isn't (only Outline Accordion M is linked); default "Panel title" | Today, editing the property changes one variant only |
| F2 | Orphan properties | Delete Panel's `Description`, `Show description`, `Show start icon`, `Start icon`, `Show arrow`, `Show media`, `Focus` (no layer uses them) and Card's `Show action` | Left over from the split; they show in the panel and do nothing |
| F3 | Panel layer names | `Right` → `Start`, `Left` → `End`; the M arrow and chevron IconButtons are named `Menu` → `Arrow` / `Chevron` (as in L) | The names are reversed and mislabelled; code follows layer names |
| F4 | Card border at rest | One rule: **interactive cards (Clickable, Selectable) use `Border/Input`, Static uses `Border/Subtle`**. Changes the 8 Raised Selectable variants (`Border/Subtle` → `Border/Input`) | Today Raised and Outline Selectable differ. **Alternative:** keep Figma as is and code matches each variant |
| F5 | Card L menu | IconButton **M** in every L variant (today S in Vertical L Raised / Outline, M in Muted L and Horizontal L) | Same rule as ListItem L and Panel L |
| F6 | Docs | Rewrite the Card Usage frame (Panel out; focus is Outset; title SemiBold; the F4 rule); add a Panel Usage frame; fill both component descriptions | One home per fact: the descriptions and Usage frames are the anatomy's home |
| F7 | Panel `Open` | A boolean **`Open`** (default on) on Accordion variants that shows the divider and Content, like `.Accordion/Item` | Shopping lists fold to the header; designers need the closed look |
| F8 | Panel L | Footer Buttons **L** and Content gap **`Space/16`** (today M and `Space/12`), as in Card L | Card L and Panel L differ only here; looks unintended |

## 3. Code API

```svelte
<Card title="Project Aurora" description="Updated 2 days ago" icon={layoutDashboard}>
  {#snippet menu()}<OverflowMenu … />{/snippet}
  <p>Body content</p>
  {#snippet footer()}<Button label="Open" variant="secondary" />{/snippet}
</Card>

<Card title="Design principles" href="/guides/design" surface="outline" />          <!-- Clickable -->
<Card title="Team plan" description="€29 / month" control="radio" name="plan" inputValue="team" bind:group />  <!-- Selectable -->

<Panel title="Tasks" href="/tasks" surface="muted" action={{ label: 'New', onclick: add }}>
  {#snippet menu()}<OverflowMenu … />{/snippet}
  <TaskList />
</Panel>
<Panel title="Groceries" collapsible bind:open>…</Panel>
```

| # | Decision | Recommendation | Why / alternative |
|---|---|---|---|
| C1 | Two components | **`Card`** and **`Panel`**, each with its own CSS (`card.css`, `panel.css`) and demo page | They're separate in Figma now; little shared beyond Surface |
| C2 | Shared props | `title` (required), `size` `'m' \| 'l'` (default m), `surface` (Card: `'raised' \| 'outline' \| 'muted'`, default raised; Panel: `'outline' \| 'muted'`, default outline), `tag?: { label, status? }`, `footer?: Snippet`, children = Body, `headingLevel?: 2–6` | Given = shown (§1 naming), as in ListItem |
| C3 | Heading level | Title is a real heading: **Card default `h3`, Panel default `h2`**, set with `headingLevel` | Conventions §6g "headings at the right level"; panels are page sections, cards sit under one |
| C4 | Body gap (#30) | The Body is a flex column with the Content gap (`Space/12` / `Space/16`), so multi-part bodies need no wrapper. Code only; Figma's slot stays at 0 unless you want it there too | #30 item 1 |
| C5 | Clickable card | `href` (a link) or `onclick` (a button), rendered **on the title and stretched** over the card with `::after`; the arrow shows automatically. Hover / pressed = state layer + `Border/Strong`; focus = Outset ring on the card (`:has(:focus-visible)`) | Conventions: one stretched link, not a link around the markup. Text inside stays selectable |
| C6 | Selectable card | `control?: 'radio' \| 'checkbox'` + bindable `checked` / `group`, `name`, `inputValue`, as ListItem. The indicator is the private `ControlBox` S; the whole card is its label; Selected = 2 px inset `Border/Contrast` ring | Reuses ListItem's control rows; Figma's "swap to Checkbox" is the checkbox option |
| C7 | Menu | **`menu?: Snippet`** in the menu spot (the consumer puts its own menu there; Second Brain keeps `OverflowMenu`). It stays clickable above a stretched link. When EDS Menu lands it can become an items prop | There's no EDS Menu yet. **Alternative:** `menu: { label, onclick }` rendering a dots IconButton (but the consumer can't anchor its popup to it) |
| C8 | Media | `media?: Snippet` (an `<img>` or anything): Vertical = on top, 16:9 by default; `layout="horizontal"` = a start column, 120 / 160 wide, full height | Figma Media; aspect and width are the Figma ones |
| C9 | Start icon | `icon?: EdsIcon`; `start?: Snippet` for an emoji (Second Brain's project cards) | Same as ListItem L7 |
| C10 | Panel link | `href` shows the `arrow-right` IconButton-styled link after the title, named "Open {title}"; the title text isn't a link | Matches Figma (the arrow is an IconButton) and today's SectionCard |
| C11 | Panel accordion | `collapsible` + bindable `open` (default true): the chevron IconButton before the title, `aria-expanded` / `aria-controls`, turns 180° when open (Medium · Standard, as Accordion). Closed hides the divider and Body, **keeping them mounted** | Shopping needs mounted bodies (editor state). Needs F7 for the Figma side |
| C12 | Panel action | `action?: { label, icon?, onclick? , href? }`: one Button Primary Brand S / M | Figma has one. Second Brain widgets with two buttons move the second into the menu. **Alternative:** an `actions` snippet (any buttons) |
| C13 | Not in the components | Loading, error and the inline notification stay in the Body (Notification is its own component later) | Keeps Card / Panel as containers |
| C14 | Footer in clickable cards | Allowed only on Static and Selectable cards; with `href` / `onclick` a dev warning, not rendered | Conventions: no nested controls besides the menu |
| C15 | Version | **0.6.0**, exports `./card.css`, `./panel.css` | One minor per step, as before |

## 4. Docs

- Conventions §6g: Panel is its own component; the Outline border rule (F4); Card focus is Outset (the text says inset); Panel header; Body gap in code; Card code rules (C5–C7, C11).
- Skill draft: the Card and Panel lines.
- README "Lists and controls" gets Card and Panel (or a "Containers" section).
- Code PRD: D12 revision row (Panel joins v1 core with Card), log entry.
- Issue #30: item 1 done in code (C4); item 2 answered by the split (Panel is Outline / Muted). Close it in the PR, unless you want the Figma Body gap too.

## 5. Tests

- Unit: target kinds (static / link / button / label), heading level, control binding, panel `open` binding with `aria-expanded`, the menu snippet outside the stretched target, footer warning on clickable cards.
- e2e: Light / Dark baselines of both demo pages; hover / pressed colours; focus ring; keyboard (Tab to the title link, Space on a selectable card, Enter on the chevron).

## 6. Order

1. F1–F8 in one Figma pass after your "proceed" (say which), verified with screenshots; then you publish.
2. Code on `feat/card-panel`: Card, then Panel, demos, tests, docs; gates; then wait for "open the PR".

## 7. Log

- **2026-11-16:** Inspected Card (72 variants), Panel (8), the Card page Usage, Conventions §6g, the skill draft, issue #30, Second Brain's `SectionCard` and `BoardCard`. Plan written.
- **2026-11-16:** Eki: as recommended (Panel title stays Bold). Figma fixes done in EDS Components, verified with screenshots:
  - **F1:** the Title text in all 8 Panel variants is linked to `Title#17771:0`; default "Panel title".
  - **F2:** deleted Panel's `Description`, `Show description`, `Show start icon`, `Start icon`, `Show arrow`, `Show media`, `Focus` and Card's `Show action`.
  - **F3:** Panel header frames `Start` / `End`; the IconButtons are `Arrow` / `Chevron` in every variant.
  - **F4:** the 8 Raised Selectable variants (`17551:16219`, `16273`, `17284`, `17338`, `18353`, `18407`, `19418`, `19472`) now use `Border/Input`.
  - **F5:** the two L menus that were S (`17551:18129`, `17551:18488`) are IconButton M.
  - **F6:** Card Usage texts rewritten (`17556:18887` … `18893`); a Panel Usage frame (`17777:16802`) beside the Panel frame; both component descriptions filled (no apostrophes: the description field stores them escaped as `&#39;`).
  - **F7:** `Open#17776:0` (default on) shows `Divider` and `Content` in the 4 Accordion variants.
  - **F8:** Panel L Content gap `Space/16`, footer Buttons L.
- **2026-11-16:** Code on `feat/card-panel`, verified in the demo (Light and Dark):
  - `Card` (`src/lib/card/`, `card.css`): Card M Static is 129 px tall, as in Figma. The stretched title link or button and the selectable card's hit label (`.eds-card__hit`, `aria-hidden`, a `<label for>` the input) sit at z-index 1; the menu and footer at 2, so they stay their own targets. Side effect: text in a selectable card isn't selectable (Conventions §6g notes it).
  - `Panel` (`src/lib/panel/`, `panel.css`): the header is content-box, so the divider sits outside `Component/Height`; heights match Figma (M 94 / 92, L 132 / 128). The title padding resolves on the panel, so it follows the panel's size, not the controls'.
  - Tests: `tests/card.test.ts` (17, Card and Panel), `e2e/card.spec.ts`, `e2e/panel.spec.ts` with Light / Dark baselines.
- **2026-11-16:** Fix (Eki found it on the demo): with an unbound `group`, each radio card kept its own copy, so a card unchecked by a sibling kept the Selected ring. The ring now follows the input itself (`:has(.eds-checkbox__input:checked)`), and `data-selected` is gone. Covered by an e2e check on the demo's unbound grid.
