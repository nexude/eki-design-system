<script lang="ts">
  // Private (not exported): one open menu, the list and its keyboard (code
  // Menu plan C1–C13). Menu.svelte mounts it while open; a submenu is this same component, one level deep.
  // It sits in the top layer (popover="manual", C4), opens beside its anchor,
  // flips and clamps to stay on screen (placeMenu), focuses its first enabled
  // item and runs the keyboard model from menu.ts. The look lives in menu.css.
  import { scrollbar } from '../scrollbar/scrollbar.js';
  import { onMount, tick } from 'svelte';
  import Button from '../button/Button.svelte';
  import Icon from '../icon/Icon.svelte';
  import check from '../icons/check.js';
  import chevronRight from '../icons/chevron-right.js';
  import minus from '../icons/minus.js';
  import loader from '../icons/loader-2.js';
  import Self from './MenuList.svelte';
  import { onDestroy } from 'svelte';
  import { TooltipController } from '../tooltip/controller.svelte.js';
  import TooltipBubble from '../tooltip/TooltipBubble.svelte';
  import {
    firstIndex,
    isFocusable,
    keyAction,
    lastIndex,
    nextIndex,
    placeMenu,
    submenuOf,
    checkState,
    toggleCheckbox,
    typeahead,
    type Placement,
    type Point
  } from './menu.js';
  import type { MenuCloseReason, MenuEntry, MenuLabelCase, MenuSize, MenuStatus } from './types.js';

  let {
    id,
    rootId,
    items,
    label,
    anchor,
    placement = 'bottom-start',
    size,
    labelCase,
    initial = 'first',
    status,
    statusMessage,
    onretry,
    onclose,
    onback,
    nested = false
  }: {
    id?: string;
    /** Shared by the menu and its submenus, so a click in either isn't "outside" */
    rootId: string;
    items: MenuEntry[];
    label: string;
    anchor: HTMLElement | Point;
    placement?: Placement;
    size: MenuSize;
    labelCase: MenuLabelCase;
    initial?: 'first' | 'last';
    status?: MenuStatus;
    statusMessage?: string;
    onretry?: () => void;
    onclose: (reason: MenuCloseReason) => void;
    /** Submenus only: ← goes back to the parent item */
    onback?: () => void;
    nested?: boolean;
  } = $props();

  let menuEl = $state<HTMLElement>();
  let statusEl = $state<HTMLElement>();
  const itemEls: HTMLElement[] = $state([]);
  let pos = $state<{ x: number; y: number; maxHeight: number; above: boolean } | null>(null);
  let active = $state(-1);
  let openSub = $state<number | null>(null);

  // Single-select menus mark the current option; their items are radios
  const isSelect = $derived(
    items.some((e) => (e.kind ?? 'item') === 'item' && 'selected' in e && e.selected !== undefined)
  );
  // A root menu is at least as wide as its trigger (C7)
  const triggerWidth = $derived(
    !nested && anchor instanceof HTMLElement ? anchor.getBoundingClientRect().width : 0
  );
  const messages = { loading: 'Loading…', empty: 'No options', error: "Couldn't load options." };

  $effect(() => {
    if (size === 's' && items.some((e) => e.kind === 'checkbox'))
      console.warn(`EDS Menu "${label}": checkbox items are M and L only; S draws M's box.`);
  });

  function anchorRect() {
    if (!(anchor instanceof HTMLElement)) return anchor;
    const r = anchor.getBoundingClientRect();
    return { left: r.left, top: r.top, right: r.right, bottom: r.bottom };
  }

  function place() {
    if (!menuEl) return;
    const r = menuEl.getBoundingClientRect();
    let a = anchorRect();
    // A submenu's first item lines up with its parent item: shift it up by
    // its border and top padding
    if (nested && !('x' in a)) {
      const cs = getComputedStyle(menuEl);
      const offset = parseFloat(cs.borderTopWidth) + parseFloat(cs.paddingTop) || 0;
      a = { ...a, top: a.top - offset };
    }
    const p = placeMenu(
      a,
      { width: r.width, height: menuEl.scrollHeight + (r.height - menuEl.clientHeight) },
      { width: window.innerWidth, height: window.innerHeight },
      placement
    );
    pos = { ...p, above: p.y < ('y' in a ? a.y : a.top) };
  }

  function focusAt(i: number) {
    if (i < 0) return;
    active = i;
    itemEls[i]?.focus();
  }

  onMount(() => {
    // Remember where focus was so closing hands it back to the trigger
    const returnTo =
      anchor instanceof HTMLElement ? anchor : (document.activeElement as HTMLElement | null);
    // The top layer: no z-index, no clipping by a scrolling parent (C4)
    if (menuEl && typeof menuEl.showPopover === 'function') menuEl.showPopover();
    tick().then(async () => {
      place();
      // Hidden until placed, and a hidden element can't take focus
      await tick();
      if (status)
        return (
          status === 'error' && onretry ? statusEl?.querySelector('button') : menuEl
        )?.focus();
      // A single select opens on its current option
      const current = items.findIndex(
        (e) => (e.kind ?? 'item') === 'item' && 'selected' in e && e.selected
      );
      if (current >= 0 && isFocusable(items[current])) focusAt(current);
      else focusAt(initial === 'last' ? lastIndex(items) : firstIndex(items));
    });

    if (nested) return;
    // Close on a press outside the menu and its submenus, on page scroll and
    // on resize, like a native menu (C4, C5). The trigger toggles itself.
    const inTree = (t: EventTarget | null) =>
      t instanceof Element && !!t.closest(`[data-eds-menu="${rootId}"]`);
    const onPointerDown = (e: PointerEvent) => {
      if (inTree(e.target)) return;
      if (anchor instanceof HTMLElement && anchor.contains(e.target as Node)) return;
      onclose('dismiss');
    };
    const onScroll = (e: Event) => {
      if (!inTree(e.target)) onclose('dismiss');
    };
    const onResize = () => onclose('dismiss');
    document.addEventListener('pointerdown', onPointerDown, true);
    window.addEventListener('scroll', onScroll, true);
    window.addEventListener('resize', onResize);
    return () => {
      document.removeEventListener('pointerdown', onPointerDown, true);
      window.removeEventListener('scroll', onScroll, true);
      window.removeEventListener('resize', onResize);
      // Only pull focus back if it was still in the menu (a pick that
      // navigates or focuses something else keeps its focus)
      const focus = document.activeElement;
      if (!focus || focus === document.body || inTree(focus)) returnTo?.focus();
    };
  });

  function activate(i: number) {
    const entry = items[i];
    if (!isFocusable(entry)) return;
    if (entry.kind === 'checkbox') {
      toggleCheckbox(items, i);
      return;
    }
    if (submenuOf(entry)) {
      openSub = i;
      return;
    }
    if (entry.href) {
      // Let the link do its thing (navigate or download), then close
      itemEls[i]?.click();
      return;
    }
    entry.onselect?.();
    onclose('select');
  }

  function onKeydown(e: KeyboardEvent) {
    const action = keyAction(e.key, items[active], nested);
    if (action === null) {
      if (e.key.length === 1 && !e.ctrlKey && !e.metaKey && !e.altKey) {
        const i = typeahead(items, active, e.key);
        if (i >= 0) {
          e.preventDefault();
          focusAt(i);
        }
      }
      return;
    }
    // A Retry button keeps its own Enter and Space
    if (status && action === 'activate') return;
    // Tab leaves the menu the normal way; everything else is ours
    if (e.key !== 'Tab') e.preventDefault();
    e.stopPropagation();
    switch (action) {
      case 'next':
        return focusAt(nextIndex(items, active, 1));
      case 'prev':
        return focusAt(nextIndex(items, active, -1));
      case 'first':
        return focusAt(firstIndex(items));
      case 'last':
        return focusAt(lastIndex(items));
      case 'activate':
        return activate(active);
      case 'open-sub':
        openSub = active;
        return;
      case 'close-sub':
        return onback?.();
      case 'close':
        return onclose('dismiss');
    }
  }

  function onHover(i: number) {
    if (!isFocusable(items[i])) return;
    focusAt(i);
    // Hovering a submenu item opens it; any other item closes it
    openSub = submenuOf(items[i]) ? i : null;
  }

  function onItemClick(e: MouseEvent, i: number) {
    const entry = items[i];
    if (!isFocusable(entry)) {
      e.preventDefault();
      return;
    }
    if (entry.kind !== 'checkbox' && entry.href) {
      // The browser follows the link; just close behind it
      entry.onselect?.();
      onclose('select');
      return;
    }
    activate(i);
  }

  function backFromSub() {
    const i = openSub;
    openSub = null;
    if (i !== null) focusAt(i);
  }

  const caseOf = (entry: { labelCase?: MenuLabelCase }) =>
    (entry.labelCase ?? labelCase) === 'asTyped' ? 'as-typed' : undefined;

  // A cut-off item label shows in full in a tooltip (code Tooltip plan C9, Q4)
  const labelOf = (a: HTMLElement) => a.querySelector('.eds-menu__label');
  const uid = $props.id();
  const tip = new TooltipController(`${uid}-tip`, {
    text: (a) => (a ? (labelOf(a)?.textContent ?? '') : ''),
    overflow: () => true,
    measure: labelOf
  });
  onDestroy(() => tip.destroy());
