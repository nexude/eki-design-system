<script lang="ts">
  // EDS TextField (code inputs plan C8): a single-line input on the field
  // anatomy, the reference for every other input. The look lives in
  // field.css (D1).
  import Field from './Field.svelte';
  import { focusFromPadding } from './field.js';
  import type { TextFieldProps } from './types.js';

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
    type = 'text',
    ...rest
  }: TextFieldProps = $props();

  const id = $props.id();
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
      <div class="eds-field__input" onpointerdown={focusFromPadding}>
        <input
          {...rest}
          class="eds-field__native"
          id={ids.id}
          {type}
          bind:value
          {disabled}
          {required}
          aria-invalid={ids.invalid ? 'true' : undefined}
          aria-describedby={ids.describedby}
        />
      </div>
    </div>
  {/snippet}
</Field>
