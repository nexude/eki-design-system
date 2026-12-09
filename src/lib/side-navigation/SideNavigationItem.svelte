<script lang="ts">
  // EDS SideNavigation row (code SideNavigation plan C4–C7): a link (href)
  // or a button (onclick). current = the indicator bar, SemiBold and
  // aria-current="page". An action is a sibling button, never inside the
  // link. A long label is one line with an ellipsis and a tooltip.
  import { onDestroy } from 'svelte';
  import Icon from '../icon/Icon.svelte';
  import IconButton from '../button/IconButton.svelte';
  import { TooltipController, mergeHandlers } from '../tooltip/controller.svelte.js';
  import TooltipBubble from '../tooltip/TooltipBubble.svelte';
  import { getSideNavigation } from './context.js';
  import type { SideNavigationItemProps } from './types.js';

  // ...rest passes other attributes and events (oncontextmenu, onauxclick,
  // onkeydown, data-*) through to the row, chained with the tooltip's own
  // handlers. Svelte warns that a custom element couldn't list those
  // props; EDS never builds custom elements.
  // svelte-ignore custom_element_props_identifier
  let {
    label,
    href,
    onclick,
    current = false,
    icon,
    start,
    value,
    action,
    disabled = false,
    class: className = '',
    ...rest
  }: SideNavigationItemProps = $props();

  const nav = getSideNavigation();
  const actionSize = $derived(nav?.size === 'l' ? 'm' : 's');

  const uid = $props.id();
  const tip = new TooltipController(`${uid}-tip`, {
    text: () => label,
    overflow: () => true,
    measure: (row) => row.querySelector('.eds-side-nav__label')
  });
  onDestroy(() => tip.destroy());
  const rowProps = $derived(mergeHandlers(rest, tip.containerProps));

  function click(event: MouseEvent) {
    if (disabled) {
      event.preventDefault();
      return;
    }
    onclick?.(event);
  }
</script>

{#snippet content()}
  {#if start}<span class="eds-side-nav__start">{@render start()}</span>
  {:else if icon}<Icon {icon} />{/if}
  <span class="eds-side-nav__label" data-label={label}>{label}</span>
  {#if value !== undefined}<span class="eds-side-nav__value">{value}</span>{/if}
{/snippet}

<li
  class="eds-side-nav__item"
  data-current={current ? '' : undefined}
  data-disabled={disabled ? '' : undefined}
  data-action={action ? '' : undefined}
>
  {#if href !== undefined}
    <!-- A disabled link has no href, so it isn't focusable -->
    <a
      {...rowProps}
      class={['eds-side-nav__row', className].filter(Boolean).join(' ')}
      href={disabled ? undefined : href}
      role={disabled ? 'link' : undefined}
      aria-disabled={disabled || undefined}
      aria-current={current ? 'page' : undefined}
      onclick={click}
    >
      {@render content()}
    </a>
  {:else}
    <button
      {...rowProps}
      type="button"
      class={['eds-side-nav__row', className].filter(Boolean).join(' ')}
      {disabled}
      aria-current={current ? 'page' : undefined}
      onclick={click}
    >
      {@render content()}
    </button>
  {/if}
  {#if action}
    <IconButton
      class="eds-side-nav__action"
      label={action.label}
      icon={action.icon}
      variant="tertiary"
      tone="neutral"
      size={actionSize}
      {disabled}
      onclick={action.onclick}
    />
  {/if}
  {#if tip.mounted}<TooltipBubble {tip} />{/if}
</li>