</script>

<div
  bind:this={menuEl}
  {id}
  class="eds-menu eds-scroll"
  use:scrollbar
  data-size={size}
  data-eds-menu={rootId}
  data-placed={pos ? '' : undefined}
  data-side={pos?.above ? 'top' : 'bottom'}
  popover="manual"
  role="menu"
  tabindex="-1"
  aria-label={label}
  aria-busy={status === 'loading' || undefined}
  style:left={pos ? `${pos.x}px` : '0'}
  style:top={pos ? `${pos.y}px` : '0'}
  style:max-height={pos ? `${pos.maxHeight}px` : undefined}
  style:--eds-menu-trigger-width={triggerWidth ? `${triggerWidth}px` : undefined}
  onkeydown={onKeydown}
>
  {#if status}
    <div class="eds-menu__status" data-status={status} role="status" bind:this={statusEl}>
      <span class="eds-menu__message">
        {#if status === 'loading'}<Icon icon={loader} />{/if}
        {statusMessage ?? messages[status]}
      </span>
      {#if status === 'error' && onretry}
        <Button label="Retry" variant="tertiary" tone="neutral" size="m" onclick={onretry} />
      {/if}
    </div>
  {:else}
    {#each items as entry, i (i)}
      {#if entry.kind === 'heading'}
        <div class="eds-menu__heading" role="presentation">{entry.label}</div>
      {:else if entry.kind === 'divider'}
        <div class="eds-menu__divider" role="separator"></div>
      {:else if entry.kind === 'spacer'}
        <div class="eds-menu__spacer" role="separator"></div>
      {:else if entry.kind === 'checkbox'}
        {@const state = checkState(items, i)}
        <button
          bind:this={itemEls[i]}
          type="button"
          class="eds-menu__item"
          role="menuitemcheckbox"
          aria-checked={state === 'mixed' ? 'mixed' : state}
          aria-disabled={entry.disabled || undefined}
          data-case={caseOf(entry)}
          tabindex={i === active ? 0 : -1}
          onmouseenter={() => onHover(i)}
          onclick={(e) => onItemClick(e, i)}
          {...tip.containerProps}
        >
          {#if entry.level === 2}<span class="eds-menu__indent"></span>{/if}
          <span class="eds-menu__box" data-checked={state ? '' : undefined}>
            {#if state === 'mixed'}<Icon icon={minus} size="m" />
            {:else if state}<Icon icon={check} size="m" />{/if}
          </span>
          <span class="eds-menu__text"><span class="eds-menu__label">{entry.label}</span></span>
        </button>
      {:else}
        {#snippet body()}
          {#if entry.start}
            <span class="eds-menu__start">{@render entry.start()}</span>
          {:else if entry.icon}
            <Icon icon={entry.icon} />
          {/if}
          <span class="eds-menu__text">
            <span class="eds-menu__label">{entry.label}</span>
            {#if entry.shortcut && !entry.submenu?.length}
              <span class="eds-menu__shortcut">{entry.shortcut}</span>
            {/if}
          </span>
          {#if entry.selected}
            <span class="eds-menu__mark"><Icon icon={check} /></span>
          {/if}
          {#if entry.submenu?.length}
            <span class="eds-menu__mark" data-submenu><Icon icon={chevronRight} /></span>
          {/if}
        {/snippet}
        {#if entry.href && !entry.disabled}
          <a
            bind:this={itemEls[i]}
            class="eds-menu__item"
            role="menuitem"
            href={entry.href}
            download={entry.download || undefined}
            data-tone={entry.tone === 'danger' ? 'danger' : undefined}
            data-case={caseOf(entry)}
            tabindex={i === active ? 0 : -1}
            onmouseenter={() => onHover(i)}
            onclick={(e) => onItemClick(e, i)}
            {...tip.containerProps}>{@render body()}</a
          >
        {:else}
          <button
            bind:this={itemEls[i]}
            type="button"
            class="eds-menu__item"
            role={isSelect ? 'menuitemradio' : 'menuitem'}
            aria-checked={isSelect ? !!entry.selected : undefined}
            aria-haspopup={entry.submenu?.length ? 'menu' : undefined}
            aria-expanded={entry.submenu?.length ? openSub === i : undefined}
            aria-disabled={entry.disabled || undefined}
            data-tone={entry.tone === 'danger' ? 'danger' : undefined}
            data-case={caseOf(entry)}
            tabindex={i === active ? 0 : -1}
            onmouseenter={() => onHover(i)}
            onclick={(e) => onItemClick(e, i)}
            {...tip.containerProps}
          >
            {@render body()}
          </button>
        {/if}
      {/if}
    {/each}
  {/if}
</div>

{#if openSub !== null && itemEls[openSub]}
  {@const parent = items[openSub]}
  {@const submenu = submenuOf(parent)}
  {#if submenu && 'label' in parent}
    <Self
      {rootId}
      items={submenu}
      label={parent.label}
      anchor={itemEls[openSub]}
      placement="right-start"
      {size}
      {labelCase}
      {onclose}
      onback={backFromSub}
      nested
    />
  {/if}
{/if}
{#if tip.mounted}<TooltipBubble {tip} />{/if}
