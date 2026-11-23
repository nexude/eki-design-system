<script lang="ts">
  // Table (Table plan §3): the three sizes, an interactive table (sorting,
  // row links, selection, actions), L with two-line cells and column rules,
  // a long and wide table with a sticky header and first column, and the
  // states. Also the Playwright target (e2e/table.spec.ts): ids and labels
  // are part of that test.
  import Table from '$lib/table/Table.svelte';
  import IconButton from '$lib/button/IconButton.svelte';
  import Choice from '$lib/tag/Choice.svelte';
  import dots from '$lib/icons/dots.js';
  import fileText from '$lib/icons/file-text.js';
  import folder from '$lib/icons/folder.js';
  import notebook from '$lib/icons/notebook.js';
  import type { TableColumn, TableSize, TableSort, TableStatus } from '$lib/table/types';
  import { scrollbar } from '$lib/scrollbar/scrollbar.js';
  import '$lib/styles/scrollbar.css';
  import DemoStage from '../DemoStage.svelte';

  type Page = {
    id: string;
    name: string;
    note: string;
    type: string;
    updated: string;
    words: number;
    owner: string;
    kind: 'page' | 'folder' | 'journal';
  };
  const pages: Page[] = [
    {
      id: 'p1',
      name: 'Aurora research',
      note: 'Draft',
      type: 'Note',
      updated: '2026-11-21',
      words: 1840,
      owner: 'Eki',
      kind: 'page'
    },
    {
      id: 'p2',
      name: 'Borealis roadmap',
      note: 'Shared',
      type: 'Project',
      updated: '2026-11-19',
      words: 420,
      owner: 'Eki',
      kind: 'folder'
    },
    {
      id: 'p3',
      name: 'Morning pages',
      note: 'Daily',
      type: 'Journal',
      updated: '2026-11-22',
      words: 12650,
      owner: 'Eki',
      kind: 'journal'
    },
    {
      id: 'p4',
      name: 'A page with a very long name that has to truncate in its column',
      note: 'Long',
      type: 'Note',
      updated: '2026-10-02',
      words: 96,
      owner: 'Guest',
      kind: 'page'
    },
    {
      id: 'p5',
      name: 'Reading list',
      note: '',
      type: 'List',
      updated: '2026-09-14',
      words: 310,
      owner: 'Eki',
      kind: 'page'
    }
  ];
  const icons = { page: fileText, folder, journal: notebook };
  const date = (iso: string) =>
    new Date(iso).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });

  const columns: TableColumn<Page>[] = [
    { key: 'name', label: 'Name', kind: 'lead', start: (p) => icons[p.kind], sortable: true },
    { key: 'type', label: 'Type', kind: 'tag', width: 120 },
    {
      key: 'updated',
      label: 'Updated',
      kind: 'meta',
      width: 140,
      value: (p) => date(p.updated),
      sortable: true
    },
    {
      key: 'words',
      label: 'Words',
      kind: 'number',
      width: 120,
      value: (p) => p.words.toLocaleString('en-GB'),
      sortable: true
    },
    { key: 'actions', label: 'Actions', kind: 'actions' }
  ];

  // Interactive: sort locally (the Table never sorts)
  let sort = $state<TableSort | null>({ key: 'updated', direction: 'descending' });
  let selected = $state<string[]>(['p2']);
  let last = $state('nothing yet');
  const sorted = $derived.by(() => {
    if (!sort) return pages;
    const { key, direction } = sort;
    const out = [...pages].sort((a, b) => {
      const x = a[key as keyof Page];
      const y = b[key as keyof Page];
      return x < y ? -1 : x > y ? 1 : 0;
    });
    return direction === 'descending' ? out.reverse() : out;
  });

  // L: a second line in the lead and number cells
  const twoLine: TableColumn<Page>[] = [
    {
      key: 'name',
      label: 'Name',
      kind: 'lead',
      start: (p) => icons[p.kind],
      secondary: (p) => p.note
    },
    {
      key: 'owner',
      label: 'Owner',
      kind: 'text',
      width: 140,
      secondary: (p) => (p.owner === 'Eki' ? 'Owner' : 'Viewer')
    },
    { key: 'type', label: 'Type', kind: 'tag', width: 140 },
    {
      key: 'words',
      label: 'Words',
      kind: 'number',
      width: 140,
      value: (p) => p.words.toLocaleString('en-GB'),
      secondary: (p) => `${Math.ceil(p.words / 250)} min`
    }
  ];

  // Long and wide: many rows and columns
  const many = Array.from({ length: 30 }, (_, i) => ({
    ...pages[i % pages.length],
    id: `r${i + 1}`,
    name: `${pages[i % pages.length].name} ${i + 1}`
  }));
  const wide: TableColumn<Page>[] = [
    { key: 'name', label: 'Name', kind: 'lead', width: 240, start: (p) => icons[p.kind] },
    ...['Status', 'Area', 'Priority', 'Owner', 'Created', 'Due', 'Words'].map(
      (label, i): TableColumn<Page> => ({
        key: label.toLowerCase(),
        label,
        kind: i === 6 ? 'number' : 'text',
        width: 160,
        value: (p) => (i === 6 ? p.words : `${label} ${p.id}`)
      })
    )
  ];

  let status = $state<TableStatus>('loading');
  let retried = $state(0);
  let size = $state<TableSize>('m');
