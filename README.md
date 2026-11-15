# eki-design-system

Code for the Eki Design System (EDS): the `@nexude/eds` package, its demo app, and the design system docs. The plan is [`docs/plans/code-prd-v1.md`](docs/plans/code-prd-v1.md) and the rules are in [`docs/conventions.md`](docs/conventions.md).

## Using the package

0.1.0 ships CSS only:

```js
import '@nexude/eds/tokens.css'; // every EDS variable, the mode selectors, shadows, .eds-text-* classes
import '@nexude/eds/fonts.css'; // optional: the Instrument fonts (IBM Plex, Doto)
```

Modes are attributes on any element, most often `<html>`:

| Attribute    | Values          | Default            |
| ------------ | --------------- | ------------------ |
| `data-theme` | `light`, `dark` | the system setting |
| `data-size`  | `s`, `m`, `l`   | M, inherited       |
| `data-brand` | `timeless`      | Instrument         |

Reduced motion follows `prefers-reduced-motion`. The responsive text sizes switch at 600 and 1024 px.

## Working on it

| Command                           | What it does                                  |
| --------------------------------- | --------------------------------------------- |
| `npm run dev`                     | Demo app on http://localhost:5191 (`/tokens`) |
| `npm test`                        | Vitest                                        |
| `npm run check`                   | `svelte-check`                                |
| `npm run lint` / `npm run format` | Prettier and ESLint                           |
| `npm run package`                 | Builds `dist/` and runs `publint`             |

### Updating tokens from Figma

1. The agent runs [`scripts/figma/export-variables.js`](scripts/figma/export-variables.js) in EDS Foundations through the Figma MCP. It only reads. The result goes to `tokens/.figma-export.json`, which is gitignored.
2. `npm run tokens` writes `tokens/*.json` (W3C design tokens, the truth for code) and `src/lib/styles/tokens.css`.
3. The PR diff shows the change. The build stops on duplicate CSS names or broken aliases, and a test fails if the committed CSS is stale.

## Licence

All rights reserved (`UNLICENSED`). The icons will be derived from [Tabler Icons](https://tabler.io/icons) (MIT).
