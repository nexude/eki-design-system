<script lang="ts">
  // EDS Toaster (code Notification plan C5–C10): the toast stack. Mount it
  // once (the root layout); `toast()` adds to it from anywhere. Bottom end,
  // in the top layer (popover="manual"), at most 5 shown; hover or focus
  // pauses the timers. Info and Success are read politely, Warning and
  // Danger as alerts. The look lives in notification.css.
  import '../styles/notification.css';
  import Notification from './Notification.svelte';
  import { toasts } from './toast.svelte.js';
  import type { ToasterProps } from './types.js';
  import type { ToastItem } from './toast.svelte.js';

  let { size = 'm', label = 'Notifications' }: ToasterProps = $props();

  let region = $state<HTMLElement>();
  const visible = $derived(toasts.visible);
  let shown = 0;

  // Re-show the stack when a toast arrives, so it's above anything that
  // opened in the top layer since (C9)
  $effect(() => {
    const count = visible.length;
    if (!region || typeof region.showPopover !== 'function') return;
    if (count > shown) {
      if (region.matches(':popover-open')) region.hidePopover();
      region.showPopover();
    }
    shown = count;
  });

  function choose(t: ToastItem, event: MouseEvent) {
    t.action?.onclick?.(event);
    toasts.dismiss(t.id);
  }

  function focusOut(event: FocusEvent) {
    if (!region?.contains(event.relatedTarget as Node | null)) toasts.resume();
  }
</script>

<section
  bind:this={region}
  class="eds-toaster"
  data-size={size}
  popover="manual"
  aria-label={label}
  onpointerenter={() => toasts.pause()}
  onpointerleave={() => {
    if (!region?.contains(document.activeElement)) toasts.resume();
  }}
  onfocusin={() => toasts.pause()}
  onfocusout={focusOut}
>
  <ol class="eds-toaster__list" aria-live="polite">
    {#each visible as t (t.id)}
      <li
        class="eds-toaster__item"
        data-leaving={t.leaving ? '' : undefined}
        onanimationend={(e) => {
          if (t.leaving && e.target === e.currentTarget) toasts.remove(t.id);
        }}
      >
        <Notification
          type="toast"
          status={t.status}
          {size}
          title={t.title}
          text={t.text}
          role={t.status === 'warning' || t.status === 'danger' ? 'alert' : undefined}
          action={t.action
            ? { label: t.action.label, href: t.action.href, onclick: (e) => choose(t, e) }
            : undefined}
          dismissLabel={t.dismissLabel}
          ondismiss={() => toasts.dismiss(t.id)}
        />
      </li>
    {/each}
  </ol>
</section>
