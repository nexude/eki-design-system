<script lang="ts">
  // EDS Icon (code Icon plan): an icon module from '@nexude/eds/icons/<name>'.
  // Size and stroke come from the Size tokens; colour is currentColor (I5).
  import '../styles/icon.css';
  import { innerMarkup, rootAttributes } from './markup.js';
  import type { EdsIcon, IconSize } from './types.js';

  let { icon, size, label }: { icon: EdsIcon; size?: IconSize; label?: string } = $props();

  const attrs = $derived(rootAttributes(icon, { size, label }));
</script>

<svg {...attrs}>
  <!-- eslint-disable-next-line svelte/no-at-html-tags -- generated from EDS Icons, never user input -->
  {@html innerMarkup(icon)}
</svg>
