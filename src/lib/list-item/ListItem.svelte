<script lang="ts">
  // EDS ListItem (code ListItem plan). The look lives in list-item.css (D1);
  // this file picks the target element (L3), the trailing parts (L4), the
  // selection semantics (L8), the action as a sibling target (L5) and the
  // control rows (C11).
  import '../styles/icon.css';
  import '../styles/list-item.css';
  import Icon from '../icon/Icon.svelte';
  import IconButton from '../button/IconButton.svelte';
  import Tag from '../tag/Tag.svelte';
  import ControlBox from '../checkbox/ControlBox.svelte';
  import SwitchTrack from '../switch/SwitchTrack.svelte';
  import chevronRight from '../icons/chevron-right.js';
  import type { HTMLAttributes, HTMLLabelAttributes } from 'svelte/elements';
  import type { ListItemProps } from './types.js';
  import { onDestroy } from 'svelte';
  import { TooltipController, mergeHandlers } from '../tooltip/controller.svelte.js';
  import TooltipBubble from '../tooltip/TooltipBubble.svelte';

  // ...rest passes other attributes through to the target. Svelte warns
  // that a custom element couldn't list those props; EDS never builds
  // custom elements.
  // svelte-ignore custom_element_props_identifier
  let {
    label,
    labelCase = 'uppercase',
    truncate = false,
    description,
    icon,
    start,
    size = 'm',
    tone = 'neutral',
    href,
    onclick,
    isSelected = false,
    disabled = false,
    hasDivider = false,
    value,
    hasChevron = false,
    tag,
    action,
    actions,
    control,
    checked = $bindable(false),
    group = $bindable(),
    name,
    inputValue,
    class: className = '',
    ...rest
  }: ListItemProps = $props();

  const id = $props.id();
  const labelId = `${id}-label`;
  const descriptionId = $derived(description ? `${id}-description` : undefined);

  const kind = $derived(
    control ? 'control' : href !== undefined ? 'link' : onclick ? 'button' : 'static'
  );
  // Tag only on Static rows, the action only on interactive ones (L4)
  const showTag = $derived(kind === 'static' && tag !== undefined);
  const showAction = $derived(kind !== 'static' && action !== undefined && !actions);
  const controlSize = $derived(size === 'l' ? 'm' : 's');

  // The static <div> and the control <label> take the same pass-through attributes
  const divRest = $derived(rest as HTMLAttributes<HTMLDivElement>);
  const labelRest = $derived(rest as HTMLLabelAttributes);

  // truncate: the full label in a tooltip when it's cut off (code Tooltip
  // plan C8, C9), on hovering the row or focusing it (or its control)
  const tip = new TooltipController(`${id}-tip`, {
    text: () => label,
    overflow: () => true,
    disabled: () => !truncate,
    measure: (row) => row.querySelector('.eds-list-item__label')
  });
  onDestroy(() => tip.destroy());
  const tipProps = $derived(truncate ? tip.containerProps : {});

  function click(event: MouseEvent & { currentTarget: EventTarget & HTMLElement }) {
    if (disabled) {
      event.preventDefault();
      event.stopImmediatePropagation();
      return;
    }
    onclick?.(event);
  }

  function radioChange() {
    group = inputValue;
  }
</script>

{#snippet content()}
  {#if start}
    <span class="eds-list-item__start">{@render start()}</span>
  {:else if icon}
    <Icon {icon} />
  {/if}
  <span class="eds-list-item__text">
    <span class="eds-list-item__label" id={labelId} data-label={label}>{label}</span>
    {#if description}
      <span class="eds-list-item__description" id={descriptionId}>{description}</span>
    {/if}
  </span>
  {#if value !== undefined || showTag || control || hasChevron}
    <span class="eds-list-item__trailing" data-size="s">
      {#if value !== undefined}<span class="eds-list-item__value">{value}</span>{/if}
      {#if showTag && tag}
        <Tag label={tag.label} status={tag.status} size={controlSize} />
      {/if}
      {#if control === 'switch'}
        <SwitchTrack
          bind:checked
          {name}
          value={inputValue}
          {disabled}
          aria-labelledby={labelId}
          aria-describedby={descriptionId}
        />
      {:else if control === 'checkbox'}
        <ControlBox
          type="checkbox"
          bind:checked
          {name}
          value={inputValue}
          {disabled}
          aria-labelledby={labelId}
          aria-describedby={descriptionId}
        />
      {:else if control === 'radio'}
        <ControlBox
          type="radio"
          checked={group === inputValue}
          {name}
          value={inputValue}
          {disabled}
          onchange={radioChange}
          aria-labelledby={labelId}
          aria-describedby={descriptionId}
        />
      {/if}
      {#if hasChevron}
        <span class="eds-list-item__chevron" data-size={size}><Icon icon={chevronRight} /></span>
      {/if}
    </span>
  {/if}
{/snippet}

<div
  class={['eds-list-item', className].filter(Boolean).join(' ')}
  data-size={size}
  data-tone={tone === 'danger' ? 'danger' : undefined}
  data-case={labelCase === 'asTyped' ? 'as-typed' : undefined}
  data-truncate={truncate ? '' : undefined}
  data-static={kind === 'static' ? '' : undefined}
  data-selected={isSelected && kind !== 'static' ? '' : undefined}
  data-disabled={disabled ? '' : undefined}
  data-divider={hasDivider ? '' : undefined}
  data-action={showAction ? '' : undefined}
  data-actions={actions ? '' : undefined}
  data-trailing-text={value !== undefined || showTag ? '' : undefined}
  data-control={control}
  data-value={value !== undefined ? '' : undefined}
>
  {#if kind === 'link'}
    <!-- A disabled link has no href, so it isn't focusable -->
    <a
      {...mergeHandlers(rest, tipProps)}
      class="eds-list-item__target"
      href={disabled ? undefined : href}
      role={disabled ? 'link' : undefined}
      aria-disabled={disabled || undefined}
      aria-current={isSelected ? 'page' : undefined}
      onclick={click}
    >
      {@render content()}
    </a>
  {:else if kind === 'button'}
    <button
      {...mergeHandlers(rest, tipProps)}
      type="button"
      class="eds-list-item__target"
      {disabled}
      aria-current={isSelected ? 'true' : undefined}
      onclick={click}
    >
      {@render content()}
    </button>
  {:else if kind === 'control'}
    <label {...mergeHandlers(labelRest, tipProps)} class="eds-list-item__target">
      {@render content()}
    </label>
  {:else}
    <div {...mergeHandlers(divRest, tipProps)} class="eds-list-item__target">
      {@render content()}
    </div>
  {/if}
  {#if showAction && action}
    <IconButton
      class="eds-list-item__action"
      label={action.label}
      icon={action.icon}
      variant="tertiary"
      tone="neutral"
      size={controlSize}
      disabled={disabled || action.disabled}
      onclick={action.onclick}
    />
  {/if}
  {#if actions}
    <div class="eds-list-item__actions" data-size={controlSize}>{@render actions()}</div>
  {/if}
  {#if tip.mounted}<TooltipBubble {tip} />{/if}
</div>
