# Hover model v1

**Status:** Interview notes only. The plan (counts, options, decision table) is not written yet and needs a Figma inspection first.
**Handover:** `docs/plans/code-prd-handover.md` §4 B.

---

## Interview with Eki (2026-11-10)

| Question | Answer |
|---|---|
| What bothers you? | **Too many mechanisms** and **Figma upkeep**. Plus an open question: should hover and pressed **raise or lower the label's contrast**? E.g. should a teal button get brighter or darker against its black label? On inputs in dark mode, brightening the border for hover and editing feels right. Is one rule worth having, or is it component-dependent? |
| Reference model | Leaning towards the **overlay model as the most versatile**, not sure yet. Wants to add **gradients and neon-like light effects** later and asks which model suits that best |
| Touch | **Pressed only.** Hover styles behind `@media (hover: hover)` |
| Size of the rework | **Decide after seeing options** with counts and screenshots |

Not picked: "too subtle" and "checked / selected hover looks wrong". So visibility of the 8 / 12 % layer isn't the complaint.

## First thoughts (to test in the plan, not decisions)

**On contrast direction.** The current model already follows one rule, it just isn't written down as one: *hover moves the changing part towards the content colour.*
- State layer: the fill is tinted with the label's `Graphic/*` colour. A teal button with a black label gets darker; a dark button with a light label gets lighter.
- Border model: `Border/Input` → `Border/Strong` moves the border towards the text colour. In dark mode that's brighter, in light mode darker.

So "brighter or darker" isn't the rule; "towards the content colour" is, and it gives the right direction in both themes. The side effect is that a filled control's label contrast drops slightly on hover (8 % of the way), while a border's contrast against the page rises. That asymmetry is probably fine, and it's worth measuring on the Brand button in both themes.

That suggests a candidate for "fewer mechanisms": **one rule, two targets** (fill or border), both expressed as "mix N % of the content colour into the part that changes". In code that's one `color-mix()` recipe; in Figma the border version could stay a token swap.

**On gradients and neon.**
- An overlay composes over anything: a gradient fill, an image, a glow. A token-per-hover-colour model needs a second gradient for every gradient.
- A neon glow is an additive effect (`box-shadow` or `filter`) around the control, independent of how the fill changes. It can sit on top of either model, as an extra hover or focus-adjacent signal, without replacing it.
- So the overlay model is the one that doesn't block either idea.

## To inspect before writing the plan

- Per component: Hover / Pressed variant counts, `State layer` nodes, which mechanism each uses.
- Uses of `Surface/Strong`, `Surface/Raised` and `Surface/SelectedHover` as hover values.
- The stale Tabs "Selected" row in Conventions §4 (`Surface/Selected` no longer exists).
- Label contrast at rest, hover and pressed for each tone, Light and Dark.

## Options to work out

1. Keep the model, write the single rule down, fix the loose ends.
2. One overlay everywhere, inputs and checked controls included.
3. One rule, two targets (above).
4. Any of these, with Hover / Pressed variants removed from Figma and specified once in Conventions.
