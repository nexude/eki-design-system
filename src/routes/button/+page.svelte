<script lang="ts">
  import { resolve } from '$app/paths';
  // Button and IconButton (code Button plan): every Variant × Color with
  // Enabled / Disabled / Loading, the sizes, an inherited size and plain
  // markup. Also the Playwright target (e2e/button.spec.ts): ids are part
  // of that test.
  import Button from '$lib/button/Button.svelte';
  import IconButton from '$lib/button/IconButton.svelte';
  import type { ButtonTone, ButtonVariant } from '$lib/button/types';
  import arrowRight from '$lib/icons/arrow-right.js';
  import check from '$lib/icons/check.js';
  import plus from '$lib/icons/plus.js';
  import x from '$lib/icons/x.js';
  import DemoStage from '../DemoStage.svelte';

  const variants: ButtonVariant[] = ['primary', 'secondary', 'tertiary'];
  const tones: ButtonTone[] = ['brand', 'neutral', 'success', 'danger'];
  let clicks = $state(0);
</script>

<DemoStage title="Button">
  {#snippet intro()}
    <p>
      <code>&lt;Button label="Save" variant="primary" tone="brand" /&gt;</code> and
      <code>&lt;IconButton label="Close" icon={'{x}'} /&gt;</code>. Hover, press and Tab through
      them; the Size switch above re-sizes every button that has no size of its own.
    </p>
  {/snippet}

  <section>
    <h2 class="eds-text-label-s-medium">Variant × Color: Enabled, Disabled, Loading</h2>
    <table class="matrix">
      <tbody>
        {#each variants as variant (variant)}
          {#each tones as tone (tone)}
            <tr id="row-{variant}-{tone}">
              <th class="eds-text-ui-xs-regular">{variant} {tone}</th>
              <td><Button {variant} {tone} label="Label" startIcon={check} /></td>
              <td><Button {variant} {tone} label="Label" startIcon={check} disabled /></td>
              <td><Button {variant} {tone} label="Saving…" isLoading /></td>
              <td><IconButton {variant} {tone} label="Add" icon={plus} /></td>
              <td><IconButton {variant} {tone} label="Add" icon={plus} disabled /></td>
              <td><IconButton {variant} {tone} label="Add" icon={plus} isLoading /></td>
            </tr>
          {/each}
        {/each}
      </tbody>
    </table>
  </section>

  <section>
    <h2 class="eds-text-label-s-medium">Sizes S / M / L</h2>
    <div class="row" id="sizes">
      <Button size="s" label="Small" startIcon={check} />
      <Button size="m" label="Medium" startIcon={check} />
      <Button size="l" label="Large" startIcon={check} />
      <IconButton size="s" label="Close" icon={x} variant="tertiary" tone="neutral" />
      <IconButton size="m" label="Close" icon={x} variant="tertiary" tone="neutral" />
      <IconButton size="l" label="Close" icon={x} variant="tertiary" tone="neutral" />
    </div>
  </section>

  <section>
    <h2 class="eds-text-label-s-medium">Inherited size: no size prop, in a data-size="s" region</h2>
    <div class="row" id="inherit" data-size="s">
      <Button label="Inherits S" variant="secondary" endIcon={arrowRight} />
      <IconButton label="Close" icon={x} variant="tertiary" tone="neutral" />
    </div>
  </section>

  <section>
    <h2 class="eds-text-label-s-medium">Link, click count, plain markup</h2>
    <div class="row">
      <Button
        id="link"
        href={resolve('/icons')}
        label="All icons"
        variant="tertiary"
        endIcon={arrowRight}
      />
      <Button id="counter" label="Clicked {clicks}" variant="secondary" onclick={() => clicks++} />
      <button id="plain" class="eds-button" data-variant="secondary" data-tone="neutral">
        <span class="eds-button__label">Plain markup</span>
      </button>
    </div>
  </section>
</DemoStage>

<style>
  section {
    margin-top: var(--space-32);
  }
  .matrix {
    border-collapse: collapse;
  }
  .matrix th {
    padding-right: var(--space-16);
    text-align: left;
    color: var(--color-text-secondary);
    font-weight: 400;
    white-space: nowrap;
  }
  .matrix td {
    padding: var(--space-4) var(--space-8);
  }
  .row {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: var(--space-16);
  }
</style>
