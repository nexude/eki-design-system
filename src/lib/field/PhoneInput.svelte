<script lang="ts">
  // EDS PhoneInput (code inputs plan C13): a country-code segment (a
  // select-only combobox over every country, names from the browser) and a
  // tel input. The value is E.164 (+358401234567), '' when empty. The look
  // lives in field.css and select.css (D1).
  import '../styles/icon.css';
  import '../styles/select.css';
  import Field from './Field.svelte';
  import Icon from '../icon/Icon.svelte';
  import chevronDown from '../icons/chevron-down.js';
  import chevronUp from '../icons/chevron-up.js';
  import Listbox from '../select/Listbox.svelte';
  import { isPrintable } from '../select/listbox.js';
  import { focusFromPadding } from './field.js';
  import { countryOptions, dialOf, fromE164, toE164 } from './phone.js';
  import { pageLocale } from './number.js';
  import type { PhoneInputProps } from './types.js';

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
    country = $bindable('FI'),
    countries,
    locale,
    countryLabel = 'Country code',
    ...rest
  }: PhoneInputProps = $props();

  const id = $props.id();
  const inner = $derived(size === 'l' ? 'm' : 's');
  const options = $derived(countryOptions(locale ?? pageLocale(), countries));
  const countryName = $derived(options.find((o) => o.value === country)?.label ?? country);

  let national = $state('');
  let open = $state(false);
  let activeId = $state<string>();
  let control = $state<HTMLElement>();
  let segment = $state<HTMLButtonElement>();
  let numberInput = $state<HTMLInputElement>();
  let list = $state<ReturnType<typeof Listbox>>();

  // A value from outside: show its country and number
  $effect(() => {
    const v = value;
    if (v === toE164(country, national)) return;
    const parsed = fromE164(v, country);
    if (parsed) {
      country = parsed.country;
      national = parsed.national;
    } else if (!v) national = '';
  });

  function oninput(event: Event & { currentTarget: HTMLInputElement }) {
    national = event.currentTarget.value;
    value = toE164(country, national);
  }

  function pick(code: string) {
    country = code;
    value = toE164(country, national);
    open = false;
    numberInput?.focus();
  }

  function onkeydown(event: KeyboardEvent) {
    if (open && list?.handleKey(event)) return;
    if (open) return;
    if (['ArrowDown', 'ArrowUp', 'Enter', ' '].includes(event.key) || isPrintable(event)) {
      event.preventDefault();
      open = true;
      const char = isPrintable(event) ? event.key : '';
      if (char) queueMicrotask(() => list?.typeahead(char));
    }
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
    <div class="eds-field__control" bind:this={control}>
      <button
        bind:this={segment}
        type="button"
        class="eds-field__segment"
        role="combobox"
        aria-label="{countryLabel}: {countryName} +{dialOf(country)}"
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={open ? `${id}-countries` : undefined}
        aria-activedescendant={open ? activeId : undefined}
        {disabled}
        onclick={() => (open = !open)}
        {onkeydown}
        onblur={() => (open = false)}
      >
        +{dialOf(country)}
        <span class="eds-field__icon"
          ><Icon icon={open ? chevronUp : chevronDown} size={inner} /></span
        >
      </button>
      <!-- A mouse convenience; the keyboard reaches the input itself -->
      <!-- svelte-ignore a11y_no_static_element_interactions -->
      <div class="eds-field__input" onpointerdown={focusFromPadding}>
        <input
          {...rest}
          bind:this={numberInput}
          class="eds-field__native"
          id={ids.id}
          type="tel"
          autocomplete="tel-national"
          value={national}
          {disabled}
          {required}
          aria-invalid={ids.invalid ? 'true' : undefined}
          aria-describedby={ids.describedby}
          {oninput}
        />
      </div>
    </div>
    {#if open && control}
      <Listbox
        bind:this={list}
        bind:activeId
        id="{id}-countries"
        {options}
        isSelected={(v) => v === country}
        anchor={control}
        {size}
        labelledby={ids.labelId}
        asTyped
        onpick={(o) => pick(o.value)}
        onclose={() => {
          open = false;
          segment?.focus();
        }}
      />
    {/if}
  {/snippet}
</Field>
