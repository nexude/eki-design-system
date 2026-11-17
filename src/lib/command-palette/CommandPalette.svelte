<script lang="ts">
  // EDS CommandPalette (code overlays plan C10–C18): a modal at the top
  // centre with a SearchInput as the combobox, a close button and a listbox
  // of results, on the shared modal base. On phones it's a bottom sheet
  // with the search at the bottom (C15). The app supplies `items` for the
  // query (it filters and searches); ↑ / ↓ move the active result,
  // wrapping; Enter runs it and closes; Escape clears the query, then
  // closes. Rows are Menu's (menu.css); the look lives in overlay.css,
  // field.css and command-palette.css.
  import { scrollbar } from '../scrollbar/scrollbar.js';
  import '../styles/icon.css';
  import '../styles/overlay.css';
  import '../styles/scrollbar.css';
  import '../styles/menu.css';
  import '../styles/command-palette.css';
  import Icon from '../icon/Icon.svelte';
  import Tag from '../tag/Tag.svelte';
  import IconButton from '../button/IconButton.svelte';
  import SearchInput from '../field/SearchInput.svelte';
  import x from '../icons/x.js';
  import searchOff from '../icons/search-off.js';
  import alertCircle from '../icons/alert-circle.js';
  import loader from '../icons/loader-2.js';
  import { createModal } from '../overlay/modal.js';
  import { createSheetDrag } from '../overlay/sheet-drag.js';
  import type {
    CommandEntry,
    CommandItem,
    CommandPaletteCloseReason,
    CommandPaletteMessages,
    CommandPaletteProps
  } from './types.js';

  // svelte-ignore custom_element_props_identifier
  let {
    open = $bindable(false),
    value = $bindable(''),
    items = [],
    size = 'm',
    status,
    labelCase = 'uppercase',
    placeholder = 'Search or type a command…',
    label = 'Search',
    closeLabel = 'Close',
    showFooter = true,
    messages: texts = {},
    oninput,
    onclose,
    class: className = '',
    ...rest
  }: CommandPaletteProps = $props();

  const defaults: CommandPaletteMessages = {
    loading: 'Searching…',
    empty: 'No results',
    emptyHint: 'Try a different word, or browse commands with ↑ ↓.',
    error: 'Search failed',
    errorHint: 'Check your connection and try again.',
    navigate: 'Navigate',
    select: 'Select',
    close: 'Close'
  };
  const t = $derived({ ...defaults, ...texts });

  const uid = $props.id();
  const listId = `${uid}-list`;
  const optionId = (i: number) => `${uid}-option-${i}`;
  let dialog = $state<HTMLDialogElement>();
  let panel = $state<HTMLElement>();
  let list = $state<HTMLElement>();

  const isItem = (e: CommandEntry | undefined): e is CommandItem =>
    !!e && (e.kind === undefined || e.kind === 'item');
  const enabled = (e: CommandEntry | undefined) => isItem(e) && !e.disabled;
  const shown = $derived(status ? [] : items);

  // Groups: a heading starts a labelled group that runs to the next heading
  // or divider (C10)
  type Row = { entry: CommandEntry; index: number };
  const groups = $derived.by(() => {
    const out: { heading?: Row; rows: Row[] }[] = [];
    let current: { heading?: Row; rows: Row[] } | null = null;
    shown.forEach((entry, index) => {
      if (entry.kind === 'heading') {
        current = { heading: { entry, index }, rows: [] };
        out.push(current);
      } else if (entry.kind === 'divider') {
        out.push({ rows: [{ entry, index }] });
        current = null;
      } else {
        if (!current) {
          current = { rows: [] };
          out.push(current);
        }
        current.rows.push({ entry, index });
      }
    });
    return out;
  });

  // The active result: the first enabled one whenever the results change
  let active = $state(-1);
  $effect(() => {
    active = shown.findIndex(enabled);
  });

  function move(dir: 1 | -1) {
    const n = shown.length;
    if (!n) return;
    for (let step = 1; step <= n; step++) {
      const i = (((active + dir * step) % n) + n) % n;
      if (enabled(shown[i])) {
        setActive(i);
        return;
      }
    }
  }
  function setActive(i: number) {
    active = i;
    list?.ownerDocument.getElementById(optionId(i))?.scrollIntoView?.({ block: 'nearest' });
  }

  function run(i: number) {
    const entry = shown[i];
    if (!isItem(entry) || entry.disabled) return;
    entry.onselect?.();
    dismiss('select');
  }

  function dismiss(reason: CommandPaletteCloseReason) {
    open = false;
    onclose?.(reason);
  }

  // Escape clears a query first (SearchInput does that), then closes (C13)
  const modal = createModal({
    dialog: () => dialog,
    focus: () => dialog?.querySelector<HTMLInputElement>('.eds-palette__search input'),
    onescape: () => dismiss('escape'),
    onscrim: () => dismiss('scrim'),
    onclosed: () => {
      if (open) dismiss('escape');
    }
  });

  $effect(() => modal.sync(open));

  // Phones: the sheet drags down to close, as Drawer's Bottom
  const phone = () => typeof matchMedia === 'function' && matchMedia('(max-width: 599px)').matches;
  let dragY = $state(0);
  let dragging = $state(false);
  $effect(() => {
    if (open) dragY = 0;
  });
  const drag = createSheetDrag({
    enabled: phone,
    height: () => panel?.offsetHeight ?? 1,
    onmove: (dy, held) => ((dragY = dy), (dragging = held)),
    onclose: () => dismiss('drag')
  });

  function onkeydown(event: KeyboardEvent) {
    if (event.isComposing) return;
    if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
      event.preventDefault();
      move(event.key === 'ArrowDown' ? 1 : -1);
    } else if (event.key === 'Enter') {
      event.preventDefault();
      if (active >= 0) run(active);
    }
  }

  const caseOf = (entry: CommandItem) =>
    (entry.labelCase ?? labelCase) === 'asTyped' ? 'as-typed' : undefined;
  const statusIcon = $derived(
    status === 'loading' ? loader : status === 'error' ? alertCircle : searchOff
  );
