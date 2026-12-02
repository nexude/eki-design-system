<script lang="ts">
  // EDS Tooltip (code Tooltip plan C1–C8): a short plain-text hint for a
  // focusable control, on hover (after a delay) and keyboard focus. The
  // `trigger` snippet renders the control and spreads the props it's given,
  // as Menu's does. `overflow` shows the full text of a truncated label.
  import { onDestroy } from 'svelte';
  import { TooltipController } from './controller.svelte.js';
  import { setInTooltip } from './context.js';
  import TooltipBubble from './TooltipBubble.svelte';
  import type { TooltipProps } from './types.js';

  let {
    text,
    placement = 'top',
    kind = 'description',
    overflow = false,
    disabled = false,
    trigger
  }: TooltipProps = $props();

  const uid = $props.id();
  const tip = new TooltipController(`${uid}-tooltip`, {
    text: () => text,
    placement: () => placement,
    kind: () => kind,
    overflow: () => overflow,
    disabled: () => disabled
  });
  setInTooltip();
  onDestroy(() => tip.destroy());

  // Q3: a hover-only tooltip can't be reached by keyboard or touch
  function check(e: PointerEvent) {
    const el = e.currentTarget as HTMLElement;
    if (import.meta.env.DEV && !overflow && el.tabIndex < 0 && !el.matches(':disabled'))
      console.warn(
        `EDS Tooltip "${text}": its trigger isn't focusable, so keyboard and touch users can't reach it. Show the text, or use a Toggletip.`
      );
  }

  const triggerProps = $derived({
    ...tip.triggerProps,
    onpointerenter: (e: PointerEvent) => {
      check(e);
      tip.pointerEnter(e);
    }
  });
</script>

{@render trigger(triggerProps)}
{#if tip.mounted || (kind === 'description' && !overflow)}<TooltipBubble {tip} />{/if}
