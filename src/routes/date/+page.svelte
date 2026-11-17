<script lang="ts">
  // DateInput and Calendar (code inputs plan C14, C17): typing, the popover,
  // an inline calendar at M and L with week numbers and markers. Today is
  // fixed to 2026-11-17 so the page and its screenshots don't change. Also
  // the Playwright target (e2e/date.spec.ts).
  import DateInput from '$lib/calendar/DateInput.svelte';
  import Calendar from '$lib/calendar/Calendar.svelte';
  import DemoStage from '../DemoStage.svelte';

  const today = '2026-11-17';
  let due = $state('');
  let start = $state('2026-11-20');
  let picked = $state('2026-11-12');
  const markers = ['2026-11-03', '2026-11-12', '2026-11-24'];
</script>

<DemoStage title="Date">
  {#snippet intro()}
    <p>
      Type <code>17.11.2026</code>, <code>17.11.</code> or an ISO date, or open the calendar.
      Values:
      <output id="values">{due} · {start} · {picked}</output>.
    </p>
  {/snippet}

  <section class="grid">
    <DateInput
      label="Due date"
      bind:value={due}
      {today}
      description="Use format d.m.yyyy"
      data-testid="due"
    />
    <DateInput
      label="Start"
      size="l"
      bind:value={start}
      {today}
      min="2026-11-10"
      max="2026-12-31"
      weekNumbers
      error={start ? undefined : 'Pick a date from 10.11. to 31.12.'}
      data-testid="start"
    />
  </section>

  <section class="row">
    <div id="inline-m">
      <h2 class="eds-text-label-s-medium">Inline, M, week numbers, markers</h2>
      <Calendar bind:value={picked} {today} weekNumbers {markers} />
    </div>
    <div id="inline-l">
      <h2 class="eds-text-label-s-medium">Inline, L, min 10.11.</h2>
      <Calendar size="l" value="2026-11-20" {today} min="2026-11-10" />
    </div>
  </section>
</DemoStage>

<style>
  section {
    margin-block-end: var(--space-32);
  }
  .grid {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(300px, 1fr));
    align-items: start;
    gap: var(--space-24) var(--space-16);
  }
  .row {
    display: flex;
    flex-wrap: wrap;
    gap: var(--space-32);
  }
  h2 {
    margin-block: 0 var(--space-8);
  }
</style>
