<script lang="ts">
  // Test-only: a parent checkbox over two Level 2 options, with real state
  // (tests/menu.test.ts).
  import Menu from '../src/lib/menu/Menu.svelte';
  import Button from '../src/lib/button/Button.svelte';
  import type { MenuEntry } from '../src/lib/menu/types.js';

  let work = $state(true);
  let home = $state(false);
  const items: MenuEntry[] = $derived([
    { kind: 'checkbox', label: 'All', checked: false, ontoggle: () => {} },
    { kind: 'checkbox', label: 'Work', level: 2, checked: work, ontoggle: (v) => (work = v) },
    { kind: 'checkbox', label: 'Home', level: 2, checked: home, ontoggle: (v) => (home = v) }
  ]);
</script>

<Menu label="Filters" {items}>
  {#snippet trigger(props)}
    <Button {...props} label="Actions" />
  {/snippet}
</Menu>
