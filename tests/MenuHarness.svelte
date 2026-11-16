<script lang="ts">
  // Test-only: a Menu with a Button trigger and the entries the keyboard
  // tests walk through (tests/menu.test.ts).
  import Menu from '../src/lib/menu/Menu.svelte';
  import Button from '../src/lib/button/Button.svelte';
  import type { MenuEntry, MenuProps } from '../src/lib/menu/types.js';

  // svelte-ignore custom_element_props_identifier
  let {
    selected = [] as string[],
    entries,
    ...rest
  }: { selected?: string[]; entries?: MenuEntry[] } & Partial<MenuProps> = $props();
  let pinned = $state(true);
  const items: MenuEntry[] = $derived(
    entries ?? [
      { kind: 'heading', label: 'Page' },
      { label: 'Open', onselect: () => selected.push('Open') },
      { label: 'Share', disabled: true, onselect: () => selected.push('Share') },
      { kind: 'divider' },
      { label: 'Export', submenu: [{ label: 'PDF', onselect: () => selected.push('PDF') }] },
      { kind: 'checkbox', label: 'Pinned', checked: pinned, ontoggle: (v) => (pinned = v) },
      { label: 'Delete', tone: 'danger', onselect: () => selected.push('Delete') }
    ]
  );
</script>

<Menu label="Page actions" {items} {...rest}>
  {#snippet trigger(props)}
    <Button {...props} label="Actions" />
  {/snippet}
</Menu>
