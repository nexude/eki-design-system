# Eki Design System (EDS)

The code repo for EDS: the `@nexude/eds` package, its demo app, and the design system docs. The generic workflow is in `~/.claude/CLAUDE.md`. This file holds only what's specific to EDS, and it mostly points to where each fact lives.

## Where things live

| What                                                         | Home                                                                                                                   |
| ------------------------------------------------------------ | ---------------------------------------------------------------------------------------------------------------------- |
| Design (values, variables, components, icons)                | The Figma libraries. File keys, the skill draft and its library rules: `CLAUDE.local.md` (local only)                  |
| Rules (naming, props, states, sizing)                        | `docs/conventions.md`                                                                                                  |
| Component status (generated from the Figma descriptions)     | `docs/component-status.md` (`npm run components:status`, see `DEVELOPMENT.md`)                                         |
| Figma Plugin API pitfalls (how to edit the libraries safely) | `docs/figma-pitfalls.md`                                                                                               |
| Plans: decisions, steps and logs                             | `docs/plans/`, one plan per piece of work, local only (gitignored); finished handovers in `docs/plans/archive/`        |
| Commands, releasing, updating tokens and icons               | `DEVELOPMENT.md` (`README.md` is the package's consumer README: it ships to npm, so no internal links, setup or names) |
| Token values in code                                         | `tokens/*.json`, generated from Figma; shown at `/tokens` in the demo                                                  |
| Icons in code                                                | `icons/*.svg`, exported from Figma; shown at `/icons`                                                                  |
| Planned work                                                 | Issues on `nexude/eki-design-system` (no project board)                                                                |
| What projects built because EDS lacks it                     | `docs/custom-parts/`, one file per project, generated in that project from its own log                                 |

## One home per fact

Docs drift when the same fact is written in several places and only some get updated after a change in Figma (issue #32 lists real cases). So:

- **Each fact has one home** (table above). Everywhere else links to it rather than restating it.
- **Name the rule, not the value.** Write "controls use `Component/Height`", not "40 px". Don't write counts ("55 colour variables") or hand-kept lists of tokens, modes, icons or component status.
- **Generate what has to be listed** (token tables, icon lists, status) from the source, and link to the generated file or demo page.
- **Fix on contact.** When editing a doc, update the fact's home and remove the copies you come across. No sweeping rewrites unless Eki asks.
- **History is exempt.** Plans, logs, PR descriptions and decision rationale are dated snapshots, so their numbers stay as written.
- **When quoting a value in chat,** say where it came from.

## Working rules

- **Public repo.** This repo is public. Tracked files, commit messages, issues and PRs hold nothing personal about Eki, no product names of Eki's projects, and no Figma file keys or node IDs. Projects may be mentioned, and it helps to say which one a need comes from, but always by repo name (`second-brain`, `training-app`, `media-library`). That material stays local: `CLAUDE.local.md` (Figma keys, the skill draft, product names) and the gitignored `docs/plans/`, `docs/skill-draft/` and `docs/figma-component-audit.md`. In a public doc, state the reason, not the plan it came from. A local pre-commit hook blocks known names (`CLAUDE.local.md`, "Public repo guard").
- **Plan first:** inspect, then write the findings and a decision table into the plan, then wait for Eki's "proceed" (PRD D11). Ask only what the code or a sensible default doesn't answer, recommended option first. Flag a "better" option rather than swapping it in.
- **Figma:** read freely. Writing to a library needs a "proceed" for that specific change (the skill draft's "Editing rules", see `CLAUDE.local.md`).
- **`FIGMA_TOKEN`** (Eki's personal access token, a user environment variable): never print it, ask for it, commit it, or put it in CI. Checks test only that it exists. `FIGMA_ICONS_FILE` (the EDS Icons file key) is a user environment variable too, so the key stays out of the repo.
- **Commits, PRs, publishing:**
  - When a piece of work is done and the local gates pass, open its PR with auto-merge on (squash). `main` requires CI's `test` check, so the PR merges when CI passes. Then switch back to an up-to-date `main`. If CI fails, fix it on the branch; don't bypass the check.
  - Releases go out only through a version tag (`DEVELOPMENT.md`, "Releasing"). Push one only when Eki says so.
  - `.claude/launch.json` is machine-local: never commit it.
- **Gates before a commit:** `npm run lint`, `npm run check`, `npm test`, and `npm run e2e` for anything visible.

## Windows

- **Line endings:** this checkout has CRLF. `npm run lint` reports every file whose working copy has CRLF, even with nothing to fix. To check formatting only, use `npx prettier --check --end-of-line auto .`; CI checks out LF.
- **Generated files:** anything generated from checked-in text must drop `\r` (the 0.2.0 icon modules shipped with stray carriage returns).
