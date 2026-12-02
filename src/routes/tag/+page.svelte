<script lang="ts">
  import { resolve } from '$app/paths';
  // Tag, IconTag and Choice (code Tag plan): every variant × size × state,
  // the statuses, joined groups and plain markup. Also the Playwright target
  // (e2e/tag.spec.ts): ids are part of that test.
  import Tag from '$lib/tag/Tag.svelte';
  import IconTag from '$lib/tag/IconTag.svelte';
  import Choice from '$lib/tag/Choice.svelte';
  import Menu from '$lib/menu/Menu.svelte';
  import type { TagSize } from '$lib/tag/types';
  import calendar from '$lib/icons/calendar.js';
  import check from '$lib/icons/check.js';
  import layoutGrid from '$lib/icons/layout-grid.js';
  import layoutList from '$lib/icons/layout-list.js';
  import map from '$lib/icons/map.js';
  import DemoStage from '../DemoStage.svelte';

  const sizes: TagSize[] = ['s', 'm'];
  let cardio = $state(false);
  let removed = $state<string[]>([]);
  let day = $state('work');
  let drinks = $state('1');
  let view = $state('list');
  let mood = $state<string | undefined>(undefined);
  let stackedView = $state<string | undefined>('grid');
  // Dropdown (#77): a filter that opens a menu of checkboxes
  const topics = ['Design', 'Garden', 'Travel'];
  let picked = $state<string[]>([]);
  const topicLabel = $derived(
    picked.length === 0 ? 'All topics' : picked.length === 1 ? picked[0] : `${picked.length} topics`
  );
</script>

<DemoStage title="Tag">
  {#snippet intro()}
    <p>
      <code>&lt;Tag label="Gym" /&gt;</code>,
      <code>&lt;IconTag label="Grid view" icon={'{…}'} /&gt;</code>
      and <code>&lt;Choice label="Day" bind:value options={'{…}'} /&gt;</code>. Tags set their own
      size (S by default), so the Size switch above doesn't change them.
    </p>
  {/snippet}

  {#each sizes as size (size)}
    <section id="size-{size}">
      <h2 class="eds-text-label-s-medium">Size {size.toUpperCase()}</h2>
      <div class="row" id="informative-{size}">
        <Tag {size} label="Gym" />
        <Tag {size} label="Done" status="success" />
        <Tag {size} label="At risk" status="warning" />
        <Tag {size} label="Blocked" status="danger" />
        <Tag {size} label="Due" startIcon={calendar} />
      </div>
      <div class="row" id="link-{size}">
        <Tag {size} variant="link" href={resolve('/icons')} label="All icons" />
        <Tag {size} variant="link" href={resolve('/icons')} label="Disabled" disabled />
      </div>
      <div class="row" id="selectable-{size}">
        <Tag {size} variant="selectable" label="Strength" />
        <Tag {size} variant="selectable" label="Social media post" isSelected />
        <Tag {size} variant="selectable" label="Off" disabled />
        <Tag {size} variant="selectable" label="Off on" isSelected disabled />
        <Tag {size} variant="selectable" label="With icon" startIcon={check} />
      </div>
      <div class="row" id="removable-{size}">
        <Tag {size} variant="removable" label="React" onremove={() => {}} />
        <Tag {size} variant="removable" label="Locked" onremove={() => {}} disabled />
      </div>
      <div class="row" id="icontag-{size}">
        <IconTag {size} label="Due date" icon={calendar} />
        <IconTag {size} label="Done" status="success" />
        <IconTag {size} label="At risk" status="warning" />
        <IconTag {size} label="Blocked" status="danger" />
        <IconTag {size} variant="link" href={resolve('/icons')} label="Open map" icon={map} />
        <IconTag {size} variant="selectable" label="Grid view" icon={layoutGrid} />
        <IconTag {size} variant="selectable" label="List view" icon={layoutList} isSelected />
        <IconTag {size} variant="selectable" label="Map view" icon={map} disabled />
      </div>
      <div class="row" id="choice-{size}">
        <Choice
          {size}
          label="Day"
          bind:value={day}
          options={[
            { value: 'work', label: 'Work' },
            { value: 'free', label: 'Free' },
            { value: 'sick', label: 'Sick' }
          ]}
        />
        <Choice
          {size}
          label="View"
          iconOnly
          bind:value={view}
          options={[
            { value: 'list', label: 'List', icon: layoutList },
            { value: 'grid', label: 'Grid', icon: layoutGrid },
            { value: 'map', label: 'Map', icon: map }
          ]}
        />
      </div>
    </section>
  {/each}

  <section>
    <h2 class="eds-text-label-s-medium">Behaviour</h2>
    <div class="row">
      <Tag
        id="toggle"
        size="m"
        variant="selectable"
        label="Cardio {cardio ? 'on' : 'off'}"
        bind:isSelected={cardio}
      />
      {#each ['React', 'Svelte', 'Vue'].filter((t) => !removed.includes(t)) as name (name)}
        <Tag
          size="m"
          variant="removable"
          label={name}
          onremove={() => (removed = [...removed, name])}
        />
      {/each}
    </div>
    <div class="row">
      <Menu
        label="Topics"
        labelCase="asTyped"
        items={topics.map((t) => ({
          kind: 'checkbox' as const,
          label: t,
          checked: picked.includes(t),
          ontoggle: (on: boolean) => (picked = on ? [...picked, t] : picked.filter((p) => p !== t))
        }))}
      >
        {#snippet trigger(props)}
          <Tag
            {...props}
            id="dropdown"
            variant="dropdown"
            size="m"
            label={topicLabel}
            isSelected={picked.length > 0}
          />
        {/snippet}
      </Menu>
    </div>
    <div class="row">
      <Choice
        id="drinks"
        size="m"
        label="Drinks"
        bind:value={drinks}
        options={[
          { value: '0', label: '0 drinks' },
          { value: '1', label: '1 drink' },
          { value: '2', label: '2–4', disabled: true },
          { value: '5', label: '5+' }
        ]}
      />
      <span class="eds-text-ui-s-regular secondary" id="drinks-value">Drinks: {drinks}</span>
    </div>
    <div class="row">
      <span id="plain" class="eds-tag" data-variant="informative" data-size="m">
        <span class="eds-tag__label">Plain markup</span>
      </span>
    </div>
    <div class="stacked" id="mood">
      <Choice
        size="m"
        label="Mood"
        layout="stacked"
        deselectable
        bind:value={mood}
        options={[
          { value: 'miserable', label: 'Miserable', emoji: '😭' },
          { value: 'bad', label: 'Bad', emoji: '😞' },
          { value: 'fine', label: 'Fine', emoji: '🫤' },
          { value: 'good', label: 'Good', emoji: '☺️' },
          { value: 'fantastic', label: 'Fantastic', emoji: '😍' }
        ]}
      />
      <span class="eds-text-ui-s-regular secondary" id="mood-value">Mood: {mood ?? 'none'}</span>
    </div>
    <div class="stacked" id="stacked-icons">
      <Choice
        size="m"
        label="Stacked view"
        layout="stacked"
        deselectable
        bind:value={stackedView}
        options={[
          { value: 'list', label: 'List', icon: layoutList },
          { value: 'grid', label: 'Grid', icon: layoutGrid },
          { value: 'map', label: 'Map', icon: map }
        ]}
      />
    </div>
  </section>
</DemoStage>

<style>
  .stacked {
    display: flex;
    flex-direction: column;
    gap: var(--space-8);
    max-width: 688px;
    margin-top: var(--space-16);
  }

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
  .secondary {
    color: var(--color-text-secondary);
  }
</style>
