# @nexude/eds

The Eki Design System (EDS) for Svelte 5: design tokens as CSS variables, icons, and components with a class-based CSS layer you can also use in plain markup.

**Demo:** every component and token, live: [nexude.github.io/eki-design-system](https://nexude.github.io/eki-design-system/)

## Install

```bash
npm install @nexude/eds
```

Needs Svelte 5.20 or later.

## Using the package

```js
import '@nexude/eds/tokens.css'; // required: every EDS variable, the mode selectors, shadows, .eds-text-* classes
import '@nexude/eds/fonts.css'; // optional: the Instrument fonts (IBM Plex, Doto), with the italic for body text
```

Modes are attributes on any element, most often `<html>`:

| Attribute    | Values          | Default            |
| ------------ | --------------- | ------------------ |
| `data-theme` | `light`, `dark` | the system setting |
| `data-size`  | `s`, `m`, `l`   | M, inherited       |
| `data-brand` | `timeless`      | Instrument         |

Reduced motion follows `prefers-reduced-motion`. The responsive text sizes switch at 600 and 1024 px.

The Svelte components load their own CSS. For plain markup, import the component's stylesheet, e.g. `@nexude/eds/button.css`.

### Icons

Every EDS icon is its own module, so an app bundles only the ones it imports:

```svelte
<script>
  import { Icon } from '@nexude/eds';
  import check from '@nexude/eds/icons/check';
</script>

<Icon icon={check} />
<!-- decorative, size from its context -->
<Icon icon={check} size="s" label="Done" />
<!-- 16 px, announced as "Done" -->
```

Outside Svelte, `iconElement(check, { size, label })` from `@nexude/eds/dom` returns the same `<svg>`; load `@nexude/eds/icon.css` once for its styles. `@nexude/eds/dom` never loads a `.svelte` file, so plain-DOM code, Node and test runners without the Svelte plugin can import it. It also has `toast()` and `dismissToast()`: the same toasts as the Svelte entry's, shown by the app's `<Toaster />`.

- **Size** follows `Icon/Size` (16 / 24 / 32) and the line `Icon/Stroke` (1 / 1 / 2 px), from the `size` prop or the nearest `data-size`.
- **Colour** is `currentColor`: set `color` to a `Graphic/*` token.
- **Drawn twice:** `dots`, `dots-vertical`, `grip-horizontal` and `grip-vertical` switch to their S drawing at S.
- **Spinning:** `loader-2` spins by itself.

Pass only the package's own icon modules to `Icon` and `iconElement`: they insert the drawing as markup.

### Buttons

`<Button label variant tone size startIcon endIcon disabled isLoading href>` and `<IconButton label icon tooltip tooltipPlacement …>` from `@nexude/eds`; plain markup uses the classes in `@nexude/eds/button.css`. An IconButton shows its `label` as a tooltip; `tooltip={false}` turns it off.

### Tooltips

`<Tooltip text placement kind overflow disabled>` from `@nexude/eds`, with a `trigger` snippet whose props you spread on a focusable control:

```svelte
<Tooltip text="Moves the page to Trash for 30 days">
  {#snippet trigger(props)}<Button {...props} label="Archive" />{/snippet}
</Tooltip>
```

It opens on hover after half a second and at once on keyboard focus; Escape closes it, and there's none on touch. `placement` is `top` (default), `bottom`, `start` or `end`, and it flips when there's no room. `kind="label"` is for text that repeats the control's own name, so screen readers don't read it twice. `overflow` shows it only when the trigger's text is cut off, and works on plain text too. `<Toggletip label text placement size>` is an info button that opens the same bubble on click, also on touch. Plain markup uses `@nexude/eds/tooltip.css`. Text only: no links or buttons in a tooltip, and nothing essential.

### Tags

`<Tag label variant size status startIcon endIcon bind:isSelected href onremove disabled>`, `<IconTag label icon …>` and `<Choice label bind:value options size iconOnly layout deselectable>` (a joined pick-one group; `deselectable` lets a tap on the selected item clear it, `layout="stacked"` fills the row with items that show their icon or `emoji` above the label) from `@nexude/eds`; plain markup uses the classes in `@nexude/eds/tag.css`. Tags set their own size (S by default). `variant="dropdown"` is a tag that opens a menu (a filter): pass it a Menu's trigger props; it shows `chevron-down`, never toggles itself, and shows the Selected look while you set `isSelected` (a filter is applied).

### Lists and controls

`<ListItem label labelCase truncate icon start description href onclick value hasChevron tag action actions control bind:checked bind:group isSelected …>`, `<Checkbox label format bind:checked bind:indeterminate …>`, `<RadioButton label name value bind:group …>` and `<Switch label bind:checked …>` from `@nexude/eds`; plain markup uses `@nexude/eds/list-item.css`, `checkbox.css` (Checkbox and RadioButton) and `switch.css`. Each sets its own size (M by default). ListItem's `actions` snippet puts any controls or short content at the end of a row, beside its link or button; `action` is the short form for one icon button. ListItem labels wrap; `truncate` keeps one line with an ellipsis and shows the full label in a tooltip when it's cut off (plain markup: `data-truncate`).

### Containers

`<Card title description icon start size surface layout headingLevel isLoading skeleton tag href onclick hasArrow arrowIcon isExternal control bind:checked bind:group …>` with `menu`, `media` and `footer` snippets, and `<Panel title size surface headingLevel href collapsible bind:open scrolls tag action …>` with `tabs`, `menu` and `footer` snippets, from `@nexude/eds`; the children are the Body. Plain markup uses `@nexude/eds/card.css` and `panel.css`.

`<Accordion variant size type headingLevel>` holds `<AccordionItem title icon disabled bind:open id>` children, from `@nexude/eds`; `variant` is `flush` or `outline`, and each item's children are its Body. An `actions` snippet puts a Tag, IconButtons or a menu at the end of the header, next to the toggle; give a Tag `size="m"` in an L accordion (IconButtons follow the size by themselves). `type="single"` closes the other items when one opens. Closed bodies stay in the page (`hidden="until-found"` where supported, so in-page search opens them), and a URL hash that names an item or an element in its body opens it. Plain markup uses `@nexude/eds/accordion.css`. For FAQs and settings sections, not navigation.

### Navigation

`<SideNavigation label size>` with `header` and `footer` snippets holds `<SideNavigationSection legend icon collapsible bind:open action>` sections of `<SideNavigationItem label href onclick current icon value action disabled>` rows (a `start` snippet for an emoji; other attributes and events, such as `oncontextmenu` or `data-*`, go to the row's link or button), from `@nexude/eds`. Your app sets `current` on the row for the current page (it gets `aria-current="page"`). The sections scroll between the header and the footer; on phones, put the same navigation in a `Drawer` with `placement="start"`. Plain markup uses `@nexude/eds/side-navigation.css`.

`<Tabs label items bind:value size width divider surface onchange>` from `@nexude/eds`, with an optional `panel` snippet (`(id) => …`, the selected tab's content in a tabpanel). Each item is `{ id, label, icon, count, disabled, href, controls }`. Without hrefs the row is a tablist: one Tab stop, the arrow keys, Home and End select. With hrefs it is a nav of links, the current one `aria-current="page"`. Tabs that don't fit clip behind an end fade and a "More tabs" menu of the hidden ones; set `surface` to the background under the row. In a Panel header pass `divider={false}` and the panel's size. Plain markup uses `@nexude/eds/tabs.css`.

`<Pagination type bind:page pages items bind:pageSize pageSizes readout firstLast size width href label onchange onprevious onnext>` from `@nexude/eds`: a `nav` for page navigation. `type`: `pages` (1 … 4 5 6 … 10, always 7 cells), `count` ("21–30 of 100" from `items` and `pageSize`), `compact` ("Page 3 of 10", or your own `readout`), `input` (type a page; first / last on) or `dots` (carousels). `pageSizes` adds "Items per page" and a Select (Pages, Count). A period stepper is `type="compact"` with a `readout` and `onprevious` / `onnext`, without `pages`. `href={(page) => url}` makes pages and arrows links. `width="fill"` puts the arrows at the edges. Plain markup uses `@nexude/eds/pagination.css`.

### Menus

`<Menu label items size labelCase bind:open placement status onretry onclose>` from `@nexude/eds`, with a `trigger` snippet whose props you spread on a Button or IconButton (`{#snippet trigger(props)}<Button {...props} label="Actions" />{/snippet}`), or `at={{ x, y }}` for a context menu. `items` is a list of entries: items (actions, links, single-select options with `selected`, a `submenu`), `checkbox`, `heading`, `divider` and `spacer`. Plain markup uses `@nexude/eds/menu.css`.

### Notifications

`<Notification type status size title text action ondismiss>` from `@nexude/eds` (or a `children` snippet for rich text): Inline in content, Banner at the top of a page or section. Toasts: put one `<Toaster />` in the root layout and call `toast({ status, title, text, action, duration })` from anywhere; `dismissToast(id)` hides one. An app with a bottom nav sets `--eds-toaster-inset-bottom`. Plain markup uses `@nexude/eds/notification.css`.

### Loading

`<LoadRegion status label errorText loadedText showLabel onretry onshow size delay slowAfter>` from `@nexude/eds` is one part of a page that loads on its own. Pass the request's `status` (`loading`, `loaded` or `error`) and draw the content in its `children` snippet, which gets:

- `status`: a snippet with the status line, or the error with Retry. Render it once, where it can come and go without moving the content, such as a toolbar row.
- `skeleton`: draw skeletons for what's missing. The region keeps them invisible for the first 300 ms (`delay`). It's false on a refresh, where the old content stays.
- `held`: new content has arrived but waits for a click. It happens only with `showLabel`, when the reader has scrolled or used the region since loading began. Set `showLabel` only when some content already shows.
- `phase`: `waiting`, `loading`, `slow` (after 10 seconds, `slowAfter`), `ready`, `error` or `loaded`.

```svelte
<LoadRegion
  {status}
  label="Loading shared notes…"
  errorText="Couldn’t load shared notes."
  showLabel={own.length ? `Show ${shared.length} shared notes` : undefined}
  onretry={load}
>
  {#snippet children(region)}
    <div class="toolbar"><SearchInput label="Search" />{@render region.status()}</div>
    {#each region.held ? own : [...own, ...shared] as note (note.id)}<Card
        title={note.title}
      />{/each}
    {#if region.skeleton}<Card isLoading /><Card isLoading />{/if}
  {/snippet}
</LoadRegion>
```

A region that shows different data (another filter, another page) is a new load, not a refresh: wrap it in `{#key}`.

`<Skeleton shape width height>` holds the space of content whose layout is known: `block` fills its container, `text` is one line of the text around it. It's hidden from screen readers, so pair it with a text status. `<LoadStatus status label size slowText retryLabel onretry onshow>` is the status line on its own (`loading`, `slow` or `ready`), without a live role. `<Card isLoading skeleton={{ media, start, description, lines }}>` is a card of skeletons. Plain markup uses `@nexude/eds/skeleton.css` and `load-region.css`.

### Inputs

Every input shares one field anatomy (label, required *, the field, message, description) and one set of props: `label`, `hasLabel`, `required`, `description`, `error` and `success` (message strings), `size` (`m` / `l`), `disabled`, `bind:value`; other attributes go to the control. `TextField`, `TextArea`, `SearchInput`, `PasswordInput`, `NumberInput`, `PhoneInput`, `DateInput`, `Select`, `SelectionGroup` and `FileInput` from `@nexude/eds`, plus `Calendar` on its own. Plain markup uses `@nexude/eds/field.css` (and `select.css`, `calendar.css`, `file-input.css`).

`<RatingInput label bind:value size valueText>` is a star rating from 0.5 to 5 in half steps, or `null` for no rating, with the same field props and `size` `m` or `s`. It's one slider: the arrow keys step by half a star, Delete clears, and so does a click on the current rating. `valueText={(value) => …}` replaces the English "3.5 out of 5" and "No rating" that screen readers say. `readOnly` shows a rating that can't be changed, as one image instead of a slider; it takes any value, such as an average of 4.3, and draws the nearest half star. Add `hasLabel={false}` for only the stars, e.g. in a list row; the label is still read out. It has no plain-markup version.

### Tables

`<Table caption {columns} {rows} size sort onsort rowHref selectable bind:selected status skeletonRows loadStatus onretry columnRules stickyFirstColumn maxHeight scroll>` from `@nexude/eds`, a native `<table>` in a `Border/Subtle` frame, with a sticky header. Each column has a `key`, a `label` and a `kind`: `lead` (the row's name, with an optional `start` icon or emoji; it becomes the row's link with `rowHref`, and the whole row is the click target), `text`, `meta`, `number` (end-aligned, tabular figures), `tag`, `actions` (an `actions` snippet per row) or `custom` (a `cell` snippet). `value` and `secondary` read a row's values (a second value sits on the same line at S and M, on a second line at L); `width` and `sortable` are optional. The Table never sorts: handle `onsort` and pass the sorted rows and `sort` back. `caption` names the table and is visually hidden unless `showCaption`. `status="loading"` shows `skeletonRows` skeleton rows (5) over a status row; `loadStatus={{ label }}` puts that row under loaded rows while more are coming, and `loadStatus={false}` turns it off, e.g. in a `LoadRegion`. Sticky cells paint `--eds-table-surface`: set it to the surface the table sits on. Plain markup uses `@nexude/eds/table.css`.

`scroll` sets what scrolls:

- `'x'` (the default): the table scrolls sideways when it's wider than its container, and keeps no room for a vertical scrollbar.
- `'both'` (the default with `maxHeight`): the table scrolls both ways and its header sticks inside it. The scrollbars sit inside the frame, set off from the rows by a rule; the vertical one starts below the header, and the header's band runs over it.
- `'none'`: the table doesn't scroll, and its header sticks to the page or view that scrolls around it. Set `--eds-table-sticky-top` to keep it below a sticky app bar. Use it when the columns fit.

`--eds-table-header-height` sets the header row's height (`Component/Height` by default).

```svelte
<Table
  caption="Pages"
  columns={[
    { key: 'name', label: 'Name', kind: 'lead', sortable: true },
    { key: 'updated', label: 'Updated', kind: 'meta', value: (p) => formatDate(p.updated) },
    { key: 'actions', label: 'Actions', kind: 'actions' }
  ]}
  rows={sorted}
  {sort}
  onsort={(next) => (sort = next)}
  rowHref={(p) => `/pages/${p.id}`}
>
  {#snippet actions(page)}<IconButton label="More" icon={dots} size="s" />{/snippet}
</Table>
```

### Scrollbars

Add `class="eds-scroll"` to a scrolling element (or to `<html>` for the page) for the EDS scrollbar: the browser's own scrollbar, styled from `@nexude/eds/scrollbar.css`. It keeps room for itself; for an area that only scrolls sideways add `data-scroll="x"` so no empty column is kept at the side. `data-scroll-width="s"` gives the narrow one (an 8 px track instead of 16), for tight places such as a sidebar. Add `use:scrollbar` (from `@nexude/eds`) too, so the scrollbar's hover waits a moment and fades in instead of flashing; without it the hover is instant. EDS's overlays and menus use both already.

### Overlays

Dialog, Drawer and CommandPalette are native `<dialog>`s opened with `showModal()`, on one shared base: focus moves in and back to the opener, the page behind is inert and doesn't scroll, and Escape and a scrim click close them (except an Alert, or while `dirty`). Plain markup uses `@nexude/eds/overlay.css` plus the component's own stylesheet.

`<Dialog bind:open title type width tone primary secondary onsubmit dirty onclose onback>` from `@nexude/eds`, with the body as children and an optional `footerStart` snippet. `onback` adds a back button before the title, for the steps of a multi-step dialog; it doesn't close the dialog. The secondary action closes it; the primary only runs its `onclick`, and the app sets `open = false` when the work is done. `type="alert"` (with `tone="danger"` for deletes) closes only through its actions. Plain markup uses `@nexude/eds/dialog.css`.

`<Drawer bind:open title placement width primary secondary onsubmit dirty onclose>`: `placement` `end` (default), `start` or `bottom` (the mobile sheet, which also drags down to close). `--eds-drawer-width` overrides the width, e.g. a 288 px navigation drawer.

`<CommandPalette bind:open bind:value {items} {status} onclose>`: the app passes the results for the query (Menu's item shape, with headings and dividers) and filters or searches itself; a result's `onselect` runs, then the palette closes; it can navigate (SvelteKit's `goto()`) or open another overlay, which then has focus; `status` shows Loading, Empty or Error. Below 600 px it's a bottom sheet with the search at the bottom. It has no built-in shortcut, so bind your own:

```svelte
<svelte:window
  onkeydown={(e) => {
    if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
      e.preventDefault();
      paletteOpen = !paletteOpen;
    }
  }}
/>
```

## Licence

All rights reserved (`UNLICENSED`). The icon drawings are derived from [Tabler Icons](https://tabler.io/icons) (MIT): see `ICONS-LICENSE.md` in the package.

Working on EDS itself: see `DEVELOPMENT.md` in the repository.
