<script lang="ts">
  // A CommandPalette with a bound `open` and query, for tests/command-palette.test.ts
  import CommandPalette from '../src/lib/command-palette/CommandPalette.svelte';
  import type { CommandPaletteProps } from '../src/lib/command-palette/types.js';

  // svelte-ignore custom_element_props_identifier
  let {
    open = $bindable(true),
    value = $bindable(''),
    ...props
  }: Partial<CommandPaletteProps> = $props();
</script>

<output data-testid="open">{open}</output>
<output data-testid="value">{value}</output>
<CommandPalette bind:open bind:value {...props} />
