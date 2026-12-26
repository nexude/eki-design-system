<script lang="ts">
  // Content loading: Skeleton, LoadStatus, the loading states of Card, Panel
  // and Table, and a page that loads in parts with LoadRegion, with adjustable
  // delays and failures. Also the Playwright target (e2e/loading.spec.ts): ids
  // are part of that test.
  import { onDestroy, onMount } from 'svelte';
  import Button from '$lib/button/Button.svelte';
  import Card from '$lib/card/Card.svelte';
  import Checkbox from '$lib/checkbox/Checkbox.svelte';
  import SearchInput from '$lib/field/SearchInput.svelte';
  import LoadRegion from '$lib/load-region/LoadRegion.svelte';
  import LoadStatus from '$lib/load-region/LoadStatus.svelte';
  import Panel from '$lib/panel/Panel.svelte';
  import Select from '$lib/select/Select.svelte';
  import Skeleton from '$lib/skeleton/Skeleton.svelte';
  import Table from '$lib/table/Table.svelte';
  import type { LoadRegionStatus } from '$lib/load-region/types';
  import type { TableColumn } from '$lib/table/types';
  import DemoStage from '../DemoStage.svelte';

  type Item = { id: string; name: string; updated: number };
  const own: Item[] = [
    { id: 'a', name: 'Aurora research', updated: 6 },
    { id: 'b', name: 'Borealis roadmap', updated: 4 },
    { id: 'c', name: 'Morning pages', updated: 2 },
    { id: 'd', name: 'Field notes', updated: 1 }
  ];
  const shared: Item[] = [
    { id: 'e', name: 'Trip plan', updated: 5 },
    { id: 'f', name: 'Reading list', updated: 3 }
  ];

  // The page's own items arrive first, the shared ones later or never
  let answer = $state('2000');
  let fails = $state(false);
  let ownIn = $state(false);
  let status = $state<LoadRegionStatus>('loading');
  let run = $state(0);
  let timers: ReturnType<typeof setTimeout>[] = [];
  const stop = () => timers.forEach(clearTimeout);
  function request() {
    stop();
    status = 'loading';
    const ms = Number(answer);
    timers = [
      setTimeout(() => (ownIn = true), Math.min(ms, 800)),
      setTimeout(() => (status = fails ? 'error' : 'loaded'), ms)
    ];
  }
  function reload() {
    ownIn = false;
    run += 1;
    request();
  }
  onMount(request);
  onDestroy(stop);

  const columns: TableColumn<Item>[] = [
    { key: 'name', label: 'Name', kind: 'lead', secondary: () => 'Draft', start: () => '📄' },
    { key: 'type', label: 'Type', kind: 'tag', width: 120, value: () => 'Note' },
    { key: 'updated', label: 'Updated', kind: 'meta', width: 140 },
    { key: 'words', label: 'Words', kind: 'number', width: 120, value: () => 320 },
    { key: 'actions', label: 'Actions', kind: 'actions' }
  ];
</script>

