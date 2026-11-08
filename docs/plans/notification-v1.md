# Notification v1: plan

**Status:** signed off 2026-11-08 (all as recommended: one Notification with Type; Emphasis Strong; accent b); steps 1–3 done, awaiting publish · **Scope:** `Notification` (`785:13972`) on the Notification page (EDS Components) · **Date:** 2026-11-08
**Question (Eki):** do inline notifications, banners and toasts need to be separate, or can they all be variants of one Notification?

## Current state (read 2026-11-08)

`Notification` is a single set with 20 variants: `Type` **Basic inline / Small inline / Large inline / Basic toast / Small toast** × `Status` **Info / Success / Alert / Error** × `Size` **Default / M**. `Size` is only M on Small inline, so it carries no real choice. Properties: `Title`, `Text`, `Dismissible`.

| Type | Look | Used by (178 live instances) |
|---|---|---|
| Small inline | one line: status icon + text + x, 40 tall, 8 px start stripe | **every input's status message** (TextField, TextArea, Select, NumberInput, DateInput, PhoneInput, PasswordInput: 12 each; FileInput 16; SelectionGroup 4); CookieConsent 4; Button page 1 |
| Basic inline | icon + bold title + text + x, 336 wide, 8 px start stripe | **Stepper** (15), Section card (1), docs |
| Large inline | the same, 900 wide, more padding | **Stepper** (10), **Header** as a site banner (3, Fill, not dismissible), Foundation, Tag page |
| Basic / Small toast | the inline look + an 8 px **top** stripe + `Persistent/ShadowL` | Header (2), docs |

**Problems**
- **Names:** Alert / Error instead of §2's Warning / Danger.
- **A fake axis:** `Size` Default / M, plus three "types" that are really width and title-on / title-off.
- **Mixed text tokens:** raw `Font/UI` + `Text/Size/*` next to text styles.
- **Close button:** a bare `x` icon, not an IconButton, so it has no focus or hover.
- **Accent stripes:** 8 px. Inline has it on the start edge, toast on the top edge.
- **No actions:** there's no way to add an action ("Undo", "Retry", "View").
- **Banners:** a banner is faked with Large inline.

## Inline vs banner vs toast: one component or three?

**What actually differs**

| | Inline | Banner | Toast |
|---|---|---|---|
| Where | inside content, next to what it's about (a form, a card, a field) | top of a page or section, full width | floating, viewport corner, stacked |
| Lifetime | as long as the condition holds | persistent until resolved or dismissed | transient: auto-hides (info, success), stays for warning / danger |
| Visual | status surface, no elevation | status surface, full-bleed (no side frame) | status surface + shadow, fixed width |
| Interaction | optional dismiss / action | optional dismiss / action | dismiss, optional action ("Undo"), hover pauses the timer |
| Code concerns | a plain element | a plain element; an urgent one gets `role="alert"` | a viewport region, queue, timer, focus (F6 in Astryx), announcements, swipe |

**Astryx** splits them in code: `Banner` (persistent page / section status), `Toast` + `useToast()` (a stack at a viewport corner, `info` / `error`, auto-hide 5 s for info, persistent for error), and `FieldStatus` for field messages. They share the status-surface tokens.

**Recommendation: one `Notification` in Figma, with `Type` = Inline / Banner / Toast. Separate in code** (`InlineNotification` / `Banner` / `Toast` + `useToast`), sharing a status-surface style.
- **For designers** it's one thing to find, and the anatomy (icon › title + text › action › dismiss), statuses and tokens are identical. Splitting into three Figma components would triple the maintenance for what's mostly a width and a shadow.
- **In code** the behaviour is genuinely different (timers, queues, focus, live regions, positioning), so three components with one shared look is right. Same split as Tabs: Figma shows the look, code owns the behaviour.
- **The field status message stays a Notification** (`Type=Inline`, title off, no dismiss), as Conventions §6 already says. It's ~140 instances inside the inputs; a separate `.Field/Status` part would mean swapping all of them for no visual gain.

## Decisions needed

