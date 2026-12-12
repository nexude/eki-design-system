<script lang="ts">
  // Panel (code Card and Panel plan): both surfaces, Link, Tabs and
  // Accordion, both sizes, plus the behaviour cases. Also the Playwright target
  // (e2e/panel.spec.ts): ids are part of that test.
  import Panel from '$lib/panel/Panel.svelte';
  import Button from '$lib/button/Button.svelte';
  import IconButton from '$lib/button/IconButton.svelte';
  import type { ContainerSize } from '$lib/card/types';
  import type { PanelSurface } from '$lib/panel/types';
  import dotsVertical from '$lib/icons/dots-vertical.js';
  import plus from '$lib/icons/plus.js';
  import DemoStage from '../DemoStage.svelte';

  const sizes: ContainerSize[] = ['m', 'l'];
  const surfaces: PanelSurface[] = ['outline', 'muted'];
  const body = 'Body: any content (text, lists, a form, a chart).';
  let open = $state(true);
  let draft = $state('');
  let added = $state(0);
  // Tabs: a stand-in tab row until Tabs is in code
  const tabNames = ['Overview', 'Activity', 'Members', 'Files'];
  let tab = $state('Overview');
</script>

{#snippet tabRow()}
  <div class="tabrow" role="tablist" aria-label="Views">
    {#each tabNames as name (name)}
      <button
        type="button"
        role="tab"
        aria-selected={tab === name}
        tabindex={tab === name ? 0 : -1}
        onclick={() => (tab = name)}>{name}</button
      >
    {/each}
  </div>
{/snippet}

{#snippet menu()}
  <IconButton icon={dotsVertical} label="More actions" variant="tertiary" tone="neutral" />
{/snippet}

<DemoStage title="Panel">
  {#snippet intro()}
    <p>
      <code>&lt;Panel title="Tasks" href="/tasks"&gt;…&lt;/Panel&gt;</code>. Panels set their own
      size (M by default), so the Size switch above doesn't change them. A panel grows with its
      content; only one with <code>scrolls</code> is a scroll container.
    </p>
  {/snippet}

  {#each sizes as size (size)}
    <section id="size-{size}">
      <h2 class="eds-text-label-s-medium">Size {size.toUpperCase()}</h2>
      <div class="grid">
        {#each surfaces as surface (surface)}
          <Panel {size} {surface} title="Link" href="#link" {menu}>
            <p>{body}</p>
          </Panel>
          <Panel {size} {surface} title="Tabs" tabs={tabRow} {menu}>
            <p>{body}</p>
          </Panel>
          <Panel {size} {surface} title="Accordion" collapsible {menu}>
            <p>{body}</p>
          </Panel>
        {/each}
        <Panel
          {size}
          title="Full"
          href="#full"
          tag={{ label: 'Tag' }}
          action={{ label: 'Action', onclick: () => {} }}
          {menu}
        >
          <p>{body}</p>
          <p>A second part, spaced by the Content gap.</p>
          {#snippet footer()}
            <Button
              label="Action"
              variant="tertiary"
              tone="neutral"
              size={size === 'l' ? 'm' : 's'}
            />
            <Button
              label="Action"
              variant="tertiary"
              tone="neutral"
              size={size === 'l' ? 'm' : 's'}
            />
          {/snippet}
        </Panel>
        <Panel {size} title="Folded" collapsible open={false}>
          <p>{body}</p>
        </Panel>
      </div>
    </section>
  {/each}

  <section id="footer">
    <h2 class="eds-text-label-s-medium">Footer</h2>
    <p class="eds-text-ui-s-regular secondary">
      <code>footer</code>: a bar divided from the body like the header, for actions that stay put
      while the body scrolls (these panels are 280 px tall, with <code>scrolls</code>).
    </p>
    <div class="grid">
      {#each surfaces as surface (surface)}
        {#each sizes as size (size)}
          <Panel
            id="bar-{surface}-{size}"
            class="fixed"
            {size}
            {surface}
            title="To do"
            scrolls
            {menu}
          >
            <ul class="list">
              {#each Array.from({ length: 12 }, (_, i) => i + 1) as n (n)}
                <li>Item {n}</li>
              {/each}
            </ul>
            {#snippet footer()}
              <Button
                label="Add item"
                startIcon={plus}
                variant="tertiary"
                tone="neutral"
                size={size === 'l' ? 'm' : 's'}
              />
            {/snippet}
          </Panel>
        {/each}
      {/each}
      <Panel id="bar-folded" title="Folded with a footer" collapsible open={false}>
        <p>{body}</p>
        {#snippet footer()}
          <Button label="Add item" variant="tertiary" tone="neutral" size="s" />
        {/snippet}
      </Panel>
    </div>
  </section>

  <section>
    <h2 class="eds-text-label-s-medium">Behaviour</h2>
    <div class="grid">
      <Panel
        id="groceries"
        title="Groceries"
        surface="muted"
        collapsible
        bind:open
        action={{ label: 'Add', icon: plus, onclick: () => added++ }}
      >
        <label class="eds-text-ui-s-regular">
          Note <input id="draft" bind:value={draft} />
        </label>
      </Panel>
      <Panel id="heading" title="Heading level 3" headingLevel={3}>
        <p>{body}</p>
      </Panel>
    </div>
    <p class="eds-text-ui-s-regular secondary" id="state">
      Groceries {open ? 'open' : 'folded'}, added {added}, draft "{draft}"
    </p>
  </section>
</DemoStage>

<style>
  section {
    margin-top: var(--space-32);
  }
  .grid {
    display: grid;
    align-items: start;
    grid-template-columns: repeat(auto-fill, minmax(400px, 1fr));
    gap: var(--space-24);
    margin-top: var(--space-16);
  }
  p {
    margin: 0;
  }
  .secondary {
    color: var(--color-text-secondary);
  }
  /* The app's side of a scrolling body: only a fixed height; the panel's
     content scrolls, with the EDS scrollbar at its edge */
  .grid :global(.fixed) {
    height: 280px;
  }
  /* The demo's tab row: Figma Tabs (neutral underline), until Tabs is in code */
  .tabrow {
    display: flex;
  }
  .tabrow button {
    position: relative;
    padding: 0 var(--component-padding-x);
    border: 0;
    background: none;
    color: var(--color-text-secondary);
    font: inherit;
    font-weight: 500;
    font-size: var(--text-size-body-s);
    text-transform: uppercase;
    cursor: pointer;
  }
  :global(.eds-panel[data-size='l']) .tabrow button {
    font-size: var(--text-size-body-m);
  }
  .tabrow button[aria-selected='true'] {
    color: var(--color-text-primary);
    font-weight: 700;
  }
  .tabrow button[aria-selected='true']::after {
    position: absolute;
    inset: auto 0 0;
    height: var(--component-stroke-selected);
    background: var(--color-graphic-primary);
    content: '';
  }
  .list {
    margin: 0;
    padding: 0;
    list-style: none;
  }
</style>
