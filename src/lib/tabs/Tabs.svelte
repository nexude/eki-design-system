<script lang="ts">
  // EDS Tabs (code Tabs and Pagination plan A1–A7, #108): a row of tabs that
  // switches views or sections. Neutral underline: the selected tab is Bold
  // Text/Primary with a Graphic/Primary indicator (Conventions §6e).
  // Without hrefs, a tablist (WAI-ARIA tabs, automatic activation): one Tab
  // stop, arrows / Home / End move focus and selection. With hrefs, a nav of
  // links. Tabs that don't fit clip behind an end fade and a "More tabs"
  // menu of the hidden ones. The look lives in tabs.css.
  import { tick } from 'svelte';
  import '../styles/tabs.css';
  import Icon from '../icon/Icon.svelte';
  import IconButton from '../button/IconButton.svelte';
  import Menu from '../menu/Menu.svelte';
  import Tag from '../tag/Tag.svelte';
  import chevronRight from '../icons/chevron-right.js';
  import type { MenuEntry } from '../menu/types.js';
  import type { TabsProps } from './types.js';

  // svelte-ignore custom_element_props_identifier
  let {
    label,
    items,
    value = $bindable(),
    size = 'm',
    width = 'hug',
    divider = true,
    surface = 'background',
    panel,
    onchange,
    id: rootId,
    class: className = '',
    ...rest
  }: TabsProps = $props();

  const uid = $props.id();
  const base = $derived(rootId ?? uid);
  const tabId = (id: string) => `${base}-tab-${id}`;
  const panelId = $derived(`${base}-panel`);
  const isNav = $derived(items.some((item) => item.href !== undefined));
  const enabled = (i: number) => !items[i]?.disabled;

  // The selected tab: `value`, or the first enabled one
  const selected = $derived.by(() => {
    const i = items.findIndex((item) => item.id === value);
    return i >= 0 ? i : items.findIndex((_, k) => enabled(k));
  });

  let list = $state<HTMLElement>();
  const tabs: HTMLElement[] = $state([]);

  function select(i: number, focus: boolean) {
    if (!enabled(i)) return;
    if (focus) tabs[i]?.focus();
    reveal(i);
    if (items[i].id === value) return;
    value = items[i].id;
    onchange?.(value);
  }

  // The next enabled tab from `from` in `step` direction, wrapping
  function next(from: number, step: 1 | -1) {
    for (let k = 1; k <= items.length; k++) {
      const i = (from + step * k + items.length) % items.length;
      if (enabled(i)) return i;
    }
    return from;
  }

  function keydown(event: KeyboardEvent, i: number) {
    const rtl = getComputedStyle(event.currentTarget as Element).direction === 'rtl';
    let target: number;
    if (event.key === (rtl ? 'ArrowLeft' : 'ArrowRight')) target = next(i, 1);
    else if (event.key === (rtl ? 'ArrowRight' : 'ArrowLeft')) target = next(i, -1);
    else if (event.key === 'Home') target = next(-1, 1);
    else if (event.key === 'End') target = next(items.length, -1);
    else return;
    event.preventDefault();
    select(target, true);
  }

  // Overflow: whether the tabs fit, and which ones are cut off
  let overflowing = $state(false);
  let hidden = $state<number[]>([]);

  function measure() {
    if (!list) return;
    overflowing = list.scrollWidth > list.clientWidth + 1;
    if (!overflowing) {
      hidden = [];
      return;
    }
    const box = list.getBoundingClientRect();
    const end = list.querySelector('.eds-tabs__overflow');
    const rtl = getComputedStyle(list).direction === 'rtl';
    // The visible span: the list minus the fade and button over its end
    const cover = end ? end.getBoundingClientRect().width : 0;
    const left = rtl ? box.left + cover : box.left;
    const right = rtl ? box.right : box.right - cover;
    hidden = tabs
      .map((tab, i) => ({ r: tab?.getBoundingClientRect(), i }))
      .filter(({ r }) => r && (r.left < left - 0.5 || r.right > right + 0.5))
      .map(({ i }) => i);
  }

  function reveal(i: number) {
    tabs[i]?.scrollIntoView({ block: 'nearest', inline: 'nearest' });
  }

  $effect(() => {
    if (!list) return;
    const observer = new ResizeObserver(() => measure());
    observer.observe(list);
    for (const tab of tabs) if (tab) observer.observe(tab);
    measure();
    // Web fonts change the tabs' widths once they load
    document.fonts?.ready.then(measure);
    return () => observer.disconnect();
  });

  // Once the fade and button show, measure again: they cover the row's end
  $effect(() => {
    if (overflowing) tick().then(measure);
  });

  const moreItems: MenuEntry[] = $derived(
    hidden.map((i) => ({
      label: items[i].label,
      icon: items[i].icon,
      href: items[i].href,
      disabled: items[i].disabled,
      onselect: items[i].href === undefined ? () => select(i, true) : undefined
    }))
  );
