# Figma Plugin API pitfalls

Things that went wrong when editing the EDS libraries through the Figma Plugin API (the Figma MCP's `use_figma`), and what works instead. This file is their one home: agents in chat sessions read it through its GitHub link, so add a pitfall here (in a PR) the session you learn it. Rules about what the components should be live in [`conventions.md`](conventions.md); this file is only about how to edit them safely.

## Scripts

- **A script that throws is rolled back as a whole**, including the edits made before the error. Keep fixes and fragile reads in separate calls, and read back after writing. The rollback is also a safe dry run: do the edit, read the result, then `throw` with the result in the message.
- **A call that times out leaves the state unknown.** Read the canvas before retrying: the edit may or may not have applied. Keep calls small enough to finish (a few hundred icons, one page of components).
- `figma.saveVersionHistoryAsync` isn't supported through the MCP. Name a version by hand before a large library edit, or rely on autosave history.
- **Pages:** `getInstancesAsync` and `findAll` only see **loaded** pages. `page.loadAsync()` loads a page without switching to it; switch the current page (`setCurrentPageAsync`) at most once per call.
- New nodes (review frames, test instances) are created on the **current page**, not next to the component. Switch to the target page first, put them off to the side, and delete them in the same script.
- **Timeouts:** a deep `findAll` over frames with big instances can time out. Use `findAllWithCriteria` or known paths.
- `figma.createAutoLayout()` frames get a white fill by default: clear `fills` unless you want it.

## Components and variants

- Cloning a variant drops its layers' `componentPropertyReferences` (text, boolean, instance-swap links). After cloning, copy the references from the source variant matched by **type + name** (never by index: a `Label` frame and its `Label` text share a name and shift the order) and verify against the source.
- Cloning a **whole component set** keeps every property link and gives new keys: the fastest way to start a sibling component (TextArea, SearchInput… were cloned from TextField).
- **Cloning a variant turns its SLOT back into a FRAME.** Re-bind it on the clone: `frame.componentPropertyReferences = { slotContentId: key }` (it becomes a SLOT again).
- Cloning a frame that contains a component set clones the set too (a new duplicate set); remove it from the clone straight away.
- A component boolean can only show or hide a layer, not change a stroke width or side. For toggleable borders, use thin layers (e.g. `Divider`) linked to the boolean.
- The **default variant** is the top-left one on the canvas, not the first child. Re-grid a set after cloning or reordering so the default lands top-left.
- Variant option order can't be changed through the API (reordering layers or renaming values keeps the old order). Drag the options in the Properties panel by hand.
- Moving a variant out of its set keeps its component key, so instances stay linked.
- **Component sets inside auto layout** can get `layoutSizingHorizontal = FILL` and clip their variants. Set FIXED, then resize the set to its children's bounds.
- When converting a component in place, check its old height first: a component that grows (e.g. 24 → 40 px rows) resizes every instance and every parent that hugs it.
- **Before converting a heavily used set in place, record every live instance's state** (variant, text properties, booleans, width) in shared plugin data (`setSharedPluginData`; `setPluginData` isn't available), restructure, then re-apply. This is how Notification's 178 instances moved to a new variant model with 0 failures.
- **Private sets** (`.` names) can't be imported by key. Clone one out of a public component's instance.
- Some private subcomponents (e.g. `.Header.NavigationMenu.NavigationItem`, `.Header.LanguageSelector`, `.Menu item/XS/*`, `.Table.Column/Dark/*`, `.Menu heading/Default/Enabled`) are orphaned: their definitions no longer exist on any page. Their instances can only be changed as overrides, or swapped to a live component.
- **Slots:** `set.addComponentProperty(name, 'SLOT', '', { preferredValues, description })`, then link a direct child frame with `componentPropertyReferences = { slotContentId }`. In instances, find the slot with `findAllWithCriteria({ types: ['SLOT'] })` and remove / append children (re-find appended nodes through `slot.children`).
- Inside an instance's slot, `node.parent.children` returns different JS objects from the ones you hold, so `indexOf` gives −1. Compare by `id`, or read the slot by ID and work by position.
- **Replacing a main component's slot contents wipes instance overrides** on those slot layers (labels, selection). Before touching a main's default slot children, record each live instance's slot content and rebuild it afterwards.

## Instances and overrides

