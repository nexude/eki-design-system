<script lang="ts">
  import { resolve } from '$app/paths';
  // Demo-only: a page frame with the D4 switches (theme, size, brand) on a
  // stage element, so a component page can show every mode. Not exported.
  import { onMount, type Snippet } from 'svelte';

  let { title, intro, children }: { title: string; intro?: Snippet; children: Snippet } = $props();

  let theme = $state<'system' | 'light' | 'dark'>('system');
  let size = $state<'' | 's' | 'm' | 'l'>('');
  let brand = $state<'instrument' | 'timeless'>('instrument');

  // Playwright waits for this: server-rendered buttons look ready before
  // their click handlers are attached
  onMount(() => {
    document.documentElement.dataset.hydrated = 'true';
  });
</script>

<svelte:head><title>{title} · EDS</title></svelte:head>

<div
  class="stage"
  data-theme={theme === 'system' ? undefined : theme}
  data-size={size || undefined}
  data-brand={brand === 'timeless' ? 'timeless' : undefined}
>
  <header>
    <a class="eds-text-ui-s-medium" href={resolve('/')}>EDS</a>
    <h1 class="eds-text-heading-m">{title}</h1>
    {#if intro}<div class="eds-text-body-s-regular secondary">{@render intro()}</div>{/if}
    <form class="controls eds-text-ui-s-regular" aria-label="Modes">
      <label>
        Theme
        <select bind:value={theme}>
          <option value="system">System</option>
          <option value="light">Light</option>
          <option value="dark">Dark</option>
        </select>
      </label>
      <label>
        Size
        <select bind:value={size} name="size">
          <option value="">Inherit (M)</option>
          <option value="s">S</option>
          <option value="m">M</option>
          <option value="l">L</option>
        </select>
      </label>
      <label>
        Brand
        <select bind:value={brand}>
          <option value="instrument">Instrument</option>
          <option value="timeless">Timeless</option>
        </select>
      </label>
    </form>
  </header>
  {@render children()}
</div>

<style>
  .stage {
    min-height: 100vh;
    padding: var(--layout-padding-vertical-l) var(--layout-padding-horizontal-l);
    background: var(--color-surface-background);
    color: var(--color-text-primary);
    font-family: var(--font-body);
  }
  header a {
    color: var(--color-text-brand);
  }
  .secondary {
    color: var(--color-text-secondary);
  }
  .controls {
    display: flex;
    flex-wrap: wrap;
    gap: var(--space-16);
    margin-top: var(--space-16);
  }
  .controls label {
    display: flex;
    gap: var(--space-8);
    align-items: center;
  }
  /* The switches keep their own size so the page chrome doesn't jump */
  select {
    height: 40px;
    padding: 0 var(--space-8);
    border: 1px solid var(--color-border-input);
    border-radius: 0;
    background: var(--color-surface-raised);
    color: var(--color-text-primary);
    font: inherit;
  }
</style>