</script>

{#snippet content(i: number)}
  {@const item = items[i]}
  {#if item.icon}<Icon icon={item.icon} />{/if}
  <span class="eds-tab__label" data-label={item.label}>{item.label}</span>
  {#if item.count !== undefined}<Tag label={String(item.count)} size="s" />{/if}
{/snippet}

<div
  {...rest}
  id={rootId}
  class={['eds-tabs', className].filter(Boolean).join(' ')}
  data-size={size}
  data-width={width}
  data-surface={surface}
  data-divider={divider ? '' : undefined}
  data-overflowing={overflowing ? '' : undefined}
>
  <div class="eds-tabs__bar">
    {#if isNav}
      <nav class="eds-tabs__list" aria-label={label} bind:this={list} onscroll={measure}>
        {#each items as item, i (item.id)}
          <a
            bind:this={tabs[i]}
            class="eds-tab"
            id={tabId(item.id)}
            href={enabled(i) ? item.href : undefined}
            aria-current={i === selected ? 'page' : undefined}
            aria-disabled={enabled(i) ? undefined : 'true'}
            data-selected={i === selected ? '' : undefined}
            onclick={() => select(i, false)}
          >
            {@render content(i)}
          </a>
        {/each}
      </nav>
    {:else}
      <div
        class="eds-tabs__list"
        role="tablist"
        aria-label={label}
        bind:this={list}
        onscroll={measure}
      >
        {#each items as item, i (item.id)}
          <button
            bind:this={tabs[i]}
            type="button"
            class="eds-tab"
            role="tab"
            id={tabId(item.id)}
            aria-selected={i === selected}
            aria-controls={panel ? panelId : item.controls}
            tabindex={i === selected ? 0 : -1}
            disabled={!enabled(i)}
            data-selected={i === selected ? '' : undefined}
            onclick={() => select(i, false)}
            onkeydown={(e) => keydown(e, i)}
          >
            {@render content(i)}
          </button>
        {/each}
      </div>
    {/if}
    {#if overflowing}
      <div class="eds-tabs__overflow">
        <span class="eds-tabs__fade" aria-hidden="true"></span>
        <Menu label="More tabs" {size} items={moreItems} placement="bottom-end">
          {#snippet trigger(props)}
            <IconButton
              {...props}
              class="eds-tabs__more"
              icon={chevronRight}
              label="More tabs"
              variant="tertiary"
              tone="neutral"
              {size}
            />
          {/snippet}
        </Menu>
      </div>
    {/if}
  </div>
  {#if panel && !isNav && selected >= 0}
    <div
      class="eds-tabs__panel"
      role="tabpanel"
      id={panelId}
      aria-labelledby={tabId(items[selected].id)}
      tabindex="0"
    >
      {@render panel(items[selected].id)}
    </div>
  {/if}
</div>
