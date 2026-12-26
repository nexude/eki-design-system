<script lang="ts">
  // EDS Card (code Card and Panel plan, C1–C9, C14). One unit of content.
  // The look lives in card.css (D1); this file picks the interaction:
  // Static, Clickable (a stretched link or button on the title, C5) or
  // Selectable (a radio or checkbox the whole card labels, C6).
  import '../styles/icon.css';
  import '../styles/card.css';
  import Icon from '../icon/Icon.svelte';
  import Skeleton from '../skeleton/Skeleton.svelte';
  import Tag from '../tag/Tag.svelte';
  import ControlBox from '../checkbox/ControlBox.svelte';
  import arrowRight from '../icons/arrow-right.js';
  import type { CardProps } from './types.js';

  // svelte-ignore custom_element_props_identifier
  let {
    title,
    description,
    icon,
    start,
    size = 'm',
    surface = 'raised',
    layout = 'vertical',
    headingLevel = 3,
    tag,
    menu,
    media,
    footer,
    children,
    href,
    onclick,
    hasArrow = true,
    arrowIcon = arrowRight,
    isExternal = false,
    externalLabel = 'Opens in a new tab',
    control,
    checked = $bindable(false),
    group = $bindable(),
    name,
    inputValue,
    isLoading = false,
    skeleton = {},
    class: className = '',
    ...rest
  }: CardProps = $props();

  const id = $props.id();
  const titleId = `${id}-title`;
  const inputId = `${id}-input`;
  const hintId = `${id}-external`;
  // A link that opens a new tab says so to screen readers (#66)
  const external = $derived(isExternal && href !== undefined && !control);
  const descriptionId = $derived(description ? `${id}-description` : undefined);
  const linkDescribedBy = $derived(
    [descriptionId, external ? hintId : undefined].filter(Boolean).join(' ') || undefined
  );

  const interaction = $derived(
    control ? 'selectable' : href !== undefined || onclick ? 'clickable' : 'static'
  );
  // Only the radio's initial checked state; the ring follows the input
  // itself (card.css), so it stays right when `group` isn't bound
  const isGroupValue = $derived(group !== undefined && group === inputValue);
  // No nested controls besides the menu on a clickable card (C14)
  const showFooter = $derived(!!footer && interaction !== 'clickable');

  $effect(() => {
    if (footer && interaction === 'clickable')
      console.warn(`EDS Card "${title}": a clickable card has no footer; it isn't rendered.`);
  });

  // Loading: the parts to hold space for
  const parts = $derived({
    media: skeleton.media ?? !!media,
    start: skeleton.start ?? !!(start || icon),
    description: skeleton.description ?? true,
    lines: skeleton.lines ?? (layout === 'horizontal' ? 1 : 2)
  });

  function radioChange() {
    group = inputValue;
  }
</script>

{#if isLoading}
  <div
    {...rest}
    class={['eds-card', className].filter(Boolean).join(' ')}
    data-size={size}
    data-surface={surface}
    data-layout={layout}
    data-interaction="static"
    data-loading
    aria-hidden="true"
  >
    {#if parts.media}<div class="eds-card__media"><Skeleton /></div>{/if}
    <div class="eds-card__content">
      <div class="eds-card__header">
        {#if parts.start}<span class="eds-card__start"><Skeleton /></span>{/if}
        <div class="eds-card__titles">
          <div class="eds-card__title"><Skeleton shape="text" /></div>
          {#if parts.description}
            <div class="eds-card__description"><Skeleton shape="text" /></div>
          {/if}
        </div>
      </div>
      {#if parts.lines > 0}
        <div class="eds-card__body">
          <div class="eds-card__lines">
            {#each Array.from({ length: parts.lines }, (_, n) => n) as n (n)}<Skeleton
                shape="text"
              />{/each}
          </div>
        </div>
      {/if}
    </div>
  </div>
{:else}
  <div
    {...rest}
    class={['eds-card', className].filter(Boolean).join(' ')}
    data-size={size}
    data-surface={surface}
    data-layout={layout}
    data-interaction={interaction}
  >
    {#if media}
      <div class="eds-card__media">{@render media()}</div>
    {/if}
    <div class="eds-card__content">
      <div class="eds-card__header">
        {#if start}
          <span class="eds-card__start">{@render start()}</span>
        {:else if icon}
          <span class="eds-card__start"><Icon {icon} /></span>
        {/if}
        <div class="eds-card__titles">
          <svelte:element this={`h${headingLevel}`} class="eds-card__title" id={titleId}>
            {#if href !== undefined}
              <a
                class="eds-card__target"
                {href}
                target={external ? '_blank' : undefined}
                rel={external ? 'noopener noreferrer' : undefined}
                aria-describedby={linkDescribedBy}>{title}</a
              >
            {:else if onclick}
              <button
                type="button"
                class="eds-card__target"
                aria-describedby={descriptionId}
                {onclick}>{title}</button
              >
            {:else}
              {title}
            {/if}
          </svelte:element>
          {#if description}
            <p class="eds-card__description" id={descriptionId}>{description}</p>
          {/if}
          {#if external}
            <span class="eds-card__hint" id={hintId}>{externalLabel}</span>
          {/if}
        </div>
        {#if tag}
          <Tag label={tag.label} status={tag.status} size="s" />
        {/if}
        {#if menu}
          <div class="eds-card__menu" data-size={size === 'l' ? 'm' : 's'}>{@render menu()}</div>
        {/if}
        {#if interaction === 'clickable' && hasArrow}
          <span class="eds-card__arrow"><Icon icon={arrowIcon} /></span>
        {:else if control}
          <!-- The indicator is RadioButton / Checkbox S; the card is its label (C6) -->
          <span class="eds-card__indicator" data-size="s">
            {#if control === 'radio'}
              <ControlBox
                type="radio"
                id={inputId}
                checked={isGroupValue}
                {name}
                value={inputValue}
                onchange={radioChange}
                aria-labelledby={titleId}
                aria-describedby={descriptionId}
              />
            {:else}
              <ControlBox
                type="checkbox"
                id={inputId}
                bind:checked
                {name}
                value={inputValue}
                aria-labelledby={titleId}
                aria-describedby={descriptionId}
              />
            {/if}
          </span>
        {/if}
      </div>
      {#if children}
        <div class="eds-card__body">{@render children()}</div>
      {/if}
      {#if showFooter && footer}
        <div class="eds-card__footer">{@render footer()}</div>
      {/if}
    </div>
    {#if control}
      <!-- The hit area: the whole card toggles the input (C6). Empty and hidden
         from assistive tech; the input is named by the title. -->
      <label class="eds-card__hit" for={inputId} aria-hidden="true"></label>
    {/if}
  </div>
{/if}
