<script lang="ts">
  // EDS SearchInput (code inputs plan C10): a search or filter field with the
  // search icon and a Clear button (only with a value) inside the field.
  // Escape clears. The label is hidden by default and stays the name. No
  // error or success: search doesn't validate. The look lives in field.css.
  import '../styles/icon.css';
  import Field from './Field.svelte';
  import IconButton from '../button/IconButton.svelte';
  import Icon from '../icon/Icon.svelte';
  import searchIcon from '../icons/search.js';
  import circleX from '../icons/circle-x.js';
  import { focusFromPadding } from './field.js';
  import type { SearchInputProps } from './types.js';

  // svelte-ignore custom_element_props_identifier
  let {
    label,
    hasLabel = false,
    description,
    size = 'm',
    disabled = false,
    class: className,
    style,
    value = $bindable(''),
    clearLabel = 'Clear',
    onkeydown,
    ...rest
  }: SearchInputProps = $props();

  const id = $props.id();
  let input: HTMLInputElement;
  // Icons and buttons inside a field are one size down
  const inner = $derived(size === 'l' ? 'm' : 's');

  // Empties the box itself first, so the input event (for apps that
  // listen to it) doesn't bind the old text back
  function clear() {
    input.value = '';
    value = '';
    input.dispatchEvent(new Event('input', { bubbles: true }));
    input.focus();
  }
  function keydown(event: KeyboardEvent & { currentTarget: HTMLInputElement }) {
    onkeydown?.(event);
    if (event.key === 'Escape' && value) {
      // Clears instead of closing a dialog around it
      event.preventDefault();
      event.stopPropagation();
      clear();
    }
  }
</script>

<Field {id} {label} {hasLabel} {description} {size} {disabled} class={className} {style}>
  {#snippet children(ids)}
    <div class="eds-field__control">
      <!-- A mouse convenience; the keyboard reaches the input itself -->
      <!-- svelte-ignore a11y_no_static_element_interactions -->
      <div class="eds-field__input" onpointerdown={focusFromPadding}>
        <input
          {...rest}
          bind:this={input}
          class="eds-field__native"
          id={ids.id}
          type="search"
          bind:value
          {disabled}
          aria-describedby={ids.describedby}
          onkeydown={keydown}
        />
        {#if value && !disabled}
          <IconButton
            icon={circleX}
            label={clearLabel}
            variant="tertiary"
            tone="neutral"
            size={inner}
            onclick={clear}
          />
        {/if}
        <span class="eds-field__icon"><Icon icon={searchIcon} size={inner} /></span>
      </div>
    </div>
  {/snippet}
</Field>
