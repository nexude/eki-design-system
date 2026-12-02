<script lang="ts">
  // Tooltips on a Button (description), a second Button (warm-up), a static
  // span (overflow), an IconButton (label) and a Toggletip, for
  // tests/tooltip.test.ts
  import Tooltip from '../src/lib/tooltip/Tooltip.svelte';
  import Toggletip from '../src/lib/tooltip/Toggletip.svelte';
  import Button from '../src/lib/button/Button.svelte';
  import IconButton from '../src/lib/button/IconButton.svelte';
  import archive from '../src/lib/icons/archive.js';

  let { iconTooltip = true }: { iconTooltip?: boolean } = $props();
</script>

<Tooltip text="Moves the page to Trash">
  {#snippet trigger(props)}<Button {...props} label="Archive" />{/snippet}
</Tooltip>
<Tooltip text="Copies the link">
  {#snippet trigger(props)}<Button {...props} label="Copy" />{/snippet}
</Tooltip>
<Tooltip text="A long page name" overflow>
  {#snippet trigger(props)}<span {...props} data-testid="name">A long page name</span>{/snippet}
</Tooltip>
<IconButton icon={archive} label="Archive page" tooltip={iconTooltip} />
<Tooltip text="Opens the settings">
  {#snippet trigger(props)}<IconButton {...props} icon={archive} label="Settings" />{/snippet}
</Tooltip>
<Toggletip label="About statuses" text="Statuses order the board's columns." />
