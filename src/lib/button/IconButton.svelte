<script lang="ts">
  // EDS IconButton (code Button plan): a Component/Height square with one
  // icon. `label` is its accessible name (Figma's hidden Label, B9). The
  // look lives in button.css; Loading as in Conventions §4.
  import '../styles/icon.css';
  import '../styles/button.css';
  import Icon from '../icon/Icon.svelte';
  import loader from '../icons/loader-2.js';
  import { onDestroy } from 'svelte';
  import { TooltipController, mergeHandlers } from '../tooltip/controller.svelte.js';
  import { inTooltip } from '../tooltip/context.js';
  import TooltipBubble from '../tooltip/TooltipBubble.svelte';
  import type { IconButtonProps } from './types.js';

  // ...rest passes other attributes through. Svelte warns that a custom
  // element couldn't list those props; EDS never builds custom elements.
  // svelte-ignore custom_element_props_identifier
  let {
    label,
    icon,
    variant = 'primary',
    tone = 'brand',
    size,
    disabled = false,
    isLoading = false,
    href,
    type = 'button',
    class: className = '',
    onclick,
    tooltip = true,
    tooltipPlacement = 'top',
    ...rest
  }: IconButtonProps = $props();

  // The label as a tooltip (code Tooltip plan Q1): aria-label is already the
  // name, so the bubble is aria-hidden. Off inside a Tooltip or Toggletip.
  const uid = $props.id();
  const tip = new TooltipController(`${uid}-tip`, {
    text: () => label,
    kind: () => 'label',
    placement: () => tooltipPlacement
  });
  const insideTooltip = inTooltip();
  const withTip = $derived(tooltip && !insideTooltip);
  onDestroy(() => tip.destroy());
  const attrs = $derived(withTip ? mergeHandlers(rest, tip.triggerProps) : rest);

  function click(event: MouseEvent & { currentTarget: EventTarget & HTMLElement }) {
    if (disabled || isLoading) {
      event.preventDefault();
      event.stopImmediatePropagation();
      return;
    }
    (onclick as ((e: typeof event) => void) | null | undefined)?.(event);
  }

  const common = $derived({
    class: ['eds-button', 'eds-button--icon', className].filter(Boolean).join(' '),
    'data-variant': variant,
    'data-tone': tone,
    'data-size': size,
    'aria-label': label,
    'aria-busy': isLoading || undefined
  });
</script>

{#if href !== undefined}
  <a
    {...attrs}
    {...common}
    href={disabled ? undefined : href}
    role={disabled ? 'link' : undefined}
    aria-disabled={disabled || isLoading || undefined}
    onclick={click}
  >
    <Icon icon={isLoading ? loader : icon} />
  </a>
{:else}
  <button
    {...attrs}
    {...common}
    {type}
    {disabled}
    aria-disabled={isLoading || undefined}
    onclick={click}
  >
    <Icon icon={isLoading ? loader : icon} />
  </button>
{/if}
{#if withTip && tip.mounted}<TooltipBubble {tip} />{/if}
