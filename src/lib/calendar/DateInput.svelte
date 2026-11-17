<script lang="ts">
  // EDS DateInput (code inputs plan C14): a text input that accepts typing
  // (d.m.yyyy, d.m.yy, d.m. for this year, or ISO) and a calendar button
  // inside the field. The button opens a raised Calendar in a non-modal
  // popover (role dialog) with focus on the date; a click on the text opens
  // it too and leaves focus there for typing. Escape and a press outside
  // close it. The value is an ISO date ('' when empty); text that isn't a
  // date leaves it '' for the app's validation to name. The look lives in
  // field.css and calendar.css (D1).
  import '../styles/calendar.css';
  import { tick } from 'svelte';
  import Field from '../field/Field.svelte';
  import IconButton from '../button/IconButton.svelte';
  import calendarIcon from '../icons/calendar.js';
  import { focusFromPadding } from '../field/field.js';
  import { placeMenu } from '../menu/menu.js';
  import Calendar from './Calendar.svelte';
  import { formatDate, fromIso, inRange, parseDate, todayYmd, toIso } from './dates.js';
  import type { DateInputProps } from './types.js';

  // svelte-ignore custom_element_props_identifier
  let {
    label,
    hasLabel = true,
    required = false,
    description,
    error,
    success,
    size = 'm',
    disabled = false,
    class: className,
    style,
    value = $bindable(''),
    min,
    max,
    weekNumbers = false,
    markers,
    locale,
    today,
    placeholder = 'd.m.yyyy',
    chooseLabel = 'Choose date',
    onchange,
    onblur,
    onkeydown,
    ...rest
  }: DateInputProps = $props();

  const id = $props.id();
  const inner = $derived(size === 'l' ? 'm' : 's');
  const todayYmdValue = $derived(fromIso(today) ?? todayYmd());

  let text = $state('');
  let open = $state(false);
  let box = $state<HTMLElement>();
  let input = $state<HTMLInputElement>();
  let pop = $state<HTMLElement>();
  let pos = $state<{ x: number; y: number } | null>(null);

  // A value from outside (or the first one): show it. Our own commits are
  // remembered, so a typed date that isn't valid yet stays as typed
  let last: string | undefined;
  $effect(() => {
    const v = value;
    if (v === last) return;
    last = v;
    const d = fromIso(v);
    text = d ? formatDate(d) : '';
  });

  function commit(next: string) {
    if (next === value) return;
    last = next;
    value = next;
    onchange?.(value);
  }

  function oninput(event: Event & { currentTarget: HTMLInputElement }) {
    text = event.currentTarget.value;
    const d = parseDate(text, todayYmdValue);
    commit(d && inRange(d, fromIso(min), fromIso(max)) ? toIso(d) : '');
  }

  function blur(event: FocusEvent & { currentTarget: HTMLInputElement }) {
    onblur?.(event);
    const d = fromIso(value);
    if (d) text = formatDate(d);
  }

  async function show(focusCalendar: boolean) {
    if (disabled) return;
    if (!open) {
      open = true;
      pos = null;
      await tick();
      if (pop && typeof pop.showPopover === 'function') pop.showPopover();
      place();
    }
    if (focusCalendar) {
      await tick();
      pop?.querySelector<HTMLElement>('[data-current]')?.focus();
    }
  }

  function close(returnTo?: HTMLElement | null) {
    if (!open) return;
    open = false;
    returnTo?.focus();
  }

  function place() {
    if (!pop || !box) return;
    const a = box.getBoundingClientRect();
    const r = pop.getBoundingClientRect();
    const p = placeMenu(
      { left: a.left, right: a.right, top: a.top, bottom: a.bottom },
      { width: r.width, height: r.height },
      { width: window.innerWidth, height: window.innerHeight }
    );
    pos = { x: p.x, y: p.y };
  }

  function pick(iso: string) {
    commit(iso);
    const d = fromIso(iso);
    if (d) text = formatDate(d);
    close(input);
  }

  function keydown(event: KeyboardEvent & { currentTarget: HTMLInputElement }) {
    onkeydown?.(event);
    if (event.defaultPrevented) return;
    if (event.key === 'ArrowDown' && event.altKey) {
      event.preventDefault();
      show(true);
    } else if (event.key === 'Escape' && open) {
      event.preventDefault();
      event.stopPropagation();
      close();
    }
  }

  // Escape anywhere in the popover; a press outside the field and popover
  $effect(() => {
    if (!open) return;
    const outside = (e: PointerEvent) => {
      const t = e.target as Node;
      if (!pop?.contains(t) && !box?.contains(t)) close();
    };
    const resize = () => place();
    document.addEventListener('pointerdown', outside, true);
    window.addEventListener('resize', resize);
    return () => {
      document.removeEventListener('pointerdown', outside, true);
      window.removeEventListener('resize', resize);
    };
  });
  function popKey(event: KeyboardEvent) {
    if (event.key !== 'Escape') return;
    event.preventDefault();
    event.stopPropagation();
    close(box?.querySelector<HTMLElement>('.eds-button'));
  }
</script>

<Field
  {id}
  {label}
  {hasLabel}
  {required}
  {description}
  {error}
  {success}
  {size}
  {disabled}
  class={className}
  {style}
>
  {#snippet children(ids)}
    <div class="eds-field__control">
      <!-- A mouse convenience; the keyboard reaches the input itself -->
      <!-- svelte-ignore a11y_no_static_element_interactions -->
      <div class="eds-field__input" bind:this={box} onpointerdown={focusFromPadding}>
        <input
          {...rest}
          bind:this={input}
          class="eds-field__native"
          id={ids.id}
          type="text"
          inputmode="numeric"
          autocomplete="off"
          {placeholder}
          value={text}
          {disabled}
          {required}
          aria-invalid={ids.invalid ? 'true' : undefined}
          aria-describedby={ids.describedby}
          {oninput}
          onclick={() => show(false)}
          onblur={blur}
          onkeydown={keydown}
        />
        <IconButton
          icon={calendarIcon}
          label={chooseLabel}
          variant="tertiary"
          tone="neutral"
          size={inner}
          {disabled}
          aria-haspopup="dialog"
          aria-expanded={open}
          onclick={() => (open ? close() : show(true))}
        />
      </div>
    </div>
    {#if open}
      <div
        bind:this={pop}
        class="eds-date__popover"
        popover="manual"
        role="dialog"
        aria-label={chooseLabel}
        data-placed={pos ? '' : undefined}
        style:left={pos ? `${pos.x}px` : '0'}
        style:top={pos ? `${pos.y}px` : '0'}
        tabindex="-1"
        onkeydown={popKey}
      >
        <Calendar
          {value}
          {min}
          {max}
          {size}
          surface="raised"
          {weekNumbers}
          {markers}
          {locale}
          {today}
          label={chooseLabel}
          onselect={pick}
        />
      </div>
    {/if}
  {/snippet}
</Field>
