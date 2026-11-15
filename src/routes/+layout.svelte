<script lang="ts">
  import '$lib/styles/tokens.css';
  import '$lib/styles/fonts.css';
  let { children } = $props();
</script>

<svelte:head><title>EDS demo</title></svelte:head>

{@render children()}

<style>
  :global(body) {
    margin: 0;
    background: var(--color-surface-background);
    color: var(--color-text-primary);
    font-family: var(--font-body);
  }
</style>
