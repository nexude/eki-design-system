<script lang="ts">
  import { resolve } from '$app/paths';
  // CommandPalette (code overlays plan C10–C18): ⌘K / Ctrl K opens it, the
  // page filters a static list of pages and commands (C12), "slow" in the
  // query shows Loading, "fail" shows Error. Also the Playwright target
  // (e2e/command-palette.spec.ts): ids and labels are part of that test.
  import { goto } from '$app/navigation';
  import CommandPalette from '$lib/command-palette/CommandPalette.svelte';
  import Button from '$lib/button/Button.svelte';
  import Dialog from '$lib/dialog/Dialog.svelte';
  import TextField from '$lib/field/TextField.svelte';
  import layout from '$lib/icons/layout-dashboard.js';
  import users from '$lib/icons/users.js';
  import plus from '$lib/icons/plus.js';
  import table from '$lib/icons/table.js';
  import type {
    CommandEntry,
    CommandItem,
    CommandPaletteCloseReason,
    CommandPaletteSize,
    CommandPaletteStatus
  } from '$lib/command-palette/types';
  import DemoStage from '../DemoStage.svelte';

  let open = $state(false);
  let size = $state<CommandPaletteSize>('m');
  let query = $state('');
  let asTyped = $state(false);
  let last = $state('nothing yet');
  // A result that opens another overlay: focus must land in it (#58)
  let newProject = $state(false);
  const ran = (what: string) => () => (last = `ran ${what}`);
  const closed = (reason: CommandPaletteCloseReason) => {
    if (reason !== 'select') last = `closed: ${reason}`;
  };

  const pages = [
    'Project Aurora',
    'Project Borealis',
    'Lamp and light order',
    'Kitchen renovation',
    'Weekly groceries',
    'Reading list',
    'Travel plans 2027',
    'Garden notes',
    'Budget 2027',
    'Recipes'
  ];
  const commands: (CommandItem & { go?: string; dialog?: boolean })[] = [
    { label: 'Create project', shortcut: '⌘ N', icon: plus },
    { label: 'Invite people', shortcut: '⌘ I', icon: users },
    // An app navigates from a result (#58): this one goes to /table
    { label: 'Go to Table', icon: table, go: resolve('/table') },
    { label: 'New project…', icon: plus, dialog: true },
    { label: 'Archive project', disabled: true }
  ];

  const matches = (label: string) => label.toLowerCase().includes(query.trim().toLowerCase());
  const status = $derived<CommandPaletteStatus | undefined>(
    /fail/i.test(query) ? 'error' : /slow/i.test(query) ? 'loading' : undefined
  );
  const items = $derived.by<CommandEntry[]>(() => {
    const p = pages.filter(matches);
    // "New project…" (#58) shows only for a query starting with "new", so
    // the default list and the other tests' queries ("proj") are unchanged
    const c = commands.filter(
      (x) => matches(x.label) && (!x.dialog || query.trim().toLowerCase().startsWith('new'))
    );
    const out: CommandEntry[] = [];
    if (p.length) {
      out.push({ kind: 'heading', label: query ? 'Pages' : 'Recent' });
      for (const label of query ? p : p.slice(0, 4))
        out.push({ label, icon: layout, onselect: ran(label) });
    }
    if (p.length && c.length) out.push({ kind: 'divider' });
    if (c.length) {
      out.push({ kind: 'heading', label: 'Commands' });
      for (const { go, dialog, ...x } of c)
        out.push({
          ...x,
          labelCase: 'uppercase',
          onselect: go ? () => goto(go) : dialog ? () => (newProject = true) : ran(x.label)
        });
    }
    return out;
  });
  const shownStatus = $derived(status ?? (items.length ? undefined : 'empty'));

  // The app binds its own shortcut (C14)
  function onkeydown(event: KeyboardEvent) {
    if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
      event.preventDefault();
      query = '';
      open = !open;
    }
  }
</script>

<svelte:window {onkeydown} />

<DemoStage title="CommandPalette">
  {#snippet intro()}
    <p>
      <code>&lt;CommandPalette bind:open bind:value {'{items}'} /&gt;</code>; press ⌘K / Ctrl K.
      Type “slow” for Loading, “fail” for Error. Last action: <output id="state">{last}</output>.
    </p>
  {/snippet}

  <section>
    <div class="row">
      <Button
        label="Open M"
        variant="secondary"
        tone="neutral"
        onclick={() => ((size = 'm'), (query = ''), (open = true))}
      />
      <Button
        label="Open L"
        variant="secondary"
        tone="neutral"
        onclick={() => ((size = 'l'), (query = ''), (open = true))}
      />
      <label class="eds-text-ui-s-regular">
        <input type="checkbox" bind:checked={asTyped} /> Page titles as typed
      </label>
    </div>
  </section>

  <section id="filler">
    {#each Array.from({ length: 12 }, (_, i) => i + 1) as n (n)}
      <p class="eds-text-body-m-regular">Filler {n}, so the page can scroll behind the palette.</p>
    {/each}
  </section>

  <CommandPalette
    id="palette"
    bind:open
    bind:value={query}
    {size}
    {items}
    status={shownStatus}
    labelCase={asTyped ? 'asTyped' : 'uppercase'}
    onclose={closed}
  />

  <Dialog id="new-project" bind:open={newProject} title="New project">
    <TextField label="Name" />
  </Dialog>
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
</style>
