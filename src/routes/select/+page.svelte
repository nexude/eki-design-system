<script lang="ts">
  // Select and PhoneInput behaviour (code inputs plan C13, C15, C16): single
  // and multiple, the tags under the field, a long list, inside a dialog,
  // and the country picker. Also the Playwright target (e2e/select.spec.ts):
  // ids and labels are part of that test.
  import Select from '$lib/select/Select.svelte';
  import PhoneInput from '$lib/field/PhoneInput.svelte';
  import Dialog from '$lib/dialog/Dialog.svelte';
  import Button from '$lib/button/Button.svelte';
  import type { SelectOption } from '$lib/select/types';
  import DemoStage from '../DemoStage.svelte';

  const cities: SelectOption[] = [
    { value: 'helsinki', label: 'Helsinki' },
    { value: 'espoo', label: 'Espoo' },
    { value: 'tampere', label: 'Tampere' },
    { value: 'vantaa', label: 'Vantaa', disabled: true },
    { value: 'turku', label: 'Turku' },
    { value: 'oulu', label: 'Oulu' },
    { value: 'jyvaskyla', label: 'Jyväskylä' }
  ];
  const topics: SelectOption[] = [
    'Design',
    'Research',
    'Writing',
    'Strategy',
    'Code',
    'Photography',
    'Music',
    'Travel',
    'Cooking',
    'Running'
  ].map((t) => ({ value: t.toLowerCase(), label: t }));
  const years: SelectOption[] = Array.from({ length: 60 }, (_, i) => {
    const y = String(2026 - i);
    return { value: y, label: y };
  });

  let city = $state<string | null>(null);
  let picked = $state<string[]>(['design', 'research']);
  let year = $state<string | null>('2026');
  let phone = $state('');
  let country = $state('FI');
  let dialog = $state(false);
  let dialogCity = $state<string | null>(null);
</script>

<DemoStage title="Select">
  {#snippet intro()}
    <p>
      A select-only combobox: focus stays on the field, ↑ ↓ Home End move, Enter or Space pick, type
      to jump, Escape closes. Values:
      <output id="values">{city} · {picked.join(',')} · {year} · {phone} · {country}</output>.
    </p>
  {/snippet}

  <section class="grid">
    <Select
      data-testid="city"
      label="City"
      options={cities}
      placeholder="Choose a city"
      bind:value={city}
      clearable
      asTyped
      description="Vantaa is unavailable."
    />
    <Select
      data-testid="topics"
      label="Topics"
      options={topics}
      multiple
      bind:value={picked}
      showTags
      clearable
      placeholder="Pick topics"
      asTyped
    />
    <Select data-testid="year" label="Year" options={years} bind:value={year} asTyped />
    <Select
      data-testid="topics-l"
      size="l"
      label="Topics"
      options={topics}
      multiple
      value={['design', 'research', 'writing', 'strategy', 'code', 'music', 'travel']}
      showTags
      asTyped
    />
    <PhoneInput
      data-testid="phone"
      label="Phone"
      bind:value={phone}
      bind:country
      placeholder="40 123 4567"
    />
    <div>
      <Button
        label="Open a dialog"
        variant="secondary"
        tone="neutral"
        onclick={() => (dialog = true)}
      />
    </div>
  </section>

  <Dialog
    bind:open={dialog}
    title="Deliver to"
    width="m"
    secondary={{ label: 'Cancel' }}
    primary={{ label: 'Save', onclick: () => (dialog = false) }}
  >
    <Select
      data-testid="dialog-city"
      label="City"
      options={cities}
      bind:value={dialogCity}
      placeholder="Choose a city"
      asTyped
    />
  </Dialog>
</DemoStage>

<style>
  .grid {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(300px, 1fr));
    align-items: start;
    gap: var(--space-24) var(--space-16);
  }
</style>
