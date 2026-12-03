<script lang="ts">
  // EDS SideNavigation section (code SideNavigation plan C3, Q1): an
  // uppercase legend that names its list (not a heading), optionally the
  // toggle (a button with aria-expanded), an optional action, and the rows.
  // A closed list stays mounted.
  import Icon from '../icon/Icon.svelte';
  import IconButton from '../button/IconButton.svelte';
  import chevronDown from '../icons/chevron-down.js';
  import { getSideNavigation } from './context.js';
  import type { SideNavigationSectionProps } from './types.js';

  // svelte-ignore custom_element_props_identifier
  let {
    legend,
    icon,
    collapsible = false,
    open = $bindable(true),
    action,
    children,
    class: className = '',
    ...rest
  }: SideNavigationSectionProps = $props();

  const nav = getSideNavigation();
  const uid = $props.id();
  const legendId = `${uid}-legend`;
  const listId = `${uid}-list`;
  const isOpen = $derived(!collapsible || open);
  // The action IconButton: S in M rows, M in L rows
  const actionSize = $derived(nav?.size === 'l' ? 'm' : 's');
</script>

<div
  {...rest}
  class={['eds-side-nav__section', className].filter(Boolean).join(' ')}
  data-open={isOpen ? '' : undefined}
  data-action={action ? '' : undefined}
  data-collapsible={collapsible ? '' : undefined}
>
  {#snippet content()}
    {#if icon}<Icon {icon} />{/if}
    <span class="eds-side-nav__legend-text" id={legendId}>{legend}</span>
  {/snippet}
  {#if collapsible}
    <button
      type="button"
      class="eds-side-nav__legend"
      aria-expanded={open}
      aria-controls={listId}
      onclick={() => (open = !open)}
    >
      {@render content()}
      <span class="eds-side-nav__chevron"><Icon icon={chevronDown} /></span>
    </button>
  {:else}
    <div class="eds-side-nav__legend">{@render content()}</div>
  {/if}
  {#if action}
    <IconButton
      class="eds-side-nav__legend-action"
      label={action.label}
      icon={action.icon}
      variant="tertiary"
      tone="neutral"
      size={actionSize}
      onclick={action.onclick}
    />
  {/if}
  <ul class="eds-side-nav__list" id={listId} aria-labelledby={legendId} hidden={!isOpen}>
    {@render children?.()}
  </ul>
</div>
