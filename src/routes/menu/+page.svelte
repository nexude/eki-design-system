<script lang="ts">
  // Menu (code Menu plan): every size, the item kinds, single and multi
  // select, a submenu, the content states, label case and a context menu.
  // Also the Playwright target (e2e/menu.spec.ts): ids and labels are part
  // of that test.
  import Menu from '$lib/menu/Menu.svelte';
  import Button from '$lib/button/Button.svelte';
  import IconButton from '$lib/button/IconButton.svelte';
  import type { MenuEntry, MenuSize, MenuStatus } from '$lib/menu/types';
  import copy from '$lib/icons/copy.js';
  import share from '$lib/icons/share.js';
  import pencil from '$lib/icons/pencil.js';
  import trash from '$lib/icons/trash.js';
  import fileExport from '$lib/icons/file-export.js';
  import dotsVertical from '$lib/icons/dots-vertical.js';
  import chevronDown from '$lib/icons/chevron-down.js';
  import DemoStage from '../DemoStage.svelte';

  const sizes: MenuSize[] = ['s', 'm', 'l'];
  let last = $state('nothing yet');
  const did = (what: string) => () => (last = what);

  // Ctrl on Windows and Linux, ⌘ on Mac (#25)
  let mod = $state('Ctrl+');
  $effect(() => {
    if (/Mac|iPhone|iPad/.test(navigator.platform)) mod = '⌘';
  });

  const actions: MenuEntry[] = $derived([
    { kind: 'heading', label: 'Page' },
    { label: 'Copy link', icon: copy, shortcut: `${mod}C`, onselect: did('Copy link') },
    { label: 'Share', icon: share, disabled: true },
    { label: 'Rename', icon: pencil, onselect: did('Rename') },
    {
      label: 'Export',
      icon: fileExport,
      submenu: [
        { label: 'PDF', onselect: did('Export PDF') },
        { label: 'Markdown', onselect: did('Export Markdown') }
      ]
    },
    { kind: 'divider' },
    { label: 'Delete', icon: trash, tone: 'danger', onselect: did('Delete') }
  ]);

  const cities = ['Helsinki', 'Tampere', 'Turku', 'Oulu', 'Jyväskylä'];
  let city = $state('Helsinki');
  const single: MenuEntry[] = $derived(
    cities.map((c) => ({ label: c, selected: c === city, onselect: () => (city = c) }))
  );

  // All projects is the parent of the Level 2 projects: its state comes from
  // them, and toggling it checks or clears them all
  let projects = $state({ Work: true, Home: false, Hobby: true });
  let archived = $state(false);
  const multi: MenuEntry[] = $derived([
    { kind: 'heading', label: 'Show' },
    { kind: 'checkbox', label: 'All projects', checked: false, ontoggle: () => {} },
    ...Object.entries(projects).map(([name, on]) => ({
      kind: 'checkbox' as const,
      label: name,
      level: 2 as const,
      checked: on,
      ontoggle: (v: boolean) => (projects[name as keyof typeof projects] = v)
    })),
    { kind: 'spacer' },
    { kind: 'checkbox', label: 'Archived', checked: archived, ontoggle: (v) => (archived = v) }
  ]);

  const pages: MenuEntry[] = [
    { kind: 'heading', label: 'Pages' },
    { label: 'Lamp and light order', start: bulb, onselect: did('Lamp and light order') },
    { label: 'Lamp repair notes', start: wrench, onselect: did('Lamp repair notes') },
    { label: 'Open search', icon: copy, labelCase: 'uppercase', onselect: did('Open search') }
  ];

  const statuses: MenuStatus[] = ['loading', 'empty', 'error'];
  // Taller than the screen: capped 8 px from the edges, scrolls
  const long: MenuEntry[] = Array.from({ length: 40 }, (_, i) => ({
    label: `Option ${i + 1}`,
    onselect: did(`Option ${i + 1}`)
  }));

  let context = $state<{ x: number; y: number } | null>(null);
  let contextOpen = $state(false);
</script>

{#snippet bulb()}<span aria-hidden="true">💡</span>{/snippet}
{#snippet wrench()}<span aria-hidden="true">🔧</span>{/snippet}

<DemoStage title="Menu">
  {#snippet intro()}
    <p>
      <code>&lt;Menu label="Page actions" items={'{…}'}&gt;</code> with a <code>trigger</code>
      snippet that spreads its props on a Button. Last chosen: <output id="state">{last}</output>.
    </p>
  {/snippet}

  {#each sizes as size (size)}
    <section id="size-{size}">
      <h2 class="eds-text-label-s-medium">Size {size.toUpperCase()}</h2>
      <div class="row">
        <Menu label="Page actions" {size} items={actions}>
          {#snippet trigger(props)}
            <Button
              {...props}
              label="Actions"
              endIcon={chevronDown}
              variant="secondary"
              tone="neutral"
              {size}
            />
          {/snippet}
        </Menu>
        <Menu label="City" {size} items={single}>
          {#snippet trigger(props)}
            <Button
              {...props}
              label={city}
              endIcon={chevronDown}
              variant="secondary"
              tone="neutral"
              {size}
            />
          {/snippet}
        </Menu>
        {#if size !== 's'}
          <Menu label="Filters" {size} items={multi}>
            {#snippet trigger(props)}
              <Button {...props} label="Filters" variant="secondary" tone="neutral" {size} />
            {/snippet}
          </Menu>
        {/if}
      </div>
    </section>
  {/each}

  <section id="cases">
    <h2 class="eds-text-label-s-medium">Label case, states, placement</h2>
    <div class="row">
      <Menu label="Search results" items={pages} labelCase="asTyped">
        {#snippet trigger(props)}
          <Button {...props} label="Search results" variant="secondary" tone="neutral" />
        {/snippet}
      </Menu>
      {#each statuses as status (status)}
        <Menu label="Options {status}" items={[]} {status} onretry={did('Retry')}>
          {#snippet trigger(props)}
            <Button {...props} label="Status {status}" variant="secondary" tone="neutral" />
          {/snippet}
        </Menu>
      {/each}
      <Menu label="Long list" items={long}>
        {#snippet trigger(props)}
          <Button {...props} label="Long list" variant="secondary" tone="neutral" />
        {/snippet}
      </Menu>
      <span class="end">
        <Menu label="More actions" items={actions} placement="bottom-end">
          {#snippet trigger(props)}
            <IconButton
              {...props}
              icon={dotsVertical}
              label="More"
              variant="tertiary"
              tone="neutral"
            />
          {/snippet}
        </Menu>
      </span>
    </div>
    <div
      id="context-area"
      class="context eds-text-body-s-regular"
      role="region"
      aria-label="Context menu area"
      oncontextmenu={(e) => {
        e.preventDefault();
        context = { x: e.clientX, y: e.clientY };
        contextOpen = true;
      }}
    >
      Right-click here for a context menu
    </div>
    {#if context}
      <Menu label="Context" items={actions} at={context} bind:open={contextOpen} />
    {/if}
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
  .end {
    margin-inline-start: auto;
  }
  .context {
    display: grid;
    place-items: center;
    height: 160px;
    margin-block-start: var(--space-16);
    border: 1px dashed var(--color-border-input);
    color: var(--color-text-secondary);
  }
</style>
