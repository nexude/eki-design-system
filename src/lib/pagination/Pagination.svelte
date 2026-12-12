<script lang="ts">
  // EDS Pagination (code Tabs and Pagination plan B1–B9, #110): page
  // navigation in five types (Conventions §6d). Pages: numbered cells with
  // ellipses; Count: "21–30 of 100"; Compact: "Page 3 of 10", or a period
  // stepper ("2026") without an end; Input: type a page; Dots: carousels.
  // A nav landmark; arrows are Tertiary Neutral IconButtons, disabled at the
  // ends; the current page is aria-current. With `href`, pages are links.
  // The look lives in pagination.css.
  import '../styles/pagination.css';
  import IconButton from '../button/IconButton.svelte';
  import Select from '../select/Select.svelte';
  import chevronLeft from '../icons/chevron-left.js';
  import chevronRight from '../icons/chevron-right.js';
  import chevronsLeft from '../icons/chevrons-left.js';
  import chevronsRight from '../icons/chevrons-right.js';
  import { pageCells, range } from './pages.js';
  import type { PaginationProps } from './types.js';

  // svelte-ignore custom_element_props_identifier
  let {
    type = 'pages',
    page = $bindable(1),
    pages,
    items = 0,
    pageSize = $bindable(10),
    pageSizes,
    readout,
    firstLast,
    size = 'm',
    width = 'hug',
    href,
    label = 'Pagination',
    onchange,
    onprevious,
    onnext,
    class: className = '',
    ...rest
  }: PaginationProps = $props();

  const uid = $props.id();
  // How many pages; undefined for an endless stepper
  const total = $derived(type === 'count' ? Math.max(1, Math.ceil(items / pageSize)) : pages);
  const endless = $derived(total === undefined);
  const current = $derived(total === undefined ? page : Math.min(Math.max(1, page), total));
  const showFirstLast = $derived(
    (firstLast ?? type === 'input') && (type === 'compact' || type === 'input') && !endless
  );
  const slide = $derived(type === 'dots');

  function go(next: number) {
    if (total === undefined || next < 1 || next > total || next === current) return;
    page = next;
    onchange?.(next);
  }
  const step = (by: -1 | 1) => {
    if (endless) return by < 0 ? onprevious?.() : onnext?.();
    go(current + by);
  };
  const atStart = $derived(!endless && current <= 1);
  const atEnd = $derived(!endless && total !== undefined && current >= total);
  const link = (n: number) => (href && !endless ? href(n) : undefined);

  // Input: the typed page, committed on Enter or blur, clamped
  let draft = $state('');
  $effect(() => {
    draft = String(current);
  });
  function commit() {
    const n = Number.parseInt(draft, 10);
    if (Number.isFinite(n) && total !== undefined) go(Math.min(Math.max(1, n), total));
    draft = String(page);
  }

  // Page size: a Select of strings
  const sizeOptions = $derived(
    (pageSizes ?? []).map((n) => ({ value: String(n), label: String(n) }))
  );
  function setPageSize(value: string | string[] | null) {
    const n = Number(value);
    if (!n || n === pageSize) return;
    // Keep the first item in view
    const first = (current - 1) * pageSize;
    pageSize = n;
    go(Math.floor(first / n) + 1);
  }
</script>

{#snippet arrow(kind: 'first' | 'previous' | 'next' | 'last')}
  {@const back = kind === 'first' || kind === 'previous'}
  {@const target =
    kind === 'first' ? 1 : kind === 'last' ? (total ?? 1) : current + (back ? -1 : 1)}
  {@const disabled = back ? atStart : atEnd}
  {@const noun = slide ? 'slide' : 'page'}
  <IconButton
    class="eds-pagination__arrow"
    icon={kind === 'first'
      ? chevronsLeft
      : kind === 'last'
        ? chevronsRight
        : back
          ? chevronLeft
          : chevronRight}
    label={`${kind[0].toUpperCase()}${kind.slice(1)} ${noun}`}
    variant="tertiary"
    tone="neutral"
    {size}
    {disabled}
    href={disabled ? undefined : link(target)}
    onclick={() =>
      kind === 'first' ? go(1) : kind === 'last' ? go(total ?? 1) : step(back ? -1 : 1)}
  />
{/snippet}

<nav
  {...rest}
  class={['eds-pagination', className].filter(Boolean).join(' ')}
  aria-label={label}
  data-type={type}
  data-size={size}
  data-width={width}
>
  {#if pageSizes?.length && (type === 'pages' || type === 'count')}
    <div class="eds-pagination__page-size">
      <span class="eds-pagination__label" aria-hidden="true">Items per page</span>
      <Select
        class="eds-pagination__select"
        label="Items per page"
        hasLabel={false}
        {size}
        options={sizeOptions}
        value={String(pageSize)}
        onchange={setPageSize}
      />
    </div>
  {/if}
  {#if showFirstLast}{@render arrow('first')}{/if}
  {@render arrow('previous')}
  <div class="eds-pagination__middle">
    {#if type === 'pages' && total !== undefined}
      <ul class="eds-pagination__pages">
        {#each pageCells(current, total) as cell, i (cell === 'ellipsis' ? `e${i}` : cell)}
          <li>
            {#if cell === 'ellipsis'}
              <span class="eds-pagination__page" data-ellipsis aria-hidden="true">…</span>
            {:else if href}
              <a
                class="eds-pagination__page"
                href={href(cell)}
                aria-label={`Page ${cell}`}
                aria-current={cell === current ? 'page' : undefined}
                data-selected={cell === current ? '' : undefined}
                onclick={() => go(cell)}>{cell}</a
              >
            {:else}
              <button
                type="button"
                class="eds-pagination__page"
                aria-label={`Page ${cell}`}
                aria-current={cell === current ? 'page' : undefined}
                data-selected={cell === current ? '' : undefined}
                onclick={() => go(cell)}>{cell}</button
              >
            {/if}
          </li>
        {/each}
      </ul>
    {:else if type === 'count'}
      <span class="eds-pagination__readout">{range(current, pageSize, items)}</span>
    {:else if type === 'compact'}
      <span class="eds-pagination__readout" aria-live="polite">
        {readout ?? `Page ${current} of ${total}`}
      </span>
    {:else if type === 'input'}
      <span class="eds-pagination__input-row">
        <label class="eds-pagination__label" for="{uid}-page">Page</label>
        <input
          id="{uid}-page"
          class="eds-pagination__input"
          type="text"
          inputmode="numeric"
          autocomplete="off"
          aria-describedby="{uid}-total"
          bind:value={draft}
          onkeydown={(e) => e.key === 'Enter' && commit()}
          onblur={commit}
        />
        <span class="eds-pagination__readout" id="{uid}-total">/ {total}</span>
      </span>
    {:else if type === 'dots' && total !== undefined}
      <ul class="eds-pagination__dots">
        {#each Array.from({ length: total }, (_, i) => i + 1) as n (n)}
          <li>
            <button
              type="button"
              class="eds-pagination__dot"
              aria-label={`Slide ${n}`}
              aria-current={n === current ? 'true' : undefined}
              data-selected={n === current ? '' : undefined}
              onclick={() => go(n)}
            ></button>
          </li>
        {/each}
      </ul>
    {/if}
  </div>
  {@render arrow('next')}
  {#if showFirstLast}{@render arrow('last')}{/if}
</nav>
