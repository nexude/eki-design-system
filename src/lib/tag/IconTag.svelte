<script lang="ts">
  // EDS IconTag (code Tag plan): a Component/Height square with one icon.
  // `label` is its accessible name (Figma's hidden Label). Same variants as
  // Tag except Removable; the look lives in tag.css.
  import '../styles/icon.css';
  import '../styles/tag.css';
  import Icon from '../icon/Icon.svelte';
  import { statusIcons } from './status.js';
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
    {...rest}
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
  <button {...rest} {...common} type="button" {disabled} aria-pressed={isSelected} onclick={click}>
    {#if shown}<Icon icon={shown} />{/if}
  </button>
{:else}
  <!-- Static: an image with a name, so screen readers announce the label -->
  <span {...spanRest} {...common} role="img">
    {#if shown}<Icon icon={shown} />{/if}
  </span>
{/if}
