<script lang="ts">
  // Drawer (code overlays plan C3–C9): End and Start at M and L, a Bottom
  // sheet, a filter form that's dirty once changed, long content, and the
  // 288 navigation drawer Second Brain uses. Also the Playwright target
  // (e2e/drawer.spec.ts): ids and labels are part of that test.
  import Drawer from '$lib/drawer/Drawer.svelte';
  import Button from '$lib/button/Button.svelte';
  import Checkbox from '$lib/checkbox/Checkbox.svelte';
  import type { DrawerCloseReason, DrawerPlacement, DrawerWidth } from '$lib/drawer/types';
  import DemoStage from '../DemoStage.svelte';

  const sides: { placement: DrawerPlacement; width: DrawerWidth }[] = [
    { placement: 'end', width: 'm' },
    { placement: 'end', width: 'l' },
    { placement: 'start', width: 'm' },
    { placement: 'start', width: 'l' }
  ];
  let openSide = $state<string | null>(null);
  let sheet = $state(false);
  let filters = $state(false);
  let long = $state(false);
  let nav = $state(false);

  let last = $state('nothing yet');
  const closed = (what: string) => (reason: DrawerCloseReason) => (last = `${what}: ${reason}`);

  // The filter form: dirty once a box changes
  const initial = { open: true, done: false, mine: false };
  let picks = $state({ ...initial });
  const dirty = $derived(
    picks.open !== initial.open || picks.done !== initial.done || picks.mine !== initial.mine
  );
  const openFilters = () => {
    picks = { ...initial };
    filters = true;
  };
</script>

<DemoStage title="Drawer">
  {#snippet intro()}
    <p>
      <code>&lt;Drawer bind:open title="…" placement="end"&gt;body&lt;/Drawer&gt;</code>, a native
      modal <code>&lt;dialog&gt;</code>. Last action: <output id="state">{last}</output>.
    </p>
  {/snippet}

  <section id="sides">
    <h2 class="eds-text-label-s-medium">End and Start</h2>
    <div class="row">
      {#each sides as s (s.placement + s.width)}
        <Button
          label="{s.placement} {s.width.toUpperCase()}"
          variant="secondary"
          tone="neutral"
          onclick={() => (openSide = s.placement + s.width)}
        />
      {/each}
    </div>
    {#each sides as s (s.placement + s.width)}
      <Drawer
        id="drawer-{s.placement}-{s.width}"
        open={openSide === s.placement + s.width}
        placement={s.placement}
        width={s.width}
        title="Project details"
        secondary={{ label: 'Reset' }}
        primary={{ label: 'Apply', onclick: () => ((openSide = null), (last = 'Apply')) }}
        onclose={(reason) => ((openSide = null), closed(`${s.placement} ${s.width}`)(reason))}
      >
        <p>Details of the selected item, filters or a secondary form, while the page stays put.</p>
      </Drawer>
    {/each}
  </section>

  <section id="cases">
    <h2 class="eds-text-label-s-medium">Bottom sheet, a form, long content, navigation</h2>
    <div class="row">
      <Button
        label="Bottom sheet"
        variant="secondary"
        tone="neutral"
        onclick={() => (sheet = true)}
      />
      <Button label="Filters" variant="secondary" tone="neutral" onclick={openFilters} />
      <Button
        label="Long content"
        variant="secondary"
        tone="neutral"
        onclick={() => (long = true)}
      />
      <Button label="Navigation" variant="secondary" tone="neutral" onclick={() => (nav = true)} />
    </div>

    <Drawer
      id="sheet"
      bind:open={sheet}
      placement="bottom"
      title="Share project"
      primary={{ label: 'Done', onclick: () => ((sheet = false), (last = 'Done')) }}
      onclose={closed('sheet')}
    >
      <p>Drag the handle or the header down to close it.</p>
    </Drawer>

    <Drawer
      id="filters"
      bind:open={filters}
      title="Filters"
      {dirty}
      onsubmit={() => ((filters = false), (last = 'filters applied'))}
      secondary={{ label: 'Reset' }}
      primary={{ label: 'Apply' }}
      onclose={closed('filters')}
    >
      <Checkbox label="Open" bind:checked={picks.open} />
      <Checkbox label="Done" bind:checked={picks.done} />
      <Checkbox label="Assigned to me" bind:checked={picks.mine} />
    </Drawer>

    <Drawer
      id="long"
      bind:open={long}
      width="l"
      title="Activity"
      primary={{ label: 'Close', onclick: () => (long = false) }}
      onclose={closed('long')}
    >
      {#each Array.from({ length: 40 }, (_, i) => i + 1) as n (n)}
        <p>Entry {n}: the body scrolls while the header and the footer stay in place.</p>
      {/each}
    </Drawer>

    <Drawer
      id="nav"
      bind:open={nav}
      placement="start"
      title="Second Brain"
      style="--eds-drawer-width: 288px"
      onclose={closed('nav')}
    >
      <nav class="nav">
        {#each ['Dashboard', 'Library', 'Journal', 'Shopping', 'Settings'] as item (item)}
          <a href="#{item.toLowerCase()}" onclick={() => (nav = false)}>{item}</a>
        {/each}
      </nav>
    </Drawer>
  </section>

  <section id="filler">
    <h2 class="eds-text-label-s-medium">Page content</h2>
    {#each Array.from({ length: 12 }, (_, i) => i + 1) as n (n)}
      <p class="eds-text-body-m-regular">Filler {n}, so the page can scroll behind a drawer.</p>
    {/each}
  </section>
</DemoStage>

<style>
  section {
    margin-block-end: var(--space-32);
  }
  .row {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: var(--space-16);
  }
  .nav {
    display: flex;
    flex-direction: column;
    gap: var(--space-8);
  }
  .nav a {
    color: var(--color-text-primary);
  }
</style>
