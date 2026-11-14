# Size XL removal v1

**Status:** Done on my side (steps 1–4, 2026-11-11). Left for Eki: publish Foundations and Components.
**Handover:** `docs/plans/code-prd-handover.md` §4 E ("ask before removing the XL mode; check first which components use it").

---

## 1. What uses XL (inspected 2026-11-11, read-only)

| Where | What | Count |
|---|---|---|
| EDS Foundations, `Size` collection | The **XL mode** (modes M / S / L / XL): Height 80, Padding-X 24, Padding-Y 16, Gap 16, Radius 0, Icon/Size 32, Icon/Stroke 2, Stroke 2, Stroke-Selected 4, Focus 2 / 2 | 11 values |
| EDS Foundations | Nodes set to XL | 0 |
| EDS Components, main components | **2** `stack-2` icons inside `.Documentation subheading` (Documentation page), set to XL | 2 |
| EDS Components, instances | The same 2 icons repeated in every `.Documentation subheading` instance on 40 pages | 252 (follow the 2 above) |
| EDS Components, component variants | No v1 component has a `Size=XL` variant | 0 |
| UI Specs | Instances set to XL | 0 |

**Not the Size mode, left alone:** some legacy and graphic components have their own `XL` variant value, unrelated to the Size collection: Step-by-step (`Size` XL, 3 variants), `.Header.ActionBar` (`Size` XL, 1), the 3 Koro shapes and Placeholder image (graphic sizes), Stepper (`Breakpoint` XL…XS, the old breakpoint naming). They get handled in their own reworks.

## 2. Steps (each needs a "proceed")

| Step | What | Undo |
|---|---|---|
| 1 | Switch the 2 `stack-2` icons in `.Documentation subheading` from XL to **L**. L has the same icon values (32 px, 2 px stroke), so nothing moves; the 252 instances follow | Easy |
| 2 | Recount: 0 nodes on XL in Components, Foundations and UI Specs | – |
| 3 | **Delete the XL mode** from the Foundations `Size` collection. Its 11 values are lost | **Version history only** |
| 4 | Docs: Conventions §2 (`Size` S / M / L, code `"sm" \| "md" \| "lg"`), §5 (the Size token table, border widths "L / XL"), the skill (11 mentions), the Foundation docs page if it shows an XL column, the audit | Easy |
| 5 | You publish Foundations and Components | – |

## 3. Log

- **2026-11-11:** Eki: remove XL. Inspection above. A first scan reported 2 nodes because the imported Size collection shows up under two ID spellings (one with a `/12:1` suffix); counting by collection name and mode name gave the real 254.
- **2026-11-11:** Eki said "proceed". Step 1: the 2 `stack-2` icons (`960:19689`, `960:20485`) moved to L, still 32 × 32; 0 XL nodes left in Components. Step 3: XL mode deleted (Size is now M / S / L, default M, 11 variables). Step 4: XL column removed from the Size tables on the Foundation page (`17637:15904`) and the Conventions page (`17283:16556`); the Foundation section description, the Conventions Size row (`S / M / L`, `size = sm | md | lg`) and the border-model note updated; Conventions §2 / §5 and the skill updated.
- Fixed in passing: the Figma Conventions page's Breakpoint row still said `XL / L / M / S / XS`; now Phone / Tablet / Laptop / Wide, as in the repo. The skill's Breakpoint lines likewise.
- **Found, not changed:** both Size tables (Conventions page and `docs/conventions.md` §5, and the skill's table) list `Container/Padding-X / -Y` and `Container/Gap`, which aren't in the Size collection (it has 11 variables, none of them Container). Leftovers from the deleted container-token attempt.
