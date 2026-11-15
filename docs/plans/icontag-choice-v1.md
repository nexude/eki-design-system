# IconTag and tags in `.Choice`: plan

**Status:** steps 0–7 done 2026-11-15; waiting for Eki to publish (step 8) · **Date:** 2026-11-15 · **Scope:** EDS Components: the Tag page (`12701:170693`) and the SelectionGroup page (`13099:7549`). No Foundations changes. Code follows later, with the code Tag step (code PRD D12b).

**Eki's request:**
- Add an IconTag with the same variants as Tag, on the Tag page.
- Make it usable inside SelectionGroup.
- Drop `.Choice/Segment`. Build its start-border-hiding boolean into the Selectable tags, so Tag and IconTag can sit directly in `.Choice` and SelectionGroup.

## Current state (read 2026-11-15)

- **Tag** (`369:6342`, Tag page › `Tag` frame) has 32 variants:
  - `Variant`: Informative / Link / Selectable / Removable
  - `State`: Enabled / Hover / Pressed / Disabled
  - `Size`: S / M
  - `Selected`: False / True
  - `Status`: None / Success / Warning / Danger (Informative only)
  - Properties: `Show start icon`, `Start icon`, `Label`, `End icon`, `Show end icon`, `Focus`
- **Tag Selectable, unselected:**
  - Look: `Surface/Raised` and a 4-sided inside stroke of `Border/Input` on `Component/Stroke`.
  - Layers: `Focus` (absolute) › `iconStart` › `Label` › `iconEnd`.
  - **Selected:** `Surface/Inverse`, Bold `Text/Inverse` label, no stroke.
- **`.Choice/Segment`** (`17381:17063`, SelectionGroup page) has 12 variants: Size S / M × State Enabled / Hover / Disabled × Selected.
  - Same fill, label and sizes as Tag Selectable.
  - It differs in these ways:
    - The stroke is on the **top and bottom only**. The sides are two absolute 1 px rectangles: `Divider` (end edge, `Show divider`, default on) and `Start border` (start edge, `Show start border`, default off).
    - `Show label`: off gives an icon-only segment.
    - No `Focus` layer. The ring sits on `.Choice`.
  - Its description still points at the removed SegmentedControl.
- **`.Choice`** (`17382:18037`):
  - Size S / M, with a `Segments` slot (row, gap 0) and a group `Focus`.
  - Rule today: every segment shows its divider and the first shows its start border; the divider is turned off on the segment before the selected one.
- **SelectionGroup** (`17456:19006`), `Type=Tag`: the `Items` slot takes Tag Selectable, `.Choice` and a Tertiary IconButton.
- **IconButton** (`17105:62653`) is the pattern for an icon-only control:
  - width and height bound to `Component/Height`
  - layers `State layer` › `Focus` › `Icon` (swap) › a **hidden `Label` text** that carries the accessible name (code Button B9)
- **`.Choice/Segment` instances: 35.**
  - 23 sit directly in `.Choice` slots on pages.
  - 6 are in the SelectionGroup › Specifications components.
  - 6 are in `.Choice/S/Fill` and `.Choice/M/Fill`.
- **`.Choice` instances: 15.**
  - 2 are in SelectionGroup `Type=Tag`.
  - 4 sit directly in `Items` slots.
  - 9 are in three `SelectionGroup/Choice/…` components.
  - Where `.Choice/*/Fill` and `SelectionGroup/Choice/*` live is still to check in step 0. They look like leftovers from the SegmentedControl merge.

## Decisions (Eki to confirm)

