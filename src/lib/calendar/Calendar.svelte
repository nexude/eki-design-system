<script lang="ts">
  // EDS Calendar (code inputs plan C17): a date picker, inline on a page
  // (surface "none") or in DateInput's popover ("raised"). Days, Months and
  // Years views; the title steps up a view, the arrows step a month, a year
  // or a decade. The days are a WAI-ARIA date grid with one tab stop: arrows
  // move a day or a week, Home / End the week, Page Up / Down a month (with
  // Shift a year). Monday first, optional ISO week numbers and markers.
  // Single date only in v1. The look lives in calendar.css (D1).
  import '../styles/icon.css';
  import '../styles/calendar.css';
  import { tick } from 'svelte';
  import Button from '../button/Button.svelte';
  import IconButton from '../button/IconButton.svelte';
  import chevronLeft from '../icons/chevron-left.js';
  import chevronRight from '../icons/chevron-right.js';
  import calendarWeek from '../icons/calendar-week.js';
  import calendarMonth from '../icons/calendar-month.js';
  import calendarTime from '../icons/calendar-time.js';
  import { pageLocale } from '../field/number.js';
  import {
    addDays,
    addMonths,
    clampDate,
    compare,
    fromIso,
    inRange,
    isoWeek,
    monthWeeks,
    same,
    toIso,
    todayYmd,
    weekday,
    type Ymd
  } from './dates.js';
  import type { CalendarProps } from './types.js';

  // svelte-ignore custom_element_props_identifier
  let {
    value = $bindable(''),
    min,
    max,
    size = 'm',
    surface = 'none',
    weekNumbers = false,
    markers = [],
    locale,
    today: todayIso,
    label = 'Choose date',
    onselect,
    class: className = '',
    ...rest
  }: CalendarProps = $props();

  const id = $props.id();
  const lang = $derived(locale ?? pageLocale());
  const today = $derived(fromIso(todayIso) ?? todayYmd());
  const minD = $derived(fromIso(min));
  const maxD = $derived(fromIso(max));
  const selected = $derived(fromIso(value));
  const marked = $derived(new Set(markers));

  let view = $state<'days' | 'months' | 'years'>('days');
  // The focused date: the grid's one tab stop, and the month on show
  let focused = $state<Ymd>(todayYmd());
  let root = $state<HTMLElement>();
  $effect.pre(() => {
    focused = clampDate(selected ?? today, minD, maxD);
  });

  const fmt = (options: Intl.DateTimeFormatOptions, d: Ymd) =>
    new Intl.DateTimeFormat(lang, { ...options, timeZone: 'UTC' }).format(
      new Date(Date.UTC(d.y, d.m - 1, d.d))
    );
  const decade = $derived(Math.floor(focused.y / 10) * 10);
  const title = $derived(
    view === 'days'
      ? fmt({ month: 'long', year: 'numeric' }, focused)
      : view === 'months'
        ? String(focused.y)
        : `${decade}–${decade + 9}`
  );
  // Six rows always, so the height doesn't jump between months
  const weeks = $derived(monthWeeks(focused.y, focused.m));
  // Monday … Sunday, from a known Monday (2024-01-01)
  const weekdays = $derived(
    Array.from({ length: 7 }, (_, i) => {
      const d = { y: 2024, m: 1, d: 1 + i };
      return { short: fmt({ weekday: 'short' }, d).slice(0, 2), long: fmt({ weekday: 'long' }, d) };
    })
  );
  const months = $derived(
    Array.from({ length: 12 }, (_, i) => ({
      m: i + 1,
      short: fmt({ month: 'short' }, { y: 2024, m: i + 1, d: 1 })
    }))
  );
  const years = $derived(Array.from({ length: 10 }, (_, i) => decade + i));

  const step = $derived(view === 'days' ? 'month' : view === 'months' ? 'year' : 'decade');
  function page(dir: 1 | -1) {
    focused = addMonths(focused, dir * (view === 'days' ? 1 : view === 'months' ? 12 : 120));
  }
  function up() {
    view = view === 'days' ? 'months' : view === 'months' ? 'years' : 'days';
    focusCurrent();
  }

  async function focusCurrent() {
    await tick();
    root?.querySelector<HTMLElement>('[data-current]')?.focus();
  }

  function pick(d: Ymd) {
    if (!inRange(d, minD, maxD)) return;
    focused = d;
    value = toIso(d);
    onselect?.(value);
  }

  function moveTo(d: Ymd) {
    focused = d;
    focusCurrent();
  }

  function onDaysKey(event: KeyboardEvent) {
    const f = focused;
    const moves: Record<string, () => Ymd> = {
      ArrowLeft: () => addDays(f, -1),
      ArrowRight: () => addDays(f, 1),
      ArrowUp: () => addDays(f, -7),
      ArrowDown: () => addDays(f, 7),
      Home: () => addDays(f, -weekday(f)),
      End: () => addDays(f, 6 - weekday(f)),
      PageUp: () => addMonths(f, event.shiftKey ? -12 : -1),
      PageDown: () => addMonths(f, event.shiftKey ? 12 : 1)
    };
    const move = moves[event.key];
    if (!move) return;
    event.preventDefault();
    moveTo(move());
  }

  function onCellsKey(event: KeyboardEvent, columns: number) {
    const unit = view === 'months' ? 1 : 12;
    const moves: Record<string, number> = {
      ArrowLeft: -1,
      ArrowRight: 1,
      ArrowUp: -columns,
      ArrowDown: columns
    };
    if (!(event.key in moves)) return;
    event.preventDefault();
    moveTo(addMonths(focused, moves[event.key] * unit));
  }

  const dayLabel = (d: Ymd) =>
    fmt({ weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }, d);
  const monthOk = (m: number) =>
    (!minD || compare({ y: focused.y, m, d: 31 }, minD) >= 0) &&
    (!maxD || compare({ y: focused.y, m, d: 1 }, maxD) <= 0);
  const yearOk = (y: number) => (!minD || y >= minD.y) && (!maxD || y <= maxD.y);
