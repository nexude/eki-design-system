<script lang="ts">
  // EDS Toggletip (code Tooltip plan C10): an info IconButton that opens the
  // tooltip bubble on click, for extra explanation people open on purpose,
  // also on touch. Escape, a press outside and leaving close it; the text is
  // announced through a status region.
  import { onDestroy } from 'svelte';
  import IconButton from '../button/IconButton.svelte';
  import infoCircle from '../icons/info-circle.js';
  import { TooltipController } from './controller.svelte.js';
  import TooltipBubble from './TooltipBubble.svelte';
  import type { ToggletipProps } from './types.js';

  let { label, text, placement = 'top', size }: ToggletipProps = $props();

  const uid = $props.id();
  const tip = new TooltipController(`${uid}-toggletip`, {
    text: () => text,
    placement: () => placement
  });
  onDestroy(() => tip.destroy());
</script>

<span class="eds-toggletip">
  <IconButton
    icon={infoCircle}
    {label}
    {size}
    variant="tertiary"
    tone="neutral"
    tooltip={false}
    aria-expanded={tip.open}
    onclick={(e: MouseEvent) => tip.toggle(e.currentTarget as HTMLElement)}
    onblur={(e: FocusEvent) => {
      if (!(
        e.relatedTarget instanceof Node &&
        document.getElementById(tip.id)?.contains(e.relatedTarget)
      ))
        tip.hide();
    }}
  />
  <span class="eds-toggletip__status" role="status">{tip.open ? text : ''}</span>
  {#if tip.mounted}<TooltipBubble {tip} />{/if}
</span>
