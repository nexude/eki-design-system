# Motion v1: plan

**Status:** MO1–MO8 accepted · steps 1–2 done · steps 1–4 done (2026-11-10); Eki publishes EDS Components · **Scope:** motion tokens (duration, easing, distance) in EDS Foundations, the motion patterns per component, and how they show in Figma · **Date:** 2026-11-10 · **From:** Foundations F13 (`foundations-v1.md`), audit Phase 1.2

## Current state (read 2026-11-10)
- **Tokens:** none.
  - Conventions mentions motion twice: the Loading `loader-2` "spins (motion token)", and "reduced motion slows or stops it".
  - Interaction docs say: "keep transitions ≈ 100–200 ms and respect reduced motion until motion tokens exist".
  - The loading plan names `--duration-loader`.
- **Figma motion in EDS Components:** 0 keyframed layers, 0 animation styles, 0 custom animation styles.
- **Prototype transitions:**
  - 1,570 in total. 1,538 are **instant** (`CHANGE_TO`, i.e. state previews).
  - 32 are **Smart Animate, ease-out, 300 ms**, all in legacy HDS docs prototypes (Header, language selector, mobile menu, side navigation). There are none in v1 components.
- **What Figma can do now** (checked with the motion API, enabled for this account):
  - Keyframes per layer.
  - Built-in animation definitions (Opacity, Position, Scale, Rotation, Size, Path, TextStagger), each with `duration`, `delay` and `easing` (cubic-bezier, spring or hold).
  - **Custom animation styles:** reusable named styles made of those definitions. This is the only Figma object that can hold "an easing + a duration" as a reusable thing.
  - Variables can hold numbers (ms) and strings (a `cubic-bezier()`), but nothing in Figma consumes them for motion. They're code-facing.
- **Reference (Astryx, noted in the audit):** 9 durations in fast / medium / slow bands (min / base / max) and 4 easings (standard, entrance, move, exit).

## Proposal

### Tokens: a new Foundations collection `Motion`, modes **Default / Reduced**
The Reduced mode is the point: code switches to it under `prefers-reduced-motion: reduce`, so reduced motion is a token concern, not a rule each component has to remember.

| Token | Default | Reduced | Use | CSS |
|---|---|---|---|---|
| `Duration/Fast` | 100 ms | 100 ms | state changes: the state layer fading in, border colour, checkbox check, toggle colour | `--duration-fast` |
| `Duration/Medium` | 200 ms | 200 ms | small things that appear or move: menus, Select, popovers, Tooltip, the toggle thumb, the tab indicator, accordion expand | `--duration-medium` |
| `Duration/Slow` | 300 ms | 300 ms | larger surfaces: Dialog, Toast, CommandPalette, the scrim | `--duration-slow` |
| `Duration/Slower` | 400 ms | 400 ms | full-height panels: Drawer, bottom sheet | `--duration-slower` |
| `Duration/Loader` | 1000 ms | 3000 ms | one `loader-2` rotation (linear, infinite) | `--duration-loader` |
| `Distance/Nudge` | 4 px | **0** | how far menus, popovers, toasts and tooltips travel as they fade in | `--motion-distance-nudge` |
| `Scale/Enter` | 0.98 | **1** | dialogs and CommandPalette scale up from this as they fade in | `--motion-scale-enter` |
| `Easing/Standard` | `cubic-bezier(0.2, 0, 0, 1)` | same | things that change or move while visible (state, toggle thumb, tab indicator, expand / collapse) | `--easing-standard` |
| `Easing/Enter` | `cubic-bezier(0, 0, 0.2, 1)` | same | things appearing: fast start, gentle stop | `--easing-enter` |
| `Easing/Exit` | `cubic-bezier(0.4, 0, 1, 1)` | same | things leaving: gentle start, fast end | `--easing-exit` |
| `Easing/Linear` | `linear` | same | the loader, progress | `--easing-linear` |