</script>

<div
  {...rest}
  bind:this={root}
  class={['eds-calendar', className].filter(Boolean).join(' ')}
  data-size={size}
  data-surface={surface}
  data-view={view}
  data-week-numbers={weekNumbers ? '' : undefined}
>
  <div class="eds-calendar__header">
    <!-- The view's icon, as in Figma: week, month, decade (calendar-time) -->
    <Button
      class="eds-calendar__title"
      startIcon={view === 'days' ? calendarWeek : view === 'months' ? calendarMonth : calendarTime}
      label={title}
      variant="tertiary"
      tone="neutral"
      {size}
      id="{id}-title"
      aria-live="polite"
      onclick={up}
    />
    <span class="eds-calendar__nav">
      <IconButton
        icon={chevronLeft}
        label="Previous {step}"
        variant="tertiary"
        tone="neutral"
        {size}
        onclick={() => page(-1)}
      />
      <IconButton
        icon={chevronRight}
        label="Next {step}"
        variant="tertiary"
        tone="neutral"
        {size}
        onclick={() => page(1)}
      />
    </span>
  </div>

  <div class="eds-calendar__body">
    {#if view === 'days'}
      <table class="eds-calendar__grid" role="grid" aria-label="{label}, {title}">
        <thead>
          <tr>
            {#if weekNumbers}<th class="eds-calendar__week" scope="col"
                ><span class="eds-calendar__hidden">Week</span></th
              >{/if}
            {#each weekdays as w (w.long)}
              <th scope="col" abbr={w.long} class="eds-calendar__weekday">{w.short}</th>
            {/each}
          </tr>
        </thead>
        <!-- The keys of the day buttons inside, handled once here -->
        <!-- svelte-ignore a11y_no_noninteractive_element_interactions -->
        <tbody onkeydown={onDaysKey}>
          {#each weeks as week, r (r)}
            <tr>
              {#if weekNumbers}
                <th class="eds-calendar__week" scope="row">{isoWeek(week.monday)}</th>
              {/if}
              {#each week.days as day, c (c)}
                <td role="gridcell" aria-selected={day ? same(day, selected) : undefined}>
                  {#if day}
                    {@const current = same(day, focused)}
                    {@const disabled = !inRange(day, minD, maxD)}
                    <button
                      type="button"
                      class="eds-calendar__day"
                      tabindex={current ? 0 : -1}
                      data-current={current ? '' : undefined}
                      data-selected={same(day, selected) ? '' : undefined}
                      data-today={same(day, today) ? '' : undefined}
                      data-marker={marked.has(toIso(day)) ? '' : undefined}
                      aria-disabled={disabled || undefined}
                      aria-current={same(day, today) ? 'date' : undefined}
                      aria-label={dayLabel(day)}
                      onclick={() => pick(day)}
                      onfocus={() => (focused = day)}>{day.d}</button
                    >
                  {/if}
                </td>
              {/each}
            </tr>
          {/each}
        </tbody>
      </table>
    {:else}
      {@const columns = view === 'months' ? 3 : 2}
      <!-- One tab stop; arrows move between the cells -->
      <!-- svelte-ignore a11y_no_noninteractive_element_interactions -->
      <div
        class="eds-calendar__cells"
        role="group"
        aria-labelledby="{id}-title"
        style:--eds-calendar-columns={columns}
        onkeydown={(e) => onCellsKey(e, columns)}
      >
        {#if view === 'months'}
          {#each months as month (month.m)}
            {@const current = focused.m === month.m}
            <button
              type="button"
              class="eds-calendar__cell"
              tabindex={current ? 0 : -1}
              data-current={current ? '' : undefined}
              data-selected={selected?.y === focused.y && selected?.m === month.m ? '' : undefined}
              aria-disabled={!monthOk(month.m) || undefined}
              onclick={() => {
                if (!monthOk(month.m)) return;
                focused = clampDate(
                  { ...focused, m: month.m, d: Math.min(focused.d, 28) },
                  minD,
                  maxD
                );
                view = 'days';
                focusCurrent();
              }}>{month.short}</button
            >
          {/each}
        {:else}
          {#each years as year (year)}
            {@const current = focused.y === year}
            <button
              type="button"
              class="eds-calendar__cell"
              tabindex={current ? 0 : -1}
              data-current={current ? '' : undefined}
              data-selected={selected?.y === year ? '' : undefined}
              aria-disabled={!yearOk(year) || undefined}
              onclick={() => {
                if (!yearOk(year)) return;
                focused = clampDate(
                  { ...focused, y: year, d: Math.min(focused.d, 28) },
                  minD,
                  maxD
                );
                view = 'months';
                focusCurrent();
              }}>{year}</button
            >
          {/each}
        {/if}
      </div>
    {/if}
  </div>
</div>