- **An instance can report no child layers while it's fine** (its layers aren't loaded yet). Judge by size against the main component, not by `children.length`. After restructuring a component, look for instances whose **size** is off (an old size override can squeeze them).
- **Hidden instances have no child layers until shown.** To edit layers inside a hidden slot, set it visible, edit, then restore `visible`. Read a hidden child's state from `componentProperties`. Verify on the component, not only on test instances (they can mask the problem).
- **Overrides can only be dropped all at once.** `removeOverrides()` / `resetOverrides()` drops every direct override on an instance; there is no per-field reset. Setting a field back to the main component's value still counts as an override. To remove one override: record the others (name, size and its bindings, explicit modes, paints, bindings on sublayers), drop all, re-apply, and compare the **result** (sizes, bindings, paints, modes), not the `overrides` list: some listed overrides (an explicit mode, a re-bound size) don't read back as overrides after re-applying, with the same result.
- Swapping an instance invalidates handles to its old nested layers. Collect top-level instances first and swap those only.
- When swapping instances, skip nested instances that only inherit from an editable local definition (fix the definition instead). Swap nested ones whose definition is remote or orphaned, as overrides.
- **Redundant swaps.** Setting an INSTANCE_SWAP property to the value it already has can wipe the instance's other children and drop overrides. Compare first and skip no-op swaps.
- Switching an instance to a variant whose nested instance is a different node (e.g. the TextField Message at M vs L) drops that nested instance's overrides, and switching back doesn't restore them. Read the override first and reapply it.
- After `swapComponent`, don't set vertical sizing to Hug on a height-bound component: it overrides the `Component/Height` binding and the instance collapses to its content.
- A nested instance's `layoutPositioning` can't be overridden ("stack-positioning"); `swapComponent` keeps the existing positioning, so don't set it after a swap.
- **Instance names** are the component set's name, not the variant's. Read the variant from `componentProperties` or the main component.
- **Text property on a nested instance:** `setProperties` on a nested instance's TEXT property may not apply; write `characters` on the text layer instead.
- **Nested rebinds:** rebinding icon paths by hand inside a doubly nested instance (instance → IconButton → Icon) can render the fallback colour. `resetOverrides()` followed by a plain swap fixes it.
- After a library publish, a consuming file can keep pointing at an older copy of a component until the update is accepted there. `importComponentByKeyAsync` always returns the latest published version, so it's the safe swap target. Instances whose old key no longer exists in the library (e.g. pre-rename icons) need an explicit swap to the current component.

## Icons

