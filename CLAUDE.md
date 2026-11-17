# Eki Design System (EDS)

The code repo for EDS: the `@nexude/eds` package, its demo app, and the design system docs. The generic workflow is in `~/.claude/CLAUDE.md`. This file holds only what's specific to EDS, and it mostly points to where each fact lives.

## Where things live

| What                                           | Home                                                                                                                                                    |
| ---------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Design (values, variables, components, icons)  | The Figma libraries: file keys and library rules in the skill draft, `docs/skill-draft/eki-design-system/SKILL.md` ("Source of truth", "Editing rules") |
| Rules (naming, props, states, sizing)          | `docs/conventions.md`                                                                                                                                   |
| The code plan, decisions, steps and log        | `docs/plans/code-prd-v1.md`; one plan per piece of work in `docs/plans/`                                                                                |
| Commands, releasing, updating tokens and icons | `DEVELOPMENT.md` (`README.md` is the package's consumer README: it ships to npm, so no internal links, setup or names)                                  |
| Token values in code                           | `tokens/*.json`, generated from Figma; shown at `/tokens` in the demo                                                                                   |
| Icons in code                                  | `icons/*.svg`, exported from Figma; shown at `/icons`                                                                                                   |
| Planned work                                   | Issues on `nexude/eki-design-system` (no project board)                                                                                                 |
| The first consumer                             | Second Brain, `nexude/second-brain`, cloned at `../second-brain`, with its own `CLAUDE.md`                                                              |

The skill draft in this repo is newer than the installed skill. Trust the repo copy.

## One home per fact

Docs drift when the same fact is written in several places and only some get updated after a change in Figma (issue #32 lists real cases). So:

- **Each fact has one home** (table above). Everywhere else links to it rather than restating it.
- **Name the rule, not the value.** Write "controls use `Component/Height`", not "40 px". Don't write counts ("55 colour variables") or hand-kept lists of tokens, modes, icons or component status.
- **Generate what has to be listed** (token tables, icon lists, status) from the source, and link to the generated file or demo page.
- **Fix on contact.** When editing a doc, update the fact's home and remove the copies you come across. No sweeping rewrites unless Eki asks.
- **History is exempt.** Plans, logs, PR descriptions and decision rationale are dated snapshots, so their numbers stay as written.
- **When quoting a value in chat,** say where it came from.

## Working rules

- **Plan first:** inspect, then write the findings and a decision table into the plan, then wait for Eki's "proceed" (PRD D11). Ask only what the code or a sensible default doesn't answer, recommended option first. Flag a "better" option rather than swapping it in.
- **Figma:** read freely. Writing to a library needs a "proceed" for that specific change (skill draft, "Editing rules").
- **`FIGMA_TOKEN`** (Eki's personal access token, a user environment variable): never print it, ask for it, commit it, or put it in CI. Checks test only that it exists.
- **Commits, PRs, publishing:**
  - No PR unless Eki asks. On "open the PR and merge": do both, then switch back to an up-to-date `main`.
  - Releases go out only through a version tag (`DEVELOPMENT.md`, "Releasing"). Push one only when Eki says so.
  - `.claude/launch.json` is machine-local: never commit it.
- **Gates before a commit:** `npm run lint`, `npm run check`, `npm test`, and `npm run e2e` for anything visible.

## Windows

- **Line endings:** this checkout has CRLF. `npm run lint` reports every file whose working copy has CRLF, even with nothing to fix. To check formatting only, use `npx prettier --check --end-of-line auto .`; CI checks out LF.
- **Generated files:** anything generated from checked-in text must drop `\r` (the 0.2.0 icon modules shipped with stray carriage returns).
