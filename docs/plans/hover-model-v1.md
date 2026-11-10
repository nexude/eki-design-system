# Hover model v1

**Status:** Plan drafted, waiting for Eki's decisions. Nothing changed in Figma.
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

## 6. Out of scope

- Glow / neon effects and gradient fills (kept possible, not designed).
- Focus ring, motion, disabled and loading states.
- Header, SideNavigation and other later-scope components.
- Any code.

## 7. Steps (each needs a "proceed")

| Step | What | Destructive? |
|---|---|---|
| 0 | You try the prototype and decide H1–H11 | – |
| 1 | Inspect: the 16 no-change input variants, `.Calendar/Day`, `.Pagination/Page`, uses of `Surface/SelectedHover`, instances with `State=Pressed` (Components, UI Specs) | No |
| 2 | Spike in the Playground: Checkbox checked hover and a selected Tag with the state layer, screenshots Light and Dark | No (Playground only) |
| 3 | Migrate the 15 variants (list shown first) | Overwrites fills and strokes on those variants |
| 4 | Fix the no-change input variants (H6) | Overwrites strokes |
| 5 | Remove Pressed variants if H9 is yes (list and instance count shown first) | **Yes: variants deleted, overrides lost** |
| 6 | Docs: Conventions §4, the Foundation / docs pages, skill, audit | No |
| 7 | You delete `Surface/SelectedHover` and publish | Yours |

## 8. Log

- **2026-11-10:** Interview. Scanned 40 pages of EDS Components (read-only). Contrast computed for both direction rules. Prototype published. Plan drafted.
