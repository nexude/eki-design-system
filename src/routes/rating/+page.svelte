<script lang="ts">
  // RatingInput (#115): both sizes in every state, and one with a bound value.
  // Also the Playwright target (e2e/rating.spec.ts): ids are part of that test.
  import RatingInput from '$lib/rating/RatingInput.svelte';
  import type { RatingSize } from '$lib/rating/types';
  import DemoStage from '../DemoStage.svelte';

  const sizes: RatingSize[] = ['m', 's'];
  let rating = $state<number | null>(3.5);
</script>

<DemoStage title="RatingInput">
  {#snippet intro()}
    <p>
      <code>&lt;RatingInput label="Your rating" bind:value /&gt;</code>. 0.5 to 5 stars in half
      steps, or <code>null</code> for no rating. Click the current rating to clear it. It sets its own
      size (M by default), so the Size switch above doesn’t change it.
    </p>
  {/snippet}

  {#each sizes as size (size)}
    <section id="rating-{size}">
      <h2 class="eds-text-label-s-medium">RatingInput {size.toUpperCase()}</h2>
      <div class="grid">
        <RatingInput {size} label="No rating" />
        <RatingInput {size} label="Half stars" value={3.5} />
        <RatingInput {size} label="Whole stars" value={4} />
        <RatingInput {size} label="Disabled" disabled />
        <RatingInput {size} label="Disabled with a value" value={3.5} disabled />
        <RatingInput {size} label="Hidden label" hasLabel={false} value={2} />
        <RatingInput {size} label="Required" required error="Select a rating." />
        <RatingInput {size} label="Described" description="You can change this later." />
      </div>
    </section>
  {/each}

  <section id="read-only">
    <h2 class="eds-text-label-s-medium">Read only</h2>
    <p class="eds-text-ui-s-regular secondary">
      <code>readOnly</code> shows a rating that can’t be changed here, as one image. An average is drawn
      to the nearest half star.
    </p>
    <div class="grid">
      {#each sizes as size (size)}
        <RatingInput {size} label="My rating" value={3.5} readOnly />
        <RatingInput {size} label="Average" value={4.3} readOnly />
        <RatingInput {size} label="Not rated" readOnly />
        <p class="eds-text-ui-s-regular">
          In a line <RatingInput
            {size}
            label="Rating in a line"
            hasLabel={false}
            value={4}
            readOnly
          />
        </p>
      {/each}
    </div>
  </section>

  <section id="behaviour">
    <h2 class="eds-text-label-s-medium">Behaviour</h2>
    <div class="grid">
      <RatingInput label="Your rating" bind:value={rating} />
      <p class="eds-text-ui-s-regular secondary">
        Value: <output id="rating-value">{rating ?? 'null'}</output>
      </p>
    </div>
  </section>
</DemoStage>

<style>
  section {
    margin-top: var(--space-32);
  }
  .grid {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(240px, 1fr));
    align-items: start;
    gap: var(--space-24) var(--space-16);
    margin-top: var(--space-16);
  }
  .secondary {
    color: var(--color-text-secondary);
  }
</style>