</script>

<dialog
  {...rest}
  bind:this={dialog}
  class={['eds-overlay eds-palette', className].filter(Boolean).join(' ')}
  data-size={size}
  data-dragging={dragging ? '' : undefined}
  style:--eds-palette-drag={dragY ? `${dragY}px` : undefined}
  aria-label={label}
  oncancel={modal.oncancel}
  onclose={modal.onclose}
  onpointerdown={modal.onpointerdown}
  onclick={modal.onclick}
>
  <div bind:this={panel} class="eds-overlay__panel eds-palette__panel">
    <!-- Phones: a bottom sheet with a handle and a header (C15, Eki's
         design); drags down to close. Hidden on wider screens -->
    <!-- svelte-ignore a11y_no_static_element_interactions -->
    <div
      class="eds-palette__sheet"
      onpointerdown={drag.onpointerdown}
      onpointermove={drag.onpointermove}
      onpointerup={drag.onpointerup}
      onpointercancel={drag.onpointerup}
    >
      <div class="eds-palette__handle" aria-hidden="true"></div>
      <header class="eds-overlay__header">
        <h2 class="eds-overlay__title">{label}</h2>
        <IconButton
          icon={x}
          label={closeLabel}
          variant="tertiary"
          tone="neutral"
          size="s"
          onclick={() => dismiss('close')}
        />
      </header>
    </div>

    <div class="eds-palette__search">
      <SearchInput
        class="eds-palette__field"
        {label}
        {size}
        {placeholder}
        bind:value
        role="combobox"
        aria-expanded={!status && shown.length > 0}
        aria-controls={listId}
        aria-activedescendant={active >= 0 ? optionId(active) : undefined}
        aria-autocomplete="list"
        autocomplete="off"
        spellcheck="false"
        oninput={(e) => oninput?.(e.currentTarget.value)}
        {onkeydown}
      />
      <IconButton
        class="eds-palette__close"
        icon={x}
        label={closeLabel}
        variant="tertiary"
        tone="neutral"
        {size}
        onclick={() => dismiss('close')}
      />
    </div>

    <div
      class="eds-palette__results eds-scroll"
      use:scrollbar
      aria-live="polite"
      aria-busy={status === 'loading'}
    >
      {#if status}
        <div class="eds-palette__state" data-status={status}>
          {#if status === 'loading'}
            <span class="eds-palette__message"><Icon icon={statusIcon} />{t.loading}</span>
          {:else}
            <Icon icon={statusIcon} />
            <span class="eds-palette__message">{status === 'error' ? t.error : t.empty}</span>
            <span class="eds-palette__hint">{status === 'error' ? t.errorHint : t.emptyHint}</span>
          {/if}
        </div>
      {:else if shown.length}
        <div
          bind:this={list}
          class="eds-palette__list"
          id={listId}
          role="listbox"
          aria-label={label}
        >
          {#each groups as group, g (g)}
            {#if group.rows[0]?.entry.kind === 'divider'}
              <div class="eds-menu__divider" aria-hidden="true"></div>
            {:else}
              <div
                role={group.heading ? 'group' : 'presentation'}
                aria-labelledby={group.heading ? optionId(group.heading.index) : undefined}
              >
                {#if group.heading && 'label' in group.heading.entry}
                  <div class="eds-menu__heading" id={optionId(group.heading.index)}>
                    {group.heading.entry.label}
                  </div>
                {/if}
                {#each group.rows as { entry, index } (index)}
                  {#if isItem(entry)}
                    <!-- Options aren't focused: the input keeps focus and
                         points at the active one (aria-activedescendant) -->
                    <!-- svelte-ignore a11y_click_events_have_key_events -->
                    <div
                      class="eds-menu__item"
                      id={optionId(index)}
                      role="option"
                      tabindex="-1"
                      aria-selected={index === active}
                      aria-disabled={entry.disabled || undefined}
                      data-active={index === active ? '' : undefined}
                      data-tone={entry.tone === 'danger' ? 'danger' : undefined}
                      data-case={caseOf(entry)}
                      onmousemove={() => enabled(entry) && active !== index && (active = index)}
                      onmousedown={(e) => e.preventDefault()}
                      onclick={() => run(index)}
                    >
                      {#if entry.start}
                        <span class="eds-menu__start">{@render entry.start()}</span>
                      {:else if entry.icon}
                        <Icon icon={entry.icon} />
                      {/if}
                      <span class="eds-menu__text">
                        <span class="eds-menu__label">{entry.label}</span>
                        {#if entry.shortcut}
                          <span class="eds-menu__shortcut">{entry.shortcut}</span>
                        {/if}
                      </span>
                    </div>
                  {/if}
                {/each}
              </div>
            {/if}
          {/each}
        </div>
      {/if}
    </div>

    {#if showFooter}
      <div class="eds-palette__footer" aria-hidden="true">
        <span class="eds-palette__hint-group"
          ><Tag label="↑" size="s" /><Tag label="↓" size="s" />{t.navigate}</span
        >
        <span class="eds-palette__hint-group"><Tag label="↵" size="s" />{t.select}</span>
        <span class="eds-palette__hint-group"><Tag label="Esc" size="s" />{t.close}</span>
      </div>
    {/if}
  </div>
</dialog>
