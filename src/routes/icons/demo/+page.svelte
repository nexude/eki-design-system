<script lang="ts">
  import { resolve } from '$app/paths';
  // The Icon component's cases (code Icon plan I11); also the Playwright
  // target (e2e/icon.spec.ts), so ids here are part of that test.
  import Icon from '$lib/icon/Icon.svelte';
  import { iconElement } from '$lib/icon/dom';
  import alert from '$lib/icons/alert-triangle.js';
  import calendar from '$lib/icons/calendar.js';
  import check from '$lib/icons/check.js';
  import dots from '$lib/icons/dots.js';
  import grip from '$lib/icons/grip-vertical.js';
  import loader from '$lib/icons/loader-2.js';
  import DemoStage from '../../DemoStage.svelte';

  const dom = (node: HTMLElement) => {
    node.append(iconElement(calendar), iconElement(calendar, { size: 's', label: 'Calendar' }));
  };
</script>

<DemoStage title="Icon">
  {#snippet intro()}
    <p>
      <code>&lt;Icon icon={'{check}'} size="s" label="Done" /&gt;</code>. Without
      <code>size</code> an icon takes the size of its context; without <code>label</code> it's
      decorative. <a href={resolve('/icons')}>All icons</a>.
    </p>
  {/snippet}

  <section>
    <h2 class="eds-text-label-s-medium">Sizes: S 16 / 1 px, M 24 / 1 px, L 32 / 2 px</h2>
    <div class="row" id="sizes">
      <Icon icon={calendar} size="s" />
      <Icon icon={calendar} size="m" />
      <Icon icon={calendar} size="l" />
    </div>
  </section>

  <section>
    <h2 class="eds-text-label-s-medium">Inherited: no size prop, inside data-size regions</h2>
    <div class="row">
      <span id="inherit-s" data-size="s"><Icon icon={check} /></span>
      <span id="inherit-m"><Icon icon={check} /></span>
      <span id="inherit-l" data-size="l"><Icon icon={check} /></span>
    </div>
  </section>

  <section>
    <h2 class="eds-text-label-s-medium">Drawn twice: the S drawing at S, also when inherited</h2>
    <div class="row" id="sets">
      <span id="set-s" data-size="s"><Icon icon={dots} /><Icon icon={grip} /></span>
      <span id="set-m"><Icon icon={dots} /><Icon icon={grip} /></span>
      <span id="set-l" data-size="l"><Icon icon={dots} /><Icon icon={grip} /></span>
      <span id="set-prop"><Icon icon={dots} size="s" /></span>
    </div>
  </section>

  <section>
    <h2 class="eds-text-label-s-medium">Colour: currentColor, set to a Graphic token</h2>
    <div class="row">
      <span class="tone" style:color="var(--color-graphic-primary)"><Icon icon={check} /></span>
      <span class="tone" style:color="var(--color-graphic-secondary)"><Icon icon={check} /></span>
      <span class="tone" style:color="var(--color-graphic-brand)"><Icon icon={check} /></span>
      <span class="tone" style:color="var(--color-graphic-danger)"><Icon icon={alert} /></span>
      <span class="tone inverse"><Icon icon={check} /></span>
    </div>
  </section>

  <section>
    <h2 class="eds-text-label-s-medium">Accessible name, loader, plain DOM</h2>
    <div class="row">
      <span id="labelled"><Icon icon={check} label="Done" /></span>
      <span id="loader"><Icon icon={loader} /></span>
      <span id="dom" use:dom></span>
    </div>
  </section>
</DemoStage>

<style>
  a {
    color: var(--color-text-brand);
  }
  section {
    margin-top: var(--space-32);
  }
  .row {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: var(--space-16);
    color: var(--color-graphic-primary);
  }
  .row > span {
    display: inline-flex;
    align-items: center;
    gap: var(--space-8);
    padding: var(--space-8);
    background: var(--color-surface-foreground);
  }
  .inverse {
    background: var(--color-surface-inverse) !important;
    color: var(--color-graphic-inverse);
  }
</style>
