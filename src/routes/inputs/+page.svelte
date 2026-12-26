<script lang="ts">
  // Inputs (code inputs plan C22): every field input side by side at M and L,
  // in each state, so drift between them shows. Also the Playwright target
  // (e2e/inputs.spec.ts): the ids and data-kind values are part of that test.
  import TextField from '$lib/field/TextField.svelte';
  import TextArea from '$lib/field/TextArea.svelte';
  import SearchInput from '$lib/field/SearchInput.svelte';
  import PasswordInput from '$lib/field/PasswordInput.svelte';
  import NumberInput from '$lib/field/NumberInput.svelte';
  import PhoneInput from '$lib/field/PhoneInput.svelte';
  import Select from '$lib/select/Select.svelte';
  import DateInput from '$lib/calendar/DateInput.svelte';
  import SelectionGroup from '$lib/field/SelectionGroup.svelte';
  import Checkbox from '$lib/checkbox/Checkbox.svelte';
  import RadioButton from '$lib/checkbox/RadioButton.svelte';
  import Tag from '$lib/tag/Tag.svelte';
  import Choice from '$lib/tag/Choice.svelte';
  import type { FieldSize } from '$lib/field/types';
  import DemoStage from '../DemoStage.svelte';

  const sizes: FieldSize[] = ['m', 'l'];
  let name = $state('');
  let email = $state('eki@example');
  let notes = $state('');
  let query = $state('');
  let price = $state<number | null>(12.5);
  let delivery = $state('home');
  let pace = $state('steady');
  let remote = $state(true);
  const cities = ['Helsinki', 'Tampere', 'Turku', 'Oulu', 'Jyväskylä'].map((c) => ({
    value: c.toLowerCase(),
    label: c
  }));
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

      <h3 class="eds-text-ui-s-medium">TextArea</h3>
      <div class="grid" data-kind="text-area">
        <TextArea {size} label="Notes" placeholder="Placeholder" data-state="enabled" />
        <TextArea
          {size}
          label="Notes"
          required
          value="Bring the long ladder."
          description="Visible to the whole team."
          counter
          maxlength={200}
          data-state="filled"
        />
        <TextArea {size} label="Notes" error="Write at least one sentence." data-state="error" />
        <TextArea {size} label="Notes" value="Thanks!" success="Saved." data-state="success" />
        <TextArea {size} label="Notes" placeholder="Placeholder" disabled data-state="disabled" />
      </div>

      <h3 class="eds-text-ui-s-medium">SearchInput</h3>
      <div class="grid" data-kind="search-input">
        <SearchInput {size} label="Search pages" placeholder="Search" data-state="enabled" />
        <SearchInput
          {size}
          label="Search pages"
          hasLabel
          value="lamp"
          description="Titles and text."
          data-state="filled"
        />
        <SearchInput
          {size}
          label="Search pages"
          placeholder="Search"
          disabled
          data-state="disabled"
        />
      </div>

      <h3 class="eds-text-ui-s-medium">PasswordInput</h3>
      <div class="grid" data-kind="password-input">
        <PasswordInput
          {size}
          label="Password"
          autocomplete="current-password"
          data-state="enabled"
        />
        <PasswordInput
          {size}
          label="New password"
          required
          value="correct horse"
          autocomplete="new-password"
          description="At least 12 characters."
          data-state="filled"
        />
        <PasswordInput
          {size}
          label="Password"
          value="hunter2"
          error="That password is too short."
          data-state="error"
        />
        <PasswordInput
          {size}
          label="Password"
          value="correct horse battery"
          success="Strong."
          data-state="success"
        />
        <PasswordInput {size} label="Password" disabled data-state="disabled" />
      </div>

      <h3 class="eds-text-ui-s-medium">NumberInput</h3>
      <div class="grid" data-kind="number-input">
        <NumberInput {size} label="Quantity" placeholder="0" data-state="enabled" />
        <NumberInput
          {size}
          label="Price"
          unit="€"
          required
          value={12.5}
          step={0.5}
          min={0}
          description="Including VAT."
          data-state="filled"
        />
        <NumberInput
          {size}
          label="Guests"
          value={14}
          max={10}
          error="Enter a number from 1 to 10."
          data-state="error"
        />
        <NumberInput {size} label="Guests" value={4} success="Room for 4." data-state="success" />
        <NumberInput {size} label="Quantity" placeholder="0" disabled data-state="disabled" />
        <NumberInput
          {size}
          label="Price"
          unit="€"
          value={1250}
          steppers={false}
          data-state="no-steppers"
        />
      </div>

      <h3 class="eds-text-ui-s-medium">Select</h3>
      <div class="grid" data-kind="select">
        <Select
          {size}
          label="City"
          options={cities}
          placeholder="Placeholder"
          data-state="enabled"
        />
        <Select
          {size}
          label="Cities"
          options={cities}
          multiple
          value={['helsinki', 'tampere', 'turku', 'oulu']}
          clearable
          required
          description="Pick any."
          data-state="filled"
        />
        <Select
          {size}
          label="City"
          options={cities}
          placeholder="Placeholder"
          error="Select an option."
          data-state="error"
        />
        <Select
          {size}
          label="City"
          options={cities}
          value="oulu"
          success="Ships there."
          data-state="success"
        />
        <Select
          {size}
          label="City"
          options={cities}
          placeholder="Placeholder"
          disabled
          data-state="disabled"
        />
      </div>

      <h3 class="eds-text-ui-s-medium">DateInput</h3>
      <div class="grid" data-kind="date-input">
        <DateInput {size} label="Due date" data-state="enabled" />
        <DateInput
          {size}
          label="Due date"
          required
          value="2026-11-17"
          description="Use format d.m.yyyy"
          data-state="filled"
        />
        <DateInput
          {size}
          label="Due date"
          error="Enter a date in the format d.m.yyyy."
          data-state="error"
        />
        <DateInput
          {size}
          label="Due date"
          value="2026-12-24"
          success="We deliver then."
          data-state="success"
        />
        <DateInput {size} label="Due date" disabled data-state="disabled" />
      </div>

      <h3 class="eds-text-ui-s-medium">PhoneInput</h3>
      <div class="grid" data-kind="phone-input">
        <PhoneInput {size} label="Phone" placeholder="40 123 4567" data-state="enabled" />
        <PhoneInput
          {size}
          label="Phone"
          required
          value="+358401234567"
          description="For delivery updates."
          data-state="filled"
        />
        <PhoneInput
          {size}
          label="Phone"
          value="+3584"
          error="Enter the whole number."
          data-state="error"
        />
        <PhoneInput
          {size}
          label="Phone"
          value="+46701234567"
          success="Verified."
          data-state="success"
        />
        <PhoneInput {size} label="Phone" placeholder="40 123 4567" disabled data-state="disabled" />
      </div>
    </section>
  {/each}

  <section id="groups">
    <h2 class="eds-text-label-s-medium">SelectionGroup</h2>
    <div class="grid">
      <SelectionGroup label="Notify me about" description="Pick any.">
        <Checkbox label="Comments" size="s" checked />
        <Checkbox label="Mentions" size="s" />
        <Checkbox label="Weekly summary" size="s" />
      </SelectionGroup>
      <SelectionGroup
        label="Delivery"
        type="radio"
        direction="horizontal"
        required
        error={delivery ? undefined : 'Choose one.'}
      >
        <RadioButton label="Home" size="s" name="delivery" value="home" bind:group={delivery} />
        <RadioButton
          label="Pick-up point"
          size="s"
          name="delivery"
          value="pickup"
          bind:group={delivery}
        />
      </SelectionGroup>
      <SelectionGroup label="Filters" type="tag">
        <Tag label="Remote" variant="selectable" bind:isSelected={remote} />
        <Tag label="Full time" variant="selectable" />
        <Choice
          label="Pace"
          bind:value={pace}
          options={[
            { value: 'calm', label: 'Calm' },
            { value: 'steady', label: 'Steady' },
            { value: 'fast', label: 'Fast' }
          ]}
        />
      </SelectionGroup>
      <SelectionGroup label="Notify me about" disabled error="Turn on notifications first.">
        <Checkbox label="Comments" size="s" />
        <Checkbox label="Mentions" size="s" />
      </SelectionGroup>
    </div>
  </section>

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
      <TextArea label="Notes" bind:value={notes} counter maxlength={40} />
      <SearchInput label="Filter" bind:value={query} placeholder="Type, then Escape" />
      <NumberInput
        label="Price"
        unit="€"
        bind:value={price}
        step={0.5}
        min={0}
        max={20}
        description="0–20, steps of 0,50."
      />
    </div>
    <p class="eds-text-body-s-regular">
      <output id="values">{name} · {email} · {notes.length} · {query} · {price}</output>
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
