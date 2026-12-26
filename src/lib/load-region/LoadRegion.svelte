<script lang="ts">
  // EDS LoadRegion: one part of a page that loads, fails and retries on its
  // own. The app passes the request's status and draws the content; the region
  // handles the delay, the slow note, Retry, late content that must not move
  // what's being read, and one announcement per change.
  import { onMount, untrack } from 'svelte';
  import '../styles/load-region.css';
  import Notification from '../notification/Notification.svelte';
  import LoadStatus from './LoadStatus.svelte';
  import type { LoadRegionPhase, LoadRegionProps } from './types.js';

  // svelte-ignore custom_element_props_identifier
  let {
    status,
    label,
    errorText,
    loadedText = 'Loaded',
    showLabel,
    onretry,
    onshow,
    size = 'm',
    delay = 300,
    slowAfter = 10_000,
    slowText,
    retryLabel = 'Retry',
    children,
    class: className = '',
    ...rest
  }: LoadRegionProps = $props();

  let root: HTMLElement;
  let line = $state<HTMLElement>();

  // How far the current load has come
  let progress = $state<'waiting' | 'loading' | 'slow'>('waiting');
  // A Retry restarts the clock, and answers the click without the delay
  let attempt = $state(0);
  let retried = false;
  // Loaded once: later loads are refreshes, which keep the old content
  let loadedOnce = $state(untrack(() => status === 'loaded'));
  // The reader has scrolled or used the region since loading began
  let engaged = $state(false);
  let released = $state(false);

  const held = $derived(status === 'loaded' && !!showLabel && engaged && !released);
  const phase = $derived<LoadRegionPhase>(
    status === 'loading' ? progress : status === 'error' ? 'error' : held ? 'ready' : 'loaded'
  );
  const skeleton = $derived(status === 'loading' && !loadedOnce);

  // Before the render, so a new load never shows the last one's state
  $effect.pre(() => {
    if (status === 'loading') {
      progress = 'waiting';
      released = false;
      engaged = false;
    }
  });
  $effect(() => {
    if (status === 'loaded') loadedOnce = true;
  });

  $effect(() => {
    void attempt;
    if (status !== 'loading') return;
    const wait = retried ? 0 : delay;
    retried = false;
    progress = wait > 0 ? 'waiting' : 'loading';
    const show = setTimeout(() => (progress = 'loading'), wait);
    const slow = setTimeout(() => (progress = 'slow'), slowAfter);
    return () => {
      clearTimeout(show);
      clearTimeout(slow);
    };
  });

  function engage() {
    if (status === 'loading') engaged = true;
  }
  // Scroll events don't bubble: caught on the way down, from any scroller
  // around or inside the region
  onMount(() => {
    const onscroll = (event: Event) => {
      const target = event.target as Node;
      if (target.contains(root) || root.contains(target)) engage();
    };
    window.addEventListener('scroll', onscroll, { capture: true, passive: true });
    return () => window.removeEventListener('scroll', onscroll, { capture: true });
  });

  // The pressed button goes away: focus stays at its place
  function keepFocus() {
    if (line?.contains(document.activeElement)) line.focus({ preventScroll: true });
  }
  function retry() {
    keepFocus();
    engaged = false;
    retried = true;
    attempt += 1;
    onretry?.();
  }
  function show() {
    keepFocus();
    released = true;
    onshow?.();
  }

  // One message when loading shows, one when it ends. A load too fast to show
  // says nothing, unless it fails
  let message = $state('');
  let announced = false;
  $effect(() => {
    if (phase === 'loading' || phase === 'slow') {
      if (!announced) message = label;
      announced = true;
    } else if (phase === 'error') {
      message = errorText;
      announced = false;
    } else if (phase === 'ready') {
      message = showLabel ?? '';
    } else if (phase === 'loaded') {
      message = announced ? loadedText : '';
      announced = false;
    }
  });
</script>

{#snippet statusLine()}
  <div class="eds-load-region__status" tabindex="-1" bind:this={line}>
    {#if phase === 'error'}
      <Notification
        status="danger"
        text={errorText}
        action={onretry ? { label: retryLabel, onclick: retry } : undefined}
      />
    {:else if phase === 'ready'}
      <LoadStatus status="ready" label={showLabel ?? ''} {size} onshow={show} />
    {:else if phase === 'loading' || phase === 'slow'}
      <LoadStatus
        status={phase}
        {label}
        {size}
        {slowText}
        {retryLabel}
        onretry={onretry ? retry : undefined}
      />
    {/if}
  </div>
{/snippet}

<!-- The listeners only notice that the region is in use -->
<div
  {...rest}
  class={['eds-load-region', className].filter(Boolean).join(' ')}
  data-phase={phase}
  bind:this={root}
  onpointerdowncapture={engage}
  onkeydowncapture={engage}
>
  <span class="eds-load-region__announcer" role="status">{message}</span>
  {@render children({ phase, skeleton, held, status: statusLine })}
</div>
