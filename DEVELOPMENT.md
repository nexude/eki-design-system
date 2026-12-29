# Developing EDS

How to work on the Eki Design System repo: the `@nexude/eds` package, its demo app and the design system docs. How to _use_ the package is in [`README.md`](README.md), which is also what npm shows.

The rules are in [`docs/conventions.md`](docs/conventions.md).

## Working on it

| Command                           | What it does                                 |
| --------------------------------- | -------------------------------------------- |
| `npm run dev`                     | Demo app on http://localhost:5191            |
| `npm test`                        | Vitest                                       |
| `npm run e2e`                     | Playwright: the demo pages in Light and Dark |
| `npm run check`                   | `svelte-check`                               |
| `npm run lint` / `npm run format` | Prettier and ESLint                          |
| `npm run package`                 | Builds `dist/` and runs `publint`            |
| `npm run build:demo`              | Prerenders the demo site into `build/`       |

## The demo site

The demo app is live at [nexude.github.io/eki-design-system](https://nexude.github.io/eki-design-system/), on GitHub Pages.

- [`pages.yml`](.github/workflows/pages.yml) deploys it on every release tag, so the site matches what's on npm. You can also deploy it by hand from the Actions tab ("Pages", "Run workflow"), for fixes to the demo itself.
- Every page is prerendered by `adapter-static` under `BASE_PATH` (`/eki-design-system` on Pages, empty in dev and tests). Links between pages go through `resolve()` from `$app/paths`, never a bare `/route`.
- CI builds the site with the same base path, so a dead link fails the PR. Placeholder links to a missing `#id` only warn.

## Components and demos

Each component's props and defaults are in its `types.ts` (with doc comments); the demo app shows it.

| Component                                                                                                                                     | Demo                                                    |
| --------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------- |
| Icon                                                                                                                                          | `/icons`                                                |
| Button, IconButton                                                                                                                            | `/button`                                               |
| Tag, IconTag, Choice                                                                                                                          | `/tag`                                                  |
| ListItem, Checkbox, RadioButton, Switch                                                                                                       | `/list-item`, `/checkbox`, `/switch`                    |
| Card, Panel, Accordion                                                                                                                        | `/card`, `/panel`, `/accordion`                         |
| Tooltip, Toggletip                                                                                                                            | `/tooltip`                                              |
| SideNavigation (also the demo site's own navigation, `src/routes/+layout.svelte`)                                                             | `/side-navigation`                                      |
| Tabs, Pagination                                                                                                                              | `/tabs`, `/pagination`                                  |
| Menu                                                                                                                                          | `/menu`                                                 |
| Notification, Toaster                                                                                                                         | `/notification`                                         |
| TextField, TextArea, SearchInput, PasswordInput, NumberInput, PhoneInput, DateInput, Calendar, Select, SelectionGroup, FileInput, RatingInput | `/inputs`, `/select`, `/date`, `/file-input`, `/rating` |
| Scrollbar                                                                                                                                     | `/scrollbar`                                            |
| Dialog                                                                                                                                        | `/dialog`                                               |
| Drawer, CommandPalette                                                                                                                        | `/drawer`, `/command-palette`                           |
| Table                                                                                                                                         | `/table`                                                |
| Skeleton, LoadStatus, LoadRegion (and the loading states of Card, Panel and Table)                                                            | `/loading`                                              |

## Updating tokens from Figma

1. The agent runs [`scripts/figma/export-variables.js`](scripts/figma/export-variables.js) in EDS Foundations through the Figma MCP. It only reads. The result goes to `tokens/.figma-export.json`, which is gitignored.
2. `npm run tokens` writes `tokens/*.json` (W3C design tokens, the truth for code) and `src/lib/styles/tokens.css`.
3. The PR diff shows the change. The build stops on duplicate CSS names or broken aliases, and a test fails if the committed CSS is stale.

## Updating icons from Figma

1. `npm run icons:export` exports every icon from EDS Icons through the Figma REST API into `icons/*.svg`, normalised (needs `FIGMA_TOKEN`, a personal access token, set on your machine only, never in CI) and `FIGMA_ICONS_FILE` (the EDS Icons file key, also a user environment variable, kept out of this public repo).
2. The PR diff shows every added, changed and removed drawing. The JS modules are generated from `icons/` before `dev`, `check`, `test` and `package`.

## Updating component status from Figma

1. The agent runs [`scripts/figma/export-components.js`](scripts/figma/export-components.js) in EDS Components through the Figma MCP. It only reads. The result goes to `docs/.figma-components.json`, which is gitignored.
2. `npm run components:status` writes [`docs/component-status.md`](docs/component-status.md): every public component, its status (the first line of its Figma description) and whether the package exports it. Components without a valid `Status:` line are listed first and printed as a warning.
3. The PR diff shows what changed. Never edit the generated file by hand: change the status in Figma and re-export.

## Releasing

Releases publish from GitHub Actions ([`publish.yml`](.github/workflows/publish.yml)), not from a laptop. npm trusted publishing means no npm token is stored anywhere, and each release carries provenance pointing at its commit.

1. Bump `version` in `package.json` (and the lockfile: `npm version 0.3.0 --no-git-tag-version`) in the PR that ships the change, and merge it.
2. Tag the merge commit and push the tag:

   ```bash
   git tag -a v0.3.0 -m "@nexude/eds 0.3.0" <merge commit>
   git push origin v0.3.0
   ```

3. The workflow checks that the tag matches `package.json` and is on `main`, runs lint, check, the tests and Playwright, builds on Linux and publishes. A failed check publishes nothing. Fix it, then release the next patch version: the "Protect release tags" ruleset blocks deleting or moving a `v*` tag.
4. The same tag deploys the demo site ([`pages.yml`](.github/workflows/pages.yml)).

One-time setup on npmjs.com: the package's **Settings → Trusted publishing**, GitHub Actions, owner `nexude`, repository `eki-design-system`, workflow `publish.yml`.

### What ships

`package.json` `files` limits the package to `dist/` and `ICONS-LICENSE.md`; npm always adds `package.json` and `README.md`. So `README.md` is written for people who install the package: no internal links, setup or names. Check the contents with `npm pack --dry-run` before a release.
