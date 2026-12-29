<script lang="ts">
  // An Accordion with three items, a bound first item and a disabled one,
  // for tests/accordion.test.ts
  import Accordion from '../src/lib/accordion/Accordion.svelte';
  import AccordionItem from '../src/lib/accordion/AccordionItem.svelte';
  import type { AccordionProps } from '../src/lib/accordion/types.js';

  // svelte-ignore custom_element_props_identifier
  let {
    first = $bindable(false),
    second = false,
    ...props
  }: Partial<AccordionProps> & { first?: boolean; second?: boolean } = $props();
</script>

<output data-testid="first">{first ? 'open' : 'closed'}</output>
<Accordion {...props}>
  <AccordionItem title="Shipping" id="shipping" bind:open={first}>
    {#snippet actions()}<button type="button">Edit</button>{/snippet}
    <p>Ships in 2 days</p>
  </AccordionItem>
  <AccordionItem title="Returns" open={second}>
    <p id="refunds">Refunds take 5 days</p>
  </AccordionItem>
  <AccordionItem title="Warranty" disabled open>
    <p>Two years</p>
  </AccordionItem>
</Accordion>
