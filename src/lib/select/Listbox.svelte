<script lang="ts">
  // Private: the list of a select-only combobox (code inputs plan C13, C15),
  // shared by Select and PhoneInput's country picker. Focus stays on the
  // trigger, which passes its keys to handleKey(); the active option is
  // aria-activedescendant. Rows are Menu's (menu.css), in the top layer
  // right below the field, at least as wide as it. Closes on a press
  // outside, page scroll and resize, like Menu.
  import { scrollbar } from '../scrollbar/scrollbar.js';
  import '../styles/icon.css';
  import '../styles/menu.css';
  import '../styles/scrollbar.css';
  import '../styles/select.css';
  import { onMount, tick } from 'svelte';
  import Icon from '../icon/Icon.svelte';
  import check from '../icons/check.js';
  import { placeMenu } from '../menu/menu.js';
  import {
    firstOption,
    isPrintable,
    lastOption,
    matchOption,
    nextOption,
    typeaheadBuffer,
    type ListOption
  } from './listbox.js';

  let {
    id,
    options,
    isSelected,
    multiple = false,
    anchor,
    size = 'm',
    labelledby,
    asTyped = false,
    activeId = $bindable(),
    initial = 'selected',
    onpick,
    onclose
  }: {
    id: string;
    options: ListOption[];
    isSelected: (value: string) => boolean;
    multiple?: boolean;
    /** The box it opens under (the field's Input) */
    anchor: HTMLElement;
    size?: 'm' | 'l';
    labelledby: string;
    /** Labels as typed instead of Menu's uppercase */
    asTyped?: boolean;
    /** Bindable out: the active option's id, for aria-activedescendant */
    activeId?: string;
    /** Where the active option starts: the selected one (or the first), or the last */
    initial?: 'selected' | 'last';
    onpick: (option: ListOption) => void;
    onclose: () => void;
  } = $props();

  let listEl = $state<HTMLElement>();
  let pos = $state<{ x: number; y: number; maxHeight: number } | null>(null);
  let active = $state(-1);
  const typed = typeaheadBuffer();
  const optionId = (i: number) => `${id}-option-${i}`;

  $effect(() => {
    activeId = active >= 0 ? optionId(active) : undefined;
  });

  function setActive(i: number) {
    if (i < 0) return;
    active = i;
    listEl?.ownerDocument.getElementById(optionId(i))?.scrollIntoView({ block: 'nearest' });
  }

  function place() {
    if (!listEl) return;
    const a = anchor.getBoundingClientRect();
    const r = listEl.getBoundingClientRect();
    // Right against the field: placeMenu leaves a 4 px gap, a select has none
    const p = placeMenu(
      { left: a.left, right: a.right, top: a.top + 4, bottom: a.bottom - 4 },
      { width: r.width, height: listEl.scrollHeight + (r.height - listEl.clientHeight) },
      { width: window.innerWidth, height: window.innerHeight }
    );
    pos = p;
  }

  onMount(() => {
    if (listEl && typeof listEl.showPopover === 'function') listEl.showPopover();
    const selected = options.findIndex((o) => !o.disabled && isSelected(o.value));
    tick().then(() => {
      place();
      setActive(
        initial === 'last' ? lastOption(options) : selected >= 0 ? selected : firstOption(options)
      );
    });
    const inside = (t: EventTarget | null) =>
      t instanceof Node && (listEl?.contains(t) || anchor.contains(t));
    const onPointerDown = (e: PointerEvent) => {
      if (!inside(e.target)) onclose();
    };
    const onScroll = (e: Event) => {
      if (!(e.target instanceof Node && listEl?.contains(e.target))) onclose();
    };
    const onResize = () => onclose();
    document.addEventListener('pointerdown', onPointerDown, true);
    window.addEventListener('scroll', onScroll, true);
    window.addEventListener('resize', onResize);
    return () => {
      document.removeEventListener('pointerdown', onPointerDown, true);
      window.removeEventListener('scroll', onScroll, true);
      window.removeEventListener('resize', onResize);
    };
  });

  function pick(i: number) {
    const option = options[i];
    if (!option || option.disabled) return;
    active = i;
    onpick(option);
  }

  /** The trigger's keys while the list is open; returns true when handled */
  export function handleKey(event: KeyboardEvent): boolean {
    const page = 10;
    switch (event.key) {
      case 'ArrowDown':
        setActive(nextOption(options, active, 1));
        break;
      case 'ArrowUp':
        if (event.altKey) {
          if (!multiple) pick(active);
          onclose();
          break;
        }
        setActive(nextOption(options, active, -1));
        break;
      case 'PageDown':
        setActive(nextOption(options, active, 1, page));
        break;
      case 'PageUp':
        setActive(nextOption(options, active, -1, page));
        break;
      case 'Home':
        setActive(firstOption(options));
        break;
      case 'End':
        setActive(lastOption(options));
        break;
      case 'Enter':
      case ' ':
        pick(active);
        break;
      case 'Escape':
        onclose();
        break;
      case 'Tab':
        onclose();
        return false;
      default:
        if (!isPrintable(event)) return false;
        setActive(matchOption(options, active, typed(event.key)));
    }
    event.preventDefault();
    return true;
  }

  /** Typeahead while the list is closed starts from here */
  export function typeahead(char: string) {
    setActive(matchOption(options, active, typed(char)));
  }
</script>

<div
  bind:this={listEl}
  {id}
  class="eds-menu eds-select__list eds-scroll"
  use:scrollbar
  data-size={size}
  data-placed={pos ? '' : undefined}
  popover="manual"
  role="listbox"
  tabindex="-1"
  aria-labelledby={labelledby}
  aria-multiselectable={multiple || undefined}
  style:left={pos ? `${pos.x}px` : '0'}
  style:top={pos ? `${pos.y}px` : '0'}
  style:max-height={pos ? `${pos.maxHeight}px` : undefined}
  style:--eds-menu-trigger-width="{anchor.getBoundingClientRect().width}px"
>
  {#each options as option, i (option.value)}
    {@const selected = isSelected(option.value)}
    <!-- Options are picked with the trigger's keys (aria-activedescendant);
         the pointer handlers are the mouse's way in -->
    <!-- svelte-ignore a11y_click_events_have_key_events -->
    <!-- svelte-ignore a11y_interactive_supports_focus -->
    <div
      id={optionId(i)}
      class="eds-menu__item"
      role="option"
      aria-selected={selected}
      aria-disabled={option.disabled || undefined}
      data-active={i === active ? '' : undefined}
      data-case={asTyped ? 'as-typed' : undefined}
      onpointermove={() => !option.disabled && (active = i)}
      onpointerdown={(e) => e.preventDefault()}
      onclick={() => pick(i)}
    >
      <span class="eds-menu__text">
        <span class="eds-menu__label">{option.label}</span>
        {#if option.detail}<span class="eds-menu__shortcut">{option.detail}</span>{/if}
      </span>
      {#if selected}<span class="eds-menu__mark"><Icon icon={check} /></span>{/if}
    </div>
  {/each}
</div>
