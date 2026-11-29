<script lang="ts">
  // EDS Checkbox (code ListItem plan §7, C2–C4): a native checkbox inside its
  // label. The look lives in checkbox.css (D1).
  import ControlBox from './ControlBox.svelte';
  import type { CheckboxProps } from './types.js';

  // ...rest goes to the input. Svelte warns that a custom element couldn't
  // list those props; EDS never builds custom elements.
  // svelte-ignore custom_element_props_identifier
  let {
    label,
    hasLabel = true,
    description,
    size = 'm',
    format = 'short',
    checked = $bindable(false),
    indeterminate = $bindable(false),
    required = false,
    disabled = false,
    class: className = '',
    ...rest
  }: CheckboxProps = $props();

  const id = $props.id();
  // Long and To-do: the S box (24 px, top-aligned) beside a Body/S label
  const boxSize = $derived(format === 'short' ? size : 's');
</script>

<label
  class={['eds-checkbox', className].filter(Boolean).join(' ')}
  data-size={boxSize}
  data-format={format}
>
  <ControlBox
    {...rest}
    type="checkbox"
    size={boxSize}
    bind:checked
    bind:indeterminate
    {disabled}
    {required}
    aria-describedby={description ? `${id}-description` : undefined}
  />
  <span class="eds-checkbox__text" data-hidden={hasLabel ? undefined : ''}>
    <span class="eds-checkbox__label"
      >{label}{#if required}<span aria-hidden="true"> *</span>{/if}</span
    >
    {#if description}
      <span class="eds-checkbox__description" id="{id}-description">{description}</span>
    {/if}
  </span>
</label>
