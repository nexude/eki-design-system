<script lang="ts">
  // A Drawer with an opener button and a bound `open`, for tests/drawer.test.ts
  import Drawer from '../src/lib/drawer/Drawer.svelte';
  import type { DrawerProps } from '../src/lib/drawer/types.js';

  // svelte-ignore custom_element_props_identifier
  let { open = $bindable(false), ...props }: Partial<DrawerProps> = $props();
</script>

<button type="button" onclick={() => (open = true)}>Open</button>
<output data-testid="open">{open}</output>
<Drawer bind:open title="Filters" {...props}>
  <p>Body text.</p>
</Drawer>
