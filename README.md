# eki-design-system

Code for the Eki Design System (EDS): the `@nexude/eds` package, its demo app, and the design system docs. The plan is [`docs/plans/code-prd-v1.md`](docs/plans/code-prd-v1.md) and the rules are in [`docs/conventions.md`](docs/conventions.md).

## Using the package

```js
import '@nexude/eds/tokens.css'; // required: every EDS variable, the mode selectors, shadows, .eds-text-* classes
import '@nexude/eds/fonts.css'; // optional: the Instrument fonts (IBM Plex, Doto)
```

Modes are attributes on any element, most often `<html>`:

| Attribute    | Values          | Default            |
| ------------ | --------------- | ------------------ |
| `data-theme` | `light`, `dark` | the system setting |
| `data-size`  | `s`, `m`, `l`   | M, inherited       |
| `data-brand` | `timeless`      | Instrument         |

Reduced motion follows `prefers-reduced-motion`. The responsive text sizes switch at 600 and 1024 px.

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

Outside Svelte, `iconElement(check, { size, label })` from `@nexude/eds/dom` returns the same `<svg>`; load `@nexude/eds/icon.css` once for its styles. `@nexude/eds/dom` never loads a `.svelte` file, so plain-DOM code, Node and test runners without the Svelte plugin can import it.

- **Size** follows `Icon/Size` (16 / 24 / 32) and the line `Icon/Stroke` (1 / 1 / 2 px), from the `size` prop or the nearest `data-size`.
- **Colour** is `currentColor`: set `color` to a `Graphic/*` token.
- **Drawn twice:** `dots`, `dots-vertical`, `grip-horizontal` and `grip-vertical` switch to their S drawing at S.
- **Spinning:** `loader-2` spins by itself.

The names are the EDS Icons component names; the demo app lists them all at `/icons`. Licence: [ICONS-LICENSE.md](ICONS-LICENSE.md).

### Buttons

`<Button label variant tone size startIcon endIcon disabled isLoading href>` and `<IconButton label icon …>` from `@nexude/eds`; plain markup uses the classes in `@nexude/eds/button.css`. The props, defaults and states are in [`docs/plans/code-button-v1.md`](docs/plans/code-button-v1.md); the demo shows every variant at `/button`.

### Tags

`<Tag label variant size status startIcon endIcon bind:isSelected href onremove disabled>`, `<IconTag label icon …>` and `<Choice label bind:value options size iconOnly>` (a joined pick-one group) from `@nexude/eds`; plain markup uses the classes in `@nexude/eds/tag.css`. Tags set their own size (S by default). The props, semantics and decisions are in [`docs/plans/code-tag-v1.md`](docs/plans/code-tag-v1.md); the demo shows every variant at `/tag`.

### Lists and controls

`<ListItem label labelCase icon start description href onclick value hasChevron tag action control bind:checked bind:group isSelected …>`, `<Checkbox label format bind:checked bind:indeterminate …>`, `<RadioButton label name value bind:group …>` and `<Switch label bind:checked …>` from `@nexude/eds`; plain markup uses `@nexude/eds/list-item.css`, `checkbox.css` (Checkbox and RadioButton) and `switch.css`. Each sets its own size (M by default). The props, semantics and decisions are in [`docs/plans/code-listitem-v1.md`](docs/plans/code-listitem-v1.md); the demos are at `/list-item`, `/checkbox` and `/switch`.

### Containers

`<Card title description icon start size surface layout headingLevel tag href onclick control bind:checked bind:group …>` with `menu`, `media` and `footer` snippets, and `<Panel title size surface headingLevel href collapsible bind:open tag action …>` with `menu` and `footer` snippets, from `@nexude/eds`; the children are the Body. Plain markup uses `@nexude/eds/card.css` and `panel.css`. The props and decisions are in [`docs/plans/code-card-panel-v1.md`](docs/plans/code-card-panel-v1.md); the demos are at `/card` and `/panel`.

### Menus

`<Menu label items size labelCase bind:open placement status onretry onclose>` from `@nexude/eds`, with a `trigger` snippet whose props you spread on a Button or IconButton (`{#snippet trigger(props)}<Button {...props} label="Actions" />{/snippet}`), or `at={{ x, y }}` for a context menu. `items` is a list of entries: items (actions, links, single-select options with `selected`, a `submenu`), `checkbox`, `heading`, `divider` and `spacer`. No library: the keyboard model and placement come from Second Brain's Menu. Plain markup uses `@nexude/eds/menu.css`. The props and decisions are in [`docs/plans/code-menu-v1.md`](docs/plans/code-menu-v1.md); the demo is at `/menu`.

### Notifications

`<Notification type status size title text action ondismiss>` from `@nexude/eds` (or a `children` snippet for rich text): Inline in content, Banner at the top of a page or section. Toasts: put one `<Toaster />` in the root layout and call `toast({ status, title, text, action, duration })` from anywhere; `dismissToast(id)` hides one. An app with a bottom nav sets `--eds-toaster-inset-bottom`. Plain markup uses `@nexude/eds/notification.css`. The props and decisions are in [`docs/plans/code-notification-v1.md`](docs/plans/code-notification-v1.md); the demo is at `/notification`.

### Inputs

