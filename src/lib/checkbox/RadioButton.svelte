<script lang="ts">
  // EDS RadioButton (code ListItem plan §7, C2, C3, C5): a native radio
  // inside its label. Radios with the same `name` form a group: the browser
  // gives them one Tab stop and arrow keys. Wrap them in a fieldset + legend
  // (SelectionGroup comes later, C1). The look lives in checkbox.css.
  import ControlBox from './ControlBox.svelte';
  import type { RadioButtonProps } from './types.js';

  // svelte-ignore custom_element_props_identifier
  let {
    label,
    hasLabel = true,
    description,
    size = 'm',
    name,
    value,
    group = $bindable(),
    disabled = false,
    class: className = '',
    onchange,
    ...rest
  }: RadioButtonProps = $props();

  const id = $props.id();

  function change(event: Event & { currentTarget: EventTarget & HTMLInputElement }) {
    group = value;
    (onchange as ((e: typeof event) => void) | null | undefined)?.(event);
  }
</script>

<label class={['eds-checkbox', 'eds-radio', className].filter(Boolean).join(' ')} data-size={size}>
  <ControlBox
    {...rest}
    type="radio"
    {name}
    {value}
    checked={group === value}
    {disabled}
    onchange={change}
    aria-describedby={description ? `${id}-description` : undefined}
  />
  <span class="eds-checkbox__text" data-hidden={hasLabel ? undefined : ''}>
    <span class="eds-checkbox__label">{label}</span>
    {#if description}
      <span class="eds-checkbox__description" id="{id}-description">{description}</span>
    {/if}
  </span>
</label>
