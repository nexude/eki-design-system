<script lang="ts">
  // EDS Menu (code Menu plan): actions, single and multi select, one submenu
  // level, and context menus. Data-driven (C3): `items` is the list; the
  // `trigger` snippet renders the button and spreads the props it's given,
  // or `at` opens it at a point. No library (D2 reversed): the behaviour is
  // Second Brain's tested Menu, in menu.ts and MenuList.svelte. The look
  // lives in menu.css (D1).
  import '../styles/icon.css';
  import '../styles/menu.css';
  import '../styles/scrollbar.css';
  import MenuList from './MenuList.svelte';
  import type { MenuCloseReason, MenuProps, MenuTriggerProps } from './types.js';

  let {
    items,
    label,
    size = 'm',
    labelCase = 'uppercase',
    open = $bindable(false),
    trigger,
    at,
    placement = 'bottom-start',
    status,
    statusMessage,
    onretry,
    onclose
  }: MenuProps = $props();

  const id = $props.id();
  const menuId = `${id}-menu`;
  let triggerEl = $state<HTMLElement>();
  // ↑ on the trigger opens on the last item
  let initial = $state<'first' | 'last'>('first');

  const triggerProps: MenuTriggerProps = $derived({
    'aria-haspopup': 'menu',
    'aria-expanded': open,
    'aria-controls': open ? menuId : undefined,
    onclick: (event: MouseEvent) => {
      triggerEl = event.currentTarget as HTMLElement;
      initial = 'first';
      open = !open;
    },
    onkeydown: (event: KeyboardEvent) => {
      if (event.key !== 'ArrowDown' && event.key !== 'ArrowUp') return;
      event.preventDefault();
      triggerEl = event.currentTarget as HTMLElement;
      initial = event.key === 'ArrowUp' ? 'last' : 'first';
      open = true;
    }
  });

  const anchor = $derived(at ?? triggerEl);

  function close(reason: MenuCloseReason) {
    open = false;
    onclose?.(reason);
  }
</script>

{#if trigger}{@render trigger(triggerProps)}{/if}
{#if open && anchor}
  <MenuList
    id={menuId}
    rootId={id}
    {items}
    {label}
    {anchor}
    {placement}
    {size}
    {labelCase}
    {initial}
    {status}
    {statusMessage}
    {onretry}
    onclose={close}
  />
{/if}
