<script lang="ts">
  // Private (not exported): the drawn box or circle around its native input
  // (code ListItem plan C2). Checkbox, RadioButton and ListItem's control
  // rows share it. The look lives in checkbox.css.
  import '../styles/icon.css';
  import '../styles/checkbox.css';
  import Icon from '../icon/Icon.svelte';
  import check from '../icons/check.js';
  import minus from '../icons/minus.js';
  import type { HTMLInputAttributes } from 'svelte/elements';

  // svelte-ignore custom_element_props_identifier
  let {
    type,
    size = 's',
    checked = $bindable(false),
    indeterminate = $bindable(false),
    onchange,
    ...rest
  }: {
    type: 'checkbox' | 'radio';
    /** The control's size: M marks are L icons (32 px), S marks M icons (24 px) */
    size?: 'm' | 's';
    checked?: boolean;
    indeterminate?: boolean;
  } & Omit<HTMLInputAttributes, 'type' | 'size' | 'checked' | 'indeterminate'> = $props();

  let input: HTMLInputElement | undefined = $state();

  // indeterminate is a DOM property only, never an attribute
  $effect(() => {
    if (input) input.indeterminate = indeterminate;
  });

  function change(event: Event & { currentTarget: EventTarget & HTMLInputElement }) {
    checked = event.currentTarget.checked;
    indeterminate = false;
    (onchange as ((e: typeof event) => void) | null | undefined)?.(event);
  }
</script>

<span class="eds-checkbox__box">
  <input
    {...rest}
    bind:this={input}
    {type}
    class="eds-checkbox__input"
    {checked}
    onchange={change}
  />
  <span class="eds-checkbox__layer"></span>
  {#if type === 'radio'}
    <span class="eds-checkbox__dot"></span>
  {:else}
    <span class="eds-checkbox__check"><Icon icon={check} size={size === 'm' ? 'l' : 'm'} /></span>
    <span class="eds-checkbox__minus"><Icon icon={minus} size={size === 'm' ? 'l' : 'm'} /></span>
  {/if}
</span>
