<script lang="ts">
  // EDS RatingInput (#115): five stars in half steps on the field anatomy.
  // The control is one native range input, so the keyboard, screen readers and
  // touch exploration work as for any slider; it's invisible over the stars,
  // which are drawn from its value. The pointer is handled here, because a
  // range maps clicks to its thumb, not to the star under the pointer.
  // Range has no empty value: its 0 is "no rating", null outside.
  // The look lives in rating.css.
  // `readOnly` draws the same stars as one image instead of an input.
  import type { HTMLAttributes } from 'svelte/elements';
  import '../styles/rating.css';
  import Field from '../field/Field.svelte';
  import { MAX, STEP, defaultValueText, ratingAt, starFill, toStep } from './rating.js';
  import type { RatingInputProps } from './types.js';

  // The outline of the `star` icon. Empty, half and full share it, so nothing
  // shifts when the value changes
  const STAR =
    'M12 17.75l-6.172 3.245l1.179 -6.873l-5 -4.867l6.9 -1l3.086 -6.253l3.086 6.253l6.9 1l-5 4.867l1.179 6.873z';
  const HALF = 'M12 17.75l-6.172 3.245l1.179 -6.873l-5 -4.867l6.9 -1l3.086 -6.253z';

  // svelte-ignore custom_element_props_identifier
  let {
    label,
    hasLabel = true,
    required = false,
    description,
    error,
    success,
    size = 'm',
    readOnly = false,
    disabled = false,
    class: className,
    style,
    value = $bindable(null),
    valueText = defaultValueText,
    name,
    oninput,
    onkeydown,
    ...rest
  }: RatingInputProps = $props();

  const STARS = Array.from({ length: MAX }, (_, i) => i + 1);
  const id = $props.id();
  let control = $state<HTMLInputElement>();
  // The rating a click would give, while the pointer is over the stars
  let preview = $state<number | null>(null);
  let pressedAt: number | null = null;
  let dragged = false;
  // The zone just clicked: no preview there until the pointer leaves it, so
  // the result shows (above all when the click cleared the rating)
  let settled: number | null = null;

  const shown = $derived(readOnly ? toStep(value ?? 0) : (preview ?? value ?? 0));

  function input(event: Event & { currentTarget: HTMLInputElement }) {
    value = Number(event.currentTarget.value) || null;
    oninput?.(event);
  }

  /** Goes through the input's own events, so oninput and onchange work the
   *  same for the pointer and the keyboard */
  function commit(next: number | null) {
    if (!control || next === (value ?? null)) return;
    control.value = String(next ?? 0);
    control.dispatchEvent(new Event('input', { bubbles: true }));
    control.dispatchEvent(new Event('change', { bubbles: true }));
  }

  function at(event: PointerEvent & { currentTarget: HTMLElement }): number {
    const row = event.currentTarget;
    const { left, width } = row.getBoundingClientRect();
    const css = getComputedStyle(row);
    // The zones are on the stars; the padding beside them counts as the
    // nearest end
    const padding = parseFloat(css.paddingInlineStart) || 0;
    const ratio = (event.clientX - left - padding) / (width - 2 * padding);
    return ratingAt(css.direction === 'rtl' ? 1 - ratio : ratio);
  }

  type RowEvent = PointerEvent & { currentTarget: HTMLElement };
  function down(event: RowEvent) {
    if (!control || control.matches(':disabled') || event.button !== 0) return;
    // Keeps the focus on the input, which sits under the stars
    event.preventDefault();
    control.focus({ preventScroll: true });
    event.currentTarget.setPointerCapture?.(event.pointerId);
    preview = pressedAt = at(event);
    dragged = false;
  }
  function move(event: RowEvent) {
    if (control?.matches(':disabled')) return;
    if (pressedAt === null && event.pointerType === 'touch') return;
    const zone = at(event);
    if (pressedAt === null && zone === settled) return;
    if (pressedAt !== null && zone !== pressedAt) dragged = true;
    settled = null;
    preview = zone;
  }
  function up(event: RowEvent) {
    if (pressedAt === null) return;
    const zone = at(event);
    // A click on the current rating clears it; dragging back to it doesn't
    commit(!dragged && zone === value ? null : zone);
    pressedAt = null;
    preview = null;
    settled = zone;
  }
  function leave() {
    if (pressedAt !== null) return;
    preview = null;
    settled = null;
  }
  function cancel() {
    pressedAt = null;
    leave();
  }

  function keydown(event: KeyboardEvent & { currentTarget: HTMLInputElement }) {
    onkeydown?.(event);
    if (event.defaultPrevented) return;
    // The arrows, Page Up / Down and End are the range's own
    if (event.key === 'Home') commit(STEP);
    else if (event.key === 'Delete' || event.key === 'Backspace') commit(null);
    else return;
    event.preventDefault();
  }
</script>

{#snippet stars()}
  {#each STARS as star (star)}
    {@const fill = starFill(star, shown)}
    <svg class="eds-rating__star" data-fill={fill} viewBox="0 0 24 24" aria-hidden="true">
      <path class="eds-rating__outline" d={STAR} />
      {#if fill !== 'empty'}
        <path class="eds-rating__fill" d={fill === 'half' ? HALF : STAR} />
        <path class="eds-rating__layer" d={fill === 'half' ? HALF : STAR} />
      {/if}
    </svg>
  {/each}
{/snippet}

<!-- Read only: the image's name holds the label, so the visible one is hidden
     from screen readers instead of being read twice. A span,
     so it can sit in a paragraph -->
{#snippet image(className?: string, style?: string)}
  <span
    {...rest as HTMLAttributes<HTMLSpanElement>}
    class={['eds-rating', className].filter(Boolean).join(' ')}
    {style}
    data-size={size}
    data-read-only
    role="img"
    aria-label="{label}: {valueText(value ?? null)}"
  >
    {@render stars()}
  </span>
{/snippet}

{#if readOnly && !hasLabel}
  {@render image(className ?? undefined, style ?? undefined)}
{:else if readOnly}
  <div
    class={['eds-field eds-rating-field', className].filter(Boolean).join(' ')}
    data-size={size}
    {style}
  >
    <span class="eds-field__label" aria-hidden="true">{label}</span>
    {@render image()}
  </div>
{:else}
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
    class={['eds-rating-field', className].filter(Boolean).join(' ')}
    {style}
  >
    {#snippet children(ids)}
      <!-- The pointer's way in; the keyboard uses the input itself -->
      <!-- svelte-ignore a11y_no_static_element_interactions -->
      <div
        class="eds-rating"
        data-preview={preview === null ? undefined : ''}
        onpointerdown={down}
        onpointermove={move}
        onpointerup={up}
        onpointerleave={leave}
        onpointercancel={cancel}
      >
        <!-- No rating submits nothing, like a radio group without a choice -->
        <input
          {...rest}
          bind:this={control}
          class="eds-rating__native"
          id={ids.id}
          type="range"
          min="0"
          max={MAX}
          step={STEP}
          value={value ?? 0}
          name={value == null ? undefined : name}
          {disabled}
          aria-valuetext={valueText(value ?? null)}
          aria-invalid={ids.invalid ? 'true' : undefined}
          aria-describedby={ids.describedby}
          oninput={input}
          onkeydown={keydown}
        />
        {@render stars()}
      </div>
    {/snippet}
  </Field>
{/if}
