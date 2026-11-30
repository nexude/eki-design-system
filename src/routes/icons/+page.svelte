<script lang="ts">
  import { resolve } from '$app/paths';
  // Every EDS icon (code Icon plan I11): the visual check after an export.
  import Icon from '$lib/icon/Icon.svelte';
  import type { EdsIcon } from '$lib/icon/types';
  import DemoStage from '../DemoStage.svelte';
  import all from './icons.gen.json';

  const icons = all as EdsIcon[];
  const PAGE = 400;

  let query = $state('');
  let limit = $state(PAGE);
  const matches = $derived.by(() => {
    const q = query.trim().toLowerCase();
    return q ? icons.filter((i) => i.name.includes(q)) : icons;
  });
  const shown = $derived(matches.slice(0, limit));
</script>

<DemoStage title="Icons">
  {#snippet intro()}
    <p>
      {icons.length} icons from EDS Icons, one module each: <code
        >import check from '@nexude/eds/icons/check'</code
      >. Size and stroke follow the Size switch; the four sets drawn twice in Figma (<code
        >dots</code
      >, <code>dots-vertical</code>, <code>grip-horizontal</code>, <code>grip-vertical</code>)
      switch drawing at S. <a href={resolve('/icons/demo')}>Component cases</a>.
    </p>
  {/snippet}

  <label class="search eds-text-ui-s-regular">
    Search
    <input type="search" bind:value={query} placeholder="e.g. calendar" oninput={() => (limit = PAGE)} />
  </label>
  <p class="eds-text-ui-xs-regular count">
    {matches.length} icons{matches.length > shown.length ? `, showing ${shown.length}` : ''}
  </p>

  <ul class="grid">
    {#each shown as icon (icon.name)}
      <li>
        <Icon {icon} />
        <span class="eds-text-ui-xxs-regular">{icon.name}</span>
      </li>
    {/each}
  </ul>
  {#if matches.length > shown.length}
    <button class="more eds-text-label-s-medium" onclick={() => (limit += PAGE)}>Show more</button>
  {/if}
</DemoStage>

<style>
  a {
    color: var(--color-text-brand);
  }
  .search {
    display: flex;
    gap: var(--space-8);
    align-items: center;
    margin-top: var(--space-32);
  }
  input {
    width: min(320px, 100%);
    height: 40px;
    padding: 0 var(--space-8);
    border: 1px solid var(--color-border-input);
    background: var(--color-surface-raised);
    color: var(--color-text-primary);
    font: inherit;
  }
  .count {
    color: var(--color-text-secondary);
  }
  .grid {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(112px, 1fr));
    gap: var(--space-4);
    padding: 0;
    list-style: none;
  }
  li {
    display: grid;
    justify-items: center;
    gap: var(--space-8);
    padding: var(--space-16) var(--space-4);
    background: var(--color-surface-foreground);
    color: var(--color-graphic-primary);
    text-align: center;
  }
  li span {
    max-width: 100%;
    overflow-wrap: anywhere;
    color: var(--color-text-secondary);
  }
  .more {
    margin-top: var(--space-16);
    height: 40px;
    padding: 0 var(--space-16);
    border: 1px solid var(--color-border-brand);
    background: none;
    color: var(--color-text-brand);
    cursor: pointer;
  }
</style>