<DemoStage title="Loading">
  {#snippet intro()}
    <p>
      Show what you have at once and fill in the rest. <code>&lt;LoadRegion&gt;</code> handles the
      timing and the announcements, <code>&lt;Skeleton&gt;</code> holds the space and
      <code>&lt;LoadStatus&gt;</code> says it in words.
    </p>
  {/snippet}

  <section>
    <h2 class="eds-text-label-s-medium">A page that loads in parts</h2>
    <p class="eds-text-ui-s-regular secondary">
      Reload, and scroll while it loads: the shared items then wait for a click.
    </p>
    <div class="row" id="controls">
      <div class="select">
        <Select
          label="Shared items arrive after"
          bind:value={answer}
          options={[
            { value: '200', label: '0.2 seconds' },
            { value: '2000', label: '2 seconds' },
            { value: '15000', label: '15 seconds' },
            { value: '600000', label: 'Never' }
          ]}
        />
      </div>
      <Checkbox label="Fail" bind:checked={fails} />
      <Button label="Reload" variant="secondary" tone="neutral" onclick={reload} />
      <Button label="Refresh" variant="tertiary" tone="neutral" onclick={request} />
    </div>

    {#key run}
      <LoadRegion
        id="library"
        {status}
        label={ownIn ? 'Loading shared items…' : 'Loading your library…'}
        errorText="Couldn’t load shared items."
        loadedText="6 items loaded"
        showLabel={ownIn ? 'Show 2 shared items' : undefined}
        onretry={request}
        size="s"
      >
        {#snippet children(region)}
          {@const all = status === 'loaded' && !region.held}
          {@const items = [...(ownIn ? own : []), ...(all ? shared : [])].sort(
            (a, b) => b.updated - a.updated
          )}
          <h3 class="eds-text-heading-s">Library</h3>
          <div class="toolbar">
            <div class="search"><SearchInput label="Search" placeholder="Search" /></div>
            {#if ownIn}
              <span class="eds-text-ui-s-regular secondary" id="count">
                {items.length}
                {all ? 'items' : 'so far'}
              </span>
            {/if}
            {@render region.status()}
          </div>
          <div class="grid">
            {#each items as item (item.id)}
              <Card title={item.name} description="Note" headingLevel={4}>
                <p>Two lines of text from the start of the note, cut at the end.</p>
              </Card>
            {/each}
            {#if region.skeleton}
              {#each Array.from({ length: 6 - items.length }, (_, i) => i) as i (i)}<Card
                  isLoading
                />{/each}
            {/if}
          </div>
        {/snippet}
      </LoadRegion>
    {/key}
  </section>

  <section id="skeletons">
    <h2 class="eds-text-label-s-medium">Skeleton</h2>
    <div class="row">
      <Skeleton id="block" width={160} height={96} />
      <div class="text eds-text-body-s-regular">
        <Skeleton id="text" shape="text" />
        <Skeleton shape="text" width="70%" />
      </div>
    </div>
  </section>

  <section id="statuses">
    <h2 class="eds-text-label-s-medium">LoadStatus</h2>
    {#each ['m', 's'] as const as size (size)}
      <div class="row">
        <LoadStatus {size} label="Loading notes…" />
        <LoadStatus {size} status="slow" label="Loading notes…" onretry={() => {}} />
        <LoadStatus {size} status="ready" label="Show 3 notes" />
      </div>
    {/each}
  </section>

  <section id="cards">
    <h2 class="eds-text-label-s-medium">Card</h2>
    {#each ['m', 'l'] as const as size (size)}
      <div class="grid">
        <Card {size} title="Loaded" description="Description" id="card-{size}">
          <p>One line of text.</p>
        </Card>
        <Card {size} isLoading skeleton={{ lines: 1 }} id="card-loading-{size}" />
        <Card {size} isLoading surface="outline" skeleton={{ start: true }} />
        <Card {size} isLoading surface="muted" skeleton={{ media: true }} />
        <Card {size} isLoading layout="horizontal" skeleton={{ media: true }} />
      </div>
    {/each}
  </section>

  <section id="panels">
    <h2 class="eds-text-label-s-medium">Panel</h2>
    <p class="eds-text-ui-s-regular secondary">The header shows at once. Only the body waits.</p>
    <div class="grid">
      <Panel title="Recent notes" surface="muted">
        <div>
          <Skeleton shape="text" width="70%" />
          <Skeleton shape="text" width="85%" />
          <Skeleton shape="text" width="60%" />
        </div>
        <LoadStatus size="s" label="Loading notes…" />
      </Panel>
      <Panel title="Mood this year" surface="muted">
        <LoadStatus label="Loading moods…" />
      </Panel>
    </div>
  </section>

  <section id="tables">
    <h2 class="eds-text-label-s-medium">Table</h2>
    {#each ['s', 'm', 'l'] as const as size (size)}
      <Table
        id="table-{size}"
        caption="Loading, size {size.toUpperCase()}"
        {size}
        {columns}
        rows={[]}
        status="loading"
        selectable
      />
    {/each}
    <Table
      id="table-more"
      caption="More is coming"
      {columns}
      rows={own.slice(0, 2)}
      loadStatus={{ label: 'Loading shared items…' }}
    />
  </section>
</DemoStage>

<style>
  section {
    display: flex;
    flex-direction: column;
    gap: var(--space-16);
    margin-top: var(--space-40);
  }
  p,
  h3 {
    margin: 0;
  }
  .secondary {
    color: var(--color-text-secondary);
  }
  .row {
    display: flex;
    flex-wrap: wrap;
    align-items: end;
    gap: var(--space-16) var(--space-24);
  }
  .select {
    width: 240px;
  }
  section > :global(.eds-load-region) {
    margin-top: var(--space-16);
  }
  .toolbar {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: var(--space-8) var(--space-12);
    min-height: var(--space-48);
    margin-block: var(--space-16);
  }
  .search {
    width: 200px;
  }
  .text {
    width: 240px;
  }
  .grid {
    display: grid;
    align-items: start;
    grid-template-columns: repeat(auto-fill, minmax(260px, 1fr));
    gap: var(--space-16);
  }
</style>
