<script lang="ts">
  // EDS Accordion (code Accordion plan, C1–C6): a group of AccordionItem.
  // Flush = rows with rails; Outline = each item in its own border. Not for
  // navigation. The look lives in accordion.css (D1).
  import '../styles/accordion.css';
  import { setAccordion } from './context.js';
  import type { AccordionProps } from './types.js';

  // svelte-ignore custom_element_props_identifier
  let {
    variant = 'flush',
    size = 'm',
    type = 'multiple',
    headingLevel = 3,
    children,
    class: className = '',
    ...rest
  }: AccordionProps = $props();

  const items = new Set<() => void>();

  setAccordion({
    get size() {
      return size;
    },
    get type() {
      return type;
    },
    get headingLevel() {
      return headingLevel;
    },
    register(close) {
      items.add(close);
      return () => items.delete(close);
    },
    opened(close) {
      if (type !== 'single') return;
      for (const other of items) if (other !== close) other();
    }
  });
</script>

<div
  {...rest}
  class={['eds-accordion', className].filter(Boolean).join(' ')}
  data-variant={variant}
  data-size={size}
>
  {@render children?.()}
</div>
