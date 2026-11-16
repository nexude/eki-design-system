<script lang="ts">
  // EDS Switch (code ListItem plan §7, C2, C3, C6): a setting that applies
  // at once. A native checkbox with role="switch", inside its label (above
  // the track). Space switches it. The look lives in switch.css (D1).
  import SwitchTrack from './SwitchTrack.svelte';
  import type { SwitchProps } from './types.js';

  // svelte-ignore custom_element_props_identifier
  let {
    label,
    hasLabel = true,
    checked = $bindable(false),
    size = 'm',
    disabled = false,
    class: className = '',
    ...rest
  }: SwitchProps = $props();
</script>

<label class={['eds-switch', className].filter(Boolean).join(' ')} data-size={size}>
  <span class="eds-switch__label" data-hidden={hasLabel ? undefined : ''}>{label}</span>
  <SwitchTrack {...rest} bind:checked {disabled} />
</label>
