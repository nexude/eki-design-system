<script lang="ts">
  // EDS Tag (code Tag plan). The look lives in tag.css (D1); this file picks
  // the element (T3), the selection semantics (T4) and the remove button (T12).
  import '../styles/icon.css';
  import '../styles/tag.css';
  import Icon from '../icon/Icon.svelte';
  import IconButton from '../button/IconButton.svelte';
  import x from '../icons/x.js';
  import { statusIcons } from './status.js';
  import type { HTMLAttributes } from 'svelte/elements';
  import type { TagProps } from './types.js';

  // ...rest passes other attributes through. Svelte warns that a custom
  // element couldn't list those props; EDS never builds custom elements.
  // svelte-ignore custom_element_props_identifier
  let {
    label,
    variant = 'informative',
    size = 's',
    status,
    startIcon,
    endIcon,
    isSelected = $bindable(false),
    disabled = false,
    href,
    onremove,
    class: className = '',
    onclick,
    ...rest
  }: TagProps = $props();

  // The static <span> takes the same pass-through attributes
  const spanRest = $derived(rest as HTMLAttributes<HTMLSpanElement>);
  const selectable = $derived(variant === 'selectable');
  const isLink = $derived(variant === 'link' || (selectable && href !== undefined));
  const statusIcon = $derived(
    variant === 'informative' && status ? statusIcons[status] : undefined
  );

  function click(event: MouseEvent & { currentTarget: EventTarget & HTMLElement }) {
    if (disabled) {
      event.preventDefault();
      event.stopImmediatePropagation();
      return;
    }
    // A toggle flips itself; a navigation tag is selected by the app's route
    if (selectable && !isLink) isSelected = !isSelected;
    (onclick as ((e: typeof event) => void) | null | undefined)?.(event);
  }

  const common = $derived({
    class: ['eds-tag', variant === 'removable' && !disabled && 'eds-tag--removable', className]
      .filter(Boolean)
      .join(' '),
    'data-variant': variant,
    'data-size': size,
    'data-status': statusIcon ? status : undefined,
    'data-selected': selectable && isSelected ? '' : undefined,
    'data-disabled': disabled ? '' : undefined
  });
</script>

{#snippet content()}
  {#if statusIcon}
    <Icon icon={statusIcon} />
  {:else if startIcon}
    <Icon icon={startIcon} />
  {/if}
  <!-- data-label: the hidden Bold copy that reserves the selected width (T5) -->
  <span class="eds-tag__label" data-label={selectable ? label : undefined}>{label}</span>
  {#if endIcon}
    <Icon icon={endIcon} />
  {/if}
{/snippet}

{#if isLink}
  <!-- A disabled link has no href, so it isn't focusable -->
  <a
    {...rest}
    {...common}
    href={disabled ? undefined : href}
    role={disabled ? 'link' : undefined}
    aria-disabled={disabled || undefined}
    aria-current={selectable && isSelected ? 'page' : undefined}
    onclick={click}
  >
    {@render content()}
  </a>
{:else if selectable}
  <button {...rest} {...common} type="button" {disabled} aria-pressed={isSelected} onclick={click}>
    {@render content()}
  </button>
{:else}
  <span {...spanRest} {...common}>
    {@render content()}
    {#if variant === 'removable' && !disabled}
      <IconButton
        label="Remove {label}"
        icon={x}
        variant="tertiary"
        tone="neutral"
        {size}
        onclick={() => onremove?.()}
      />
    {/if}
  </span>
{/if}