| # | Question | Recommendation | Why / alternative |
|---|---|---|---|
| C1 | **IconTag variants:** all 32 of Tag's? | ✅ **Same axes, minus `Removable`**, so 28 variants: Informative (None + Success / Warning / Danger), Link (4 states), Selectable (Enabled / Hover / Disabled × Selected). Both sizes. | Removable is a label plus a separate `x` button. With no label, the user sees only an icon next to an `x` and can't tell what they'd remove. **Alternative:** keep Removable for full parity (32). Flagged rather than dropped silently. |
| C2 | **IconTag anatomy** | A square: width and height on `Component/Height`, padding 0, icon centred. Layers: `State layer` (Link) › `Focus` › `Icon` (instance swap, `Icon/Size`) › hidden `Label` text (accessible name). Properties `Icon`, `Label`, `Focus` (+ `Show start border`, C3). Colours, borders and states exactly as Tag. Status variants: `Icon` fixed to the status icon and unlinked from the swap, as Tag does. | Matches IconButton, so code can reuse its pattern (`label` = `aria-label`). The S size is a 24 × 24 square with a 16 px icon, the same height as the Tag S. |
| C3 | **The start-border boolean on Selectable Tag and IconTag** | ✅ Unselected Selectable variants (Enabled / Hover / Disabled, S / M, in both sets) draw the stroke on **top, end and bottom** on `Component/Stroke`. The start edge is an absolute `Start border` rectangle: width on `Component/Stroke`, stretched vertically, colour matching the stroke per state (`Border/Input` / `Border/Strong` / `Border/Disabled`). It's linked to a new boolean **`Show start border`, default on**. Selected variants have no border, so the boolean does nothing there. | A boolean can only show or hide a layer, not change a stroke side (skill draft, "Figma API pitfalls"). This is the same mechanism Segment used, with the default flipped so a standalone tag looks unchanged. Link and Informative don't get it: they never join. |
| C4 | **Rule for a joined group** | **"Every tag except the first turns off `Show start border`."** No divider rule any more. | Simpler than today's two-boolean rule. Trade-offs, checked in the step 4 review: (a) the tag just before the selected one keeps its end border against the dark fill, where Segment hid it; (b) a hovered tag with its start border off shows its neighbour's `Border/Input` on that side, not `Border/Strong` (same as Segment today). Code can draw both exactly (−1 px overlap, hovered item raised). |
| C5 | **Focus in `.Choice`** | ✅ **Remove `.Choice`'s group `Focus`**; each tag shows its own ring. | A pick-one group is a radio group: Tab lands on the selected item and the arrow keys move it, so the focused *item* gets the ring. Tags already have it. Removing a property resets `Focus` on any instance that had it on (expected: none outside the docs). **Alternative:** keep both. |
| C6 | **What goes in the slots** | `.Choice` › `Segments`: preferred values **Tag** and **IconTag** (Selectable). SelectionGroup `Type=Tag` › `Items`: add **IconTag** to Tag, `.Choice` and IconButton. Rename `Segments` → `Items` to match SelectionGroup. | Preferred values only steer the picker. The Variant is chosen on the instance, so the docs say "Selectable only". Renaming a slot keeps its ID and content. |
| C7 | **Replacing the 35 segments** | Swap each to Tag Selectable (or **IconTag** where `Show label` is off: `Start icon` → `Icon`, label text → hidden `Label`). Carry over Size, State, Selected, label, start icon. `Show start border` follows C4 by position. Drop `Show divider`. Don't touch vertical sizing after the swap (Tag log: it breaks the height binding). | Keeps every existing example and component working, and leaves Segment with 0 instances. |
| C8 | **`.Choice/Segment` itself** | **Deprecate, then quarantine** (published-component protocol): description `Status: Deprecated. Use Tag or IconTag (Variant = Selectable) inside .Choice.` Once it has 0 instances, move it to `🧊 Quarantine` (the key is kept). Delete only after Eki publishes and Second Brain's Figma file shows no use. | It was published as Beta. Deleting it straight away would break instances in consumer files. |
| C9 | **Leftovers** (`.Choice/S/Fill`, `.Choice/M/Fill`, the three `SelectionGroup/Choice/…` components) | Check them in step 0 and report: what they are, where they are, whether anything uses them. Swap their segments as in C7, but **don't delete** anything without a separate "proceed". | Possibly SegmentedControl-era docs parts. Cleaning them up is a separate decision. |
| C10 | **Where IconTag sits** | On the Tag page, in the `Tag` frame below the Tag set, with the same free-form grid (rows Informative / Status / Link / Selectable / Selected; columns S then M × states). Examples and Specifications sections get an IconTag part in the docs step. | "Same page" (Eki). One set per component, as Button / IconButton. |

## Steps (each needs a "proceed")

