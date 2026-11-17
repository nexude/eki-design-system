<script lang="ts">
  // EDS Drawer (code overlays plan C3–C9): a sheet from an edge on the
  // shared modal base. End / Start are full height (M 400 / L 560, mirrored
  // in right-to-left); Bottom is the mobile sheet with a drag handle and one
  // full-width primary. Closes with the close button, Escape and a scrim
  // click (not while `dirty`); a Bottom sheet also drags down. The look
  // lives in overlay.css and drawer.css.
  import { scrollbar } from '../scrollbar/scrollbar.js';
  import '../styles/icon.css';
  import '../styles/overlay.css';
  import '../styles/scrollbar.css';
  import '../styles/drawer.css';
  import Button from '../button/Button.svelte';
  import IconButton from '../button/IconButton.svelte';
  import x from '../icons/x.js';
  import { createModal } from '../overlay/modal.js';
  import { createSheetDrag } from '../overlay/sheet-drag.js';
  import type { DrawerCloseReason, DrawerProps } from './types.js';

  // svelte-ignore custom_element_props_identifier
  let {
    open = $bindable(false),
    title,
    placement = 'end',
    width = 'm',
    children,
    primary,
    secondary,
    onsubmit,
    showClose = true,
    dirty = false,
    onclose,
    closeLabel = 'Close',
    class: className = '',
    ...rest
  }: DrawerProps = $props();

  const uid = $props.id();
  const titleId = `${uid}-title`;
  let dialog = $state<HTMLDialogElement>();
  let panel = $state<HTMLElement>();

  const bottom = $derived(placement === 'bottom');
  const shownSecondary = $derived(bottom ? undefined : secondary);
  const hasFooter = $derived(Boolean(primary || shownSecondary));

  // Focus on open (C9): an autofocus element in the body, else the title
  const modal = createModal({
    dialog: () => dialog,
    focus: () =>
      dialog?.querySelector<HTMLElement>('[autofocus]') ??
      dialog?.querySelector<HTMLElement>('.eds-overlay__title'),
    onescape: () => dismiss('escape'),
    onscrim: () => {
      if (!dirty) dismiss('scrim');
    },
    onclosed: () => {
      if (open) dismiss('escape');
    }
  });

  $effect(() => modal.sync(open));

  function dismiss(reason: DrawerCloseReason) {
    if (reason === 'cancel') secondary?.onclick?.();
    open = false;
    onclose?.(reason);
  }

  function submit(event: SubmitEvent) {
    event.preventDefault();
    onsubmit?.(event);
  }

  // Bottom: dragging the handle or the header down moves the sheet; past a
  // third of its height, or a quick flick, it closes, else it springs back
  // (C7). Not while `dirty`
  // How far it's pulled down, and whether a finger is still on it (no
  // transition then, so it follows the pointer)
  let dragY = $state(0);
  let dragging = $state(false);

  $effect(() => {
    if (open) dragY = 0;
  });

  const drag = createSheetDrag({
    enabled: () => bottom && !dirty,
    height: () => panel?.offsetHeight ?? 1,
    onmove: (dy, held) => ((dragY = dy), (dragging = held)),
    onclose: () => dismiss('drag')
  });
</script>

<dialog
  {...rest}
  bind:this={dialog}
  class={['eds-overlay eds-drawer', className].filter(Boolean).join(' ')}
  data-placement={placement}
  data-width={bottom ? undefined : width}
  data-dragging={dragging ? '' : undefined}
  data-size="m"
  aria-labelledby={titleId}
  style:--eds-drawer-drag={dragY ? `${dragY}px` : undefined}
  oncancel={modal.oncancel}
  onclose={modal.onclose}
  onpointerdown={modal.onpointerdown}
  onclick={modal.onclick}
>
  <svelte:element
    this={onsubmit ? 'form' : 'div'}
    bind:this={panel}
    class="eds-overlay__panel eds-drawer__panel"
    onsubmit={onsubmit ? submit : undefined}
  >
    {#if bottom}
      <!-- A pointer convenience; the close button is the accessible way -->
      <div
        class="eds-drawer__handle"
        aria-hidden="true"
        onpointerdown={drag.onpointerdown}
        onpointermove={drag.onpointermove}
        onpointerup={drag.onpointerup}
        onpointercancel={drag.onpointerup}
      ></div>
    {/if}
    <!-- svelte-ignore a11y_no_static_element_interactions -->
    <header
      class="eds-overlay__header"
      onpointerdown={drag.onpointerdown}
      onpointermove={drag.onpointermove}
      onpointerup={drag.onpointerup}
      onpointercancel={drag.onpointerup}
    >
      <h2 class="eds-overlay__title" id={titleId} tabindex="-1">{title}</h2>
      {#if showClose}
        <IconButton
          class="eds-drawer__close"
          icon={x}
          label={closeLabel}
          variant="tertiary"
          tone="neutral"
          size="s"
          onclick={() => dismiss('close')}
        />
      {/if}
    </header>
    {#if children}
      <div class="eds-overlay__body eds-scroll" use:scrollbar>{@render children()}</div>
    {/if}
    {#if hasFooter}
      <footer class="eds-overlay__footer">
        <div class="eds-overlay__actions">
          {#if shownSecondary}
            <Button
              class="eds-drawer__secondary"
              label={shownSecondary.label}
              variant="tertiary"
              tone="neutral"
              onclick={() => dismiss('cancel')}
            />
          {/if}
          {#if primary}
            <Button
              class="eds-drawer__primary"
              label={primary.label}
              variant="primary"
              tone="brand"
              type={onsubmit ? 'submit' : 'button'}
              disabled={primary.disabled}
              isLoading={primary.isLoading}
              onclick={primary.onclick}
            />
          {/if}
        </div>
      </footer>
    {/if}
  </svelte:element>
</dialog>
