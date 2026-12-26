<script lang="ts">
  // EDS NumberInput (code inputs plan C12): a text input (inputmode decimal)
  // whose value is a number or null. Typing accepts a comma or a dot; on
  // blur the value is shown with the page's decimal separator. ↑ / ↓ and
  // the − / + buttons step within min / max. The buttons sit on each side of
  // the field, with the text centered between them; without them it starts at
  // the left. A unit is a suffix inside the field and joins the accessible
  // name. The look lives in field.css (D1).
  import Field from './Field.svelte';
  import IconButton from '../button/IconButton.svelte';
  import minus from '../icons/minus.js';
  import plus from '../icons/plus.js';
  import { focusFromPadding } from './field.js';
  import { formatNumber, pageLocale, parseNumber, stepNumber } from './number.js';
  import type { NumberInputProps } from './types.js';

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
    value = $bindable(null),
    min,
    max,
    step = 1,
    steppers = true,
    unit,
    locale,
    decreaseLabel = 'Decrease',
    increaseLabel = 'Increase',
    onkeydown,
    onblur,
    ...rest
  }: NumberInputProps = $props();

  const id = $props.id();
  const inner = $derived(size === 'l' ? 'm' : 's');
  const format = (n: number | null) => formatNumber(n, locale ?? pageLocale());
  // What's typed; the value follows it while it parses
  let text = $state('');
  let focused = false;

  // Show the value when it changes from outside (or on mount)
  $effect(() => {
    const v = value;
    if (focused) return;
    const shown = parseNumber(text);
    if (shown !== v && !(Number.isNaN(shown) && v === null)) text = format(v);
  });

  function oninput(event: Event & { currentTarget: HTMLInputElement }) {
    text = event.currentTarget.value;
    const parsed = parseNumber(text);
    if (parsed === null) value = null;
    else if (!Number.isNaN(parsed)) value = parsed;
  }
  function set(next: number) {
    value = next;
    text = format(next);
  }
  function stepBy(direction: 1 | -1) {
    set(stepNumber(value, direction, { step, min, max }));
  }
  function keydown(event: KeyboardEvent & { currentTarget: HTMLInputElement }) {
    onkeydown?.(event);
    if (event.defaultPrevented) return;
    if (event.key === 'ArrowUp' || event.key === 'ArrowDown') {
      event.preventDefault();
      stepBy(event.key === 'ArrowUp' ? 1 : -1);
    }
  }
  function blur(event: FocusEvent & { currentTarget: HTMLInputElement }) {
    focused = false;
    onblur?.(event);
    const parsed = parseNumber(text);
    // A number outside the limits stays as typed: the app's validation says so
    if (parsed !== null && !Number.isNaN(parsed)) text = format(parsed);
  }

  const atMin = $derived(value !== null && min !== undefined && value <= min);
  const atMax = $derived(value !== null && max !== undefined && value >= max);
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
  labelSuffix={unit ? ` (${unit})` : undefined}
  class={className}
  {style}
>
  {#snippet children(ids)}
    <div class="eds-field__control">
      <!-- A mouse convenience; the keyboard reaches the input itself -->
      <!-- svelte-ignore a11y_no_static_element_interactions -->
      <div
        class="eds-field__input"
        data-align={steppers ? 'center' : undefined}
        onpointerdown={focusFromPadding}
      >
        {#if steppers}
          <IconButton
            icon={minus}
            label={decreaseLabel}
            variant="tertiary"
            tone="neutral"
            size={inner}
            disabled={disabled || atMin}
            onclick={() => stepBy(-1)}
          />
          <!-- As wide as the unit, so the text is centered on the whole field -->
          {#if unit}<span class="eds-field__balance" data-unit={unit} aria-hidden="true"
            ></span>{/if}
        {/if}
        <input
          {...rest}
          class="eds-field__native"
          id={ids.id}
          type="text"
          inputmode="decimal"
          autocomplete="off"
          value={text}
          {disabled}
          {required}
          aria-invalid={ids.invalid ? 'true' : undefined}
          aria-describedby={ids.describedby}
          {oninput}
          onfocus={() => (focused = true)}
          onblur={blur}
          onkeydown={keydown}
        />
        {#if unit}<span class="eds-field__unit" aria-hidden="true">{unit}</span>{/if}
        {#if steppers}
          <IconButton
            icon={plus}
            label={increaseLabel}
            variant="tertiary"
            tone="neutral"
            size={inner}
            disabled={disabled || atMax}
            onclick={() => stepBy(1)}
          />
        {/if}
      </div>
    </div>
  {/snippet}
</Field>
