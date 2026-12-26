<script lang="ts">
  // EDS LoadStatus: the status line for a part of a page that is loading. No
  // live role: LoadRegion announces, or put it in an element that does.
  // The look lives in load-region.css.
  import '../styles/icon.css';
  import '../styles/load-region.css';
  import Button from '../button/Button.svelte';
  import Icon from '../icon/Icon.svelte';
  import loader from '../icons/loader-2.js';
  import type { LoadStatusProps } from './types.js';

  // svelte-ignore custom_element_props_identifier
  let {
    status = 'loading',
    label,
    size = 'm',
    slowText = 'This is taking longer than usual.',
    retryLabel = 'Retry',
    onretry,
    onshow,
    class: className = '',
    ...rest
  }: LoadStatusProps = $props();
</script>

<div
  {...rest}
  class={['eds-load-status', className].filter(Boolean).join(' ')}
  data-size={size}
  data-status={status}
>
  {#if status === 'ready'}
    <Button {label} variant="secondary" tone="neutral" {size} onclick={() => onshow?.()} />
  {:else}
    <Icon icon={loader} />
    <span>{label}</span>
    {#if status === 'slow'}
      <span>{slowText}</span>
      {#if onretry}
        <Button
          label={retryLabel}
          variant="tertiary"
          tone="neutral"
          size="s"
          onclick={() => onretry()}
        />
      {/if}
    {/if}
  {/if}
</div>
