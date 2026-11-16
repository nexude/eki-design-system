<script lang="ts">
  // Checkbox and RadioButton (code ListItem plan §7): every size, format and
  // state, a radio group and plain markup. Also the Playwright target
  // (e2e/checkbox.spec.ts): ids are part of that test.
  import Checkbox from '$lib/checkbox/Checkbox.svelte';
  import RadioButton from '$lib/checkbox/RadioButton.svelte';
  import type { ControlSize } from '$lib/checkbox/types';
  import DemoStage from '../DemoStage.svelte';

  const sizes: ControlSize[] = ['m', 's'];
  let remember = $state(false);
  let all = $state(false);
  let some = $state(true);
  let terms = $state(false);
  let milk = $state(true);
  let frequency = $state('weekly');
</script>

<DemoStage title="Checkbox and RadioButton">
  {#snippet intro()}
    <p>
      <code>&lt;Checkbox label="Remember me" bind:checked /&gt;</code> and
      <code>&lt;RadioButton label="Daily" name="freq" value="daily" bind:group /&gt;</code>. Both
      set their own size (M by default), so the Size switch above doesn't change them.
    </p>
  {/snippet}

  {#each sizes as size (size)}
    <section id="checkbox-{size}">
      <h2 class="eds-text-label-s-medium">Checkbox {size.toUpperCase()}</h2>
      <div class="row">
        <Checkbox {size} label="Unchecked" />
        <Checkbox {size} label="Checked" checked />
        <Checkbox {size} label="Mixed" indeterminate />
        <Checkbox {size} label="Disabled" disabled />
        <Checkbox {size} label="Checked disabled" checked disabled />
        <Checkbox {size} label="Mixed disabled" indeterminate disabled />
        <Checkbox {size} label="No visible label" hasLabel={false} />
      </div>
    </section>
    <section id="radio-{size}">
      <h2 class="eds-text-label-s-medium">RadioButton {size.toUpperCase()}</h2>
      <div class="row">
        <RadioButton {size} name="r-{size}" value="a" label="Unchecked" />
        <RadioButton {size} name="r-{size}" value="b" label="Checked" group="b" />
        <RadioButton {size} name="r-{size}-d" value="c" label="Disabled" disabled />
        <RadioButton
          {size}
          name="r-{size}-d"
          value="d"
          label="Checked disabled"
          group="d"
          disabled
        />
      </div>
    </section>
  {/each}

  <section id="formats">
    <h2 class="eds-text-label-s-medium">Formats</h2>
    <div class="column">
      <Checkbox
        id="terms"
        format="long"
        required
        label="I accept the terms and conditions and the privacy policy, including how my data is processed."
        bind:checked={terms}
      />
      <Checkbox id="milk" format="todo" label="Buy oat milk and coffee" bind:checked={milk} />
      <Checkbox format="todo" label="Book the dentist" />
      <Checkbox label="Weekly summary" description="Every Monday at 8:00" bind:checked={remember} />
    </div>
  </section>

  <section>
    <h2 class="eds-text-label-s-medium">Behaviour</h2>
    <div class="row">
      <Checkbox
        id="all"
        label="All"
        bind:checked={all}
        bind:indeterminate={some}
        onchange={() => (some = false)}
      />
      <span class="eds-text-ui-s-regular secondary" id="all-value">
        All: {some ? 'mixed' : all ? 'on' : 'off'}
      </span>
    </div>
    <fieldset id="frequency">
      <legend class="eds-text-label-s-medium">Frequency</legend>
      <div class="row">
        <RadioButton name="freq" value="daily" label="Daily" bind:group={frequency} />
        <RadioButton name="freq" value="weekly" label="Weekly" bind:group={frequency} />
        <RadioButton name="freq" value="monthly" label="Monthly" bind:group={frequency} />
      </div>
      <span class="eds-text-ui-s-regular secondary" id="frequency-value">
        Frequency: {frequency}
      </span>
    </fieldset>
    <div class="row">
      <label id="plain" class="eds-checkbox" data-size="m">
        <span class="eds-checkbox__box">
          <input class="eds-checkbox__input" type="checkbox" checked />
          <span class="eds-checkbox__layer"></span>
        </span>
        <span class="eds-checkbox__text"><span class="eds-checkbox__label">Plain markup</span></span
        >
      </label>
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
    align-items: center;
    gap: var(--space-16);
    margin-top: var(--space-16);
  }
  .column {
    display: flex;
    flex-direction: column;
    max-width: 320px;
    margin-top: var(--space-16);
  }
  fieldset {
    margin: var(--space-16) 0 0;
    padding: 0;
    border: 0;
  }
  .secondary {
    color: var(--color-text-secondary);
  }
</style>
