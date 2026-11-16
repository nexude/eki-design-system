<script lang="ts">
  // Switch (code ListItem plan §7): both sizes and every state. Also the
  // Playwright target (e2e/switch.spec.ts): ids are part of that test.
  import Switch from '$lib/switch/Switch.svelte';
  import type { SwitchSize } from '$lib/switch/types';
  import DemoStage from '../DemoStage.svelte';

  const sizes: SwitchSize[] = ['m', 's'];
  let dark = $state(false);
</script>

<DemoStage title="Switch">
  {#snippet intro()}
    <p>
      <code>&lt;Switch label="Dark mode" bind:checked /&gt;</code>: a setting that applies at once.
      Switches set their own size (M by default), so the Size switch above doesn't change them.
    </p>
  {/snippet}

  {#each sizes as size (size)}
    <section id="switch-{size}">
      <h2 class="eds-text-label-s-medium">Size {size.toUpperCase()}</h2>
      <div class="row">
        <Switch {size} label="Off" />
        <Switch {size} label="On" checked />
        <Switch {size} label="Disabled" disabled />
        <Switch {size} label="On disabled" checked disabled />
        <Switch {size} label="No visible label" hasLabel={false} />
      </div>
    </section>
  {/each}

  <section>
    <h2 class="eds-text-label-s-medium">Behaviour</h2>
    <div class="row">
      <Switch id="dark" label="Dark mode" bind:checked={dark} />
      <span class="eds-text-ui-s-regular secondary" id="dark-value"
        >Dark mode: {dark ? 'on' : 'off'}</span
      >
    </div>
  </section>
</DemoStage>

<style>
  section {
    margin-top: var(--space-32);
  }
  .row {
    display: flex;
    flex-wrap: wrap;
    align-items: flex-end;
    gap: var(--space-16);
    margin-top: var(--space-16);
  }
  .secondary {
    color: var(--color-text-secondary);
  }
</style>
