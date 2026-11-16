<script lang="ts">
  // Private (not exported): the drawn track around its native input, a
  // checkbox with role="switch" (code ListItem plan C2, C6). Switch and
  // ListItem's switch rows share it. The look lives in switch.css.
  import '../styles/icon.css';
  import '../styles/switch.css';
  import Icon from '../icon/Icon.svelte';
  import check from '../icons/check.js';
  import x from '../icons/x.js';
  import type { HTMLInputAttributes } from 'svelte/elements';

  // svelte-ignore custom_element_props_identifier
  let {
    checked = $bindable(false),
    onchange,
    ...rest
  }: { checked?: boolean } & Omit<HTMLInputAttributes, 'type' | 'role' | 'checked'> = $props();

  function change(event: Event & { currentTarget: EventTarget & HTMLInputElement }) {
    checked = event.currentTarget.checked;
    (onchange as ((e: typeof event) => void) | null | undefined)?.(event);
  }
</script>

<span class="eds-switch__track">
  <input
    {...rest}
    type="checkbox"
    role="switch"
    class="eds-switch__input"
    {checked}
    onchange={change}
  />
  <span class="eds-switch__fill"></span>
  <span class="eds-switch__thumb">
    <span class="eds-switch__off"><Icon icon={x} /></span>
    <span class="eds-switch__on"><Icon icon={check} /></span>
  </span>
  <span class="eds-switch__layer"></span>
</span>
