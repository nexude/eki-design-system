<script lang="ts">
  // The tooltip bubble (code Tooltip plan C2, C6, C11): a manual popover in
  // the top layer, placed next to the controller's anchor by placeTooltip.
  // Every EDS tooltip renders one of these.
  import '../styles/tooltip.css';
  import { tick } from 'svelte';
  import { placeTooltip, type TooltipSide } from './place.js';
  import type { TooltipController } from './controller.svelte.js';

  let { tip }: { tip: TooltipController } = $props();

  let el: HTMLDivElement;
  let pos = $state<{ x: number; y: number; side: TooltipSide; arrow: number } | null>(null);
  let closing = $state(false);

  function place() {
    if (!el || !tip.anchor) return;
    const a = tip.anchor.getBoundingClientRect();
    const rtl = getComputedStyle(tip.anchor).direction === 'rtl';
    pos = placeTooltip(
      a,
      { width: el.offsetWidth, height: el.offsetHeight },
      { width: window.innerWidth, height: window.innerHeight },
      tip.placement,
      rtl
    );
  }

  $effect(() => {
    if (!el || typeof el.showPopover !== 'function') return;
    if (tip.open) {
      closing = false;
      if (!el.matches(':popover-open')) {
        pos = null;
        el.showPopover();
      }
      tick().then(place);
    } else if (el.matches(':popover-open')) {
      // Exit: Fast · Exit fade, then out of the top layer (C6)
      closing = true;
      const done = () => {
        if (!tip.open && el.matches(':popover-open')) el.hidePopover();
        closing = false;
      };
      const timer = setTimeout(done, 150);
      el.addEventListener('animationend', () => (clearTimeout(timer), done()), { once: true });
    }
  });

  // A new trigger or text (one controller, many triggers) re-places it
  $effect(() => {
    void tip.text;
    void tip.anchor;
    void tip.moved;
    if (tip.open) tick().then(place);
  });
</script>

<div
  bind:this={el}
  class="eds-tooltip"
  id={tip.id}
  popover="manual"
  role="tooltip"
  aria-hidden={tip.hidden || undefined}
  data-open={tip.open ? '' : undefined}
  data-side={pos?.side}
  data-placed={pos ? '' : undefined}
  data-closing={closing ? '' : undefined}
  style:left={pos ? `${pos.x}px` : undefined}
  style:top={pos ? `${pos.y}px` : undefined}
  style:--eds-tooltip-arrow={pos ? `${pos.arrow}px` : undefined}
  onpointerenter={() => tip.bubbleEnter()}
  onpointerleave={() => tip.bubbleLeave()}
>
  {tip.text}
</div>
