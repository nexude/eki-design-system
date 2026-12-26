<script lang="ts">
  import LoadRegion from '$lib/load-region/LoadRegion.svelte';
  import type { LoadRegionProps } from '$lib/load-region/types';
  // svelte-ignore custom_element_props_identifier
  let props: Omit<LoadRegionProps, 'children'> = $props();
</script>

<LoadRegion {...props} data-testid="region">
  {#snippet children(region)}
    <div data-testid="line">{@render region.status()}</div>
    <output data-testid="view">{region.phase} {region.skeleton} {region.held}</output>
  {/snippet}
</LoadRegion>
