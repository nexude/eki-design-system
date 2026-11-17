<script lang="ts">
  // A Dialog with an opener button and a bound `open`, for tests/dialog.test.ts
  import Dialog from '../src/lib/dialog/Dialog.svelte';
  import type { DialogProps } from '../src/lib/dialog/types.js';

  // svelte-ignore custom_element_props_identifier
  let { open = $bindable(false), ...props }: Partial<DialogProps> = $props();
</script>

<button type="button" onclick={() => (open = true)}>Open</button>
<output data-testid="open">{open}</output>
<Dialog bind:open title="Rename page" {...props}>
  <p>Body text.</p>
</Dialog>
