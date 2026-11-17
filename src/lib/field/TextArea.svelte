<script lang="ts">
  // EDS TextArea (code inputs plan C9): a multi-line field, 120 / 160 tall,
  // resizable downwards, with an optional character counter next to the
  // description. The look lives in field.css (D1).
  import Field from './Field.svelte';
  import { focusFromPadding } from './field.js';
  import type { TextAreaProps } from './types.js';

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
    counter = false,
    maxlength,
    ...rest
  }: TextAreaProps = $props();

  const id = $props.id();
</script>

{#snippet count()}
  <span class="eds-field__counter" id="{id}-footer"
    >{value.length}{#if maxlength != null}&nbsp;/ {maxlength}{/if}</span
  >
{/snippet}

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
  footer={counter ? count : undefined}
>
  {#snippet children(ids)}
    <div class="eds-field__control">
      <!-- A mouse convenience; the keyboard reaches the textarea itself -->
      <!-- svelte-ignore a11y_no_static_element_interactions -->
      <div class="eds-field__input" onpointerdown={focusFromPadding}>
        <textarea
          {...rest}
          class="eds-field__native"
          id={ids.id}
          bind:value
          {maxlength}
          {disabled}
          {required}
          aria-invalid={ids.invalid ? 'true' : undefined}
          aria-describedby={ids.describedby}
        ></textarea>
      </div>
    </div>
  {/snippet}
</Field>
