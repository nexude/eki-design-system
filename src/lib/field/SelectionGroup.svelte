<script lang="ts">
  // EDS SelectionGroup (code inputs plan C18): the field anatomy around a
  // group of options, as a fieldset and legend. The options are children:
  // Checkboxes, RadioButtons (the group becomes a radiogroup), or Tags and
  // Choice groups in a wrapping row. Required and the error sit on the
  // group. The look lives in field.css (D1).
  import Field from './Field.svelte';
  import type { SelectionGroupProps } from './types.js';

  let {
    label,
    hasLabel = true,
    required = false,
    description,
    error,
    success,
    type = 'checkbox',
    direction = 'vertical',
    disabled = false,
    class: className,
    style,
    children: options
  }: SelectionGroupProps = $props();

  const id = $props.id();
  const layout = $derived(type === 'tag' ? 'wrap' : direction);
</script>

<Field
  {id}
  {label}
  {hasLabel}
  {required}
  {description}
  {error}
  {success}
  {disabled}
  group
  groupRole={type === 'radio' ? 'radiogroup' : undefined}
  class={className}
  {style}
>
  {#snippet children()}
    <div class="eds-field__options" data-layout={layout}>
      {@render options()}
    </div>
  {/snippet}
</Field>
