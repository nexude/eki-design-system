<script lang="ts">
  // EDS Skeleton: holds the place of content whose layout is known while it
  // loads. Decorative: pair it with a text status (LoadStatus, LoadRegion).
  // The look and the pulse live in skeleton.css.
  import { onMount } from 'svelte';
  import '../styles/skeleton.css';
  import type { SkeletonProps } from './types.js';

  // svelte-ignore custom_element_props_identifier
  let { shape = 'block', width, height, class: className = '', ...rest }: SkeletonProps = $props();

  const length = (v: number | string | undefined) => (typeof v === 'number' ? `${v}px` : v);

  // Every pulse counts from the page's start, so skeletons added at different
  // times pulse together. On mount too: a server-rendered one started earlier
  let element: HTMLElement;
  function sync() {
    for (const animation of element.getAnimations?.() ?? []) animation.startTime = 0;
  }
  onMount(sync);
</script>

<span
  {...rest}
  class={['eds-skeleton', className].filter(Boolean).join(' ')}
  data-shape={shape}
  style:width={length(width)}
  style:height={length(height)}
  aria-hidden="true"
  bind:this={element}
  onanimationstart={sync}
></span>