</script>

{#snippet menu(p: Page)}
  <IconButton
    label="Actions for {p.name}"
    icon={dots}
    variant="tertiary"
    tone="neutral"
    size="s"
    onclick={() => (last = `actions ${p.name}`)}
  />
{/snippet}

<DemoStage title="Table">
  {#snippet intro()}
    <p>
      <code
        >&lt;Table caption="…" {'{columns}'} {'{rows}'} bind:selected sort onsort rowHref&gt;</code
      >, a native <code>&lt;table&gt;</code>. Last action: <output id="state">{last}</output>.
    </p>
  {/snippet}

  <section id="sizes">
    <h2 class="eds-text-label-s-medium">Sizes</h2>
    {#each ['s', 'm', 'l'] as const as s (s)}
      <div class="stack" id="size-{s}">
        <Table caption="Pages, size {s.toUpperCase()}" size={s} {columns} rows={pages.slice(0, 3)}>
          {#snippet actions(p)}{@render menu(p)}{/snippet}
        </Table>
      </div>
    {/each}
  </section>

  <section id="interactive">
    <h2 class="eds-text-label-s-medium">Sorting, row links, selection</h2>
    <p class="eds-text-body-s-regular">
      Selected: <output id="selected">{selected.join(', ') || 'none'}</output>. Sort:
      <output id="sort">{sort ? `${sort.key} ${sort.direction}` : 'none'}</output>.
    </p>
    <Table
      caption="Pages"
      {columns}
      rows={sorted}
      {sort}
      onsort={(next) => ((sort = next), (last = `sort ${next.key} ${next.direction}`))}
      rowHref={(p) => `#${p.id}`}
      selectable
      bind:selected
    >
      {#snippet actions(p)}{@render menu(p)}{/snippet}
    </Table>
  </section>

  <section id="two-line">
    <h2 class="eds-text-label-s-medium">L: two-line cells and column rules</h2>
    <Table caption="Pages with details" size="l" columns={twoLine} rows={pages} columnRules />
  </section>

  <section id="scrolling">
    <h2 class="eds-text-label-s-medium">Long and wide: sticky header and first column</h2>
    <Choice
      label="Size"
      bind:value={size}
      options={[
        { value: 's', label: 'S' },
        { value: 'm', label: 'M' },
        { value: 'l', label: 'L' }
      ]}
    />
    <Table
      id="scroll-table"
      caption="Many pages"
      {size}
      columns={wide}
      rows={many}
      maxHeight={320}
      stickyFirstColumn
      selectable
    />
  </section>

  <section id="view-scroll">
    <h2 class="eds-text-label-s-medium">
      scroll="none": the view scrolls, the header sticks to it
    </h2>
    <div class="view eds-scroll" use:scrollbar>
      <div class="bar eds-text-label-s-medium">App bar</div>
      <Table caption="Pages in a scrolling view" scroll="none" {columns} rows={many}>
        {#snippet actions(p)}{@render menu(p)}{/snippet}
      </Table>
    </div>
  </section>

  <section id="states">
    <h2 class="eds-text-label-s-medium">Loading, Empty, Error</h2>
    <Choice
      label="Status"
      bind:value={status}
      options={[
        { value: 'loading', label: 'Loading' },
        { value: 'empty', label: 'Empty' },
        { value: 'error', label: 'Error' }
      ]}
    />
    <Table
      id="status-table"
      caption="Pages, {status}"
      {columns}
      rows={[]}
      {status}
      onretry={() => ((retried += 1), (last = `retry ${retried}`))}
    />
  </section>
</DemoStage>

<style>
  section {
    display: flex;
    flex-direction: column;
    gap: var(--space-16);
    margin-block-end: var(--space-32);
  }
  /* A view that scrolls, with a sticky app bar the table's header sticks
     below (--eds-table-sticky-top) */
  .view {
    --eds-table-sticky-top: var(--space-40);
    max-height: 320px;
    overflow: auto;
    border: var(--component-stroke) solid var(--color-border-subtle);
  }
  .bar {
    position: sticky;
    top: 0;
    z-index: 4;
    display: flex;
    align-items: center;
    height: var(--space-40);
    padding-inline: var(--space-12);
    background: var(--color-surface-foreground);
  }
  .stack {
    display: flex;
    flex-direction: column;
  }
</style>
