# Developing EDS

How to work on the Eki Design System repo: the `@nexude/eds` package, its demo app and the design system docs. How to _use_ the package is in [`README.md`](README.md), which is also what npm shows.

The plan is [`docs/plans/code-prd-v1.md`](docs/plans/code-prd-v1.md) and the rules are in [`docs/conventions.md`](docs/conventions.md).

## Working on it

| Command                           | What it does                                 |
| --------------------------------- | -------------------------------------------- |
| `npm run dev`                     | Demo app on http://localhost:5191            |
| `npm test`                        | Vitest                                       |
| `npm run e2e`                     | Playwright: the demo pages in Light and Dark |
| `npm run check`                   | `svelte-check`                               |
| `npm run lint` / `npm run format` | Prettier and ESLint                          |
| `npm run package`                 | Builds `dist/` and runs `publint`            |

## Components: decisions and demos

Each component's props, defaults and decisions are in its plan; the demo app shows it.

| Component                                                                                                                        | Plan                                                                                           | Demo                                         |
| -------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------- | -------------------------------------------- |
| Icon                                                                                                                             | [`code-icon-v1.md`](docs/plans/code-icon-v1.md)                                                | `/icons`                                     |
| Button, IconButton                                                                                                               | [`code-button-v1.md`](docs/plans/code-button-v1.md)                                            | `/button`                                    |
| Tag, IconTag, Choice                                                                                                             | [`code-tag-v1.md`](docs/plans/code-tag-v1.md)                                                  | `/tag`                                       |
| ListItem, Checkbox, RadioButton, Switch                                                                                          | [`code-listitem-v1.md`](docs/plans/code-listitem-v1.md)                                        | `/list-item`, `/checkbox`, `/switch`         |
| Card, Panel                                                                                                                      | [`code-card-panel-v1.md`](docs/plans/code-card-panel-v1.md)                                    | `/card`, `/panel`                            |
| Menu                                                                                                                             | [`code-menu-v1.md`](docs/plans/code-menu-v1.md)                                                | `/menu`                                      |
| Notification, Toaster                                                                                                            | [`code-notification-v1.md`](docs/plans/code-notification-v1.md)                                | `/notification`                              |
| TextField, TextArea, SearchInput, PasswordInput, NumberInput, PhoneInput, DateInput, Calendar, Select, SelectionGroup, FileInput | [`code-inputs-v1.md`](docs/plans/code-inputs-v1.md)                                            | `/inputs`, `/select`, `/date`, `/file-input` |
| Scrollbar                                                                                                                        | [`code-scrollbar-v1.md`](docs/plans/code-scrollbar-v1.md)                                      | `/scrollbar`                                 |
| Dialog                                                                                                                           | [`code-dialog-v1.md`](docs/plans/code-dialog-v1.md)                                            | `/dialog`                                    |
| Drawer, CommandPalette                                                                                                           | [`code-drawer-palette-v1.md`](docs/plans/code-drawer-palette-v1.md)                            | `/drawer`, `/command-palette`                |
| Table                                                                                                                            | [`table-v1.md`](docs/plans/table-v1.md), [`table-scroll-v1.md`](docs/plans/table-scroll-v1.md) | `/table`                                     |

## Updating tokens from Figma

1. The agent runs [`scripts/figma/export-variables.js`](scripts/figma/export-variables.js) in EDS Foundations through the Figma MCP. It only reads. The result goes to `tokens/.figma-export.json`, which is gitignored.
2. `npm run tokens` writes `tokens/*.json` (W3C design tokens, the truth for code) and `src/lib/styles/tokens.css`.
3. The PR diff shows the change. The build stops on duplicate CSS names or broken aliases, and a test fails if the committed CSS is stale.

## Updating icons from Figma

1. `npm run icons:export` exports every icon from EDS Icons through the Figma REST API into `icons/*.svg`, normalised (needs `FIGMA_TOKEN`, a personal access token, set on your machine only, never in CI).
2. The PR diff shows every added, changed and removed drawing. The JS modules are generated from `icons/` before `dev`, `check`, `test` and `package`.

## Releasing

Releases publish from GitHub Actions ([`publish.yml`](.github/workflows/publish.yml)), not from a laptop. npm trusted publishing means no npm token is stored anywhere, and each release carries provenance pointing at its commit.

1. Bump `version` in `package.json` (and the lockfile: `npm version 0.3.0 --no-git-tag-version`) in the PR that ships the change, and merge it.
2. Tag the merge commit and push the tag:

   ```bash
   git tag -a v0.3.0 -m "@nexude/eds 0.3.0" <merge commit>
   git push origin v0.3.0
   ```

3. The workflow checks that the tag matches `package.json` and is on `main`, runs lint, check, the tests and Playwright, builds on Linux and publishes. A failed check publishes nothing; fix it, then delete and push the tag again.

One-time setup on npmjs.com: the package's **Settings → Trusted publishing**, GitHub Actions, owner `nexude`, repository `eki-design-system`, workflow `publish.yml`.

### What ships

`package.json` `files` limits the package to `dist/` and `ICONS-LICENSE.md`; npm always adds `package.json` and `README.md`. So `README.md` is written for people who install the package: no internal links, setup or names. Check the contents with `npm pack --dry-run` before a release.
