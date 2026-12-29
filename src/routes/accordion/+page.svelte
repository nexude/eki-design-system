<script lang="ts">
  // Accordion (code Accordion plan): both variants and sizes, a start icon,
  // actions, a disabled item and a wrapped title, plus the behaviour cases.
  // Also the Playwright target (e2e/accordion.spec.ts): ids are part of that
  // test.
  import Accordion from '$lib/accordion/Accordion.svelte';
  import AccordionItem from '$lib/accordion/AccordionItem.svelte';
  import type { AccordionVariant } from '$lib/accordion/types';
  import type { ContainerSize } from '$lib/card/types';
  import IconButton from '$lib/button/IconButton.svelte';
  import dotsVertical from '$lib/icons/dots-vertical.js';
  import truck from '$lib/icons/truck.js';
  import Tag from '$lib/tag/Tag.svelte';
  import DemoStage from '../DemoStage.svelte';

  const sizes: ContainerSize[] = ['m', 'l'];
  const variants: AccordionVariant[] = ['flush', 'outline'];
  const body = 'Body: any content. It opens below the header; the whole header toggles it.';
  let shippingOpen = $state(false);
  let draft = $state('');
  let actionClicks = $state(0);
</script>

<DemoStage title="Accordion">
  {#snippet intro()}
    <p>
      <code
        >&lt;Accordion&gt;&lt;AccordionItem
        title="Shipping"&gt;…&lt;/AccordionItem&gt;&lt;/Accordion&gt;</code
      >. For FAQs, settings sections and details people open as needed; not for navigation.
      Accordions set their own size (M by default), so the Size switch above doesn't change them.
    </p>
  {/snippet}

  {#each sizes as size (size)}
    <section id="size-{size}">
      <h2 class="eds-text-label-s-medium">Size {size.toUpperCase()}</h2>
      <div class="grid">
        {#each variants as variant (variant)}
          <Accordion {variant} {size}>
            <AccordionItem title="Accordion title">
              <p>{body}</p>
            </AccordionItem>
            <AccordionItem title="Second item (open)" open>
              <p>{body}</p>
              <p>A second part, spaced by the container gap.</p>
            </AccordionItem>
            <AccordionItem title="Start icon and actions" icon={truck}>
              {#snippet actions()}
                <Tag label="New" size={size === 'l' ? 'm' : 's'} />
                <IconButton
                  icon={dotsVertical}
                  label="Options"
                  variant="tertiary"
                  tone="neutral"
                  onclick={() => actionClicks++}
                />
              {/snippet}
              <p>{body}</p>
            </AccordionItem>
            <AccordionItem
              title="A long title that wraps onto a second line, with the chevron on the first"
            >
              <p>{body}</p>
            </AccordionItem>
            <AccordionItem title="Disabled" disabled>
              <p>{body}</p>
            </AccordionItem>
          </Accordion>
        {/each}
      </div>
    </section>
  {/each}

  <section>
    <h2 class="eds-text-label-s-medium">Behaviour</h2>
    <div class="grid">
      <div>
        <h3 class="eds-text-ui-s-regular secondary">Single: opening one closes the others</h3>
        <Accordion id="single" type="single" headingLevel={4}>
          <AccordionItem title="Step 1" open>
            <p>{body}</p>
          </AccordionItem>
          <AccordionItem title="Step 2">
            <p>{body}</p>
          </AccordionItem>
          <AccordionItem title="Step 3">
            <p>Searchable text: kumquat.</p>
          </AccordionItem>
        </Accordion>
      </div>
      <div>
        <h3 class="eds-text-ui-s-regular secondary">Multiple, bound, deep-linkable</h3>
        <Accordion id="multiple" variant="outline">
          <AccordionItem title="Shipping" id="shipping" bind:open={shippingOpen}>
            <label class="eds-text-ui-s-regular">
              Note <input id="draft" bind:value={draft} />
            </label>
          </AccordionItem>
          <AccordionItem title="Returns" id="returns">
            <p id="refunds">Refunds take 5 working days.</p>
          </AccordionItem>
        </Accordion>
        <p class="eds-text-ui-s-regular secondary" id="state">
          Shipping {shippingOpen ? 'open' : 'closed'}, draft "{draft}"
        </p>
        <p class="eds-text-ui-s-regular secondary" id="action-clicks">
          Options pressed: {actionClicks}
        </p>
      </div>
    </div>
  </section>
</DemoStage>

<style>
  section {
    margin-top: var(--space-32);
  }
  .grid {
    display: grid;
    align-items: start;
    grid-template-columns: repeat(auto-fill, minmax(400px, 1fr));
    gap: var(--space-24);
    margin-top: var(--space-16);
  }
  p,
  h3 {
    margin: 0;
  }
  h3 {
    margin-bottom: var(--space-8);
    font-weight: 400;
  }
  .secondary {
    color: var(--color-text-secondary);
  }
</style>
