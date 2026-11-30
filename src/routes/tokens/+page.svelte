<script lang="ts">
  import { resolve as path } from '$app/paths';
  import { tick } from 'svelte';
  import { collections, textClasses, shadows, type Token } from './tokens';

  // The D4 attributes, set on the stage so nested overrides can be seen too
  let theme = $state<'system' | 'light' | 'dark'>('system');
  let size = $state<'' | 's' | 'm' | 'l'>('');
  let brand = $state<'instrument' | 'timeless'>('instrument');

  let stage: HTMLElement | undefined = $state();
  let resolved = $state<Record<string, string>>({});

  const all = Object.values(collections).flat();
  const colors = collections.color.filter((t) => t.type === 'color');
  const palette = collections.primitives.filter((t) => t.type === 'color');
  const groups = (list: Token[]) => {
    const out = new Map<string, Token[]>();
    for (const t of list) {
      const g = t.path.split('/').slice(0, -1).join('/');
      out.set(g, [...(out.get(g) ?? []), t]);
    }
    return [...out];
  };

  // Values as the browser resolves them, so the page shows what a mode does
  async function resolve() {
    await tick();
    if (!stage) return;
    const cs = getComputedStyle(stage);
    resolved = Object.fromEntries(all.map((t) => [t.css, cs.getPropertyValue(t.css).trim()]));
  }
  $effect(() => {
    void [theme, size, brand];
    resolve();
    const dark = matchMedia('(prefers-color-scheme: dark)');
    const wide = matchMedia('(min-width: 600px)');
    const desk = matchMedia('(min-width: 1024px)');
    for (const m of [dark, wide, desk]) m.addEventListener('change', resolve);
    return () => {
      for (const m of [dark, wide, desk]) m.removeEventListener('change', resolve);
    };
  });
</script>

<div
  class="stage"
  bind:this={stage}
  data-theme={theme === 'system' ? undefined : theme}
  data-size={size || undefined}
  data-brand={brand === 'timeless' ? 'timeless' : undefined}
