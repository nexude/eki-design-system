<script lang="ts">
  // EDS Select (code inputs plan C15, C16): a select-only combobox on the
  // field anatomy. The trigger is a button (role combobox) that keeps focus;
  // the list is a listbox in the top layer with aria-activedescendant. ↑ ↓
  // Home End move, Enter / Space pick, typeahead works open or closed,
  // Escape closes. `multiple` keeps the list open while toggling, shows a +N
  // Tag when the labels don't fit, and can show the picks as removable Tags
  // under the field. The look lives in field.css, menu.css and select.css.
  import '../styles/icon.css';
  import '../styles/select.css';
  import { tick } from 'svelte';
  import Field from '../field/Field.svelte';
  import Button from '../button/Button.svelte';
  import IconButton from '../button/IconButton.svelte';
  import Icon from '../icon/Icon.svelte';
  import Tag from '../tag/Tag.svelte';
  import chevronDown from '../icons/chevron-down.js';
  import chevronUp from '../icons/chevron-up.js';
  import circleX from '../icons/circle-x.js';
  import Listbox from './Listbox.svelte';
  import { isPrintable, type ListOption } from './listbox.js';
  import type { SelectProps } from './types.js';
  import { onDestroy } from 'svelte';
  import { TooltipController } from '../tooltip/controller.svelte.js';
  import TooltipBubble from '../tooltip/TooltipBubble.svelte';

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
    options,
    placeholder,
    clearable = false,
    clearLabel = 'Clear',
    asTyped = false,
    name,
    multiple = false,
    value = $bindable(),
    onchange,
    showTags = false,
    ...rest
  }: SelectProps = $props();

  const id = $props.id();
  const listId = $derived(`${id}-list`);
  const inner = $derived(size === 'l' ? 'm' : 's');

  let open = $state(false);
  let initial = $state<'selected' | 'last'>('selected');
  let activeId = $state<string>();
  let trigger = $state<HTMLButtonElement>();
  let box = $state<HTMLElement>();
  let list = $state<ReturnType<typeof Listbox>>();
  let pendingChar = '';

  const picked = $derived<string[]>(
    multiple ? ((value as string[] | undefined) ?? []) : value == null ? [] : [value as string]
  );
  const isSelected = (v: string) => picked.includes(v);
  const labelOf = (v: string) => options.find((o) => o.value === v)?.label ?? v;
  const pickedLabels = $derived(picked.map(labelOf));

  function emit() {
    onchange?.(value ?? null);
  }

  function setValue(next: string[]) {
    // Keep the options' order
    const ordered = options.map((o) => o.value).filter((v) => next.includes(v));
    value = multiple ? ordered : (ordered[0] ?? null);
    emit();
  }

  function onpick(option: ListOption) {
    if (multiple) {
      setValue(
        isSelected(option.value)
          ? picked.filter((v) => v !== option.value)
          : [...picked, option.value]
      );
    } else {
      if (!isSelected(option.value)) setValue([option.value]);
      open = false;
    }
  }

  async function show(from: 'selected' | 'last' = 'selected', char = '') {
    if (disabled) return;
    initial = from;
    open = true;
    if (char) {
      await tick();
      list?.typeahead(char);
    }
  }

  function onkeydown(event: KeyboardEvent) {
    if (open && list?.handleKey(event)) return;
    if (open) return;
    if (
      ['ArrowDown', 'Enter', ' '].includes(event.key) ||
      (event.key === 'ArrowDown' && event.altKey)
    ) {
      event.preventDefault();
      show();
    } else if (event.key === 'ArrowUp') {
      event.preventDefault();
      show('last');
    } else if (isPrintable(event)) {
      event.preventDefault();
      pendingChar = event.key;
      show('selected', pendingChar);
    }
  }

  function clear() {
    setValue([]);
    trigger?.focus();
  }

  /** A press on the chevron or the padding (not on a button) toggles the
   *  list, keeping the focus on the trigger. On mousedown, as only its
   *  preventDefault stops the browser moving focus (which would close it) */
  function pressBox(event: MouseEvent) {
    if (disabled || (event.target as Element).closest('button')) return;
    event.preventDefault();
    trigger?.focus();
    if (open) open = false;
    else show();
  }

  // The +N overflow: as many labels as fit in the trigger, then a count.
  // Measured in a hidden span of our own, so Svelte's text isn't touched
  let shown = $state(Infinity);
  let valueEl = $state<HTMLElement>();
  let measureEl = $state<HTMLElement>();
  let moreEl = $state<HTMLElement>();
  const MORE = 48; // room kept for the +N Tag
  $effect(() => {
    if (!multiple || !valueEl || !measureEl) return;
    const labels = pickedLabels;
    const fit = () => {
      if (!valueEl || !measureEl) return;
      const width = (n: number) => {
        measureEl!.textContent = labels.slice(0, n).join(', ');
        return measureEl!.offsetWidth;
      };
      const room = valueEl.clientWidth + (moreEl ? moreEl.offsetWidth + 8 : 0);
      if (width(labels.length) <= room) return (shown = labels.length);
      let n = labels.length - 1;
      while (n > 1 && width(n) > room - MORE) n--;
      shown = n;
    };
    fit();
    const ro = new ResizeObserver(fit);
    ro.observe(valueEl.parentElement ?? valueEl);
    return () => ro.disconnect();
  });
  const overflow = $derived(multiple ? Math.max(0, picked.length - shown) : 0);
  const valueText = $derived(
    picked.length ? pickedLabels.slice(0, multiple ? shown : 1).join(', ') : (placeholder ?? '')
  );

  // .Select/Tags: two rows until "Show all"
  let expanded = $state(false);
  let tagList = $state<HTMLElement>();
  let hiddenFrom = $state(Infinity);
  $effect(() => {
    if (!tagList) return;
    void picked.length;
    const measure = () => {
      if (!tagList) return;
      const items = [...tagList.children] as HTMLElement[];
      items.forEach((li) => (li.hidden = false));
      if (expanded) return (hiddenFrom = Infinity);
      const tops = [...new Set(items.map((li) => li.offsetTop))].sort((a, b) => a - b);
      const limit = tops[1] ?? tops[0];
      const first = items.findIndex((li) => li.offsetTop > limit);
      hiddenFrom = first === -1 ? Infinity : first;
      items.forEach((li, i) => (li.hidden = i >= hiddenFrom));
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(tagList);
    return () => ro.disconnect();
  });

  // A cut-off value shows in full in a tooltip, not while the list is open
  // (code Tooltip plan C9, Q4)
  const tip = new TooltipController(`${id}-tip`, {
    text: () => valueText,
    overflow: () => true,
    disabled: () => open || !picked.length,
    measure: () => valueEl
  });
  onDestroy(() => tip.destroy());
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
  labelFor={false}
  class={className}
  {style}
>
  {#snippet children(ids)}
    <div class="eds-field__control">
      <!-- A mouse convenience: the chevron and the end padding open the list
           as the trigger does; the keyboard reaches the trigger itself -->
      <div class="eds-field__input" bind:this={box} onmousedown={pressBox} {...tip.containerProps}>
        <button
          {...rest}
          bind:this={trigger}
          type="button"
          class="eds-field__native eds-select__trigger"
          id={ids.id}
          role="combobox"
          aria-haspopup="listbox"
          aria-expanded={open}
          aria-controls={open ? listId : undefined}
          aria-activedescendant={open ? activeId : undefined}
          aria-labelledby={ids.labelId}
          aria-describedby={ids.describedby}
          aria-invalid={ids.invalid ? 'true' : undefined}
          aria-required={required ? 'true' : undefined}
          {disabled}
          onclick={() => (open ? (open = false) : show())}
          {onkeydown}
          onblur={() => (open = false)}
        >
          <span
            class="eds-select__value"
            data-placeholder={picked.length ? undefined : ''}
            bind:this={valueEl}>{valueText}</span
          >
          {#if multiple}<span class="eds-select__measure" aria-hidden="true" bind:this={measureEl}
            ></span>{/if}
          {#if overflow > 0}
            <span class="eds-select__more" bind:this={moreEl}
              ><Tag label="+{overflow}" size="s" aria-label="and {overflow} more" /></span
            >
          {/if}
        </button>
        {#if clearable && picked.length && !disabled}
          <IconButton
            icon={circleX}
            label={clearLabel}
            variant="tertiary"
            tone="neutral"
            size={inner}
            onclick={clear}
          />
        {/if}
        <span class="eds-field__icon"
          ><Icon icon={open ? chevronUp : chevronDown} size={inner} /></span
        >
      </div>
    </div>
    {#if name}
      {#each picked as v (v)}<input type="hidden" {name} value={v} />{/each}
    {/if}
    {#if tip.mounted}<TooltipBubble {tip} />{/if}
    {#if open && box}
      <Listbox
        bind:this={list}
        bind:activeId
        id={listId}
        {options}
        {isSelected}
        {multiple}
        anchor={box}
        {size}
        labelledby={ids.labelId}
        {asTyped}
        {initial}
        {onpick}
        onclose={() => (open = false)}
      />
    {/if}
    {#if multiple && showTags && picked.length}
      <div class="eds-select__tags">
        <ul class="eds-select__tag-list" bind:this={tagList} aria-label="{label}: selected">
          {#each picked as v (v)}
            <li>
              <Tag
                label={labelOf(v)}
                variant="removable"
                size={size === 'l' ? 'm' : 's'}
                {disabled}
                onremove={() => {
                  setValue(picked.filter((p) => p !== v));
                  trigger?.focus();
                }}
              />
            </li>
          {/each}
        </ul>
        {#if !disabled}
          <div class="eds-select__actions">
            {#if expanded || hiddenFrom !== Infinity}
              <Button
                label={expanded ? 'Show less' : `Show all (${picked.length})`}
                variant="tertiary"
                tone="neutral"
                size={inner}
                aria-expanded={expanded}
                onclick={() => (expanded = !expanded)}
              />
            {/if}
            <Button
              label="Clear all"
              variant="tertiary"
              tone="neutral"
              size={inner}
              onclick={clear}
            />
          </div>
        {/if}
      </div>
    {/if}
  {/snippet}
</Field>
