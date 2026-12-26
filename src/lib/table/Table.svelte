<script lang="ts" generics="Row">
  // EDS Table (Table plan §3, C1–C10): a native <table> drawn from `columns`
  // and `rows`, with a sticky header; `scroll` says whether the table or the
  // view around it scrolls (Table scroll plan T1). Sorting is
  // controlled (the app sorts and passes `sort` back); a row with `rowHref`
  // links its lead cell and the whole row is the click target; `selectable`
  // adds the Checkbox column. The look lives in table.css.
  import { scrollbar } from '../scrollbar/scrollbar.js';
  import '../styles/icon.css';
  import '../styles/scrollbar.css';
  import '../styles/table.css';
  import Icon from '../icon/Icon.svelte';
  import Tag from '../tag/Tag.svelte';
  import Checkbox from '../checkbox/Checkbox.svelte';
  import Button from '../button/Button.svelte';
  import LoadStatus from '../load-region/LoadStatus.svelte';
  import Skeleton from '../skeleton/Skeleton.svelte';
  import arrowUp from '../icons/arrow-up.js';
  import arrowDown from '../icons/arrow-down.js';
  import alertCircle from '../icons/alert-circle.js';
  import inbox from '../icons/inbox.js';
  import type { HTMLAttributes } from 'svelte/elements';
  import type { EdsIcon } from '../icon/types.js';
  import type { TableColumn, TableMessages, TableProps } from './types.js';
  import { onDestroy } from 'svelte';
  import { TooltipController } from '../tooltip/controller.svelte.js';
  import TooltipBubble from '../tooltip/TooltipBubble.svelte';

  // ...rest goes to the scroll container
  // svelte-ignore custom_element_props_identifier
  let {
    caption,
    showCaption = false,
    columns,
    rows,
    rowKey = (row: Row) => String((row as { id?: unknown }).id),
    size = 'm',
    columnRules = false,
    stickyFirstColumn = false,
    sort = null,
    onsort,
    rowHref,
    selectable = false,
    selected = $bindable([]),
    status,
    skeletonRows = 5,
    loadStatus,
    onretry,
    messages: texts = {},
    maxHeight,
    scroll,
    actions,
    cell,
    class: className = '',
    ...rest
  }: TableProps<Row> & Omit<HTMLAttributes<HTMLDivElement>, 'class'> = $props();

  const defaults: TableMessages = {
    loading: 'Loading…',
    empty: 'No rows',
    emptyHint: 'Nothing here yet.',
    error: 'Couldn’t load',
    errorHint: 'Check your connection and try again.',
    retry: 'Retry',
    selectAll: 'Select all',
    selectRow: (name) => `Select ${name}`
  };
  const t = $derived({ ...defaults, ...texts });

  const kindOf = (c: TableColumn<Row>) => c.kind ?? 'text';
  const alignOf = (c: TableColumn<Row>) =>
    c.align ?? (kindOf(c) === 'number' || kindOf(c) === 'actions' ? 'end' : 'start');
  const width = (w: number | string | undefined) => (typeof w === 'number' ? `${w}px` : w);
  const text = (v: string | number | null | undefined) =>
    v === null || v === undefined ? '' : String(v);
  const valueOf = (row: Row, c: TableColumn<Row>) =>
    text(c.value ? c.value(row) : ((row as Record<string, unknown>)[c.key] as string | number));
  const secondaryOf = (row: Row, c: TableColumn<Row>) => text(c.secondary?.(row));

  // The row's name: its lead cell, else its first column (for the
  // checkbox's label)
  const lead = $derived(columns.find((c) => kindOf(c) === 'lead') ?? columns[0]);
  const nameOf = (row: Row) => (lead ? valueOf(row, lead) : rowKey(row));

  // Selection (C5): select-all is checked when every row is, indeterminate
  // when some are
  const keys = $derived(rows.map(rowKey));
  const chosen = $derived(new Set(selected));
  const count = $derived(keys.filter((k) => chosen.has(k)).length);
  const all = $derived(keys.length > 0 && count === keys.length);
  const some = $derived(count > 0 && !all);
  function toggleAll() {
    const visible = new Set(keys);
    selected = all ? selected.filter((k) => !visible.has(k)) : [...new Set([...selected, ...keys])];
  }
  function toggle(key: string, on: boolean) {
    selected = on ? [...selected.filter((k) => k !== key), key] : selected.filter((k) => k !== key);
  }

  // Sorting (C3): a new column sorts ascending, the sorted one flips
  function press(c: TableColumn<Row>) {
    const direction =
      sort?.key === c.key && sort.direction === 'ascending' ? 'descending' : 'ascending';
    onsort?.({ key: c.key, direction });
  }

  // What scrolls (Table scroll plan T1): the table itself only when it has
  // a height to stay within, else sideways only, so no room is kept for a
  // vertical scrollbar it never shows
  const scrolls = $derived(scroll ?? (maxHeight !== undefined ? 'both' : 'x'));

  // The status row: the app's own, or "Loading…" while there are no rows
  const more = $derived(
    status === 'loading' ? (loadStatus ?? { label: t.loading }) : status ? undefined : loadStatus
  );

  const span = $derived(columns.length + (selectable ? 1 : 0));
  const sortIcon = $derived(size === 'l' ? 'm' : 's');
  const isIcon = (v: unknown): v is EdsIcon => typeof v === 'object' && v !== null;

  // Cut-off values, tags and headings show their full text in a tooltip
  // (code Tooltip plan C8, C9): one tooltip for the whole table
  const textOf = (a: HTMLElement) =>
    a.matches('.eds-table__sort') ? a.querySelector('.eds-table__heading') : a;
  const uid = $props.id();
  const tip = new TooltipController(`${uid}-tip`, {
    text: (a) => (a ? (textOf(a)?.textContent ?? '').trim() : ''),
    overflow: () => true,
    measure: textOf
  });
  onDestroy(() => tip.destroy());
