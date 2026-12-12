<script lang="ts">
  // Pagination (code Tabs and Pagination plan): the five types at both
  // sizes, Hug and Fill, page size, first / last, links and a period
  // stepper. Also the Playwright target (e2e/pagination.spec.ts): ids are
  // part of that test.
  import Pagination from '$lib/pagination/Pagination.svelte';
  import type { PaginationSize } from '$lib/pagination/types';
  import DemoStage from '../DemoStage.svelte';

  const sizes: PaginationSize[] = ['m', 'l'];
  let page = $state(5);
  let countPage = $state(3);
  let pageSize = $state(10);
  let inputPage = $state(3);
  let slide = $state(3);
  let year = $state(2026);
</script>

<DemoStage title="Pagination">
  {#snippet intro()}
    <p>
      <code>&lt;Pagination pages={'{10}'} bind:page /&gt;</code>. Types: Pages, Count, Compact,
      Input and Dots. Pagination sets its own size.
    </p>
  {/snippet}

  {#each sizes as size (size)}
    <section id="size-{size}">
      <h2 class="eds-text-label-s-medium">Size {size.toUpperCase()}</h2>
      <Pagination id="pages-{size}" pages={10} bind:page {size} />
      <Pagination
        id="count-{size}"
        type="count"
        items={100}
        bind:page={countPage}
        bind:pageSize
        pageSizes={[10, 25, 50]}
        {size}
      />
      <Pagination id="compact-{size}" type="compact" pages={10} bind:page {size} />
      <Pagination id="input-{size}" type="input" pages={10} bind:page={inputPage} {size} />
      <Pagination id="dots-{size}" type="dots" pages={5} bind:page={slide} {size} />
    </section>
  {/each}

  <section>
    <h2 class="eds-text-label-s-medium">Fill</h2>
    <p class="eds-text-ui-s-regular secondary">The arrows at the edges: steppers and headers.</p>
    <Pagination id="pages-fill" pages={10} bind:page width="fill" />
    <Pagination
      id="stepper"
      type="compact"
      label="Year"
      readout={String(year)}
      width="fill"
      onprevious={() => year--}
      onnext={() => year++}
    />
  </section>

  <section>
    <h2 class="eds-text-label-s-medium">Links</h2>
    <Pagination id="links" pages={20} page={8} href={(p) => `#page-${p}`} />
  </section>

  <p class="eds-text-ui-s-regular secondary" id="state">
    Page {page}, count page {countPage} × {pageSize}, input {inputPage}, slide {slide}, year {year}
  </p>
</DemoStage>

<style>
  section {
    display: flex;
    flex-direction: column;
    align-items: flex-start;
    gap: var(--space-16);
    margin-top: var(--space-32);
  }
  p {
    margin: 0;
  }
  .secondary {
    color: var(--color-text-secondary);
  }
  #state {
    margin-top: var(--space-32);
  }
</style>
