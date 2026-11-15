<script lang="ts">
  // EDS Button (code Button plan). The look lives in button.css (D1); this
  // file maps the props onto it and handles Loading (Conventions §4).
  import '../styles/icon.css';
  import '../styles/button.css';
  import Icon from '../icon/Icon.svelte';
  import loader from '../icons/loader-2.js';
  import type { ButtonProps } from './types.js';

  // ...rest passes other attributes through. Svelte warns that a custom
  // element couldn't list those props; EDS never builds custom elements.
  // svelte-ignore custom_element_props_identifier
  let {
    label,
    variant = 'primary',
    tone = 'brand',
    size,
    startIcon,
    endIcon,
    disabled = false,
    isLoading = false,
    href,
    type = 'button',
    class: className = '',
    onclick,
    ...rest
  }: ButtonProps = $props();

  // Loading stays focusable but does nothing (aria-disabled, never `disabled`)
  function click(event: MouseEvent & { currentTarget: EventTarget & HTMLElement }) {
    if (disabled || isLoading) {
      event.preventDefault();
      event.stopImmediatePropagation();
      return;
    }
    (onclick as ((e: typeof event) => void) | null | undefined)?.(event);
  }

  const common = $derived({
    class: ['eds-button', className].filter(Boolean).join(' '),
    'data-variant': variant,
    'data-tone': tone,
    'data-size': size,
    'aria-busy': isLoading || undefined
  });
</script>

{#snippet content()}
  {#if isLoading}
    <Icon icon={loader} />
  {:else if startIcon}
    <Icon icon={startIcon} />
  {/if}
  <span class="eds-button__label">{label}</span>
  {#if endIcon}
    <Icon icon={endIcon} />
  {/if}
{/snippet}

{#if href !== undefined}
  <!-- A disabled link has no href, so it isn't focusable; a loading one keeps it -->
  <a
    {...rest}
    {...common}
    href={disabled ? undefined : href}
    role={disabled ? 'link' : undefined}
    aria-disabled={disabled || isLoading || undefined}
    onclick={click}
  >
    {@render content()}
  </a>
{:else}
  <button
    {...rest}
    {...common}
    {type}
    {disabled}
    aria-disabled={isLoading || undefined}
    onclick={click}
  >
    {@render content()}
  </button>
{/if}
