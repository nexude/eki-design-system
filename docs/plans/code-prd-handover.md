# Handover: code PRD and the pre-code fixes

**Written:** 2026-11-10, at the end of the Foundations, focus ring, Foundation docs and Motion work (PRs #22 and #23, merged).

**For:** a new session that plans the EDS code library and the Figma fixes that have to land before code.

**Repos:**
- `nexude/eki-design-system` (this repo: docs, plans, conventions, skill draft; no code yet)
- `nexude/second-brain` (Eki's working notes app, in daily use; the first consumer)

---

## 1. Who you're working with and how

Eki is a UX / product designer in Tampere, Finland. EDS (Eki Design System) is a personal design system in Figma, used for a portfolio site and a suite of personal web apps (notes, journal, workout…).

**Style:** casual, direct, no fluff. Eki wants a thinking partner who pushes back and flags tradeoffs, not a yes-machine. Show the reasoning, not just the conclusion.

**The workflow used for every piece of work in this repo (keep it):**
1. **Inspect** the real state first (Figma via the plugin API, the repo, the app). Don't plan from memory or from docs alone.
2. **Plan** in `docs/plans/<topic>-v1.md`. Sections, in order:
   - current state (with numbers);
   - proposal;
   - a **decision table** (`# | Question | Recommendation | Why`);
   - out of scope;
   - steps, each needing a "proceed";
   - a log.
3. **Eki decides.** Often the answer is "all as recommended", sometimes with edits. Record the decisions in the plan.
4. **Spike** risky things in the Playground file before touching the libraries.
5. **Build step by step.** Every step waits for an explicit "proceed". Silence or a new topic is not consent.
6. **Verify:**
   - read the result back;
   - take a screenshot;
   - count instances, overrides and leftovers.
7. **Docs:**
   - Conventions;
   - the Figma docs pages;
   - the skill draft (`docs/skill-draft/eki-design-system/SKILL.md`);
   - the audit (`docs/figma-component-audit.md`).
8. **Eki publishes** the Figma library. When Eki says "open the PR and merge", open a PR from the working branch, merge it, then reset the branch to main.

**Hard rules:**
- **A PRD comes before any code.** Nothing gets built until Eki signs it off.
- **Before anything destructive or bulk** (deleting, overwriting, mass rebinding), show the exact list, say what can't be undone, and wait for "proceed".
- **Never silently swap in a "better" version.** Flag it and let Eki decide.
- **Surface contradictions** with earlier decisions or with the data.
- **Check what already exists before proposing a custom build:** an off-the-shelf library, an earlier plan in `docs/plans/`.
- **Don't open a PR unless asked.**

---

## 2. Where EDS stands (2026-11-10)

### Figma files

| File | Key | What |
|---|---|---|
| EDS Foundations | `gkmwNoERrsL3z1OEGu7mY6` | All tokens and styles (table below) |
| EDS Components | `iJg1kse3qPPqQuzszoG7Qf` | ~30 v1 components; the **Foundation** docs page (generated live); 12 `Motion/*` animation styles |
| EDS Icons | `Xn63fyX82s9iLM0vKOFLiG` | Tabler-based icons; `loader-2` has `Motion/Loader` built in |
| Design System Playground | `P3tJzfMttPWdnjek2lki6Y9x` | Spikes and tests (Eki cleans it up; leave the spike pages alone) |
| UI Specs | `AvZzdjGKcv8ebU8GrkziNk` | Eki's only real project file |

### Foundations

| Collection | Modes | Contents |
|---|---|---|
| Primitives | Value | `Space/*` and `Radius/*`; `Color/*` ramps (hidden, alias targets only) |
| Size | M / S / L / XL | `Component/Height`, `Padding-X`, `Padding-Y`, `Gap`, `Stroke`, `Stroke-Selected`, `Radius`; `Icon/Size`, `Icon/Stroke`. **Each component variant sets the mode.** |
| Color | Light / Dark | Semantic `Surface/*`, `Text/*`, `Graphic/*`, `Border/*` (including `Border/Focus` and `Border/FocusHalo`), `Shadow/Ambient` / `Key`, `Opacity/Hover` 8 and `Opacity/Pressed` 12 |
| Responsive | Desktop / Tablet / Mobile | `Text/Size/*`, `Layout/*` |
| Brand | Instrument / Timeless | `Font/*` |
| Motion | Default / Reduced | `Duration/*`, `Distance/Nudge`, `Scale/Enter`, `Easing/*`. Code-facing, no scopes. |

- **Styles:** 58 text styles in 5 families (UI, Label, Body, Link, Heading), 3 effect styles (Shadow S / M / L), and grid styles Phone / Tablet / Laptop / Wide (plus `Legacy/*` for Hero only).
- **Code syntax:** every token has it, e.g. `var(--color-surface-raised)`, `var(--component-height)`, `var(--duration-fast)`.
- **Breakpoints:** Phone 0 / Tablet 600 / Laptop 1024 / Wide 2400. There are 3 Responsive modes, so Laptop and Wide both use Desktop.

### Read first
- `docs/conventions.md`: naming, the Figma → code property mapping (§1–2), colour (§3), interaction states (§4: hover, focus, motion), sizing, input anatomy, components, lifecycle.
- `docs/skill-draft/eki-design-system/SKILL.md`: the condensed agent view of EDS.
- `docs/figma-component-audit.md`: phases, the history of items 1–20, and the readiness rubric (Phase 5).
- `docs/plans/foundations-v1.md` and `foundations-v1-tables.md`: per-token usage; F1–F14.
- The plans for the components the first app needs (button, iconbutton, inputs, field-textfield, menu-listitem, dialog, notification, tag, checkbox-radio, toggle).

---

## 3. What Eki has already decided (don't re-ask)

- **Web only.** No native apps planned. The apps are web apps (PWA / installable is fine).
- **The first consumer is Second Brain** (`nexude/second-brain`, in daily use). Build the components it needs and pull them into the library as you go. Don't build the whole library first.
- **Size XL is not needed.** Leave it out of code. In Figma, ask before removing the XL mode or its variants; check first which components use it.
- **Container / Layout tokens get worked out from Second Brain's real layouts,** not in the abstract.
- **The hover model gets reworked.** Eki isn't satisfied with the current setup.
- **Status as a boolean on inputs gets done.**
- **Eki deletes the 3 unused colour tokens personally:** `Surface/HoverOverlay`, `Surface/ActiveOverlay`, `Surface/PrimaryTransparent`. `Surface/Selected` is already gone.
- **The Playground spike pages stay.** Eki cleans them up.
- **Docs direction (earlier):**
  - Figma is the visual source of truth;
  - the repo (`conventions.md`) holds the rules as text;
  - the code library's demos show behaviour;
  - Figma Sites is a possible front end later.

---

## 4. The work, in order

Each item is its own plan with its own decision table and "proceed" gates. Suggested order: A1 runs alongside B and C, because B and C change the API the PRD describes.

### A. Code PRD (`docs/plans/code-prd-v1.md`)

**A0. Inspect Second Brain first:**
- stack, framework, styling approach, components, layouts, routes;
- how it's deployed;
- what UI it hand-rolls today.

The existing stack is the strongest input for the framework decision. Don't propose a framework before reading it.

**A1. The PRD:**
- problem statement;
- success criteria;
- scope in and out;
- constraints;
- plan;
- open questions.

Questions it must answer, with a recommendation for each:

1. **Framework.** React or web components, informed by Second Brain's stack. Eki asked how Figma does it:
   - Figma is a web app: a C++ engine compiled to WebAssembly, with React UI around the canvas.
   - The desktop app is the web app in an Electron shell. The smoothness comes from the engine, not the wrapper.
   - So for EDS: build for the web, PWA for installability. A Tauri or Electron shell only if a real need appears.
2. **Behaviour layer.** Recommendation: a headless library (React Aria, or Base UI / Radix) under EDS styling, for Menu, Select, Dialog, Combobox, Tooltip, DateInput / Calendar, Tabs and Toast. Compare the options and map their props onto Conventions §1–2.
3. **Token pipeline:**
   - Figma's Variables REST API needs an Enterprise plan, so no CI sync. Verify Eki's plan.
   - Options: an export plugin Eki runs after publishing, or an agent exporting via the Plugin API on request.
   - Output: a committed tokens JSON, transformed (Style Dictionary or similar) into CSS custom properties.
   - Figma → JSON is one-way, and the JSON is the truth for code.
4. **How each mode axis maps to CSS:**
   - Color: `prefers-color-scheme` plus `[data-theme]`.
   - Brand: `[data-brand]`.
   - Motion: `@media (prefers-reduced-motion)`.
   - Size: scoped classes or attributes. A nested component that sets its own size works like Figma's per-instance mode.
   - Responsive: media queries at 600 / 1024 / 2400, with 3 modes for 4 breakpoints.
5. **Composite styles:** the 58 text styles (utility classes or composite tokens) and the shadows (`box-shadow` tokens). Grids are documentation only.
6. **Icons:** check whether EDS Icons is unmodified Tabler. If it is, use `@tabler/icons` with the same names (stroke width → `Icon/Stroke`) instead of exporting SVGs. List any icons that were edited or added.
7. **Fonts:** IBM Plex is OFL. Check the licence of the Timeless brand fonts for the web.
8. **Localisation:** Finnish dates (d.m.yyyy), Monday as the first day of the week, room for longer labels.
9. **Packaging:** where the library lives (this repo, a workspace inside Second Brain, a private package), versioning, and how Second Brain consumes it.
10. **Code docs:** Storybook / Ladle or the app itself, and how that splits with Figma and the repo (avoid three docs sites).
11. **Agent workflow:** how a component goes from Figma spec to plan to PR to review. Conventions and the skill are the spec agents read.
12. **The v1 component list:** derived from Second Brain's real UI, roughly 8–10. Likely Button, IconButton, TextField, Checkbox, Toggle, Menu, Dialog, Toast, ListItem, Tag; verify against the app.
13. **Migration:** how Second Brain moves onto EDS gradually, component by component, without a big-bang rewrite.

### B. Hover model (Figma-side plan, `docs/plans/hover-model-v1.md`)

**Interview Eki first:** what bothers them about the current setup? Don't guess.

**The current model (Conventions §4):**
- **Controls** (buttons, IconButton, Link tags, menu items, tabs, accordion headers, pagination):
  - a state layer, i.e. the `Graphic/*` colour of the label at `Opacity/Hover` 8 / `Opacity/Pressed` 12;
  - text, graphic and border colours never change on hover.
- **Checkbox, Radio, Toggle:** no state layer.
  - unchecked hover: border `Border/Input` → `Border/Strong`;
  - checked hover: the filled part → `Surface/Strong`.
- **Selectable tags, segments, text fields, Select:** the border model (`Border/Input` → `Border/Strong`). Selected or active: `Border/Contrast` on `Component/Stroke-Selected`.
- **Selected tags:** hover adds a `Surface/Raised` fill.
- **Selected ListItem / menu item:** the state layer on top.

**Known loose ends:**
- `Surface/SelectedHover` and the checked / selected hovers were the original backlog trigger (`foundations-v1.md`).
- §4's Tabs "Selected" row still names `Surface/Selected`, which no longer exists.
- Touch has no hover: say what happens on touch, and whether hover styles go behind `@media (hover: hover)`.

**Deliver:** options with tradeoffs, the decision table, then a migration across every component (counts first).

### C. Status as a boolean on inputs (`docs/plans/input-status-v1.md`)

- **Now:** inputs have a `Status` axis None / Success / Danger (TextField: Size M / L × State Enabled / Hover / Editing / Disabled × Status = 20 variants).
  - SelectionGroup already uses a `Danger` boolean, recorded as an exception in Conventions §2.
- **Eki's idea:** a `Status` boolean (default Danger) shows the message, and the type is switched on the nested Notification Inline. That would halve the variants.
- **Check first:** does any field need a per-status look besides the message, such as a Danger border at rest or a status icon in the field? Count variants and instances per input.
- **Decide the code prop shape at the same time** (e.g. `status={{ type, message }}`, or `invalid` plus a `message` prop), with `aria-invalid` and `aria-describedby`. Update Conventions §2.

### D. Container and Layout tokens (from Second Brain)

- **Inspect Second Brain's app shells:**
  - page padding per breakpoint;
  - max content widths;
  - sidebar / panel widths;
  - gaps between panels and sections;
  - the note editor's line length.
- Compare that with the existing `Responsive` `Layout/*` tokens and the grid styles.
- **History:** an earlier container-token attempt was deleted (backlog "retry"). Containers (Card, Accordion) use `Space/*` and `Component/Radius` (0).
- **Propose** a small set (e.g. `Layout/Page-Padding`, `Layout/Max-Width/*`, `Layout/Panel-Gap`), each with values per Responsive mode. Avoid tokens no layout uses.

### E. Housekeeping before the first token export
- **Confirm with Eki** that the 3 tokens are deleted and published.
- **Size XL:** decide what happens in Figma (see §3).
- **Not relevant to code** (leave in the backlog):
  - Hero onto the new grids;
  - Tablet type sizes (values only);
  - the 70 Size refs that still point at the old ID;
  - the Rajdhani note in the docs texts;
  - the Figma Sites test;
  - Drawer Start styles;
  - Reduced motion styles.

---

## 5. Figma Plugin API pitfalls learned the hard way

Applies when you use `use_figma`. Load the `figma-use` skill first, plus `figma-use-motion` for motion work.

- **A failed script is rolled back as a whole.** A call that times out usually completed on the server: check the state before re-running.
- **Load each page with `page.loadAsync()` before walking it,** or the counts come out low. `figma.loadAllPagesAsync` and `setPluginData` aren't supported; `setSharedPluginData` is, but entries are capped at 100 kB, so chunk them.
- **Library tokens:** import with `teamLibrary.getVariablesInLibraryCollectionAsync` + `importVariableByKeyAsync`, `importStyleByKeyAsync`, `importComponentSetByKeyAsync`.
- **Two imported copies of one collection with the same key:** clearing either copy's mode clears both. Use clear-then-set, never set-then-clear. (This once wiped Size modes; they were restored from the published library.)
- **Variants:** cloning a variant turns a SLOT into a FRAME, so re-bind `slotContentId`.
  - A component set inside auto layout can clip its variants. Set it to FIXED and resize.
- **Bindings:** text range bindings show up as arrays in `boundVariables`.
  - An alpha swatch bound to a variable may need `paint.opacity` set explicitly.
- **Motion:**
  - Timelines belong to top-level frames; don't animate the top-level frame itself.
  - Custom animation styles can't be edited in place, only removed and re-added.
  - They don't bind to variables and have no repeat.
  - In this environment `export_video` renders but the download is blocked. Verify with `get_motion_context`.
- **Before deleting anything, check where it's used.** On the Foundation docs page, swatches and specimens are bound live to the tokens.