0. **Eki names a Figma version.** Read-only: locate the C9 leftovers and list every instance by page.
1. **Start border on Tag** (C3):
   - Convert the 6 unselected Selectable variants.
   - Add `Show start border`.
   - Override test on a temporary instance (label, icons and selection survive; the border toggles), then delete it.
2. **IconTag set** (C1, C2, C10):
   - Build the reference variants first (Informative / Link / Selectable, S and M), then clone the rest.
   - Restore property links by type + name (skill draft pitfall).
   - Set the description.
3. **Slots and `.Choice`** (C5, C6): preferred values, the `Segments` → `Items` rename, remove `.Choice` Focus, update the `.Choice` and SelectionGroup descriptions.
4. **Swap the segments** (C7):
   - Every instance from the count above, by position.
   - A review frame on the SelectionGroup page: Light / Dark × Background / Foreground / Raised, S and M, the selected tag first, middle and last, one hovered, one IconTag group. Check the C4 trade-offs there.
5. **Deprecate `.Choice/Segment`** (C8): count 0 → move to `🧊 Quarantine`.
6. **Verify:**
   - A structure and token sweep of both sets: Foundations-only colours, stroke weights on `Component/Stroke` / `Stroke-Selected`, height (and IconTag width) bound, Focus only on interactive non-disabled variants, no explicit icon modes.
   - Contrast for the Informative and Status IconTags (icon on fill, ≥ 3:1).
7. **Docs:**
   - Tag page (Examples, Specifications: IconTag and the joined-group rule) and SelectionGroup page (Specifications, Usage).
   - Conventions (md and Figma): §6i joined groups.
   - Skill draft: Tag, IconTag, SelectionGroup.
   - `decisions.md` row.
8. **Eki publishes** Components. Ask before any later step that depends on the publish.

## Risks and what can't be undone
- Library edits can only be undone through version history (step 0).
- What consumers will notice:
  - Selectable tags gain a property; the default keeps them looking the same.
  - `.Choice` loses `Focus` (C5), and its slot is renamed.
  - `.Choice/Segment` is deprecated.
- Option order can't be set through the API. Eki reorders IconTag's `State` / `Status` options if needed.
- **Code:** the coming code Tag step needs IconTag and the joined group too. Its plan (`code-tag-v1.md`) picks this up after the publish.

