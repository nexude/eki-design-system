<script lang="ts">
  // Scrollbars (code scrollbar plan): a vertical list, a horizontal strip,
  // both, and an area without the class to compare. Also the Playwright
  // target (e2e/scrollbar.spec.ts): ids are part of that test.
  import '$lib/styles/scrollbar.css';
  import { scrollbar } from '$lib/scrollbar/scrollbar.js';
  import DemoStage from '../DemoStage.svelte';

  const rows = Array.from({ length: 30 }, (_, i) => `Row ${i + 1}`);
</script>

<DemoStage title="Scrollbar">
  {#snippet intro()}
    <p>
      Add <code>class="eds-scroll"</code> to a scrolling element. The thumb shows while you hover the
      area or focus something in it.
    </p>
  {/snippet}

  <section class="grid">
    <div>
      <h2 class="eds-text-label-s-medium">Vertical</h2>
      <!-- svelte-ignore a11y_no_noninteractive_tabindex -->
      <div id="vertical" class="box eds-scroll" use:scrollbar tabindex="0">
        {#each rows as row (row)}<p>{row}</p>{/each}
      </div>
    </div>
    <div>
      <h2 class="eds-text-label-s-medium">Horizontal</h2>
      <!-- svelte-ignore a11y_no_noninteractive_tabindex -->
      <div id="horizontal" class="strip eds-scroll" data-scroll="x" use:scrollbar tabindex="0">
        {#each rows as row (row)}<span>{row}</span>{/each}
      </div>
    </div>
    <div>
      <h2 class="eds-text-label-s-medium">Both</h2>
      <!-- svelte-ignore a11y_no_noninteractive_tabindex -->
      <div id="both" class="box eds-scroll" use:scrollbar tabindex="0">
        {#each rows as row (row)}<p class="wide">
            {row}: a long line that runs past the edge
          </p>{/each}
      </div>
    </div>
    <div>
      <h2 class="eds-text-label-s-medium">Width S (data-scroll-width="s")</h2>
      <!-- svelte-ignore a11y_no_noninteractive_tabindex -->
      <div id="narrow" class="box eds-scroll" data-scroll-width="s" use:scrollbar tabindex="0">
        {#each rows as row (row)}<p class="wide">
            {row}: a long line that runs past the edge
          </p>{/each}
      </div>
    </div>
    <div>
      <h2 class="eds-text-label-s-medium">Not overflowing (room kept)</h2>
      <div id="short" class="box eds-scroll">
        {#each rows.slice(0, 3) as row (row)}<p>{row}</p>{/each}
      </div>
    </div>
    <div>
      <h2 class="eds-text-label-s-medium">Without the class</h2>
      <!-- svelte-ignore a11y_no_noninteractive_tabindex -->
      <div id="plain" class="box" tabindex="0">
        {#each rows as row (row)}<p>{row}</p>{/each}
      </div>
    </div>
  </section>
</DemoStage>

<style>
  .grid {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
    gap: var(--space-24);
  }
  /* Grid items would grow to their content and never scroll */
  .grid > div {
    min-width: 0;
  }
  .box,
  .strip {
    box-sizing: border-box;
    border: var(--component-stroke) solid var(--color-border-subtle);
    background: var(--color-surface-raised);
    color: var(--color-text-primary);
    font-size: var(--text-size-body-m);
  }
  .box {
    height: 240px;
    overflow: auto;
  }
  .box p {
    margin: 0;
    padding: var(--space-8) var(--space-16);
  }
  .box .wide {
    width: 480px;
  }
  .strip {
    display: flex;
    gap: var(--space-8);
    padding: var(--space-16);
    overflow-x: auto;
    white-space: nowrap;
  }
  .strip span {
    padding: var(--space-8) var(--space-16);
    border: var(--component-stroke) solid var(--color-border-input);
  }
</style>
