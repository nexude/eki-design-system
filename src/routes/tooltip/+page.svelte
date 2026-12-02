<script lang="ts">
  // Tooltip (code Tooltip plan): label tooltips on icon-only controls, the
  // four placements, a flip at the edge, truncation, and the Toggletip.
  // Also the Playwright target (e2e/tooltip.spec.ts): ids are part of that
  // test.
  import Tooltip from '$lib/tooltip/Tooltip.svelte';
  import Toggletip from '$lib/tooltip/Toggletip.svelte';
  import Button from '$lib/button/Button.svelte';
  import IconButton from '$lib/button/IconButton.svelte';
  import IconTag from '$lib/tag/IconTag.svelte';
  import ListItem from '$lib/list-item/ListItem.svelte';
  import type { TooltipPlacement } from '$lib/tooltip/types';
  import archive from '$lib/icons/archive.js';
  import copy from '$lib/icons/copy.js';
  import trash from '$lib/icons/trash.js';
  import star from '$lib/icons/star.js';
  import fileText from '$lib/icons/file-text.js';
  import DemoStage from '../DemoStage.svelte';

  const placements: TooltipPlacement[] = ['top', 'bottom', 'start', 'end'];
  const long = 'A page with a very long name that does not fit in the narrow column';
</script>

<DemoStage title="Tooltip">
  {#snippet intro()}
    <p>
      <code
        >&lt;Tooltip text="…"&gt;{'{#snippet trigger(props)}'}&lt;Button {'{...props}'} /&gt;…&lt;/Tooltip&gt;</code
      >. Hover for half a second, or tab to a control. IconButtons show their label; truncated
      labels show in full only when cut off; a Toggletip opens on click.
    </p>
  {/snippet}

  <section id="labels">
    <h2 class="eds-text-label-s-medium">Icon-only controls show their label</h2>
    <div class="row">
      <IconButton icon={copy} label="Copy link" variant="tertiary" tone="neutral" />
      <IconButton icon={archive} label="Archive" variant="secondary" tone="neutral" />
      <IconButton icon={trash} label="Delete" variant="primary" tone="danger" />
      <IconTag icon={star} label="Favourites" variant="selectable" size="m" />
      <IconButton
        icon={copy}
        label="No tooltip"
        tooltip={false}
        variant="tertiary"
        tone="neutral"
      />
    </div>
  </section>

  <section id="placements">
    <h2 class="eds-text-label-s-medium">Placement</h2>
    <div class="row spread">
      {#each placements as placement (placement)}
        <Tooltip text="Tooltip on the {placement}" {placement}>
          {#snippet trigger(props)}
            <Button
              {...props}
              id="place-{placement}"
              label={placement}
              variant="secondary"
              tone="neutral"
            />
          {/snippet}
        </Tooltip>
      {/each}
    </div>
  </section>

  <section id="flip">
    <h2 class="eds-text-label-s-medium">At the edge it flips</h2>
    <div class="edge">
      <Tooltip text="Asked for the start side, shown at the end" placement="start">
        {#snippet trigger(props)}
          <Button {...props} id="flip-start" label="Start" variant="secondary" tone="neutral" />
        {/snippet}
      </Tooltip>
    </div>
  </section>

  <section id="long">
    <h2 class="eds-text-label-s-medium">Long text wraps at 320 px</h2>
    <Tooltip
      text="A longer hint wraps at the max width. Keep tooltips to a sentence; anything longer belongs on the page."
    >
      {#snippet trigger(props)}
        <Button {...props} id="long-trigger" label="Long hint" variant="secondary" tone="neutral" />
      {/snippet}
    </Tooltip>
  </section>

  <section id="truncation">
    <h2 class="eds-text-label-s-medium">Truncated labels</h2>
    <ul class="narrow">
      <li>
        <ListItem id="cut" label={long} icon={fileText} href="#cut" truncate labelCase="asTyped" />
      </li>
      <li>
        <ListItem
          id="fits"
          label="Short name"
          icon={fileText}
          href="#fits"
          truncate
          labelCase="asTyped"
        />
      </li>
    </ul>
  </section>

  <section id="toggletip">
    <h2 class="eds-text-label-s-medium">
      Toggletip <Toggletip
        label="About statuses"
        text="Statuses order the columns of the project board."
        size="s"
      />
    </h2>
  </section>
</DemoStage>

<style>
  section {
    margin-top: var(--space-48);
  }
  h2 {
    display: flex;
    align-items: center;
    gap: var(--space-8);
    margin: 0 0 var(--space-16);
  }
  .row {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: var(--space-16);
  }
  .spread {
    gap: var(--space-96);
    padding: var(--space-48) var(--space-96);
  }
  .edge {
    margin-inline-start: calc(-1 * var(--space-24));
  }
  .narrow {
    width: 240px;
    margin: 0;
    padding: 0;
    list-style: none;
  }
</style>
