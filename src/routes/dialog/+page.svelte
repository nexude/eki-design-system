<script lang="ts">
  // Dialog (code Dialog plan): every width, Alert neutral and danger, a form,
  // long content, a Menu inside, a nested dialog and a toast over a dialog.
  // Also the Playwright target (e2e/dialog.spec.ts): ids and labels are part
  // of that test.
  import Dialog from '$lib/dialog/Dialog.svelte';
  import Button from '$lib/button/Button.svelte';
  import Checkbox from '$lib/checkbox/Checkbox.svelte';
  import Menu from '$lib/menu/Menu.svelte';
  import Toaster from '$lib/notification/Toaster.svelte';
  import { toast } from '$lib/notification/toast.js';
  import chevronDown from '$lib/icons/chevron-down.js';
  import type { DialogCloseReason, DialogWidth } from '$lib/dialog/types';
  import type { MenuEntry } from '$lib/menu/types';
  import DemoStage from '../DemoStage.svelte';

  const widths: DialogWidth[] = ['s', 'm', 'l'];
  let openWidth = $state<DialogWidth | null>(null);
  let discard = $state(false);
  let del = $state(false);
  let rename = $state(false);
  let long = $state(false);
  let withMenu = $state(false);
  let outer = $state(false);
  let inner = $state(false);
  let withToast = $state(false);
  // Two steps: the back button shows on the second
  let steps = $state(false);
  let step = $state(1);
  const openSteps = () => {
    step = 1;
    steps = true;
  };

  let last = $state('nothing yet');
  const closed = (what: string) => (reason: DialogCloseReason) => (last = `${what}: ${reason}`);

  // The rename form: dirty once the name changes
  const original = 'Weekly review';
  let name = $state(original);
  let copyToMe = $state(false);
  let saving = $state(false);
  const openRename = () => {
    name = original;
    rename = true;
  };
  const save = () => {
    saving = true;
    setTimeout(() => {
      saving = false;
      rename = false;
      last = `renamed to ${name}`;
    }, 600);
  };

  let view = $state('List');
  const views: MenuEntry[] = $derived(
    ['List', 'Board', 'Calendar'].map((label) => ({
      label,
      selected: view === label,
      onselect: () => (view = label)
    }))
  );
</script>