- **A colour override on an icon instance is matched to the swapped-in icon by layer order.** So every icon in EDS Icons is one vector layer, and the icons that mix outlines and filled parts are two: the outline layer first, then the filled one (#33). A new icon must follow that, or after a swap its extra layers keep their own colour. Default icons with several paths are fine for the same reason.
- **Components colour an icon slot on its strokes only, never with a fill override.** A fill closes and paints every **open** path (`check`, chevrons, arrows), even when the path's regions have empty fills. So a filled icon, or the filled layer of a mixed icon, keeps its own colour after a swap: recolour it by hand on that instance.
- **Merging an icon's layers in place:** concatenate each layer's `vectorNetwork` into the first layer (vertices through the inverse of the first layer's `relativeTransform` times the layer's own, tangents through the linear part, segment and region indices shifted), `setVectorNetworkAsync`, then delete the other layers. The first layer keeps its node ID, so existing overrides keep their target. For filled layers, drop the regions' own `fills`: a region fill beats the layer fill, so a fill set on the instance would do nothing. Check each icon's render bounds before and after.
- Bind every vector in an icon instance, not only the ones with a visible stroke.
- Check small icons at 4× before "fixing" them.

## Variables and modes

- **Black-placeholder paints.** `setBoundVariableForPaint` with a black base colour can render black for overrides inside instances, although the binding reads back correctly. Pass the variable's resolved value (`variable.resolveForConsumer(node).value`) as the base colour.
- Assigning a variable-bound paint resets its opacity to 1. To get a tint (e.g. 8 %), assign the paint, then copy `fills`, set `opacity`, and assign again.
- **Gradient stops bound to colour variables become opaque** (the variable's alpha wins). For a tokenised fade, put a token-filled rectangle under an alpha-gradient mask (`isMask`, `maskType='ALPHA'`).
- The same library variable or collection can be imported under several local IDs in one file. Compare bindings by variable **key** and match explicit modes by collection key, not by ID.
- Rebinding at scale: walk every node in every context (top level, local instances, remote-instance sublayers as overrides, mixed-fill text via `setRangeFills`, effects, explicit modes) and match old variables by key. Rewriting an instance's paint regenerates its sublayers and makes node handles from an earlier `findAll` stale (writes silently no-op). Loop the pass until a round fixes 0, then verify in a separate read-only call.
- Renaming a variable keeps its ID, so every binding survives a rename. Update its code syntax in the same pass.
- Binding an **instance's** width / height to a Size token resolves in the instance's own explicit Size mode (an IconButton S makes `Component/Height` its S value), not the parent's. Use fixed sizes or the parent mode.
- A frame or component with a **locked aspect ratio** can't keep both width and height bound to variables: binding one silently drops the other. Unlock it first (`unlockAspectRatio()`), then bind both.
- A library variable you need for a test (not bound anywhere in the file yet) can be imported through `figma.teamLibrary.getAvailableLibraryVariableCollectionsAsync()` → `getVariablesInLibraryCollectionAsync` → `importVariableByKeyAsync`.

## Text

- **Text bound to a component text property shares its formatting across variants.** Writing a text style, underline or range formatting to one bound label pushes it to every label bound to that property. Re-linking (`componentPropertyReferences = { characters }`) resets range-level formatting. To give variants different styles: unlink them, set each style, reset the property default to plain text, then re-link. Put formatting that must survive (a link underline, a strikethrough) in the text style itself (`UI/S|M Medium Underline`, `Body/S Regular Strikethrough`).
- A text layer with a text style reports the style's variable bindings (`fontFamily`, `fontSize`) in its own `boundVariables`. That isn't a direct override; don't strip or "fix" it.
- Text layers can't take min/max-height bindings. To cap a text layer's height, wrap it in an auto-layout frame and bind the wrapper. If the text carried a boolean visibility link, move that link to the wrapper.
- **One-line truncation:** set `layoutSizingHorizontal='FILL'`, then `textAutoResize='HEIGHT'`, then `textTruncation='ENDING'`, then `maxLines=1`, in that order. Setting truncation on an auto-width text flips it to a fixed `TRUNCATE` box. A text with `layoutAlign='STRETCH'` refuses `WIDTH_AND_HEIGHT` until it's set to `INHERIT`.
- A text layer whose name was never set follows its text: changing a text property's default can rename the layer (e.g. `Placeholder` → "Search"). Set layer names explicitly after changing defaults.

## Layout

- Sizing set on a **hidden** auto-layout child (e.g. Fill) doesn't stick. Show it, set the sizing, hide it again. A hidden layer reports `layoutSizingHorizontal: FIXED` in the main component even after setting Fill; instances that show it do fill (check `layoutGrow` or test on an instance).
- Moving hidden layers between frames can turn them absolute: check `layoutPositioning`.
- **Part of a border that must keep its length** (the Secondary button's corners): a vector with stretch constraints scales its path with the parent, and a dash pattern is refitted to the path, so neither holds. A boolean `subtract` does: the border rectangle minus bars whose constraints pin them to the edges. The stroke tokens bind on the boolean and on the rectangle inside it. Put the boolean in a plain frame that is absolute and stretched: directly in an auto-layout parent it follows a manual resize, but not a hug width that changes with the label. Test with a new label, not only by resizing.
- **Many variants:** cloning a finished boolean into the next variant is about ten times faster than building it again, and avoids timeouts.
- **A boolean made inside an auto-layout frame** is first placed in the flow, even when its children were absolute. Set `layoutPositioning = 'ABSOLUTE'`, then reset `x` / `y` to 0.
- A wrapper set to FILL inside a parent that hugs (e.g. a tab in a Hug-width set) collapses and truncates its text. Wrappers around labels should hug; let the parent's alignment center them.
- A frame moved out of a horizontal wrapper can keep **Fill** height; in a hugging vertical parent that pins the parent at its old height. Set moved children to Hug.
- **Stale transforms:** an absolute rectangle added before an auto-layout height settles can keep a stale transform: `x` / `y` read 0 but it renders offset. Reset `relativeTransform`.

## Descriptions

- Component descriptions are stored as rich text: `<`, `>` and quotes get HTML-escaped, and again on every rewrite (`&amp;lt;`). Unescape what you read before writing it back, and write code notes without angle brackets.
- A straight apostrophe written through `node.description` is stored as `&#39;`: use the typographic ’, and read the description back after writing.

## Screenshots

- Screenshots render without the page's colour mode, and a whole component set can render with mixed modes (transparent variants vanish, light text looks missing). Review through instances in a frame with an explicit Color mode before calling anything a regression.
