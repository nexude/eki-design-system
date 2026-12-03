<script lang="ts">
  // SideNavigation (code SideNavigation plan C11): M and L, a collapsible
  // section with an action, rows with an icon, an emoji, a count, a close
  // action, a disabled and a long label, and a footer. The site's own
  // sidebar (the layout) shows the simple case. Also the Playwright target
  // (e2e/side-navigation.spec.ts): ids are part of that test.
  import SideNavigation from '$lib/side-navigation/SideNavigation.svelte';
  import SideNavigationSection from '$lib/side-navigation/SideNavigationSection.svelte';
  import SideNavigationItem from '$lib/side-navigation/SideNavigationItem.svelte';
  import Button from '$lib/button/Button.svelte';
  import type { SideNavigationSize } from '$lib/side-navigation/types';
  import fileText from '$lib/icons/file-text.js';
  import folder from '$lib/icons/folder.js';
  import clock from '$lib/icons/clock.js';
  import plus from '$lib/icons/plus.js';
  import x from '$lib/icons/x.js';
  import search from '$lib/icons/search.js';
  import DemoStage from '../DemoStage.svelte';

  const sizes: SideNavigationSize[] = ['m', 'l'];
  let tabs = $state([
    'Weekly review',
    'Table / miter saw workbench with a very long name',
    'Woodworking'
  ]);
  let current = $state('Weekly review');
  let added = $state(0);
  let recentsOpen = $state(false);
</script>

<DemoStage title="SideNavigation">
  {#snippet intro()}
    <p>
      <code
        >&lt;SideNavigation label="…"&gt;&lt;SideNavigationSection
        legend="…"&gt;&lt;SideNavigationItem label href current /&gt;</code
      >. The app decides which row is current; this site's own sidebar uses it.
    </p>
  {/snippet}

  <div class="grid">
    {#each sizes as size (size)}
      <div class="frame" id="nav-{size}">
        <SideNavigation label="Notes {size.toUpperCase()}" {size}>
          {#snippet header()}<span class="eds-text-label-m-bold">My notes</span>{/snippet}
          <SideNavigationSection
            legend="Tabs"
            icon={folder}
            collapsible
            action={{ label: 'New tab', icon: plus, onclick: () => added++ }}
          >
            {#each tabs as tab (tab)}
              <SideNavigationItem
                label={tab}
                icon={fileText}
                current={tab === current}
                onclick={() => (current = tab)}
                action={{
                  label: `Close ${tab}`,
                  icon: x,
                  onclick: () => (tabs = tabs.filter((t) => t !== tab))
                }}
              />
            {/each}
          </SideNavigationSection>
          <SideNavigationSection legend="Recents" icon={clock} collapsible bind:open={recentsOpen}>
            <SideNavigationItem label="Garden notes" href="#garden" icon={fileText} />
          </SideNavigationSection>
          <SideNavigationSection legend="Topics" icon={folder}>
            <SideNavigationItem label="Design" href="#design" value={44}>
              {#snippet start()}🎨{/snippet}
            </SideNavigationItem>
            <SideNavigationItem label="Development" href="#development" value={4}>
              {#snippet start()}🧑‍💻{/snippet}
            </SideNavigationItem>
            <SideNavigationItem label="Archived" href="#archived" value={0} disabled />
          </SideNavigationSection>
          {#snippet footer()}
            <Button label="Search" startIcon={search} variant="secondary" tone="neutral" />
          {/snippet}
        </SideNavigation>
      </div>
    {/each}
  </div>
  <p class="eds-text-ui-s-regular secondary" id="state">
    Current: {current}; tabs added: {added}; recents {recentsOpen ? 'open' : 'closed'}
  </p>
</DemoStage>

<style>
  .grid {
    display: flex;
    flex-wrap: wrap;
    gap: var(--space-32);
    margin-top: var(--space-24);
  }
  .frame {
    width: 280px;
    height: 640px;
    border: var(--component-stroke) solid var(--color-border-subtle);
  }
  .secondary {
    margin-top: var(--space-16);
    color: var(--color-text-secondary);
  }
</style>