## Log
- **Decisions (2026-11-15):** Eki: "Proceed as recommended". C1–C10 accepted as written.
- **Step 0 (2026-11-15):**
  - The Plugin API can't save a named version (`saveVersionHistoryAsync` isn't supported through use_figma). Eki saves one by hand.
  - **The C9 leftovers are ghosts:** `.Choice/S/Fill`, `.Choice/M/Fill` and `SelectionGroup/Choice/{Vertical/None, Vertical/Danger, Horizontal/Danger}` have no parent (they're not on any page) and **0 instances**. Their 6 + 9 "instances" in the first count were their own internal content. Nothing to swap, and nothing on the canvas to delete.
  - **The real `.Choice/Segment` placements (23):**

    | Where | Segments |
    |---|---|
    | `.Choice` set, default slot content (Size S, M) | 6 |
    | SelectionGroup `Type=Tag` S / M, default `.Choice` slot content | 6 |
    | SelectionGroup › Specifications examples (slot overrides in 5 SelectionGroup instances: size m ×2, size s, danger (tag)) | 11 |

  - `.Choice` placements: 2 in SelectionGroup `Type=Tag` defaults and 4 in the Specifications examples. All the others are inside the ghosts.
- **Step 1 (2026-11-15, Eki saved a named version first):**
  - Tag has a new boolean **`Show start border`** (`#17727:0`, default true).
  - The 6 unselected Selectable variants changed:
    - The root stroke is now top / end / bottom; the start weight is unbound and set to 0.
    - A new absolute `Start border` rectangle sits at x 0, constraints Min / Stretch.
    - The rectangle's width is bound to `Component/Stroke` and its fill copies the stroke variable (`Border/Input` / `Border/Strong` / `Border/Disabled`).
    - It's linked to the boolean.
  - The selected variants are unchanged.
  - **Override test** on a temporary instance:
    - Set the label, start icon and start border, then switched Hover → Selected → back.
    - Label, icon and `Show start border` all survived. The instance was deleted.
    - Side note: an instance's `children` doesn't list its hidden layers.
  - **Review:** `TEMP Tag joined review` (`17727:32810`) on the Tag page shows Light / Dark × S / M joined rows. The selected tag is first, middle and last; there's also a hovered one, a disabled one and a standalone tag.
  - As expected for C4, a hovered middle tag shows its neighbour's `Border/Input` on its start side.
- **Step 2 (2026-11-15):** **IconTag** (`17728:16940`) sits in the Tag page's `components` frame, below Tag. It has 28 variants, cloned from Tag minus Removable, on the same free-form grid (984 × 552).
  - **Per variant:**
    - Removed: `iconEnd`, and the `Label` frame.
    - The `Label` text moved to the root and is hidden.
    - `iconStart` became `Icon` and is always visible.
    - Root: padding 0 (unbound), width bound to the same `Component/Height` as the height (24 / 40), content centred.
  - **Properties are new on the set:**
    - `Icon` (instance swap, default `check`), linked in the 22 non-status variants. The 6 Status variants keep their fixed status icon, unlinked.
    - `Label` (text, hidden).
    - `Focus`.
    - `Show start border` (the 6 unselected Selectable variants).
  - The description is set.
  - **Sweep:** all 28 are square. The label is hidden everywhere. Each variant shows only Icon, plus the state layer on Hover / Pressed, plus the start border on unselected Selectable.
  - **Review:** IconTag rows were added to the TEMP frame (Informative + Status, Link states, Selectable × Selected, a joined row). They look right in both modes.
- **Step 3 (2026-11-15, Eki: "Proceed with 3–5"):**
  - **`.Choice`:**
    - The slot `Segments` is renamed to `Items` (ID `#17575:24` kept). Its preferred values are Tag and IconTag.
    - The slot description gives the joined-group rule.
    - The `Focus` property and both `Focus` layers are removed; no instance had it on.
    - The description is rewritten (items carry their own focus; the selected item takes focus).
  - **SelectionGroup:**
    - `Items` preferred values are `.Choice`, Tag, **IconTag**, IconButton.
    - The slot description said "Type=Choice only"; it's now "Type=Tag only" and lists the items.
    - The set description mentions IconTag.
- **Step 4 (2026-11-15):** all **23** `.Choice/Segment` placements swapped to **Tag Selectable**; 0 were icon-only, so no IconTags were needed.
  - **Carried over:** Size, State, Selected, label, `Show start icon` and `Start icon` (Work / Free keep their icons). Instance names `Segment n` became `Item n`.
  - **`Show start border`:** on for the first item of each `.Choice`, off for the rest, in all 8 groups: the 2 in `.Choice`'s defaults, the 2 in SelectionGroup `Type=Tag`'s defaults and the 4 in Specifications.
  - **Pitfall (for the skill):** inside an instance's slot, `swappedNode.parent.children` doesn't contain the same JS objects, so `indexOf` returned −1 and every item got "not first". Fixed with a second pass that reads each slot by ID and sets the value by position.
  - **Visual check:** the Specifications examples (size M, size S, danger) and the `.Choice` states look right.
- **Step 5 (2026-11-15):**
  - `.Choice/Segment` has **0 instances on the canvas**. 12 remain inside the parentless ghost components (C9), which nothing uses.
  - Its description now starts with `Status: Deprecated (2026-11-15). Use Tag or IconTag …`.
  - It **moved to the `Deprecated Components` page** (x 2240, y 0; key `aa6033…` kept). There's no `🧊 Quarantine` page in this file; `Deprecated Components` plays that role.
  - The Specifications › states column `.Choice/Segment` (`17580:17367`) now holds only its heading. It gets rewritten in step 7.
  - Delete Segment only after Eki publishes and Second Brain's Figma file shows no use.
  - **Recount with every page loaded** (`getInstancesAsync` only sees loaded pages): `.Choice/Segment` 0 on any page (12 in the ghosts); `.Choice` 8, all on the SelectionGroup page.
- **Step 6 (2026-11-15, Eki: "Proceed with 6–7"):**
  - **Verifier:** IconTag 28 + Tag's 6 changed variants pass with **0 issues**. It checked:
    - every visible paint bound to a Foundations variable
    - stroke weights bound
    - height bound (and IconTag width)
    - `Focus` only on interactive non-disabled variants, and linked
    - `Start border` only on unselected Selectable, linked, width bound, colour = the stroke's, start stroke 0
    - no explicit icon modes
    - IconTag: `Icon` linked except on Status, `Label` hidden and linked
  - **Contrast:** IconTag uses exactly Tag's fill / icon pairs, already checked in `tag-v1.md` step 4.
  - **Found and fixed (IconTag):** after an icon swap, only the first vector took the variant colour. The second `layout-list` vector stayed `Graphic/Primary` on the selected `Surface/Inverse`.
    - Cause: overrides only exist for the default icon's vectors, and `check` has 1.
    - Fix: IconTag's default `Icon` is now `dots-vertical` (3 vectors, as IconButton), with every vector coloured per variant in the 22 non-status variants.
  - **Still open, pre-existing (not fixed here):**
    - **Tag's** start / end icons default to `check` / `x`, so a selected Tag with a multi-vector icon shows the extra vectors in `Graphic/Primary` (checked with `layout-list`).
    - Icons with more than 3 vectors (2 973 of 3 429 icons have 2 or more; e.g. `layout-grid` 4) can do the same even on IconButton.
    - A follow-up, flagged to Eki.
- **Step 7 (2026-11-15):**
  - **Figma, SelectionGroup page:**
    - Usage text: the `.Choice` rules, view modes = a `.Choice` of IconTags.
    - Accessibility text: items, not segments; start border instead of the divider.
    - The empty `.Choice/Segment` column is now **"IconTag in .Choice"**, with S and M List / Grid / Map groups.
  - **Figma, Conventions page:** §3 (selection is neutral), the §4 table rows, §6i (heading text and the `.Choice` bullet), the stroke note.
  - **Figma, Tag page › Examples:** a new **"IconTag: one icon, the label is the accessible name"** subheading and set (Informative, three statuses, Link, Selectable, Selected).
  - `TEMP Tag joined review` removed.
  - **Repo:**
    - `docs/conventions.md`: §3, §4 (the "Segments" paragraph is now "Joined groups"), §6i, the stroke note.
    - Skill draft: border model, Tag, a new IconTag entry, SelectionGroup, and two new API pitfalls (icon vector overrides; slot children identity).
    - EDS keeps its decisions in the plans (no `decisions.md`); this plan is the record.
- **Tag icon fix (2026-11-15, Eki: "Yes, fix Tag icons"):**
  - Every linked `iconStart` / `iconEnd` in Tag (50 layers; the 6 status start icons stay fixed) was swapped to `dots-vertical`.
    - Hidden icons were shown briefly to do this, then hidden again.
    - All 3 vectors are on the variant's icon colour; the `Icon/Size` bindings are kept.
    - The `Start icon` and `End icon` defaults are now `dots-vertical`.
  - **Pinned first, so nothing changes in this file:** instances showing the default icon were set to `check` / `x` explicitly (464 start, 12 end, nested copies included).
    - After the change, 461 visible icons show `check` and none show `dots-vertical`.
    - Verifier: one colour per icon in all 32 variants, sizes bound. A temporary selected Tag with `layout-list` start and end icons: all vectors `Graphic/Inverse`.
  - **Second Brain UI Specs** (`AvZzdjGKcv8ebU8GrkziNk`, read-only check) has 315 Tags and 31 `.Choice`; no `.Choice/Segment` there. 2 Tags show `check` and 11 show `x` as their start / end icon. After accepting the library update, any of those that were never swapped will show `dots-vertical`: re-pick the icon there.
  - Icons with more than 3 vectors (e.g. `layout-grid`, 4) still colour only 3 on every component (IconButton too). That needs an Icons-library decision (e.g. flatten each icon to one vector).
- **Next:** Eki publishes EDS Components (step 8). Then: delete `.Choice/Segment` once Second Brain's Figma file shows no use, and the code Tag plan picks up IconTag and `.Choice`.
