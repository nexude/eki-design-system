<script lang="ts">
  // Tabs (code Tabs and Pagination plan): both sizes and widths, icons and
  // counts, a disabled tab, overflow, navigation links and a panel. Also the
  // Playwright target (e2e/tabs.spec.ts): ids are part of that test.
  import Tabs from '$lib/tabs/Tabs.svelte';
  import type { TabItem, TabsSize, TabsWidth } from '$lib/tabs/types';
  import activity from '$lib/icons/activity.js';
  import file from '$lib/icons/file.js';
  import home from '$lib/icons/home.js';
  import users from '$lib/icons/users.js';
  import DemoStage from '../DemoStage.svelte';

  const sizes: TabsSize[] = ['m', 'l'];
  const widths: TabsWidth[] = ['hug', 'fill'];
  const basic: TabItem[] = [
    { id: 'overview', label: 'Overview' },
    { id: 'activity', label: 'Activity' },
    { id: 'members', label: 'Members' },
    { id: 'files', label: 'Files' }
  ];
  const rich: TabItem[] = [
    { id: 'overview', label: 'Overview', icon: home },
    { id: 'activity', label: 'Activity', icon: activity, count: 12 },
    { id: 'members', label: 'Members', icon: users, count: 4 },
    { id: 'files', label: 'Files', icon: file, disabled: true }
  ];
  const many: TabItem[] = [
    'Overview',
    'Activity',
    'Members',
    'Files',
    'Settings',
    'Billing',
    'Integrations',
    'History'
  ].map((label) => ({ id: label.toLowerCase(), label }));
  const links: TabItem[] = [
    { id: 'all', label: 'All', href: '#all' },
    { id: 'open', label: 'Open', href: '#open' },
    { id: 'done', label: 'Done', href: '#done' }
  ];

  let value = $state('overview');
  let overflowValue = $state('overview');
</script>

<DemoStage title="Tabs">
  {#snippet intro()}
    <p>
      <code>&lt;Tabs label="Views" items={'{…}'} bind:value /&gt;</code>. Tabs switch views or
      sections; for a mode or filter of the same content, use Choice. Tabs set their own size.
    </p>
  {/snippet}

  {#each sizes as size (size)}
    <section id="size-{size}">
      <h2 class="eds-text-label-s-medium">Size {size.toUpperCase()}</h2>
      {#each widths as width (width)}
        <Tabs id="tabs-{size}-{width}" label="Views" items={basic} {size} {width} bind:value />
      {/each}
      <Tabs id="rich-{size}" label="Project" items={rich} {size} value="activity" />
    </section>
  {/each}

  <section>
    <h2 class="eds-text-label-s-medium">Overflow</h2>
    <p class="eds-text-ui-s-regular secondary">
      Tabs that don't fit clip behind a fade; "More tabs" lists the hidden ones.
    </p>
    <div class="narrow">
      <Tabs id="overflow" label="Workspace" items={many} bind:value={overflowValue} />
    </div>
    <p class="eds-text-ui-s-regular secondary" id="overflow-state">Selected: {overflowValue}</p>
  </section>

  <section>
    <h2 class="eds-text-label-s-medium">Navigation and panel</h2>
    <Tabs id="nav" label="Filter tasks" items={links} value="open" />
    <Tabs id="with-panel" label="Sections" items={basic} bind:value>
      {#snippet panel(id)}
        <p class="eds-text-ui-s-regular">Content of {id}.</p>
      {/snippet}
    </Tabs>
  </section>
</DemoStage>

<style>
  section {
    display: flex;
    flex-direction: column;
    gap: var(--space-24);
    margin-top: var(--space-32);
  }
  p {
    margin: 0;
  }
  .secondary {
    color: var(--color-text-secondary);
  }
  .narrow {
    width: 360px;
  }
  :global(#with-panel .eds-tabs__panel) {
    padding-block: var(--space-16);
  }
</style>
