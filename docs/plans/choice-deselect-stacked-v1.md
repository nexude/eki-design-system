# Choice: deselectable and stacked, v1

**Status:** Shipped, 2026-11-29: merged in #70, published in 0.10.0. Figma (D7) on hold: Eki, "Don't add them in Figma yet". Eki proceeded on the plan and the issues 2026-11-29 · **Date:** 2026-11-29 · **Scope:** EDS Components, Tag page (`.Choice`); `@nexude/eds` `Choice`, `tag.css`, the `/tag` demo. Release as 0.10.0 when Eki says.

**Goal:** Second Brain's journal day (UI Specs `669:105450`, nexude/second-brain#397) needs two things `Choice` can't do yet: clearing a picked option (Mood, Energy, Work | Free and option habits can all be "not recorded"), and Mood and Energy as five full-width tiles with the option's emoji above its label. Issues: #68 (deselectable), #69 (stacked).

## 1. What I inspected

- **Code, `src/lib/tag/Choice.svelte`:** a `radiogroup` of `button role="radio"` items. `select()` returns early when the item is already checked, so there's no way back to "none". Arrow keys / Home / End move and select (WAI-ARIA radio pattern). `ChoiceOption` = `value`, `label`, `icon?`, `disabled?`. Items are content-width (`.eds-choice` in `tag.css`).
- **Figma, UI Specs `669:105450`:** Mood and Energy use a local **"Emoji selector"** (not EDS): `Surface/Raised` + `Border/Input`, 80 px tall, items `flex: 1` across 688 px, emoji at `UI/XL` in a 40 px box above a `Label/S Medium` uppercase label, joined like a Choice (no gap, shared borders). Day and Habits already use EDS `SelectionGroup` (Type = Tag) with `.Choice`, Tag and IconButton.
- **Second Brain today:** Mood/Energy are `Select` with `clearable`; Work | Free and option habits are its own `ChipGroup` with `clearable`. Both lose the clear on moving to Choice.
- **Open issues:** none on Choice (#26 and #27 are closed).

## 2. Decisions

| # | Question | Recommendation | Why |
|---|---|---|---|
| D1 | **How a pick is cleared** | ✅ Eki (in Second Brain): **activating the checked item clears it.** `deselectable?: boolean`, default false. Click, Space or Enter on the checked item: `value` → `undefined`, `onchange(null)`. Arrows / Home / End never clear. | Matches the old app chips; one tap, no extra control. Off by default, so view switches (List / Grid) can't end up empty. |
| D2 | **Role once deselectable** | Keep `radiogroup` / `radio`; document the clear in the description. After a clear, the Tab stop goes back to the first enabled item (as when nothing was picked). | A checkbox group would announce "multi-select", which is wrong. The APG doesn't forbid it, and native radios can't be unchecked only because no UI was built for it. |
| D3 | **`onchange` type** | `(value: string \| null) => void` on all Choices; `null` only ever comes with `deselectable`. | One signature; a narrow type per prop would mean generics on a Svelte component for little gain. Minor break: a handler typed `(v: string)` still type-checks under bivariant method params, but read `null` once it opts in. |
| D4 | **Stacked layout** | `layout?: 'inline' \| 'stacked'` (default inline). Stacked: the group fills its container's width, items `flex: 1 1 0` with `min-width: 0`, column content (glyph above label), centred. Height = `2 × Component/Height` (80 at M, 64 at S), not a hard-coded value. | The design's 80 px tiles, without baking 80 in. |
| D5 | **The glyph** | ✅ Eki: **an icon or an emoji.** `ChoiceOption.icon` (an EDS icon at `Icon/Size`) or `ChoiceOption.emoji?: string` (plain text at `UI/XL` at M, `UI/M` at S, `aria-hidden`; the label names the item). Stacked: above the label. Inline: before the label. Both set → `icon` wins. | Emoji come from user data, so they're text; icons cover fixed scales (Eki, 2026-11-29: "the code components can also use icons instead of emojis when needed"). |
| D6 | **Narrow widths** | Stacked labels may wrap to two lines (centred), never scroll sideways. At 320 px, five items get about 57 px each, so "Exhausted" wraps or truncates; the emoji stays. | Second Brain must fit 320 px without sideways scroll (#397). |
| D7 | **Figma** | **On hold** (Eki, 2026-11-29: "Don't add them in Figma yet"). Proposal when it's picked up: a `Layout` Inline / Stacked variant on the 12 Selectable Tag variants (32 → 44; the existing ones become Inline and don't change), a text `Emoji` property and `Show emoji` bound only in Stacked, the start icon shown above the label for icon items; the clear behaviour in the `.Choice` description; a Mood example. Alternative: a separate `.Choice/StackedItem` that leaves Tag's instances alone. Swap UI Specs' local "Emoji selector" only after Eki publishes. | Each Figma change needs its own "proceed" (skill draft, Editing rules). Until then, code and Figma differ: Figma has no stacked item. |

## 3. Steps

1. Figma: on hold (D7).
2. Code: `Choice.svelte` (D1–D5), `tag.css` (stacked rules), types, unit tests (deselect by click/Space, arrows don't clear, Tab stop after clear, stacked renders the icon or emoji above the label), `/tag` demo with a Mood example and a stacked icon example. Done.
3. e2e: keyboard on a deselectable Choice; stacked at 320 px with no sideways scroll; stacked geometry for emoji and icons. Done (`e2e/tag.spec.ts` green; 8 screenshot / phone tests in Table, CommandPalette and ListItem also fail on `main`).
4. Gates: `npm run lint`, `npm run check`, `npm test`, `npm run e2e`.
5. PR when Eki asks; 0.10.0 by version tag when Eki says (DEVELOPMENT.md, Releasing). Done: #70 (`fe25d91`), release PR #71, 0.10.0 by the `v0.10.0` tag run (46262450789).
