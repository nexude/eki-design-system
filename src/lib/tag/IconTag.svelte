<script lang="ts">
  // EDS IconTag (code Tag plan): a Component/Height square with one icon.
  // `label` is its accessible name (Figma's hidden Label). Same variants as
  // Tag except Removable; the look lives in tag.css.
  import '../styles/icon.css';
  import '../styles/tag.css';
  import Icon from '../icon/Icon.svelte';
  import { statusIcons } from './status.js';
  import { onDestroy } from 'svelte';
  import { TooltipController, mergeHandlers } from '../tooltip/controller.svelte.js';
  import { inTooltip } from '../tooltip/context.js';
  import TooltipBubble from '../tooltip/TooltipBubble.svelte';
  import type { HTMLAttributes } from 'svelte/elements';
  import type { IconTagProps } from './types.js';

  // ...rest passes other attributes through. Svelte warns that a custom
  // element couldn't list those props; EDS never builds custom elements.
  // svelte-ignore custom_element_props_identifier
  let {
    label,
    icon,
    variant = 'informative',
    size = 's',
    status,
    isSelected = $bindable(false),
    disabled = false,
    href,
    class: className = '',
    onclick,
    tooltip = true,
    tooltipPlacement = 'top',
    ...rest
  }: IconTagProps = $props();

  // The static <span> takes the same pass-through attributes
  const spanRest = $derived(rest as HTMLAttributes<HTMLSpanElement>);
  const selectable = $derived(variant === 'selectable');
  const isLink = $derived(variant === 'link' || (selectable && href !== undefined));
  const statusIcon = $derived(
    variant === 'informative' && status ? statusIcons[status] : undefined
  );
  const shown = $derived(statusIcon ?? icon);

  // The label as a tooltip on Link and Selectable tags (code Tooltip plan
  // Q1); a static tag can't be reached by keyboard, so it has none (Q3)
  const uid = $props.id();
  const tip = new TooltipController(`${uid}-tip`, {
    text: () => label,
    kind: () => 'label',
    placement: () => tooltipPlacement
  });
  const insideTooltip = inTooltip();
  const withTip = $derived(tooltip && (isLink || selectable) && !insideTooltip);
  onDestroy(() => tip.destroy());
  const attrs = $derived(withTip ? mergeHandlers(rest, tip.triggerProps) : rest);

  function click(event: MouseEvent & { currentTarget: EventTarget & HTMLElement }) {
    if (disabled) {
      event.preventDefault();
      event.stopImmediatePropagation();
      return;
    }
    if (selectable && !isLink) isSelected = !isSelected;
    (onclick as ((e: typeof event) => void) | null | undefined)?.(event);
  }

  const common = $derived({
    class: ['eds-tag', 'eds-tag--icon', className].filter(Boolean).join(' '),
    'data-variant': variant,
    'data-size': size,
    'data-status': statusIcon ? status : undefined,
    'data-selected': selectable && isSelected ? '' : undefined,
    'data-disabled': disabled ? '' : undefined,
    'aria-label': label
  });
</script>

{#if isLink}
  <a
    {...attrs}
    {...common}
    href={disabled ? undefined : href}
    role={disabled ? 'link' : undefined}
    aria-disabled={disabled || undefined}
    aria-current={selectable && isSelected ? 'page' : undefined}
    onclick={click}
  >
    {#if shown}<Icon icon={shown} />{/if}
  </a>
{:else if selectable}
  <button {...attrs} {...common} type="button" {disabled} aria-pressed={isSelected} onclick={click}>
    {#if shown}<Icon icon={shown} />{/if}
  </button>
{:else}
  <!-- Static: an image with a name, so screen readers announce the label -->
  <span {...spanRest} {...common} role="img">
    {#if shown}<Icon icon={shown} />{/if}
  </span>
{/if}
{#if withTip && tip.mounted}<TooltipBubble {tip} />{/if}