Every input shares one field anatomy (label, required *, the field, message, description) and one set of props: `label`, `hasLabel`, `required`, `description`, `error` and `success` (message strings), `size` (`m` / `l`), `disabled`, `bind:value`; other attributes go to the control. `TextField`, `TextArea`, `SearchInput`, `PasswordInput`, `NumberInput`, `PhoneInput`, `DateInput`, `Select`, `SelectionGroup` and `FileInput` from `@nexude/eds`, plus `Calendar` on its own. Plain markup uses `@nexude/eds/field.css` (and `select.css`, `calendar.css`, `file-input.css`). The props and decisions are in [`docs/plans/code-inputs-v1.md`](docs/plans/code-inputs-v1.md); the demos are at `/inputs`, `/select`, `/date` and `/file-input`.

### Scrollbars

Add `class="eds-scroll"` to a scrolling element (or to `<html>` for the page) for the EDS scrollbar: the browser's own scrollbar, styled from `@nexude/eds/scrollbar.css`. It keeps room for itself; for an area that only scrolls sideways add `data-scroll="x"` so no empty column is kept at the side. Add `use:scrollbar` (from `@nexude/eds`) too, so the scrollbar's hover waits a moment and fades in instead of flashing; without it the hover is instant. EDS's overlays and menus use both already. The decisions are in [`docs/plans/code-scrollbar-v1.md`](docs/plans/code-scrollbar-v1.md); the demo is at `/scrollbar`.

### Overlays

Dialog, Drawer and CommandPalette are native `<dialog>`s opened with `showModal()`, on one shared base: focus moves in and back to the opener, the page behind is inert and doesn't scroll, and Escape and a scrim click close them (except an Alert, or while `dirty`). Plain markup uses `@nexude/eds/overlay.css` plus the component's own stylesheet. The props and decisions are in [`docs/plans/code-dialog-v1.md`](docs/plans/code-dialog-v1.md) and [`docs/plans/code-drawer-palette-v1.md`](docs/plans/code-drawer-palette-v1.md); the demos are at `/dialog`, `/drawer` and `/command-palette`.

`<Dialog bind:open title type width tone primary secondary onsubmit dirty onclose>` from `@nexude/eds`, with the body as children and an optional `footerStart` snippet. It's a native `<dialog>` opened with `showModal()`. The secondary action closes it; the primary only runs its `onclick`, and the app sets `open = false` when the work is done. `type="alert"` (with `tone="danger"` for deletes) closes only through its actions. Plain markup uses `@nexude/eds/dialog.css`.

`<Drawer bind:open title placement width primary secondary onsubmit dirty onclose>`: `placement` `end` (default), `start` or `bottom` (the mobile sheet, which also drags down to close). `--eds-drawer-width` overrides the width, e.g. a 288 px navigation drawer.

`<CommandPalette bind:open bind:value {items} {status} onclose>`: the app passes the results for the query (Menu's item shape, with headings and dividers) and filters or searches itself; `status` shows Loading, Empty or Error. Below 600 px it's a bottom sheet with the search at the bottom. It has no built-in shortcut, so bind your own:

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

## Working on it

| Command                           | What it does                                 |
| --------------------------------- | -------------------------------------------- |
| `npm run dev`                     | Demo app on http://localhost:5191            |
| `npm test`                        | Vitest                                       |
| `npm run e2e`                     | Playwright: the demo pages in Light and Dark |
| `npm run check`                   | `svelte-check`                               |
| `npm run lint` / `npm run format` | Prettier and ESLint                          |
| `npm run package`                 | Builds `dist/` and runs `publint`            |

### Updating tokens from Figma

1. The agent runs [`scripts/figma/export-variables.js`](scripts/figma/export-variables.js) in EDS Foundations through the Figma MCP. It only reads. The result goes to `tokens/.figma-export.json`, which is gitignored.
2. `npm run tokens` writes `tokens/*.json` (W3C design tokens, the truth for code) and `src/lib/styles/tokens.css`.
3. The PR diff shows the change. The build stops on duplicate CSS names or broken aliases, and a test fails if the committed CSS is stale.

### Updating icons from Figma

1. `npm run icons:export` exports every icon from EDS Icons through the Figma REST API into `icons/*.svg`, normalised (needs `FIGMA_TOKEN`, a personal access token, set on your machine only, never in CI).
2. The PR diff shows every added, changed and removed drawing. The JS modules are generated from `icons/` before `dev`, `check`, `test` and `package`.

### Releasing

Releases publish from GitHub Actions ([`publish.yml`](.github/workflows/publish.yml)), not from a laptop. npm trusted publishing means no npm token is stored anywhere, and each release carries provenance pointing at its commit.

1. Bump `version` in `package.json` (and the lockfile: `npm version 0.3.0 --no-git-tag-version`) in the PR that ships the change, and merge it.
2. Tag the merge commit and push the tag:

   ```bash
   git tag -a v0.3.0 -m "@nexude/eds 0.3.0" <merge commit>
   git push origin v0.3.0
   ```

3. The workflow checks that the tag matches `package.json` and is on `main`, runs lint, check, the tests and Playwright, builds on Linux and publishes. A failed check publishes nothing; fix it, then delete and push the tag again.

One-time setup on npmjs.com: the package's **Settings → Trusted publishing**, GitHub Actions, owner `nexude`, repository `eki-design-system`, workflow `publish.yml`.

## Licence

All rights reserved (`UNLICENSED`). The icon drawings are derived from [Tabler Icons](https://tabler.io/icons) (MIT): see [ICONS-LICENSE.md](ICONS-LICENSE.md).
