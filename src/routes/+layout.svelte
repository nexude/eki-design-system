<script lang="ts">
  // The demo site's shell (code SideNavigation plan C9): the SideNavigation
  // beside the page from the Laptop breakpoint (1024 px); below it, a top
  // bar whose menu button opens the same navigation in a Drawer (start),
  // which closes when a page is picked.
  import '$lib/styles/tokens.css';
  import '$lib/styles/fonts.css';
  import { resolve } from '$app/paths';
  import { page } from '$app/state';
  import { afterNavigate } from '$app/navigation';
  import SideNavigation from '$lib/side-navigation/SideNavigation.svelte';
  import SideNavigationSection from '$lib/side-navigation/SideNavigationSection.svelte';
  import SideNavigationItem from '$lib/side-navigation/SideNavigationItem.svelte';
  import IconButton from '$lib/button/IconButton.svelte';
  import Drawer from '$lib/drawer/Drawer.svelte';
  import menu from '$lib/icons/menu-2.js';
  import { demoNav } from './nav';

  let { children } = $props();
  let drawerOpen = $state(false);

  afterNavigate(() => (drawerOpen = false));

  const href = (path: string) => resolve(path as '/');
  const isCurrent = (path: string) => page.url.pathname === href(path);
</script>

<svelte:head><title>EDS demo</title></svelte:head>

{#snippet sections()}
  {#each demoNav as section (section.legend)}
    <SideNavigationSection legend={section.legend}>
      {#each section.pages as p (p.path)}
        <SideNavigationItem label={p.label} href={href(p.path)} current={isCurrent(p.path)} />
      {/each}
    </SideNavigationSection>
  {/each}
{/snippet}

<div class="shell">
  <aside class="sidebar">
    <SideNavigation label="Demo pages">
      {#snippet header()}
        <a class="home eds-text-label-m-bold" href={resolve('/')}>EDS</a>
      {/snippet}
      {@render sections()}
    </SideNavigation>
  </aside>

  <div class="topbar">
    <IconButton
      icon={menu}
      label="Open navigation"
      variant="tertiary"
      tone="neutral"
      tooltip={false}
      onclick={() => (drawerOpen = true)}
    />
    <a class="home eds-text-label-m-bold" href={resolve('/')}>EDS</a>
  </div>

  <main class="page">{@render children()}</main>
</div>

<Drawer
  class="nav-drawer"
  bind:open={drawerOpen}
  title="EDS"
  placement="start"
  closeLabel="Close navigation"
>
  <SideNavigation label="Demo pages">{@render sections()}</SideNavigation>
</Drawer>

<style>
  :global(body) {
    margin: 0;
    background: var(--color-surface-background);
    color: var(--color-text-primary);
    font-family: var(--font-body);
  }
  .home {
    color: var(--color-text-primary);
    text-decoration: none;
  }
  .shell {
    min-height: 100vh;
  }
  .sidebar {
    display: none;
  }
  .topbar {
    position: sticky;
    top: 0;
    z-index: 1;
    display: flex;
    align-items: center;
    gap: var(--space-8);
    padding: var(--space-8);
    border-bottom: var(--component-stroke) solid var(--color-border-subtle);
    background: var(--color-surface-background);
  }
  .page {
    min-width: 0;
  }
  /* The navigation's rows sit flush with the drawer's edges */
  :global(.eds-drawer.nav-drawer) {
    --eds-drawer-width: 288px;
  }
  :global(.nav-drawer .eds-side-nav) {
    height: calc(100% + 2 * var(--space-24));
    margin: calc(-1 * var(--space-24));
    border-inline-end: 0;
  }
  /* Laptop and up: the sidebar beside the page */
  @media (min-width: 1024px) {
    .shell {
      display: grid;
      grid-template-columns: 280px minmax(0, 1fr);
    }
    .sidebar {
      display: block;
      position: sticky;
      top: 0;
      height: 100vh;
    }
    .topbar {
      display: none;
    }
  }
</style>