</script>

{#snippet content(row: Row, c: TableColumn<Row>)}
  {@const value = valueOf(row, c)}
  {@const secondary = secondaryOf(row, c)}
  <span class="eds-table__content">
    <span class="eds-table__value" {...tip.containerProps}>{value}</span>
    {#if secondary}
      <span class="eds-table__secondary" {...tip.containerProps}>{secondary}</span>
    {/if}
  </span>
{/snippet}

{#snippet body(row: Row, c: TableColumn<Row>)}
  {@const kind = kindOf(c)}
  {#if kind === 'custom'}
    {@render cell?.({ row, column: c })}
  {:else if kind === 'actions'}
    <div class="eds-table__actions">{@render actions?.(row)}</div>
  {:else if kind === 'tag'}
    {@const value = valueOf(row, c)}
    {#if value}
      {#if size === 's'}
        <span class="eds-table__label" {...tip.containerProps}>{value}</span>
      {:else}
        <Tag label={value} size={size === 'l' ? 'm' : 's'} />
      {/if}
    {/if}
  {:else if kind === 'lead'}
    {@const start = c.start?.(row)}
    {@const href = rowHref?.(row)}
    {#snippet inner()}
      <span class="eds-table__lead">
        {#if start}
          <span class="eds-table__start" aria-hidden="true">
            {#if isIcon(start)}<Icon icon={start} />{:else}{start}{/if}
          </span>
        {/if}
        {@render content(row, c)}
      </span>
    {/snippet}
    {#if href}
      <a class="eds-table__link" {href}>{@render inner()}</a>
    {:else}
      {@render inner()}
    {/if}
  {:else}
    {@render content(row, c)}
  {/if}
{/snippet}

<!-- Loading: skeletons the size of each kind's content -->
{#snippet placeholder(c: TableColumn<Row>)}
  {@const kind = kindOf(c)}
  {#if kind === 'tag' || kind === 'actions'}
    <Skeleton />
  {:else}
    <span class="eds-table__lead">
      {#if kind === 'lead' && c.start}<span class="eds-table__start"><Skeleton /></span>{/if}
      <span class="eds-table__content">
        <span class="eds-table__value"><Skeleton shape="text" /></span>
        {#if c.secondary}
          <span class="eds-table__secondary"><Skeleton shape="text" /></span>
        {/if}
      </span>
    </span>
  {/if}
{/snippet}

<div
  {...rest}
  class={['eds-table', scrolls !== 'none' && 'eds-scroll', className].filter(Boolean).join(' ')}
  data-size={size}
  data-scroll={scrolls}
  data-rules={columnRules ? '' : undefined}
  data-sticky={stickyFirstColumn ? '' : undefined}
  style:max-height={width(maxHeight)}
  use:scrollbar
>
  <table class="eds-table__table" aria-busy={status === 'loading' || undefined}>
    <caption class="eds-table__caption" data-hidden={showCaption ? undefined : ''}
      >{caption}</caption
    >
    <colgroup>
      {#if selectable}<col data-kind="checkbox" />{/if}
      {#each columns as c (c.key)}
        <col data-kind={kindOf(c)} style:width={width(c.width)} />
      {/each}
    </colgroup>
    <thead>
      <tr class="eds-table__row">
        {#if selectable}
          <th class="eds-table__cell" data-kind="checkbox" scope="col">
            <Checkbox
              label={t.selectAll}
              hasLabel={false}
              size="s"
              checked={all}
              indeterminate={some}
              disabled={keys.length === 0}
              onchange={toggleAll}
            />
          </th>
        {/if}
        {#each columns as c, i (c.key)}
          {@const sorted = sort?.key === c.key ? sort.direction : undefined}
          <th
            class="eds-table__cell"
            data-kind="header"
            data-column={kindOf(c)}
            data-align={alignOf(c)}
            data-sticky={stickyFirstColumn && i === 0 ? '' : undefined}
            scope="col"
            aria-sort={c.sortable && sorted ? sorted : undefined}
          >
            {#if c.sortable}
              <button
                class="eds-table__sort"
                type="button"
                data-sorted={sorted ? '' : undefined}
                onclick={() => press(c)}
                {...tip.containerProps}
              >
                <span class="eds-table__heading">{c.label}</span>
                <Icon icon={sorted === 'descending' ? arrowDown : arrowUp} size={sortIcon} />
              </button>
            {:else}
              <span class="eds-table__heading" {...tip.containerProps}>{c.label}</span>
            {/if}
          </th>
        {/each}
      </tr>
    </thead>
    <tbody>
      {#if status === 'loading'}
        <!-- Decorative: the status row says it in words -->
        {#each Array.from({ length: skeletonRows }, (_, n) => n) as n (n)}
          <tr class="eds-table__row" data-loading aria-hidden="true">
            {#if selectable}
              <td class="eds-table__cell" data-kind="checkbox"><Skeleton /></td>
            {/if}
            {#each columns as c, i (c.key)}
              <td
                class="eds-table__cell"
                data-kind={kindOf(c)}
                data-align={alignOf(c)}
                data-sticky={stickyFirstColumn && i === 0 ? '' : undefined}
              >
                {@render placeholder(c)}
              </td>
            {/each}
          </tr>
        {/each}
      {:else if status}
        <tr>
          <td class="eds-table__cell eds-table__state-cell" colspan={span}>
            <div class="eds-table__state" data-status={status} role="status">
              <Icon icon={status === 'error' ? alertCircle : inbox} />
              <span class="eds-table__message">{status === 'error' ? t.error : t.empty}</span>
              <span class="eds-table__hint">{status === 'error' ? t.errorHint : t.emptyHint}</span>
              {#if status === 'error' && onretry}
                <Button label={t.retry} variant="tertiary" size="s" onclick={() => onretry()} />
              {/if}
            </div>
          </td>
        </tr>
      {:else}
        {#each rows as row (rowKey(row))}
          {@const key = rowKey(row)}
          {@const isSelected = chosen.has(key)}
          <tr
            class="eds-table__row"
            data-link={rowHref?.(row) ? '' : undefined}
            data-selected={selectable && isSelected ? '' : undefined}
          >
            {#if selectable}
              <td class="eds-table__cell" data-kind="checkbox">
                <Checkbox
                  label={t.selectRow(nameOf(row))}
                  hasLabel={false}
                  size="s"
                  checked={isSelected}
                  onchange={(e) => toggle(key, e.currentTarget.checked)}
                />
              </td>
            {/if}
            {#each columns as c, i (c.key)}
              {@const kind = kindOf(c)}
              {#if kind === 'lead'}
                <th
                  class="eds-table__cell"
                  data-kind={kind}
                  data-align={alignOf(c)}
                  data-sticky={stickyFirstColumn && i === 0 ? '' : undefined}
                  scope="row"
                >
                  {@render body(row, c)}
                </th>
              {:else}
                <td
                  class="eds-table__cell"
                  data-kind={kind}
                  data-align={alignOf(c)}
                  data-sticky={stickyFirstColumn && i === 0 ? '' : undefined}
                >
                  {@render body(row, c)}
                </td>
              {/if}
            {/each}
          </tr>
        {/each}
      {/if}
      {#if more}
        <tr>
          <td class="eds-table__cell eds-table__state-cell" colspan={span}>
            <div class="eds-table__load-status" role="status">
              <LoadStatus {...more} size={size === 's' ? 's' : 'm'} />
            </div>
          </td>
        </tr>
      {/if}
    </tbody>
  </table>
  {#if tip.mounted}<TooltipBubble {tip} />{/if}
</div>