>
  <header>
    <a class="eds-text-ui-s-medium" href={path('/')}>EDS</a>
    <h1 class="eds-text-heading-m">Tokens</h1>
    <p class="eds-text-body-s-regular secondary">
      Built from <code>tokens/*.json</code> into <code>@nexude/eds/tokens.css</code>. Values are read
      back from the browser, so they follow the switches, the system theme and the window width.
    </p>
    <form class="controls eds-text-ui-s-regular" aria-label="Modes">
      <label>
        Theme
        <select bind:value={theme}>
          <option value="system">System</option>
          <option value="light">Light</option>
          <option value="dark">Dark</option>
        </select>
      </label>
      <label>
        Size
        <select bind:value={size}>
          <option value="">Inherit (M)</option>
          <option value="s">S</option>
          <option value="m">M</option>
          <option value="l">L</option>
        </select>
      </label>
      <label>
        Brand
        <select bind:value={brand}>
          <option value="instrument">Instrument</option>
          <option value="timeless">Timeless</option>
        </select>
      </label>
    </form>
  </header>

  <section>
    <h2 class="eds-text-label-s-medium">Color</h2>
    {#each groups(colors) as [group, list] (group)}
      <h3 class="eds-text-ui-s-semibold">{group}</h3>
      <div class="grid">
        {#each list as t (t.css)}
          <div class="swatch">
            <span class="chip" style:background="var({t.css})"></span>
            <span class="eds-text-ui-xs-medium">{t.path.split('/').at(-1)}</span>
            <code class="eds-text-ui-xxs-regular secondary">{t.css}</code>
            <code class="eds-text-ui-xxs-regular secondary">{resolved[t.css]}</code>
          </div>
        {/each}
      </div>
    {/each}
  </section>

  <section>
    <h2 class="eds-text-label-s-medium">Primitives: palette</h2>
    {#each groups(palette) as [group, list] (group)}
      <div class="ramp" aria-label={group}>
        {#each list as t (t.css)}
          <span class="step" style:background="var({t.css})" title="{t.css} {resolved[t.css]}"
          ></span>
        {/each}
        <span class="eds-text-ui-xs-regular">{group.replace('Color/', '')}</span>
      </div>
    {/each}
  </section>

  <section>
    <h2 class="eds-text-label-s-medium">Size, space and radius</h2>
    <table class="eds-text-ui-xs-regular">
      <tbody>
        {#each [...collections.size, ...collections.primitives.filter((t) => t.type === 'dimension')] as t (t.css)}
          <tr>
            <td>{t.path}</td>
            <td><code>{t.css}</code></td>
            <td>{resolved[t.css]}</td>
            <td>
              {#if t.path.includes('Radius')}
                <span class="radius" style:border-radius="var({t.css})"></span>
              {:else}
                <span class="bar" style:width="min(var({t.css}), 240px)"></span>
              {/if}
            </td>
          </tr>
        {/each}
      </tbody>
    </table>
  </section>

  <section>
    <h2 class="eds-text-label-s-medium">Text styles</h2>
    {#each textClasses as { name, cls } (cls)}
      <div class="type">
        <code class="eds-text-ui-xxs-regular secondary">.{cls}</code>
        <span class={cls}>{name}: the quick brown fox</span>
      </div>
    {/each}
  </section>

  <section>
    <h2 class="eds-text-label-s-medium">Shadows</h2>
    <div class="grid">
      {#each shadows as s (s)}
        <div class="card" style:box-shadow="var({s})"><code class="eds-text-ui-xs-regular">{s}</code></div>
      {/each}
    </div>
  </section>

  <section>
    <h2 class="eds-text-label-s-medium">Brand, responsive and motion</h2>
    <table class="eds-text-ui-xs-regular">
      <tbody>
        {#each [...collections.brand, ...collections.responsive, ...collections.motion] as t (t.css)}
          <tr>
            <td>{t.path}</td>
            <td><code>{t.css}</code></td>
            <td>{resolved[t.css]}</td>
          </tr>
        {/each}
      </tbody>
    </table>
  </section>
</div>

<style>
  .stage {
    min-height: 100vh;
    padding: var(--layout-padding-vertical-l) var(--layout-padding-horizontal-l);
    background: var(--color-surface-background);
    color: var(--color-text-primary);
    font-family: var(--font-body);
  }
  header a {
    color: var(--color-text-brand);
  }
  .secondary {
    color: var(--color-text-secondary);
  }
  .controls {
    display: flex;
    flex-wrap: wrap;
    gap: var(--space-16);
  }
  .controls label {
    display: flex;
    gap: var(--space-8);
    align-items: center;
  }
  select {
    height: var(--component-height);
    padding: 0 var(--component-padding-x);
    border: var(--component-stroke) solid var(--color-border-input);
    border-radius: var(--component-radius);
    background: var(--color-surface-raised);
    color: var(--color-text-primary);
    font: inherit;
  }
  section {
    margin-top: var(--space-48);
  }
  h3 {
    margin: var(--space-24) 0 var(--space-8);
  }
  .grid {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(176px, 1fr));
    gap: var(--layout-gap-m);
  }
  .swatch {
    display: grid;
    gap: var(--space-2);
    min-width: 0;
  }
  .swatch code {
    overflow-wrap: anywhere;
  }
  .chip {
    height: var(--space-48);
    border: 1px solid var(--color-border-subtle);
  }
  .ramp {
    display: flex;
    align-items: center;
    gap: var(--space-2);
    margin-bottom: var(--space-4);
  }
  .step {
    width: var(--space-32);
    height: var(--space-24);
    flex: none;
  }
  .ramp span:last-child {
    margin-left: var(--space-8);
  }
  table {
    border-collapse: collapse;
    width: 100%;
  }
  td {
    padding: var(--space-4) var(--space-8) var(--space-4) 0;
    border-bottom: 1px solid var(--color-border-subtle);
    vertical-align: middle;
    overflow-wrap: anywhere;
  }
  .bar {
    display: block;
    height: var(--space-8);
    background: var(--color-graphic-brand);
  }
  .radius {
    display: block;
    width: var(--space-32);
    height: var(--space-32);
    border: 1px solid var(--color-border-strong);
  }
  .type {
    display: grid;
    gap: var(--space-2);
    padding: var(--space-8) 0;
    border-bottom: 1px solid var(--color-border-subtle);
  }
  .card {
    padding: var(--space-24);
    background: var(--color-surface-raised);
  }
</style>