| # | Question | Recommendation | Why |
|---|---|---|---|
| N1 | One component or three | **One `Notification`, `Type` Inline / Banner / Toast** (Figma); three in code. | See above. |
| N2 | Convert or rebuild | **Convert in place** (keys kept). Map the old variants: Small / Basic inline → Inline (Small = `Show title` off), Large inline → Banner (Header uses it that way; Stepper's 10 get checked), Basic / Small toast → Toast. | 178 instances in 15 components; the text nodes keep their overrides. |
| N3 | Status | `Status` **Info / Success / Warning / Danger** (Alert → Warning, Error → Danger). Fixed icons: `info-circle`, `circle-check`, `alert-triangle`, `alert-octagon` (the same set as Tag and FileInput). | §2 vocabulary. |
| N4 | Size | `Size` **M / L** on the Size collection (padding `Component/Padding-X`, gap `Component/Gap`, text `UI/S` / `UI/M`, title `Label/S` / `M` Bold or a heading style). Input messages follow the field's size. Width = Fill (Inline, Banner) or fixed 360 / 400 (Toast). | Replaces the fake Default / M axis and the Basic vs Large widths. |
| N5 | Emphasis | **`Emphasis` Subtle / Strong** (the audit's Astryx tiers). Subtle = `Surface/{Status}Subtle` + `Text/Primary` (today's look). Strong = solid `Surface/{Status}` + on-colour text, for critical banners and toasts. **Check:** white text on `Surface/Warning` (#ffa642) fails contrast, so Strong Warning needs dark text (`Text/OnStatus`, or `Text/Primary` on Warning). | Without Strong, an outage banner looks like a tip. |
| N6 | Accent | Options for the spike: (a) the current 8 px stripe, made consistent (start edge for all types); (b) **a 4 px start stripe on `Component/Stroke-Selected`** with no other frame; (c) a 1 px `Border/{Status}` frame and no stripe. Recommendation: **(b)**, with toasts adding Shadow M. | Lighter, uses an existing token, and one rule for all types. |
| N7 | Anatomy | `Icon` (status, `Icon/Size`, `Graphic/{Status}`) › `Content` (`Title` + `Text`) › `Action` (optional Button Tertiary, exposed) › `Dismiss` (**IconButton Tertiary**, `x`, label "Dismiss"). Properties `Show title`, `Title`, `Text`, `Show action`, `Show dismiss` (was `Dismissible`). Title and text wrap; the icon and dismiss stay top-aligned. | Real buttons get focus and states; actions cover Undo / Retry / View. |
| N8 | Banner specifics | Full width (Fill); the start stripe stays; can sit flush at the top of a page or section. **Dismiss off by default.** Strong for system-wide critical states. | Matches how Header uses it now. |
| N9 | Toast specifics | Fixed width, Shadow M (replacing `Persistent/ShadowL`), **dismiss always on**. Code: bottom-end stack (max 5), auto-hide 5 s for Info / Success, persistent for Warning / Danger, pause on hover / focus, never the only place an error is shown. | Astryx's toast contract, minus the parts that are code-only. |

**Variant count:** 3 types × 4 statuses × 2 sizes × 2 emphases = **48**. Sparse alternative: Strong only on Banner and Toast, giving 40.

## Out of scope
- Dialog / AlertDialog (its own audit item).
- Snackbar stacking visuals (code).
- `.Multiselect.Tags`.

## Steps (each needs a "proceed")
1. **Spike** in the Playground: accent options (a) / (b) / (c) × Inline / Banner / Toast × statuses, Subtle vs Strong, with and without title, action and dismiss; an input-message example; Light / Dark; Strong contrast check.
2. **Convert `Notification` in place** (variant mapping above; keep text nodes so overrides survive). Check the 15 host components (inputs, Stepper, Header, Card, CookieConsent) after.
3. **Verify + docs:** verifier, contrast, a host sweep; Notification page; Conventions (§6 field message name, new section); audit item 14; skill.
4. **Eki publishes.**

## Log
- **2026-11-08 · Inspection.** 20 variants, 178 live instances in 15 places (input messages ~140, Stepper 25, Header 7, CookieConsent 4, Card 1, docs). Astryx read: Banner (persistent, no status-derived live role, `role="alert"` only for urgent messages), Toast (`useToast`, `info` / `error`, auto-hide 5 s for info, F6, swipe, max 5 visible).
- **2026-11-08 · Signed off: all as recommended.**
- **2026-11-08 · Step 1 (spike)**, Playground page "Notification spike" (Light / Dark boards, built as frames, not components):
  - Accent options (a) 8 px start stripe, (b) 4 px start stripe (`Space/4`), (c) 1 px `Border/{Status}` frame. Each is shown on:
    - Inline × 4 statuses (title + text + dismiss);
    - a field message (Danger, one line, no title or dismiss);
    - a Banner (Warning + "Details" action, Fill 560);
    - a Toast (Success, one line, "Undo" + dismiss, 360, Shadow M).
  - A Strong row: Danger banner + Retry; Info / Success / Warning toasts.
  - **Anatomy used:**
    - `Icon` (filled status icon, `Icon/Size`, `Graphic/{Status}`; Info = Brand tokens, since there is no `Surface/InfoSubtle`) › `Content` (title `UI/S` / `M` **Bold**, text `UI/S` / `M` Regular, wrapping) › `Action` (Button Tertiary S) › `Dismiss` (IconButton Tertiary S, `x`).
    - Padding `Component/Padding-X`; `Space/12` top / bottom with a title, `Space/8` for one-liners; gap `Component/Gap`.
  - **Contrast:**

    | Pair | Light | Dark |
    |---|---|---|
    | Subtle: text | 16.6–17.8:1 | 12.3–16.5:1 |
    | Subtle: stripe / icon vs surface | 5.6–6.2:1 | 5.2–6.8:1 |
    | Strong: on-colour text, Brand / Success / Danger | 5.8–6.8:1 (white) | 7.9–9.1:1 (black) |
    | **Strong Warning, current tokens** | black 10.8:1 | **white 1.95:1, fails** |
    | **Action on Strong Danger (Tertiary Neutral)** | **black 3.6:1, fails** | |

  - **Findings:**
    - Strong Warning needs a constant dark foreground. Strong also needs **on-colour actions**: the action and dismiss buttons can't be Tertiary Neutral on a solid status fill.
    - Fix options: a `Text/OnWarning` + `Graphic/OnWarning` token pair (or `*/OnStatus`, as the audit's Phase 1 item suggests), plus Strong-specific button colours (`Text/Inverse` labels).
    - The resize-resets-hug pitfall again (frames stuck at 40 px tall); fixed.
- **2026-11-08 · Spike review (Eki):**
  - **Strong postponed to v2** (Subtle only, 24 variants).
  - **Accent = Eki's version of option C** (the Dark-board (c) row): **a 1 px `Border/{Status}` edge on one side per type**, on `Component/Stroke`, so 2 px at L.
    - Inline: start edge.
    - Banner: bottom edge.
    - Toast: top edge, plus Shadow M.
  - The Light (c) row with the full 1 px frame was my original; flagged to Eki in case the full frame was meant.
- **2026-11-08 · Step 2: `Notification` converted in place** (`785:13972`).
  - **Instances recorded first.** All 178 live instances (old type, status, title, text, dismiss, host, width) went into shared plugin data `eds.audit / notif-v1-instances` on the set.
  - **Nodes reused:**

    | Old variant | New variant |
    |---|---|
    | Small inline | Inline M |
    | Large inline | Inline L |
    | Basic toast | Toast M |
    | Basic inline | Banner M |
    | Small toast | Toast L |

    Banner L was cloned new. **24 variants:** `Type` Inline / Banner / Toast × `Status` Info / Success / Warning / Danger (Alert → Warning, Error → Danger) × `Size` M / L.
  - **Anatomy:**
    - Root: horizontal, top-aligned. Padding `Component/Padding-X` on the sides and `Space/8` / `Space/12` top and bottom; gap `Component/Gap`.
    - `Icon`: the filled status icon, `Icon/Size`, `Graphic/{Status}` (Info = Brand).
    - `Content`: `Title` (`UI/S` / `M` Bold, linked to `Show title`) + `Text` (`UI/S` / `M`), both wrapping.
    - `Action`: an exposed Button Tertiary S, hidden by default.
    - `Dismiss`: IconButton Tertiary S with `x`, label "Dismiss".
    - Surfaces `Surface/{Status}Subtle`. Width 400 / 640 (Inline, Banner; instances usually Fill) and 360 / 400 (Toast).
  - **Properties:** `Title`, `Text`, `Show title` (new, on), `Show action` (new, off), and `Dismissible` → **`Show dismiss`** (on; the docs say to turn it off on Banners).
  - **State re-applied to all 178 instances, 0 failures:**

    | Old | New | Count |
    |---|---|---|
    | Small inline | Inline M, no title | 115 |
    | Basic inline | Inline M | 22 |
    | Large inline | Inline L | 19 |
    | Large inline (Header page, non-dismissible) | Banner L | 5 |
    | Basic toast | Toast M | 12 |
    | Small toast | Toast M, no title | 5 |

    Titles, texts, dismiss and fixed widths were restored.
  - **Verified:**
    - Visual host sweep: TextField and FileInput messages; Stepper; Section card; CookieConsent; the Header page banner.
    - 0 raw or retired paints, no unstyled text, no raw effects (the old `Persistent/ShadowL` is gone).
- **2026-11-08 · Eki confirmed the accent** (Dark (c): a 1 px edge per type).
- **2026-11-08 · Step 3: verify + docs.**
  - **Contrast (Subtle, from the spike):**

    | Pair | Light | Dark |
    |---|---|---|
    | Text | 16.6–17.8:1 | 12.3–16.5:1 |
    | Status icon vs surface | 5.6–6.2:1 | 5.2–6.8:1 |

    - The 1 px edge is decorative: the status is carried by the icon and the text.
  - **Notification page rebuilt** from the template:
    - Component frame `17544:15868`: the set laid out as a grid, one row per Type and Size, statuses across.
    - Specifications `17544:17234`: Types (Inline, Banner with Details and no dismiss, Toast with Undo); Status; Options (title off, with action, no dismiss); field status message (TextField Danger / Success); Size.
    - Usage `17544:18108`: when to use each type; anatomy; options (Strong is v2); the code split, toast timing and the a11y rules.
    - The old Notification and Examples frames are deleted (docs only).
  - **Conventions:**
    - Repo: §6 field message wording ("Small inline" → Inline, title and dismiss off) and a new **§6f Notification**.
    - Figma Conventions page: two texts updated plus a new **6f · Notification** section.
  - **Audit and skill:** audit item 14 ticked off. Skill: Notification entry, the field-message wording, and the "record instances before converting" pitfall.
