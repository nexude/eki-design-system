<script lang="ts">
  // Inputs (code inputs plan C22): every field input side by side at M and L,
  // in each state, so drift between them shows. Also the Playwright target
  // (e2e/inputs.spec.ts): the ids and data-kind values are part of that test.
  import TextField from '$lib/field/TextField.svelte';
  import type { FieldSize } from '$lib/field/types';
  import DemoStage from '../DemoStage.svelte';

  const sizes: FieldSize[] = ['m', 'l'];
  let name = $state('');
  let email = $state('eki@example');
</script>

<DemoStage title="Inputs">
  {#snippet intro()}
    <p>
      Every input on the shared field anatomy (Conventions §6). Hover, editing and the keyboard ring
      are live; tab through to see the ring.
    </p>
  {/snippet}

  {#each sizes as size (size)}
    <section id="size-{size}">
      <h2 class="eds-text-label-s-medium">Size {size.toUpperCase()}</h2>

      <h3 class="eds-text-ui-s-medium">TextField</h3>
      <div class="grid" data-kind="text-field">
        <TextField {size} label="Name" placeholder="Placeholder" data-state="enabled" />
        <TextField
          {size}
          label="Email"
          type="email"
          required
          value="eki@example.com"
          description="We never share it."
          data-state="filled"
        />
        <TextField
          {size}
          label="Email"
          type="email"
          value="eki@example"
          error="Enter an email like name@example.com."
          data-state="error"
        />
        <TextField
          {size}
          label="Username"
          value="eki"
          success="That name is free."
          data-state="success"
        />
        <TextField
          {size}
          label="Start time"
          placeholder="hh:mm"
          inputmode="numeric"
          data-state="time"
        />
        <TextField {size} label="Name" placeholder="Placeholder" disabled data-state="disabled" />
      </div>
    </section>
  {/each}

  <section id="live">
    <h2 class="eds-text-label-s-medium">Live</h2>
    <div class="grid">
      <TextField
        label="Your name"
        bind:value={name}
        required
        error={name.length === 1 ? 'Use at least 2 letters.' : undefined}
        description="Type one letter to see the error."
      />
      <TextField
        label="Email"
        type="email"
        bind:value={email}
        error={email && !/^\S+@\S+\.\S+$/.test(email)
          ? 'Enter an email like name@example.com.'
          : undefined}
      />
      <TextField label="Search the page" hasLabel={false} placeholder="Hidden label" />
    </div>
    <p class="eds-text-body-s-regular">
      <output id="values">{name} · {email}</output>
    </p>
  </section>
</DemoStage>

<style>
  section {
    margin-block-end: var(--space-32);
  }
  h3 {
    margin-block: var(--space-16) var(--space-8);
  }
  .grid {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
    align-items: start;
    gap: var(--space-24) var(--space-16);
  }
</style>
