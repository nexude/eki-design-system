# Hover model v1

**Status:** Done on my side (steps 1–3, 6). Left for Eki: delete `Surface/SelectedHover` in Foundations, publish Foundations and Components.
**Handover:** `docs/plans/code-prd-handover.md` §4 B.
**Try the options by hand:** https://claude.ai/artifact/8tV5AngBFm8CkSojcw6zYY (the same controls under four models, Light and Dark, real Foundations colours).

---

## 1. Interview with Eki (2026-11-10)

| Question | Answer |
|---|---|
| What bothers you? | **Too many mechanisms** and **Figma upkeep**. Plus: should hover and pressed raise or lower the label's contrast? Is one rule worth having? |
| Reference model | Leaning towards the overlay as the most versatile. Wants gradients and neon-like light effects later |
| Touch | **Pressed only**; hover behind `@media (hover: hover)` |
| Size of the rework | Decide after seeing options |
| Follow-up | "Everything in dark mode should brighten on hover. I guess that could create some contrast issues though" |

Not picked: "too subtle" and "checked / selected hover looks wrong".

## 2. Current state (EDS Components, scanned 2026-11-10)

**365 of 933 variants** in 24 component sets are Hover (221) or Pressed (144).

| Mechanism | Component sets | Hover + Pressed variants |
|---|---|---|
| **1. State layer** (label's `Graphic/*` colour × `Opacity/Hover` 8 / `Opacity/Pressed` 12) | Button 72, IconButton 72, ListItem 40, `.Calendar/Day` 24, Card 24, `.Accordion/Item` 16, `.Menu/Item` 16, `.Pagination/Page` 8, `.Tab` 8, Link 4, Tag (Link) 4 | 288 |
| **2. Border** `Border/Input` → `Border/Strong` | TextField, TextArea, DateInput, NumberInput, PasswordInput, PhoneInput, Select, FileInput 4 each; SearchInput 2; Checkbox (unchecked) 4; RadioButton 2; Toggle 2; `.Choice/Segment` 2; Tag (Selectable) 2; Card 2 (on top of its state layer) | 48 |
| **3. Fill swap** `Surface/Inverse` → `Surface/SelectedHover` | Checkbox (checked, indeterminate) 7; RadioButton dot 2; Toggle thumb 2 | 11 |
| **4. Selected gains a fill** none → `Surface/Raised` (border `Border/Contrast` → `Border/Strong` on Tag and RadioButton) | Tag (selected) 2; `.Choice/Segment` (selected) 2 | 4 |
| **No visible change** | 2 Hover variants in each of TextField, TextArea, DateInput, NumberInput, PasswordInput, PhoneInput, Select, FileInput | 16 |

**Loose ends found**
- Conventions §4 and the skill call the checked-hover colour `Surface/Strong`. The token is **`Surface/SelectedHover`**; `Surface/Strong` doesn't exist.
- 16 input Hover variants are identical to Enabled (probably one `Status` value: to confirm in step 1).
- Conventions §4's Tabs "Selected" row names `Surface/Selected`, which is gone. `.Tab` hover is a plain state layer.
- `Surface/HoverOverlay`, `Surface/ActiveOverlay` and `Surface/PrimaryTransparent` are no longer in the Color collection (item E: deleted; published state to confirm with Eki).
- Old-style hovers remain in later-scope components: Header parts (8 Hover variants, states named "Default") and `.SideNavigation/Item` (6).
- `.Calendar/Day` and `.Pagination/Page` have a different layer order between Enabled and Hover variants, so their bindings couldn't be compared automatically. To check by hand in step 1.

## 3. The direction question: brighter or darker?

Two candidate rules, measured on the Brand button (label contrast against its fill; AA needs 4.5):

| Theme | Rule | Rest | Hover | Pressed | Hover vs rest |
|---|---|---|---|---|---|
| Light | Towards the label colour (today) | 6.7 | 5.6 | 5.1 | 1.19 |
| Light | Away from the page (darken in light) | 6.7 | 7.5 | 8.0 | 1.12 |
| Dark | Towards the label colour (today) | 8.9 | 7.6 | 7.0 | 1.18 |
| Dark | Away from the page (brighten in dark) | 8.9 | 9.5 | 9.8 | 1.06 |

"Hover vs rest" is the contrast between the hovered and resting fill: how noticeable the change is.

- **"Brighten everything in dark" has a hard limit:** a white fill (`Surface/Inverse` in dark: Neutral primary buttons, checked boxes, toggle thumbs) can't get brighter. Those controls would need the opposite rule, so it's a rule with a built-in exception.
- It's also **the least visible** change (1.06 on teal in dark), because the brand teal is already bright.
- **"Towards the label colour" never fails:** the label always contrasts with its fill, so mixing some of it in is visible on every tone and theme. Label contrast drops, but stays above AA (lowest: 4.8 on Danger pressed in light).
- Most things **already brighten in dark** under today's rule: borders (4.5 → 13.3 against the page), tertiary buttons, rows, menu items, tabs. Only filled coloured controls go darker.

## 4. Options

| | A. Today | B. Brighten in dark | C. One overlay | D. One rule, two targets |
|---|---|---|---|---|
| Rule | Four mechanisms (table above) | A, but coloured fills tint with the page's text colour | The state layer on everything, inputs and boxes included | Hover moves towards the content colour: **tint** for anything with a fill or an area, **border** for outlined entry controls |
| Mechanisms | 4 | 4 + 1 exception | 1 | 2 |
| Checked box, selected tag | Own fill swaps | Own fill swaps | Tint | Tint |
| Fields | Border | Border | Tint, no border change | Border |
| Tokens retired | – | – | `Surface/SelectedHover` | `Surface/SelectedHover` |
| Figma variants to change | 0 (docs only) | Rebind the state layer on every coloured fill (count needed) | 48 + 11 + 4 = 63, plus a State layer added to 13 sets | **11 + 4 = 15**, a State layer added to Checkbox, RadioButton, Toggle, Tag, `.Choice/Segment` |
| Gradients later | Tint works over gradients; the fill swaps don't | Same | Works everywhere | Works everywhere |
| Weak point | Hard to explain | An exception by design; least visible | A tinted text field reads like a button; loses the border brightening | Still two things to learn |

**Gradients and neon:** a tint composes over a gradient or an image; a hover colour token would need a second gradient per gradient. A glow is an additive effect around the control and can sit on top of C or D later without changing them. Not designed here.

## 5. Decisions

| # | Question | Recommendation | Why |
|---|---|---|---|
| H1 | Direction | **Towards the content colour.** Write it down as the one rule in Conventions §4 | Works on every fill and theme with no exception. "Brighten in dark" is what it already does for borders, rows and transparent controls |
| H2 | Mechanisms | **Option D** | Cuts 4 to 2 with a 15-variant migration, and keeps the border brightening you like on inputs. C is simpler on paper but changes 63 variants and makes fields look clickable rather than typeable. Try both in the prototype before deciding |
| H3 | Checked / on controls (Checkbox, RadioButton dot, Toggle thumb) | State layer in `Graphic/Inverse` over the filled part; the fill stays `Surface/Inverse` | Same recipe as an inverse button. In dark: white → #ebebeb at hover (today: #cfdcd9, so slightly subtler) |
| H4 | Selected tags and segments | State layer in `Graphic/Primary`; no `Surface/Raised` fill; the border stays `Border/Contrast` | A selected control keeps its selected border while hovered |
| H5 | `Surface/SelectedHover` | Retire after H3 (usage counted first; you delete it) | Nothing else should use it |
| H6 | Input Hover variants that don't change | Give them the same border hover as the rest, once step 1 confirms which they are | A hover variant that looks like Enabled is a bug or a leftover |
| H7 | Touch | Hover styles behind `@media (hover: hover)`; pressed on every pointer | Your answer. Border-model controls have no pressed state; on touch the focus or the toggle is the feedback |
| H8 | Opacity values | Keep 8 / 12 | You didn't flag visibility |
| H9 | Figma upkeep: which state variants stay? | **Remove Pressed, keep Hover** (−144 variants, 15 %). Decide after an instance count | Pressed is Hover with 12 instead of 8: one line in Conventions covers it. Hover is still useful in mockups and "while hovering" prototypes. Removing both would cut 39 % but you could no longer show a hovered control anywhere. **Destructive:** instances set to `State=Pressed` in UI Specs or the libraries would reset, so they're counted and listed first |
| H10 | Later-scope components (Header parts, SideNavigation) | Leave; they take the model in their own reworks | Out of v1 code scope too |
| H11 | Docs | Fix `Surface/Strong` → real names, the Tabs row, and add the touch rule, whichever option wins | Wrong today regardless |

## 5b. Eki's decisions (2026-11-10)

| # | Decision |
|---|---|
| H1, H2 | **Option D:** one rule (towards the content colour), two targets (tint or border) |
| H9 | **Pressed variants stay.** No variants are removed |
| H7 | Touch: pressed only (from the interview) |
| H3–H5, H8, H10, H11 | As recommended (covered by "let's go with this") |
| H6 | Changed by step 1, see below: needs a yes |

## 5c. Step 1 findings (2026-11-10, read-only)

| Checked | Result |
|---|---|
| The 16 input Hover variants with no change | All are **`Status=Danger`** (8 sets × Size M / L). The field keeps `Border/Danger` at rest and on hover. Success fields use the neutral border and do change on hover |
| `.Calendar/Day`, `.Pagination/Page` | Fine. The state layer is bound to the right `Graphic/*` colour in all 36 variants; the earlier mismatch was only layer order |
| `Surface/SelectedHover` in EDS Components | **11 variants** (Checkbox 7, RadioButton 2, Toggle 2) and **2 swatches** on the Foundation docs page. Nothing else (15 008 bound nodes scanned) |
| `Surface/SelectedHover` in UI Specs | **0** direct uses (5 796 bound nodes scanned) |
| `State=Pressed` instance count | Not needed: Pressed stays |

**H6, revised recommendation:** leave Danger fields without a hover change, and say so in Conventions. Swapping `Border/Danger` for `Border/Strong` on hover would hide the error colour exactly when the pointer is on the field. This also answers a question for item C (input status): Danger **does** have a per-status look at rest (its border); Success doesn't.

**Variants that change in step 3 (15):**

| Set | Variants | Today on hover | Option D |
|---|---|---|---|
| Checkbox | 7: `Checked=True` and `Indeterminate` × (S Short, M Short, M Long), plus `True` × M To-do | Box fill → `Surface/SelectedHover` | Fill stays `Surface/Inverse`; state layer in `Graphic/Inverse` on the box |
| RadioButton | 2: `Checked=True` × S / M | Dot → `Surface/SelectedHover`; circle gains `Surface/Raised` and `Border/Strong` | Dot and border stay; tint on the circle. **Spike:** a tint on a 12 px dot alone would be invisible, so it goes on the whole circle in `Graphic/Primary` |
| Toggle | 2: `Checked=True` × S / M | Thumb → `Surface/SelectedHover`; track border → `Border/Strong` (M also gains `Surface/Raised`) | Border stays `Border/Contrast`. **Spike:** tint on the thumb (`Graphic/Inverse`) or on the whole track (`Graphic/Primary`) |
| Tag | 2: `Selectable`, `Selected=True` × S / M | Fill → `Surface/Raised`; border → `Border/Strong` | No fill swap; border stays `Border/Contrast`; state layer in `Graphic/Primary` |
| `.Choice/Segment` | 2: `Selected=True` × S / M | Fill → `Surface/Raised` | State layer in `Graphic/Primary` |

Unchecked / unselected hovers (border `Border/Input` → `Border/Strong`) don't change.

## 5d. Step 2: Playground spike (2026-11-10)

Page **Hover model spike** in the Design System Playground (page `1028:6593`, frame `1028:6594`): Rest, today's hover and option D side by side for Checkbox (checked, indeterminate), RadioButton (selected), Toggle (on) and Tag (selected), in Light and Dark. The option D cells are detached copies; the library instances beside them are untouched.

| Control | Result |
|---|---|
| Checkbox checked / indeterminate | Works, but **subtler than today**: black → #141414 in Light, white → #ebebeb in Dark. Same strength as an inverse (Neutral primary) button |
| RadioButton selected | Tint on the whole circle (`Graphic/Primary`): visible, subtle |
| Toggle on | **D1** thumb tint: subtle, like the checkbox. **D2** track tint: clearly visible in both themes |
| Tag selected | Clear in both themes |

**Open picks:** D1 or D2 for Toggle (recommendation: D2). Whether the subtle checked hover is acceptable (recommendation: yes; if it isn't, the fix is the `Opacity/Hover` value for everything, not a separate mechanism).

Also decided 2026-11-10: **H6 yes** (Danger fields keep their border on hover, documented).

## 5e. Step 3: migration (2026-11-10)

Picks: **D2** (track tint) for Toggle; the subtle checked hover is **accepted**.

Each of the 15 Hover variants now has its Enabled sibling's fills and strokes, plus a `State layer` (first child, absolute, stretch, `Opacity/Hover`):

| Set | Variants | State layer in | Colour |
|---|---|---|---|
| Checkbox | 7 | `Box` | `Graphic/Inverse` |
| RadioButton | 2 | `Circle` (ellipse) | `Graphic/Primary` |
| Toggle | 2 | `Track` | `Graphic/Primary` |
| Tag | 2 | the variant | `Graphic/Primary` |
| `.Choice/Segment` | 2 | the variant | `Graphic/Primary` |

**Verified by read-back:** 15 of 15 variants differ from Enabled only by the state layer; every layer matches its parent's size and is bound to the right colour and to `Opacity/Hover`; variant counts unchanged (Checkbox 33, RadioButton 12, Toggle 12, Tag 32, Segment 12); `Surface/SelectedHover` uses left in these sets: **0**. The only remaining uses are the 2 swatches on the Foundation docs page.

**Not done:** a named version before the change. `saveVersionHistoryAsync` isn't supported in this environment, so the only undo is Figma's automatic version history.

## 5f. Step 6: docs (2026-11-10)

| Where | Change |
|---|---|
| `docs/conventions.md` §4 | The hover rule added at the top; Checkbox / RadioButton / Toggle, selected tags and Tabs rows rewritten; touch rule (`@media (hover: hover)`); Danger fields; `Surface/SelectedHover` retired; `Surface/Strong` removed |
| Skill draft | The hover rule; Checkbox / RadioButton, Toggle and border-model paragraphs |
| Audit | Item 21 added; hover model removed from the backlog |
| Figma, Conventions page | 3 cells and 1 row label in the §4 table (`17408:19065`, `17283:16539`, `17371:17095` and its row label) |
| Figma, Foundation page | The border-model paragraph (`17640:15872`); the **`Surface/SelectedHover` row removed** from the token reference (row `17627:16138`, with its 2 swatches; the Surface group went from 21 to 20 rows) |

**Found, not changed (for Eki to decide):**
- The Foundation page still has a **`Surface/HoverOverlay` row** in the token reference, though the token is gone. The other two deleted tokens may have rows too.
- The Foundation page's state-layer code note says `background: currentColor`. Conventions says `var(--state-layer-color)`, because `currentColor` is wrong for Brand, Success and Danger in light mode.

## 6. Out of scope

- Glow / neon effects and gradient fills (kept possible, not designed).
- Focus ring, motion, disabled and loading states.
- Header, SideNavigation and other later-scope components.
- Any code.

## 7. Steps (each needs a "proceed")

| Step | What | Destructive? |
|---|---|---|
| 0 | You try the prototype and decide H1–H11 | – |
| 1 ✅ | Inspect: the 16 no-change input variants, `.Calendar/Day`, `.Pagination/Page`, uses of `Surface/SelectedHover`, instances with `State=Pressed` (Components, UI Specs) | No |
| 2 ✅ | Spike in the Playground: Checkbox checked hover and a selected Tag with the state layer, screenshots Light and Dark | No (Playground only) |
| 3 ✅ | Migrate the 15 variants in §5c | Overwrites fills and strokes on those variants |
| 4 | – (dropped: Danger fields stay as they are, if H6 is accepted) | – |
| 5 | – (dropped: Pressed variants stay) | – |
| 6 ✅ | Docs: Conventions §4, the Foundation / docs pages, skill, audit | No |
| 7 | The 2 Foundation-page swatches for `Surface/SelectedHover` are removed, then you delete the token and publish | Yours |

## 8. Log

- **2026-11-10:** Interview. Scanned 40 pages of EDS Components (read-only). Contrast computed for both direction rules. Prototype published. Plan drafted.
- **2026-11-10:** Eki chose option D and keeps the Pressed variants. Step 1 done (read-only): findings in §5c.
- **2026-11-10:** H6 accepted. Step 2 done: spike page built in the Playground, results in §5d.
- **2026-11-10:** Eki picked D2 and accepted the checkbox subtlety. Step 3 done and verified (§5e).
- **2026-11-10:** Step 6 done: repo docs and the Figma docs pages updated (§5f).
