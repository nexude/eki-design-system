<script lang="ts">
  // EDS Dialog (code Dialog plan C1–C12): a native <dialog> opened with
  // showModal(), so the browser keeps it in the top layer, makes the page
  // inert and keeps Tab inside. Header (title, close) › body › footer
  // (start control, secondary, primary). A Standard dialog's header can
  // start with a back button (onback) for multi-step content. Standard closes with the close
  // button, Escape and a scrim click (not while `dirty`); an Alert only
  // through its actions, and Escape counts as Cancel. The look lives in
  // dialog.css (D1).
  import { scrollbar } from '../scrollbar/scrollbar.js';
  import '../styles/icon.css';
  import '../styles/overlay.css';
  import '../styles/scrollbar.css';
  import '../styles/dialog.css';
  import { createModal } from '../overlay/modal.js';
  import Button from '../button/Button.svelte';
  import IconButton from '../button/IconButton.svelte';
  import Icon from '../icon/Icon.svelte';
  import dangerIcon from '../icons/alert-triangle-filled.js';
  import arrowLeft from '../icons/arrow-left.js';
  import x from '../icons/x.js';
  import type { DialogCloseReason, DialogProps } from './types.js';

  // svelte-ignore custom_element_props_identifier
  let {
    open = $bindable(false),
    title,
    type = 'standard',
    width = 's',
    tone = 'neutral',
    children,
    footerStart,
    primary,
    secondary,
    onsubmit,
    dirty = false,
    onclose,
    closeLabel = 'Close',
    onback,
    backLabel = 'Back',
    class: className = '',
    ...rest
  }: DialogProps = $props();

  const uid = $props.id();
  const titleId = `${uid}-title`;
  const bodyId = `${uid}-body`;
  let dialog = $state<HTMLDialogElement>();

  const isAlert = $derived(type === 'alert');
  const danger = $derived(isAlert && tone === 'danger');
  const hasFooter = $derived(Boolean(primary || secondary || footerStart));

  // Escape is Cancel in an Alert (C5); the scrim does nothing in an Alert
  // or while `dirty`. Focus on open (C6): an autofocus element in the body,
  // else an Alert's secondary action, else the title
  const modal = createModal({
    dialog: () => dialog,
    focus: () =>
      dialog?.querySelector<HTMLElement>('[autofocus]') ??
      (isAlert ? dialog?.querySelector<HTMLElement>('.eds-dialog__secondary') : null) ??
      dialog?.querySelector<HTMLElement>('.eds-overlay__title'),
    onescape: () => dismiss(isAlert ? 'cancel' : 'escape'),
    onscrim: () => {
      if (!isAlert && !dirty) dismiss('scrim');
    },
    onclosed: () => {
      if (open) dismiss(isAlert ? 'cancel' : 'escape');
    }
  });

  $effect(() => modal.sync(open));

  function dismiss(reason: DialogCloseReason) {
    if (reason === 'cancel') secondary?.onclick?.();
    open = false;
    onclose?.(reason);
  }

  function submit(event: SubmitEvent) {
    event.preventDefault();
    onsubmit?.(event);
  }
</script>

<dialog
  {...rest}
  bind:this={dialog}
  class={['eds-overlay eds-dialog', className].filter(Boolean).join(' ')}
  data-type={type}
  data-width={width}
  data-tone={danger ? 'danger' : undefined}
  data-size="m"
  role={isAlert ? 'alertdialog' : undefined}
  aria-labelledby={titleId}
  aria-describedby={isAlert && children ? bodyId : undefined}
  oncancel={modal.oncancel}
  onclose={modal.onclose}
  onpointerdown={modal.onpointerdown}
  onclick={modal.onclick}
>
  <svelte:element
    this={onsubmit ? 'form' : 'div'}
    class="eds-overlay__panel eds-dialog__panel"
    onsubmit={onsubmit ? submit : undefined}
  >
    <header class="eds-overlay__header">
      {#if onback && !isAlert}
        <IconButton
          class="eds-dialog__back"
          icon={arrowLeft}
          label={backLabel}
          variant="tertiary"
          tone="neutral"
          size="s"
          onclick={() => onback()}
        />
      {/if}
      {#if danger}<span class="eds-dialog__icon"><Icon icon={dangerIcon} /></span>{/if}
      <h2 class="eds-overlay__title" id={titleId} tabindex="-1">{title}</h2>
      {#if !isAlert}
        <IconButton
          class="eds-dialog__close"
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
      <div class="eds-overlay__body eds-scroll" id={bodyId} use:scrollbar>{@render children()}</div>
    {/if}
    {#if hasFooter}
      <footer class="eds-overlay__footer">
        {#if footerStart}<div class="eds-overlay__footer-start">{@render footerStart()}</div>{/if}
        <div class="eds-overlay__actions">
          {#if secondary}
            <Button
              class="eds-dialog__secondary"
              label={secondary.label}
              variant="tertiary"
              tone="neutral"
              onclick={() => dismiss('cancel')}
            />
          {/if}
          {#if primary}
            <Button
              class="eds-dialog__primary"
              label={primary.label}
              variant="primary"
              tone={danger ? 'danger' : 'brand'}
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
