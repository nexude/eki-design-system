<script lang="ts">
  // EDS Dialog (code Dialog plan C1–C12): a native <dialog> opened with
  // showModal(), so the browser keeps it in the top layer, makes the page
  // inert and keeps Tab inside. Header (title, close) › body › footer
  // (start control, secondary, primary). Standard closes with the close
  // button, Escape and a scrim click (not while `dirty`); an Alert only
  // through its actions, and Escape counts as Cancel. The look lives in
  // dialog.css (D1).
  import '../styles/icon.css';
  import '../styles/dialog.css';
  import Button from '../button/Button.svelte';
  import IconButton from '../button/IconButton.svelte';
  import Icon from '../icon/Icon.svelte';
  import dangerIcon from '../icons/alert-triangle-filled.js';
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
    class: className = '',
    ...rest
  }: DialogProps = $props();

  const uid = $props.id();
  const titleId = `${uid}-title`;
  const bodyId = `${uid}-body`;
  let dialog: HTMLDialogElement;
  let opener: HTMLElement | null = null;
  // The pointer went down on the scrim (the <dialog> itself), not inside
  let downOnScrim = false;

  const isAlert = $derived(type === 'alert');
  const danger = $derived(isAlert && tone === 'danger');
  const hasFooter = $derived(Boolean(primary || secondary || footerStart));

  // Focus on open (C6): an autofocus element in the body, else an Alert's
  // secondary action, else the title
  function focusInitial() {
    const auto = dialog.querySelector<HTMLElement>('[autofocus]');
    const cancel = isAlert ? dialog.querySelector<HTMLElement>('.eds-dialog__secondary') : null;
    (auto ?? cancel ?? dialog.querySelector<HTMLElement>('.eds-dialog__title'))?.focus();
  }

  $effect(() => {
    if (open && !dialog.open) {
      opener = document.activeElement instanceof HTMLElement ? document.activeElement : null;
      dialog.showModal();
      focusInitial();
    } else if (!open && dialog.open) {
      dialog.close();
    }
  });

  function dismiss(reason: DialogCloseReason) {
    if (reason === 'cancel') secondary?.onclick?.();
    open = false;
    onclose?.(reason);
  }

  // Escape (C5). Chrome may skip `cancel` and close straight away after
  // repeated Escapes; `close` below catches that case
  function onCancel(event: Event) {
    event.preventDefault();
    dismiss(isAlert ? 'cancel' : 'escape');
  }
  function onClose() {
    if (open) dismiss(isAlert ? 'cancel' : 'escape');
    if (opener?.isConnected) opener.focus();
    opener = null;
  }

  // A scrim click is a click on the <dialog> itself: the panel fills it.
  // Both ends must be on the scrim, so a text drag that ends outside stays
  function onPointerDown(event: PointerEvent) {
    downOnScrim = event.target === dialog;
  }
  function onClick(event: MouseEvent) {
    const scrim = event.target === dialog && downOnScrim;
    downOnScrim = false;
    if (scrim && !isAlert && !dirty) dismiss('scrim');
  }

  function submit(event: SubmitEvent) {
    event.preventDefault();
    onsubmit?.(event);
  }
</script>

<dialog
  {...rest}
  bind:this={dialog}
  class={['eds-dialog', className].filter(Boolean).join(' ')}
  data-type={type}
  data-width={width}
  data-tone={danger ? 'danger' : undefined}
  data-size="m"
  role={isAlert ? 'alertdialog' : undefined}
  aria-labelledby={titleId}
  aria-describedby={isAlert && children ? bodyId : undefined}
  oncancel={onCancel}
  onclose={onClose}
  onpointerdown={onPointerDown}
  onclick={onClick}
>
  <svelte:element
    this={onsubmit ? 'form' : 'div'}
    class="eds-dialog__panel"
    onsubmit={onsubmit ? submit : undefined}
  >
    <header class="eds-dialog__header">
      {#if danger}<span class="eds-dialog__icon"><Icon icon={dangerIcon} /></span>{/if}
      <h2 class="eds-dialog__title" id={titleId} tabindex="-1">{title}</h2>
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
      <div class="eds-dialog__body" id={bodyId}>{@render children()}</div>
    {/if}
    {#if hasFooter}
      <footer class="eds-dialog__footer">
        {#if footerStart}<div class="eds-dialog__footer-start">{@render footerStart()}</div>{/if}
        <div class="eds-dialog__actions">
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
