<script lang="ts">
  // EDS Notification (code Notification plan C1–C4, C11): a status message,
  // Inline (in content), Banner (top of a page or section) or Toast (drawn
  // by Toaster). Status icon › title + text › action › dismiss. No live role
  // by default: pass role="status" or "alert" when it appears after load.
  // The look lives in notification.css (D1).
  import '../styles/icon.css';
  import '../styles/notification.css';
  import Button from '../button/Button.svelte';
  import IconButton from '../button/IconButton.svelte';
  import Icon from '../icon/Icon.svelte';
  import infoIcon from '../icons/info-circle-filled.js';
  import successIcon from '../icons/circle-check-filled.js';
  import warningIcon from '../icons/alert-triangle-filled.js';
  import dangerIcon from '../icons/alert-octagon-filled.js';
  import x from '../icons/x.js';
  import type { NotificationProps } from './types.js';

  // svelte-ignore custom_element_props_identifier
  let {
    type = 'inline',
    status = 'info',
    size = 'm',
    title,
    text,
    children,
    action,
    ondismiss,
    dismissLabel = 'Dismiss',
    class: className = '',
    ...rest
  }: NotificationProps = $props();

  const icons = { info: infoIcon, success: successIcon, warning: warningIcon, danger: dangerIcon };
</script>

<div
  {...rest}
  class={['eds-notification', className].filter(Boolean).join(' ')}
  data-type={type}
  data-status={status}
  data-size={size}
>
  <span class="eds-notification__icon"><Icon icon={icons[status]} /></span>
  <div class="eds-notification__content">
    {#if title}<p class="eds-notification__title">{title}</p>{/if}
    <div class="eds-notification__text">
      {#if children}{@render children()}{:else}{text}{/if}
    </div>
  </div>
  {#if action}
    <Button
      class="eds-notification__action"
      label={action.label}
      href={action.href}
      onclick={action.onclick}
      variant="tertiary"
      tone="neutral"
      size="s"
    />
  {/if}
  {#if ondismiss}
    <IconButton
      class="eds-notification__dismiss"
      icon={x}
      label={dismissLabel}
      variant="tertiary"
      tone="neutral"
      size="s"
      onclick={ondismiss}
    />
  {/if}
</div>
