<script lang="ts">
  // A SideNavigation with a static and a collapsible section, link, button,
  // current, disabled and action rows, for tests/side-navigation.test.ts
  import SideNavigation from '../src/lib/side-navigation/SideNavigation.svelte';
  import SideNavigationSection from '../src/lib/side-navigation/SideNavigationSection.svelte';
  import SideNavigationItem from '../src/lib/side-navigation/SideNavigationItem.svelte';
  import type { SideNavigationSize } from '../src/lib/side-navigation/types.js';
  import plus from '../src/lib/icons/plus.js';
  import x from '../src/lib/icons/x.js';

  let {
    size = 'm',
    open = $bindable(true),
    onrow = () => {},
    onaction = () => {},
    onadd = () => {},
    oncontext = () => {},
    onkey = () => {}
  }: {
    size?: SideNavigationSize;
    open?: boolean;
    onrow?: () => void;
    onaction?: () => void;
    onadd?: () => void;
    oncontext?: (event: MouseEvent) => void;
    onkey?: (event: KeyboardEvent) => void;
  } = $props();
</script>

<output data-testid="open">{open ? 'open' : 'closed'}</output>
<SideNavigation label="Components" {size}>
  {#snippet header()}<span>EDS</span>{/snippet}
  <SideNavigationSection legend="Overlays">
    <SideNavigationItem label="Dialog" href="/dialog" current />
    <SideNavigationItem
      label="Drawer"
      href="/drawer"
      oncontextmenu={oncontext}
      data-page-id="drawer"
      class="app-row"
    />
    <SideNavigationItem label="Locked" href="/locked" disabled />
  </SideNavigationSection>
  <SideNavigationSection
    legend="Tabs"
    collapsible
    bind:open
    action={{ label: 'New tab', icon: plus, onclick: onadd }}
  >
    <SideNavigationItem
      label="Weekly review"
      onclick={onrow}
      onkeydown={onkey}
      value={3}
      action={{ label: 'Close Weekly review', icon: x, onclick: onaction }}
    />
  </SideNavigationSection>
  {#snippet footer()}<button type="button">Search</button>{/snippet}
</SideNavigation>
