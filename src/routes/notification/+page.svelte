<script lang="ts">
  // Notification (code Notification plan): every type, status and size, the
  // options, and live toasts. Also the Playwright target
  // (e2e/notification.spec.ts): ids and labels are part of that test.
  import Notification from '$lib/notification/Notification.svelte';
  import Toaster from '$lib/notification/Toaster.svelte';
  import Button from '$lib/button/Button.svelte';
  import { toast, toasts } from '$lib/notification/toast.svelte.js';
  import type {
    NotificationSize,
    NotificationStatus,
    NotificationType
  } from '$lib/notification/types';
  import DemoStage from '../DemoStage.svelte';

  const types: NotificationType[] = ['inline', 'banner', 'toast'];
  const statuses: NotificationStatus[] = ['info', 'success', 'warning', 'danger'];
  const sizes: NotificationSize[] = ['m', 'l'];
  const label = { info: 'Info', success: 'Success', warning: 'Warning', danger: 'Danger' };

  let dismissed = $state(false);
  let last = $state('nothing yet');
  // A bottom nav to clear, as Second Brain has on phones
  let withNav = $state(false);
  let count = 0;

  const show = (status: NotificationStatus) =>
    toast({
      status,
      title: `${label[status]} ${++count}`,
      text:
        status === 'info' || status === 'success'
          ? 'Hides after 5 seconds. Hover to pause.'
          : 'Stays until dismissed.'
    });
</script>

<DemoStage title="Notification">
  {#snippet intro()}
    <p>
      <code>&lt;Notification status="success" title="Saved" text="…" /&gt;</code>; toasts come from
      <code>toast({'{…}'})</code>
      with one <code>&lt;Toaster /&gt;</code> in the layout. Last action:
      <output id="state">{last}</output>.
    </p>
  {/snippet}

  {#each sizes as size (size)}
    <section id="size-{size}">
      <h2 class="eds-text-label-s-medium">Size {size.toUpperCase()}</h2>
      {#each types as type (type)}
        <div class="grid" data-type={type}>
          {#each statuses as status (status)}
            <Notification
              {type}
              {status}
              {size}
              title="{label[status]} {type}"
              text="Keep this text paragraph concise."
              ondismiss={type === 'banner' ? undefined : () => (last = `dismiss ${status}`)}
            />
          {/each}
        </div>
      {/each}
    </section>
  {/each}

  <section id="options">
    <h2 class="eds-text-label-s-medium">Options</h2>
    <div class="stack">
      <Notification
        id="field-message"
        status="danger"
        text="Enter a date after today."
        role="alert"
      />
      <Notification
        id="with-action"
        status="warning"
        title="Unsaved changes"
        text="Your last edit hasn't been saved."
        action={{ label: 'Retry', onclick: () => (last = 'Retry') }}
        ondismiss={() => (last = 'dismiss with-action')}
      />
      <Notification id="rich" status="success" title="Backup done">
        Saved 214 pages to <a href="#vault">the vault</a> at 09:41.
      </Notification>
      {#if !dismissed}
        <Notification id="dismissible" text="Dismiss me." ondismiss={() => (dismissed = true)} />
      {/if}
      <Notification
        id="long"
        type="banner"
        status="info"
        title="A long message"
        text="Text wraps and the icon stays at the top: maintenance is planned for Saturday between 06:00 and 08:00, and syncing may pause for a few minutes during that time."
      />
    </div>
  </section>

  <section id="toasts">
    <h2 class="eds-text-label-s-medium">Toasts</h2>
    <div class="row">
      {#each statuses as status (status)}
        <Button
          label="Toast {label[status]}"
          variant="secondary"
          tone="neutral"
          onclick={() => show(status)}
        />
      {/each}
      <Button
        label="Toast with action"
        variant="secondary"
        tone="neutral"
        onclick={() =>
          toast({
            title: 'A new version is ready',
            text: 'Reload to update.',
            duration: 0,
            action: { label: 'Reload', onclick: () => (last = 'Reload') }
          })}
      />
      <Button
        label="Clear toasts"
        variant="tertiary"
        tone="neutral"
        onclick={() => toasts.clear()}
      />
      <label class="eds-text-ui-s-regular">
        <input type="checkbox" bind:checked={withNav} /> Clear a 64 px bottom nav
      </label>
    </div>
  </section>

  <div style:--eds-toaster-inset-bottom={withNav ? '64px' : undefined}>
    <Toaster />
  </div>
</DemoStage>

<style>
  section {
    margin-block-end: var(--space-32);
  }
  .grid {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(320px, 1fr));
    align-items: start;
    gap: var(--space-16);
    margin-block-end: var(--space-16);
  }
  .grid[data-type='toast'] {
    grid-template-columns: repeat(auto-fill, 360px);
  }
  #size-l .grid[data-type='toast'] {
    grid-template-columns: repeat(auto-fill, 400px);
  }
  .stack {
    display: grid;
    gap: var(--space-16);
    max-width: 640px;
  }
  .row {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: var(--space-16);
  }
</style>
