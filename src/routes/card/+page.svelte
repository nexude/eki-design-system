<script lang="ts">
  // Card (code Card and Panel plan): every surface, interaction, layout and
  // size, plus the behaviour cases. Also the Playwright target
  // (e2e/card.spec.ts): ids are part of that test.
  import Card from '$lib/card/Card.svelte';
  import Button from '$lib/button/Button.svelte';
  import IconButton from '$lib/button/IconButton.svelte';
  import Icon from '$lib/icon/Icon.svelte';
  import type { CardSurface, ContainerSize } from '$lib/card/types';
  import dotsVertical from '$lib/icons/dots-vertical.js';
  import externalLink from '$lib/icons/external-link.js';
  import layoutDashboard from '$lib/icons/layout-dashboard.js';
  import photo from '$lib/icons/photo.js';
  import DemoStage from '../DemoStage.svelte';

  const sizes: ContainerSize[] = ['m', 'l'];
  const surfaces: CardSurface[] = ['raised', 'outline', 'muted'];
  const body = 'Body: any content (text, lists, a form, a chart).';
  let plan = $state('basic');
  let extras = $state(false);
  let clicks = $state(0);
  let menuClicks = $state(0);
</script>

{#snippet menu()}
  <IconButton
    icon={dotsVertical}
    label="More actions"
    variant="tertiary"
    tone="neutral"
    onclick={() => menuClicks++}
  />
{/snippet}
{#snippet placeholder()}<Icon icon={photo} />{/snippet}

<DemoStage title="Card">
  {#snippet intro()}
    <p>
      <code>&lt;Card title="Project Aurora" href="/projects/aurora"&gt;…&lt;/Card&gt;</code>. Cards
      set their own size (M by default), so the Size switch above doesn't change them.
    </p>
  {/snippet}

  {#each sizes as size (size)}
    <section id="size-{size}">
      <h2 class="eds-text-label-s-medium">Size {size.toUpperCase()}</h2>
      {#each surfaces as surface (surface)}
        <div class="grid" data-surface={surface}>
          <Card {size} {surface} title="Static" description="Description" {menu}>
            <p>{body}</p>
          </Card>
          <Card {size} {surface} title="Clickable" description="Description" href="#clickable">
            <p>{body}</p>
          </Card>
          <Card
            {size}
            {surface}
            title="Selectable"
            description="Description"
            control="radio"
            name="demo-{size}-{surface}"
            inputValue="a"
            group="b"
          >
            <p>{body}</p>
          </Card>
          <Card
            {size}
            {surface}
            title="Selected"
            description="Description"
            control="radio"
            name="demo-{size}-{surface}"
            inputValue="b"
            group="b"
          >
            <p>{body}</p>
          </Card>
        </div>
      {/each}
      <div class="grid wide">
        <Card
          {size}
          title="Full"
          description="Updated 2 days ago"
          icon={layoutDashboard}
          tag={{ label: 'Tag' }}
          {menu}
          media={placeholder}
        >
          <p>{body}</p>
          {#snippet footer()}
            <Button label="Action" variant="secondary" tone="neutral" />
            <Button label="Action" variant="tertiary" tone="neutral" />
          {/snippet}
        </Card>
        <Card
          {size}
          layout="horizontal"
          title="Horizontal"
          description="PDF · 2.4 MB"
          media={placeholder}
          href="#horizontal"
        >
          <p>{body}</p>
        </Card>
      </div>
    </section>
  {/each}

  <section>
    <h2 class="eds-text-label-s-medium">Behaviour</h2>
    <div class="grid" id="plans" role="radiogroup" aria-label="Plan">
      {#each [['basic', 'Basic plan', '€9 / month'], ['team', 'Team plan', '€29 / month']] as [value, title, price] (value)}
        <Card
          {title}
          description={price}
          surface="outline"
          control="radio"
          name="plan"
          inputValue={value}
          bind:group={plan}
        />
      {/each}
      <Card
        id="extras"
        title="Extras"
        description="Backups and priority support"
        surface="outline"
        control="checkbox"
        bind:checked={extras}
      />
      <Card id="counter" title="Count clicks" onclick={() => clicks++} {menu}>
        <p>Clicked {clicks} times</p>
      </Card>
      <Card id="emoji" title="Workbench" surface="outline" href="#workbench">
        {#snippet start()}<span aria-hidden="true">🪚</span>{/snippet}
        <p>An emoji in the start spot</p>
      </Card>
      <Card id="no-arrow" title="No arrow" href="#no-arrow" hasArrow={false} {menu}>
        <p>A link card with the arrow off: the menu holds the end</p>
      </Card>
      <Card
        id="external"
        title="Opens another site"
        description="example.com"
        href="https://example.com"
        isExternal
        arrowIcon={externalLink}
      >
        <p>A new tab, with the external-link icon in the arrow spot</p>
      </Card>
    </div>
    <p class="eds-text-ui-s-regular secondary" id="state">
      Plan {plan}, extras {extras ? 'on' : 'off'}, clicks {clicks}, menu {menuClicks}
    </p>
    <div class="grid">
      <div
        id="plain"
        class="eds-card"
        data-size="m"
        data-surface="raised"
        data-interaction="static"
      >
        <div class="eds-card__content">
          <div class="eds-card__header">
            <div class="eds-card__titles"><h3 class="eds-card__title">Plain markup</h3></div>
          </div>
        </div>
      </div>
    </div>
  </section>
</DemoStage>

<style>
  section {
    margin-top: var(--space-32);
  }
  .grid {
    display: grid;
    align-items: start;
    grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
    gap: var(--space-24);
    margin-top: var(--space-16);
  }
  .grid.wide {
    grid-template-columns: repeat(auto-fill, minmax(400px, 1fr));
  }
  p {
    margin: 0;
  }
  .secondary {
    color: var(--color-text-secondary);
  }
</style>
