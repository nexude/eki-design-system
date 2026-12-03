<script lang="ts">
  // EDS SideNavigation (code SideNavigation plan C1, C2): app navigation for
  // a sidebar. A labelled nav landmark: an optional header, the sections
  // (they scroll and fill the height) and an optional footer pinned to the
  // bottom. On phones, put it in a Drawer (placement start). The look lives
  // in side-navigation.css (D1).
  import '../styles/side-navigation.css';
  import '../styles/scrollbar.css';
  import { scrollbar } from '../scrollbar/scrollbar.js';
  import { setSideNavigation } from './context.js';
  import type { SideNavigationProps } from './types.js';

  // svelte-ignore custom_element_props_identifier
  let {
    label,
    size = 'm',
    header,
    footer,
    children,
    class: className = '',
    ...rest
  }: SideNavigationProps = $props();

  setSideNavigation({
    get size() {
      return size;
    }
  });
</script>

<nav
  {...rest}
  class={['eds-side-nav', className].filter(Boolean).join(' ')}
  data-size={size}
  aria-label={label}
>
  {#if header}<div class="eds-side-nav__header">{@render header()}</div>{/if}
  <div class="eds-side-nav__sections eds-scroll" data-scroll-width="s" use:scrollbar>
    {@render children?.()}
  </div>
  {#if footer}<div class="eds-side-nav__footer">{@render footer()}</div>{/if}
</nav>
