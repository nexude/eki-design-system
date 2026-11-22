<script lang="ts">
  // A Table with an actions snippet, a custom cell and a bound `selected`,
  // for tests/table.test.ts
  import Table from '../src/lib/table/Table.svelte';
  import type { TableProps } from '../src/lib/table/types.js';

  type Row = { id: string; name: string; words: number; type: string; due?: string };
  // svelte-ignore custom_element_props_identifier
  let {
    selected = $bindable([]),
    onaction = () => {},
    ...props
  }: Partial<TableProps<Row>> & { onaction?: (row: Row) => void } = $props();
</script>

<output data-testid="selected">{selected.join(',')}</output>
<Table caption="Pages" columns={[]} rows={[]} {...props} bind:selected>
  {#snippet actions(row)}
    <button type="button" onclick={() => onaction(row)}>Open {row.name}</button>
  {/snippet}
  {#snippet cell({ row, column })}
    <em data-testid="custom">{column.label}: {row.due ?? 'none'}</em>
  {/snippet}
</Table>
