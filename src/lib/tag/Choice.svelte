<script lang="ts">
  // EDS Choice (code Tag plan T7–T11): a joined pick-one group of Selectable
  // tags, Figma's `.Choice`. A radio group: one Tab stop, arrow keys move
  // focus and selection together (WAI-ARIA radio group pattern).
  // Deselectable (#68): activating the checked item clears the group; the
  // arrows never do. Stacked (#69): items share the width, the icon or emoji
  // above the label.
  import '../styles/icon.css';
  import '../styles/tag.css';
  import Icon from '../icon/Icon.svelte';
  import type { ChoiceProps } from './types.js';

  // svelte-ignore custom_element_props_identifier
  let {
    label,
    value = $bindable(),
    options,
    size = 's',
    iconOnly = false,
    layout = 'inline',
    deselectable = false,
    disabled = false,
    onchange,
    class: className = '',
    ...rest
  }: ChoiceProps = $props();

  const items: HTMLButtonElement[] = $state([]);
  const enabled = (i: number) => !disabled && !options[i]?.disabled;

  // The Tab stop: the checked option, or the first enabled one
  const tabStop = $derived.by(() => {
    const checked = options.findIndex((o) => o.value === value);
    if (checked >= 0 && enabled(checked)) return checked;
    return options.findIndex((_, i) => enabled(i));
  });

  // A click, or Space / Enter (they click the button)
  function activate(i: number) {
    if (deselectable && enabled(i) && options[i].value === value) {
      value = undefined;
      onchange?.(null);
      return;
    }
    select(i, false);
  }

  function select(i: number, focus: boolean) {
    if (!enabled(i)) return;
    if (focus) items[i]?.focus();
    if (options[i].value === value) return;
    value = options[i].value;
    onchange?.(value);
  }

  // The next enabled option from `from` in `step` direction, wrapping
  function next(from: number, step: 1 | -1) {
    for (let k = 1; k <= options.length; k++) {
      const i = (from + step * k + options.length) % options.length;
      if (enabled(i)) return i;
    }
    return from;
  }

  function keydown(event: KeyboardEvent, i: number) {
    const rtl = getComputedStyle(event.currentTarget as Element).direction === 'rtl';
    const forward = rtl ? 'ArrowLeft' : 'ArrowRight';
    const back = rtl ? 'ArrowRight' : 'ArrowLeft';
    let target: number;
    if (event.key === forward || event.key === 'ArrowDown') target = next(i, 1);
    else if (event.key === back || event.key === 'ArrowUp') target = next(i, -1);
    else if (event.key === 'Home') target = next(-1, 1);
    else if (event.key === 'End') target = next(options.length, -1);
    else return;
    event.preventDefault();
    select(target, true);
  }
</script>

<span
  {...rest}
  class={['eds-choice', className].filter(Boolean).join(' ')}
  data-layout={layout === 'stacked' ? 'stacked' : undefined}
  role="radiogroup"
  aria-label={label}
  aria-disabled={disabled || undefined}
>
  {#each options as option, i (option.value)}
    {@const checked = option.value === value}
    <button
      bind:this={items[i]}
      type="button"
      role="radio"
      aria-checked={checked}
      aria-label={iconOnly ? option.label : undefined}
      tabindex={i === tabStop ? 0 : -1}
      class={iconOnly ? 'eds-tag eds-tag--icon' : 'eds-tag'}
      data-variant="selectable"
      data-size={size}
      data-selected={checked ? '' : undefined}
      data-disabled={enabled(i) ? undefined : ''}
      disabled={!enabled(i)}
      onclick={() => activate(i)}
      onkeydown={(e) => keydown(e, i)}
    >
      {#if option.icon}<Icon icon={option.icon} />
      {:else if option.emoji}<span class="eds-tag__emoji" aria-hidden="true">{option.emoji}</span>
      {/if}
      {#if !iconOnly}
        <span class="eds-tag__label" data-label={option.label}>{option.label}</span>
      {/if}
    </button>
  {/each}
</span>
