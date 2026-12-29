<script lang="ts">
  // EDS Accordion item (code Accordion plan, C4–C10). The header is a
  // button in a heading; the body is a region that stays mounted when
  // closed, hidden="until-found" where the browser has it, so in-page
  // search can open it (C7). A URL hash naming the item, or an element in
  // its body, opens it (C8).
  import { onMount, tick } from 'svelte';
  import Icon from '../icon/Icon.svelte';
  import chevronDown from '../icons/chevron-down.js';
  import { getAccordion } from './context.js';
  import type { AccordionItemProps } from './types.js';

  // svelte-ignore custom_element_props_identifier
  let {
    title,
    icon,
    actions,
    disabled = false,
    open = $bindable(false),
    id,
    children,
    class: className = '',
    ...rest
  }: AccordionItemProps = $props();

  const accordion = getAccordion();
  const uid = $props.id();
  const headerId = `${uid}-header`;
  const regionId = `${uid}-region`;
  // The chevron and the actions: S in M items, M in L
  const controlSize = $derived(accordion?.size === 'l' ? 'm' : 's');
  const headingLevel = $derived(accordion?.headingLevel ?? 3);
  // A disabled item stays closed (Figma: Open has no effect on Disabled)
  const isOpen = $derived(open && !disabled);

  let root: HTMLDivElement;
  let region: HTMLDivElement;

  const close = () => (open = false);
  $effect(() => accordion?.register(close));
  $effect(() => {
    if (isOpen) accordion?.opened(close);
  });

  // Closed: hidden="until-found" where supported (beforematch opens it),
  // plain hidden elsewhere, which the template already renders
  const untilFound = typeof document !== 'undefined' && 'onbeforematch' in document.body;
  $effect(() => {
    if (!untilFound || isOpen) return;
    region.setAttribute('hidden', 'until-found');
    const reveal = () => {
      if (!disabled) open = true;
    };
    region.addEventListener('beforematch', reveal);
    return () => region.removeEventListener('beforematch', reveal);
  });

  async function openFromHash() {
    const name = decodeURIComponent(location.hash.slice(1));
    if (!name || disabled) return;
    const target = document.getElementById(name);
    if (!target || !root.contains(target)) return;
    open = true;
    await tick();
    target.scrollIntoView({ block: 'start' });
  }

  onMount(() => {
    openFromHash();
    window.addEventListener('hashchange', openFromHash);
    return () => window.removeEventListener('hashchange', openFromHash);
  });
</script>

<div
  {...rest}
  bind:this={root}
  {id}
  class={['eds-accordion__item', className].filter(Boolean).join(' ')}
  data-open={isOpen ? '' : undefined}
  data-disabled={disabled ? '' : undefined}
>
  <div class="eds-accordion__bar">
    <svelte:element this={`h${headingLevel}`} class="eds-accordion__heading">
      <button
        type="button"
        class="eds-accordion__header"
        id={headerId}
        aria-expanded={isOpen}
        aria-controls={regionId}
        {disabled}
        onclick={() => (open = !open)}
      >
        <span class="eds-accordion__chevron" data-size={controlSize}>
          <Icon icon={chevronDown} />
        </span>
        <span class="eds-accordion__label">
          {#if icon}<Icon {icon} />{/if}
          <span class="eds-accordion__title">{title}</span>
        </span>
      </button>
    </svelte:element>
    {#if actions}
      <div class="eds-accordion__actions" data-size={controlSize}>{@render actions()}</div>
    {/if}
  </div>
  <div
    bind:this={region}
    class="eds-accordion__region"
    id={regionId}
    role="region"
    aria-labelledby={headerId}
    hidden={!isOpen}
  >
    <div class="eds-accordion__body">{@render children?.()}</div>
  </div>
</div>
