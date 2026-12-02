<script lang="ts">
  // A dropdown Tag as a Menu trigger (#77), for tests/tag.test.ts
  import Menu from '../src/lib/menu/Menu.svelte';
  import Tag from '../src/lib/tag/Tag.svelte';

  let { active = false, onclick }: { active?: boolean; onclick?: () => void } = $props();
</script>

<Menu label="Topics" items={[{ label: 'Design' }, { label: 'Garden' }]}>
  {#snippet trigger(props)}
    <Tag
      {...props}
      onclick={(e: MouseEvent) => (props.onclick(e), onclick?.())}
      variant="dropdown"
      size="m"
      label="All topics"
      isSelected={active}
    />
  {/snippet}
</Menu>