<DemoStage title="Dialog">
  {#snippet intro()}
    <p>
      <code
        >&lt;Dialog bind:open title="…" primary={'{…}'} secondary={'{…}'}&gt;body&lt;/Dialog&gt;</code
      >, a native modal <code>&lt;dialog&gt;</code>. Last action:
      <output id="state">{last}</output>.
    </p>
  {/snippet}

  <section id="widths">
    <h2 class="eds-text-label-s-medium">Standard: widths</h2>
    <div class="row">
      {#each widths as width (width)}
        <Button
          label="Open {width.toUpperCase()}"
          variant="secondary"
          tone="neutral"
          onclick={() => (openWidth = width)}
        />
      {/each}
    </div>
    {#each widths as width (width)}
      <Dialog
        id="dialog-{width}"
        open={openWidth === width}
        {width}
        title="Share this page"
        secondary={{ label: 'Cancel' }}
        primary={{ label: 'Share', onclick: () => ((openWidth = null), (last = 'Share')) }}
        onclose={(reason) => ((openWidth = null), closed(`width ${width}`)(reason))}
      >
        <p>Anyone with the link can view the page. You can turn the link off at any time.</p>
      </Dialog>
    {/each}
  </section>

  <section id="alerts">
    <h2 class="eds-text-label-s-medium">Alert</h2>
    <div class="row">
      <Button
        label="Discard changes"
        variant="secondary"
        tone="neutral"
        onclick={() => (discard = true)}
      />
      <Button label="Delete page" variant="secondary" tone="danger" onclick={() => (del = true)} />
    </div>
    <Dialog
      id="discard"
      bind:open={discard}
      type="alert"
      title="Discard unsaved changes?"
      secondary={{ label: 'Keep editing' }}
      primary={{ label: 'Discard', onclick: () => ((discard = false), (last = 'Discard')) }}
      onclose={closed('discard')}
    >
      <p>Your edits since 09:41 will be lost.</p>
    </Dialog>
    <Dialog
      id="delete"
      bind:open={del}
      type="alert"
      tone="danger"
      title="Delete “Weekly review”?"
      secondary={{ label: 'Cancel' }}
      primary={{ label: 'Delete', onclick: () => ((del = false), (last = 'Delete')) }}
      onclose={closed('delete')}
    >
      <p>It moves to Trash for 100 days. You can restore it from Settings › Trash.</p>
    </Dialog>
  </section>

  <section id="cases">
    <h2 class="eds-text-label-s-medium">Form, long content, inside a dialog</h2>
    <div class="row">
      <Button label="Rename a page" variant="secondary" tone="neutral" onclick={openRename} />
      <Button label="Two steps" variant="secondary" tone="neutral" onclick={openSteps} />
      <Button
        label="Long content"
        variant="secondary"
        tone="neutral"
        onclick={() => (long = true)}
      />
      <Button
        label="With a menu"
        variant="secondary"
        tone="neutral"
        onclick={() => (withMenu = true)}
      />
      <Button label="Nested" variant="secondary" tone="neutral" onclick={() => (outer = true)} />
      <Button
        label="With a toast"
        variant="secondary"
        tone="neutral"
        onclick={() => (withToast = true)}
      />
    </div>

    <Dialog
      id="rename"
      bind:open={rename}
      width="m"
      title="Rename page"
      dirty={name !== original}
      onsubmit={save}
      secondary={{ label: 'Cancel' }}
      primary={{ label: 'Rename', disabled: !name.trim(), isLoading: saving }}
      onclose={closed('rename')}
    >
      <label class="field eds-text-ui-s-medium">
        Name
        <!-- svelte-ignore a11y_autofocus -->
        <input class="eds-text-ui-m-regular" bind:value={name} autofocus />
      </label>
      {#snippet footerStart()}
        <Checkbox label="Send a copy to me" bind:checked={copyToMe} />
      {/snippet}
    </Dialog>

    <Dialog
      id="steps"
      bind:open={steps}
      title={step === 1 ? 'New project' : 'Pick a template'}
      onback={step === 2 ? () => (step = 1) : undefined}
      secondary={{ label: 'Cancel' }}
      primary={step === 1
        ? { label: 'Next', onclick: () => (step = 2) }
        : { label: 'Create', onclick: () => ((steps = false), (last = 'Create project')) }}
      onclose={closed('steps')}
    >
      <p>
        {step === 1
          ? 'Step 1 of 2. Next shows the back button.'
          : 'Step 2 of 2. Back returns to step 1 without closing.'}
      </p>
    </Dialog>

    <Dialog
      id="long"
      bind:open={long}
      width="m"
      title="Release notes"
      primary={{ label: 'Got it', onclick: () => (long = false) }}
      onclose={closed('long')}
    >
      {#each Array.from({ length: 30 }, (_, i) => i + 1) as n (n)}
        <p>Paragraph {n}: the body scrolls while the header and the footer stay in place.</p>
      {/each}
    </Dialog>

    <Dialog id="with-menu" bind:open={withMenu} title="Board settings" onclose={closed('menu')}>
      <div class="row">
        <span class="eds-text-ui-m-regular">Default view</span>
        <Menu label="Default view" items={views}>
          {#snippet trigger(props)}
            <Button
              {...props}
              label={view}
              endIcon={chevronDown}
              variant="secondary"
              tone="neutral"
            />
          {/snippet}
        </Menu>
      </div>
    </Dialog>

    <Dialog
      id="outer"
      bind:open={outer}
      width="m"
      title="Project settings"
      secondary={{ label: 'Close' }}
      onclose={closed('outer')}
    >
      <p>A dialog can open another one on top.</p>
      <div>
        <Button
          label="Delete project"
          variant="secondary"
          tone="danger"
          onclick={() => (inner = true)}
        />
      </div>
    </Dialog>
    <Dialog
      id="inner"
      bind:open={inner}
      type="alert"
      tone="danger"
      title="Delete this project?"
      secondary={{ label: 'Cancel' }}
      primary={{
        label: 'Delete',
        onclick: () => ((inner = false), (outer = false), (last = 'Delete project'))
      }}
      onclose={closed('inner')}
    >
      <p>Its 12 pages move to Trash.</p>
    </Dialog>

    <Dialog
      id="with-toast"
      bind:open={withToast}
      title="Export"
      secondary={{ label: 'Close' }}
      primary={{
        label: 'Export',
        onclick: () => toast({ status: 'success', title: 'Exported', text: '214 pages.' })
      }}
      onclose={closed('toast')}
    >
      <p>The toast shows above this dialog.</p>
    </Dialog>
  </section>

  <section id="filler">
    <h2 class="eds-text-label-s-medium">Page content</h2>
    {#each Array.from({ length: 12 }, (_, i) => i + 1) as n (n)}
      <p class="eds-text-body-m-regular">Filler {n}, so the page can scroll behind a dialog.</p>
    {/each}
  </section>

  <Toaster />
</DemoStage>

<style>
  section {
    margin-block-end: var(--space-32);
  }
  .row {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: var(--space-16);
  }
  .field {
    display: flex;
    flex-direction: column;
    gap: var(--space-8);
  }
  .field input {
    box-sizing: border-box;
    height: var(--component-height);
    padding-inline: var(--component-padding-x);
    border: var(--component-stroke) solid var(--color-border-input);
    border-radius: var(--component-radius);
    background: var(--color-surface-raised);
    color: var(--color-text-primary);
  }
</style>