- **Durations, distance and scale:** numbers. **Easings:** strings.
- **Scopes:** none. These are code-facing: no Figma field takes them, so they'd only clutter pickers.
- **Reduced keeps the fades** (opacity isn't the problem in WCAG 2.3.3) and **removes the movement** (distance 0, scale 1). The loader slows to a third of its speed.

### Patterns (the rules the tokens serve)

| Component | Enter | Exit | Notes |
|---|---|---|---|
| State layer, borders (hover, pressed) | Fast · Standard | Fast · Standard | Opacity / colour only |
| Focus ring | **none** | **none** | Never animated: it must appear the instant focus moves |
| Checkbox check, Radio dot | Fast · Standard | Fast · Standard | |
| Toggle thumb | Medium · Standard | Medium · Standard | Moves across the track |
| Tabs indicator | Medium · Standard | – | Slides to the new tab |
| Accordion / Card expand | Medium · Standard | Medium · Standard | Height + content fade |
| Menu, Select menu, popover, Calendar popover | Medium · Enter: fade + Nudge (from the trigger side) | Fast · Exit: fade | |
| Tooltip | Fast · Enter: fade + Nudge | Fast · Exit | After the browser's own delay |
| Toast | Slow · Enter: fade + Nudge from the edge it sits on | Medium · Exit | |
| Dialog, CommandPalette | Slow · Enter: fade + `Scale/Enter` | Medium · Exit: fade | The scrim fades with it |
| Drawer, bottom sheet | Slower · Enter: slide in from its edge | Slow · Exit: slide out | Full slide; under Reduced it becomes a fade |
| Loader | `Duration/Loader` · Linear, infinite | – | `aria-hidden`; the label carries the meaning |

**Rule of thumb:** exits use one step shorter than enters. Nothing that responds to the user takes longer than `Slower`. Layout shifts (content reflow) are never animated.

## Decisions needed

| # | Question | Recommendation | Why |
|---|---|---|---|
| MO1 | How many durations? | **4 + Loader** (Fast 100, Medium 200, Slow 300, Slower 400; Loader 1000), not Astryx's 9. | Each EDS pattern maps cleanly to one of four steps; nine bands invite in-between picks. Add steps when a real pattern needs one. |
| MO2 | Easings | **4 cubic-beziers:** Standard, Enter, Exit, Linear. **No springs.** | Plain CSS (`transition-timing-function`) with no JS; springs need a library or `linear()` approximations. EDS is sharp and calm, so a spring's overshoot doesn't fit. |
| MO3 | Where the tokens live | **A new Foundations collection `Motion`** with modes Default / Reduced, rather than adding them to Primitives or Size. | The Reduced mode makes reduced motion one switch in code. Neither existing collection has a matching mode axis. |
| MO4 | What Reduced does | **Keep durations and fades; zero the movement** (`Distance/Nudge` 0, `Scale/Enter` 1, Drawer slide → fade); slow the loader to 3000 ms. | Opacity is fine for vestibular sensitivity; movement isn't. Removing all motion makes overlays pop in harshly, which is also disorienting. |
| MO5 | Motion inside Figma components | **Spike first.** If the spike shows that a custom animation style (a) can be published or at least used by the components in the library, and (b) survives in instances and prototypes, then create the patterns as custom styles (`Motion/Menu enter`, `Motion/Dialog enter`, `Motion/Loader`…) and apply them to Menu, Dialog, Drawer, Toast, Tooltip and the loading `loader-2`. If not, motion stays documented only. | It's new Figma API; the audit already flagged the "does it survive publishing" risk for the loader. |
| MO6 | Prototype transitions | **Leave the 1,538 instant state previews alone.** They preview states, not motion. The 32 legacy Smart Animate ones go with their components' reworks. | Retiming them adds nothing a viewer would notice; overlays get real motion via MO5. |
| MO7 | Docs | A **Motion** section on the Foundation page: the token table (generated), the pattern table, and Default / Reduced. Plus Conventions §4 and the skill. | Same live approach as the other sections. |

### MO8 (new, from the spike): where the overlay motion lives

| Option | What it means | Upside | Downside |
|---|---|---|---|
| **A. Styles only** (recommended) | Publish the `Motion/*` styles. Designers apply them to an overlay in a prototype or a video frame when they want motion. Main components carry no motion. The **loader is the exception**: its turn goes inside `loader-2`, because a loader always spins. | Mockups stay still. The designer decides when the menu opens. Exits are possible (they're per frame anyway). | One step for the designer: apply the style. |
| B. Baked into components | Each enter goes on the main component (Menu, Dialog, Drawer, Toast) at offset 0. | Motion for free in every instance. | Every overlay in every frame fades in at t = 0 whenever you press play or export video, all at once, whether or not it's "opening" in that frame. Exits can't be baked. |

If (a) fails (the styles don't publish), A falls back to the styles living in the docs page only, plus the baked loader.

## Out of scope
- **Page transitions** and route changes (app-level).
- **Skeleton loaders** (EDS has none).
- **Scroll-linked effects.**
- **Text animation** (Figma's TextStagger): no EDS use.

## Steps (each needs a "proceed")
1. **Spike** (Playground):
   - Build the four easings and the durations as custom animation styles on sample overlays: Menu enter / exit, Dialog enter, Drawer slide, Toast, and the loader spin.
   - Check (a) whether a custom style can be published or used across files, (b) whether motion applied inside a main component plays in instances and prototypes, and (c) Default vs Reduced side by side.
   - Export short videos to compare. That needs `ffmpeg` here to sample frames; otherwise I reason from the keyframes and you preview in Figma.
2. **Foundations:** create the `Motion` collection (modes Default / Reduced) with the 11 tokens, code syntax and descriptions. **Eki publishes.**
3. **Components** (if MO5 passes): the custom animation styles plus motion applied to Menu, Dialog, Drawer, Toast, Tooltip and the Loading icons. **Eki publishes.**
4. **Docs:**
   - A Motion section on the Foundation page.
   - Conventions §4 (motion patterns) and the loading bullet (`--duration-loader`).
   - The Interaction rules (replace the placeholder).
   - The skill and the audit.

## Log
- **2026-11-10 · Inspection.**
  - Motion API enabled: 7 built-in definitions, custom animation styles available, 0 in use.
  - Prototype transitions read: 1,538 instant, 32 Smart Animate 300 ms ease-out, all in legacy docs prototypes.
  - Repo references to motion collected (loading plan, Conventions §4, Interaction placeholder, the audit's Astryx note).
- **2026-11-10 · Eki: MO1–MO7 as recommended.**
- **2026-11-10 · Step 1 spike (Playground, page "Motion spike").**
  - **What was built:**
    - 26 local custom animation styles, `Spike/Default/*` and `Spike/Reduced/*`: Menu, Tooltip, Toast, Dialog, Scrim and Drawer (enter + exit each), plus the Loader.
    - Two 2.2 s frames, Default and Reduced, with real EDS instances (Menu, Notification Toast, Dialog + scrim, Drawer, `loader-2`) and a tooltip stand-in. Enter at 0.2 s, exit at 1.6 s.
    - A "Component test" frame.
  - **Verified (keyframes read back with `get_motion_context`):**
    - Every duration and easing matches the pattern table: Menu 200 / 100 ms, Tooltip 100 / 100, Toast 300 / 200, Dialog 300 / 200, Drawer 400 / 300. Enter is `cubic-bezier(0, 0, 0.2, 1)`, exit `(0.4, 0, 1, 1)`.
    - The nudge is ±4 px and the Dialog scales from 0.98. The Drawer slides 400 px.
    - Reduced is opacity only, with the same timings; the Drawer becomes a fade and the loader turns at a third of the speed.
  - **(b) Instances: pass.**
    - Motion applied to a layer inside a main component plays in its instances, timed on the instance's host frame.
    - An instance can also carry its own style on top.
  - **Static renders:** screenshots show the resting state, not t = 0, so motion doesn't blank out mockups.
  - **Styles are live references:** editing a style's entry (0.3 → 0.6 s) changed the layer using it. A style carries `key`, `remote` and `consumers` like other styles.
    - Entries can't be edited in place, only removed and added (`removeAnimationEntry` / `addAnimationEntryAsync`).
    - Entry durations and easings are plain numbers, with no variable binding. The Motion tokens (code) and the styles (Figma) are kept in step by hand, the same way as the CSS mapping.
  - **(a) Publishing: not verifiable from the API.** There's no `getPublishStatusAsync` on custom animation styles. It needs a real publish (see step 3).
  - **Problems found:**
    - **Loader loop:** there is no repeat setting. The spin loops only because the host frame's timeline loops. A 1 s turn in a 2.2 s frame doesn't loop cleanly; the last 0.2 s jumps. The rule: frames that show a loader get a whole-second timeline.
    - **Scrim easing:** the spike's scrim was linear (my mistake). The real one uses Enter / Exit like the Dialog.
    - **Exits can't be baked into a component:** an exit's offset depends on when the overlay closes in that frame. This led to MO8.
  - **Video check:** `export_video` renders fine, but this environment's network policy blocks downloading the MP4, so no frame sampling. Eki previews by pressing play on the two frames in the Playground.
  - **Step 3 change if MO8 = A:**
    1. Start with **one** style (`Motion/Menu enter`) in EDS Components and Eki publishes.
    2. In the Playground, check whether it appears and applies.
    3. Only then create the rest and bake the loader turn into `loader-2`.
- **2026-11-10 · Eki: MO8 = A** (styles only; the loader turn is baked into `loader-2`).
- **2026-11-10 · Step 2 done (EDS Foundations).**
  - New collection `Motion` (`VariableCollectionId:126:2`), modes Default / Reduced, with the 11 tokens and values from the table above.
  - Code syntax is `var(--…)` as in the table.
  - **Scopes: none**, so the tokens stay out of every Figma picker.
  - Each token has a description that names its unit (ms / px) and its use, because no other Figma surface shows the unit.
  - `Scale/Enter` is stored as 0.98000002 (Figma's 32-bit float); it exports as 0.98.
  - **Eki publishes.**
- **2026-11-10 · Eki published Foundations (Motion collection).**
- **2026-11-10 · Step 3a: publish test.**
  - One custom animation style was created in EDS Components: `Motion/Menu enter`, key `7b5368136971942806f20629a95ef672ef68ca55`. It has two entries:
    - a fade in, 200 ms, Enter easing;
    - a Y move from −4 to 0 px, 200 ms, Enter easing.
  - The description names the tokens.
  - Waiting for Eki to publish. Then the Playground checks whether the style appears and applies (`importStyleByKeyAsync` plus a check in the UI).
- **2026-11-10 · Eki published Components. The style was listed in the publish dialog.**
- **2026-11-10 · Step 3a passes (publish test).**
  - In the Playground, `importStyleByKeyAsync` returns `Motion/Menu enter` as a remote library style. It applies to a Menu instance.
  - Keyframes read back exactly: fade plus a −4 → 0 px move, 200 ms, `cubic-bezier(0, 0, 0.2, 1)`.
  - Test frame "Publish test" on the Playground's Motion spike page.
- **2026-11-10 · Step 3b.**
  - **EDS Components:** 12 `Motion/*` custom animation styles. Default values only; Reduced is handled in code by the token modes, and each description says what Reduced does.

    | Style | Entries |
    |---|---|
    | Menu enter / exit | fade + nudge −4 px, 200 ms Enter / fade 100 ms Exit |
    | Tooltip enter / exit | fade + nudge +4 px, 100 ms Enter / fade 100 ms Exit |
    | Toast enter / exit | fade + nudge +4 px, 300 ms Enter / fade 200 ms Exit |
    | Dialog enter / exit | fade + scale 98 %, 300 ms Enter / fade 200 ms Exit |
    | Scrim enter / exit | fade 300 ms Enter / fade 200 ms Exit (the spike's linear scrim is fixed) |
    | Drawer enter / exit | slide in / out at the right edge, 400 px, 400 ms Enter / 300 ms Exit (Placement=End only) |

    Each description names the tokens it uses.
  - **`Motion/Loader` lives in EDS Icons, not Components.**
    - EDS Components already uses EDS Icons, so a Components style on the icon would make the two libraries depend on each other.
    - The copy made first in Components was unpublished and unused, and was removed.
    - In Icons it's applied to `loader-2`'s `Vector` (18×18 at 3,3, centred, so no wobble), at offset 0.
  - **Loader loop:**
    - A style has no repeat, so the first build (one 1 s turn) spun once and then stopped for the rest of the 2 s default timeline.
    - Rebuilt as one linear entry of 10 turns over 10 s (1 s per turn). The host timeline stays 2 s; adding the style doesn't stretch it.
    - Expected: playback cuts the spin at the end of the frame's timeline, so whole-second timelines loop cleanly.
    - `get_motion_context` shows the 10 turns squeezed into the loop, so its CSS export misrepresents the loader. Code uses `--duration-loader` anyway.
    - **Eki to confirm playback.**
  - **Not built:**
    - Drawer Placement=Start styles (mirror of End): add when a Start drawer is needed.
    - Reduced styles in Figma.
- **2026-11-10 · Eki published Components and Icons. The loader spins fine on play.**
- **2026-11-10 · Step 4 done (docs).**
  - **Foundation page** (EDS Components): a new **Motion** section (`17657:15557`) after Grids and breakpoints, built from the Elevation template.
    - **Motion tokens:** generated from the published Motion collection: Token, Default, Reduced, CSS, Use (from the descriptions).
    - **Patterns:** the 12-row pattern table with a Figma-style column.
    - **Examples (live):** Menu, Toast and Dialog + scrim with the `Motion/*` styles applied (enter at 0.2 s, exit at 1.2 s), plus a `loader-2`. The frame has a 2 s timeline; press play.
    - **Reduced motion, In Figma, Rules:** bullets.
  - **Interaction › Rules:** the motion placeholder is replaced by "state changes use Duration/Fast with Easing/Standard; the focus ring is never animated; see Motion".
  - **Conventions:**
    - a new §4 subsection, Motion (tokens, patterns, rules, Figma);
    - the Loading bullet now names `--duration-loader` / `--easing-linear` and `Motion/Loader`.
  - **Skill:** a fifth token layer (Motion) and an Interaction bullet on motion.
  - **Audit:** the Phase 1.2 motion item is checked, the loading-icon note updated, item 20 added, and motion removed from item 19's backlog.
  - **Backlog:**
    - Drawer Placement=Start styles.
    - Reduced styles in Figma if prototypes need them.
    - Delete the Playground spike pages ("Motion spike", alongside the Shadow and Focus ring spikes) and the `Spike/*` local styles there.
