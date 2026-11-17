<script lang="ts">
  // EDS PasswordInput (code inputs plan C11): a password field with a
  // show / hide button inside it (aria-pressed). Pass autocomplete
  // (current-password / new-password). The look lives in field.css (D1).
  import Field from './Field.svelte';
  import IconButton from '../button/IconButton.svelte';
  import eye from '../icons/eye.js';
  import eyeOff from '../icons/eye-off.js';
  import { focusFromPadding } from './field.js';
  import type { PasswordInputProps } from './types.js';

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
    visible = $bindable(false),
    showLabel = 'Show password',
    ...rest
  }: PasswordInputProps = $props();

  const id = $props.id();
  const inner = $derived(size === 'l' ? 'm' : 's');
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
          type={visible ? 'text' : 'password'}
          bind:value
          {disabled}
          {required}
          spellcheck="false"
          aria-invalid={ids.invalid ? 'true' : undefined}
          aria-describedby={ids.describedby}
        />
        <IconButton
          icon={visible ? eyeOff : eye}
          label={showLabel}
          aria-pressed={visible}
          variant="tertiary"
          tone="neutral"
          size={inner}
          {disabled}
          onclick={() => (visible = !visible)}
        />
      </div>
    </div>
  {/snippet}
</Field>
