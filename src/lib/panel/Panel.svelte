<script lang="ts">
  // EDS Panel (code Card and Panel plan, C10–C12). A section or dashboard
  // tile: an uppercase heading with a link arrow (Link) or a row of tabs
  // (Tabs) after it and a fold chevron before it (Accordion), then Tag,
  // Action and menu, a divider and the Body. The look lives in panel.css (D1).
  import '../styles/panel.css';
  import '../styles/scrollbar.css';
  import { scrollbar } from '../scrollbar/scrollbar.js';
  import Button from '../button/Button.svelte';
  import IconButton from '../button/IconButton.svelte';
  import Tag from '../tag/Tag.svelte';
  import arrowRight from '../icons/arrow-right.js';
  import chevronDown from '../icons/chevron-down.js';
  import type { PanelProps } from './types.js';

  // svelte-ignore custom_element_props_identifier
  let {
    title,
    size = 'm',
    surface = 'outline',
    headingLevel = 2,
    href,
    collapsible = false,
    open = $bindable(true),
    tabs,
    scrolls = false,
    tag,
    action,
    menu,
    footer,
    children,
    class: className = '',
    ...rest
  }: PanelProps = $props();

  const id = $props.id();
  const titleId = `${id}-title`;
  const contentId = `${id}-content`;
  // The header's controls: IconButton / Button / Tag S in M panels, M in L
  const controlSize = $derived(size === 'l' ? 'm' : 's');
  const isOpen = $derived(!collapsible || open);

  // The scrollbar's hover only on a content that scrolls (#107)
  function scrollbarIf(node: HTMLElement, on: boolean) {
    let handle = on ? scrollbar(node) : undefined;
    return {
      update(next: boolean) {
        if (next && !handle) handle = scrollbar(node);
        else if (!next && handle) {
          handle.destroy();
          handle = undefined;
        }
      },
      destroy() {
        handle?.destroy();
      }
    };
  }
</script>

<section
  {...rest}
  class={['eds-panel', className].filter(Boolean).join(' ')}
  data-size={size}
  data-surface={surface}
  data-open={isOpen ? '' : undefined}
  aria-labelledby={titleId}
>
  <div class="eds-panel__header">
    <div class="eds-panel__start" data-size={controlSize}>
      {#if collapsible}
        <IconButton
          class="eds-panel__chevron"
          icon={chevronDown}
          label={open ? `Collapse ${title}` : `Expand ${title}`}
          variant="tertiary"
          tone="neutral"
          aria-expanded={open}
          aria-controls={contentId}
          onclick={() => (open = !open)}
        />
      {/if}
      <svelte:element this={`h${headingLevel}`} class="eds-panel__title" id={titleId}>
        {title}
      </svelte:element>
      {#if href !== undefined}
        <IconButton
          {href}
          icon={arrowRight}
          label={`Open ${title}`}
          variant="tertiary"
          tone="neutral"
        />
      {/if}
      {#if tabs}<div class="eds-panel__tabs">{@render tabs()}</div>{/if}
    </div>
    {#if tag || action || menu}
      <div class="eds-panel__end" data-size={controlSize}>
        {#if tag}<Tag label={tag.label} status={tag.status} size={controlSize} />{/if}
        {#if action}
          <Button
            label={action.label}
            startIcon={action.icon}
            href={action.href}
            onclick={action.onclick}
            variant="primary"
            tone="brand"
          />
        {/if}
        {#if menu}{@render menu()}{/if}
      </div>
    {/if}
  </div>
  <!-- Folded: hidden, but mounted, so what's inside keeps its state (C11) -->
  <!-- scrolls, in a panel of fixed height: the content scrolls, with the EDS
       scrollbar at the panel's edge: S in M panels, M in L (#107) -->
  <div
    class={['eds-panel__content', scrolls && 'eds-scroll'].filter(Boolean).join(' ')}
    id={contentId}
    hidden={!isOpen}
    data-scroll-width={scrolls && size !== 'l' ? 's' : undefined}
    use:scrollbarIf={scrolls}
  >
    {#if children}<div class="eds-panel__body">{@render children()}</div>{/if}
  </div>
  {#if footer}
    <div class="eds-panel__footer" hidden={!isOpen}>{@render footer()}</div>
  {/if}
</section>
