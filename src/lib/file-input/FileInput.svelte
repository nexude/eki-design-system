<script lang="ts">
  // EDS FileInput (code inputs plan C19): a visually hidden file input named
  // by the label, opened by a "Choose file" button (Secondary Brand) or a
  // dashed dropzone that also takes dropped files. The app does the
  // uploading and passes `items` back; each is a row with its status and
  // Remove / Cancel / Retry. A polite live region reports what was picked.
  // The look lives in field.css and file-input.css (D1).
  import '../styles/icon.css';
  import '../styles/file-input.css';
  import Field from '../field/Field.svelte';
  import Button from '../button/Button.svelte';
  import IconButton from '../button/IconButton.svelte';
  import Icon from '../icon/Icon.svelte';
  import uploadIcon from '../icons/upload.js';
  import fileIcon from '../icons/file-text.js';
  import loader from '../icons/loader-2.js';
  import errorIcon from '../icons/alert-octagon.js';
  import refresh from '../icons/refresh.js';
  import trash from '../icons/trash.js';
  import x from '../icons/x.js';
  import { formatBytes } from './bytes.js';
  import { pageLocale } from '../field/number.js';
  import type { FileInputProps } from './types.js';
  import { onDestroy } from 'svelte';
  import { TooltipController } from '../tooltip/controller.svelte.js';
  import TooltipBubble from '../tooltip/TooltipBubble.svelte';

  // svelte-ignore custom_element_props_identifier
  let {
    label,
    hasLabel = true,
    required = false,
    description,
    error,
    success,
    size = 'm',
    disabled = false,
    class: className,
    style,
    type = 'button',
    multiple = false,
    onfiles,
    items = [],
    onremove,
    oncancel,
    onretry,
    chooseLabel,
    emptyText = 'No file chosen',
    prompt = 'Drag files here or',
    browseLabel = 'browse',
    dropLabel = 'Drop to upload',
    ...rest
  }: FileInputProps = $props();

  const id = $props.id();
  let input = $state<HTMLInputElement>();
  let over = $state(false);
  let picked = $state<string[]>([]);
  let announcement = $state('');

  const selection = $derived(
    picked.length === 0 ? emptyText : picked.length === 1 ? picked[0] : `${picked.length} files`
  );

  function take(files: File[]) {
    if (!files.length) return;
    picked = files.map((f) => f.name);
    announcement = files.length === 1 ? `${files[0].name} chosen` : `${files.length} files chosen`;
    onfiles?.(files);
  }

  function onchange(event: Event & { currentTarget: HTMLInputElement }) {
    take([...(event.currentTarget.files ?? [])]);
    // The same file can be picked again after a remove
    event.currentTarget.value = '';
  }

  function ondragover(event: DragEvent) {
    if (disabled) return;
    event.preventDefault();
    over = true;
  }
  function ondrop(event: DragEvent) {
    if (disabled) return;
    event.preventDefault();
    over = false;
    const files = [...(event.dataTransfer?.files ?? [])];
    take(multiple ? files : files.slice(0, 1));
  }

  const statusText = (item: {
    status?: string;
    progress?: number;
    size?: number;
    error?: string;
  }) =>
    item.status === 'uploading'
      ? `Uploading… ${item.progress ?? 0}%`
      : item.status === 'error'
        ? (item.error ?? 'Upload failed')
        : item.size != null
          ? formatBytes(item.size, pageLocale())
          : '';

  // A cut-off file name shows in full in a tooltip, on hovering the row or
  // focusing its buttons (code Tooltip plan C9, Q4)
  const nameOf = (a: HTMLElement) => a.querySelector('.eds-file__name');
  const tip = new TooltipController(`${id}-tip`, {
    text: (a) => (a ? (nameOf(a)?.textContent ?? '') : ''),
    overflow: () => true,
    measure: nameOf
  });
  onDestroy(() => tip.destroy());
</script>

<Field
  {id}
  {label}
  {hasLabel}
  {required}
  {description}
  {error}
  {success}
  {size}
  {disabled}
  class={className}
  {style}
>
  {#snippet children(ids)}
    <input
      {...rest}
      bind:this={input}
      class="eds-file__native"
      id={ids.id}
      type="file"
      {multiple}
      {disabled}
      {required}
      aria-invalid={ids.invalid ? 'true' : undefined}
      aria-describedby={ids.describedby}
      {onchange}
    />
    {#if type === 'button'}
      <div class="eds-file__row">
        <Button
          label={chooseLabel ?? (multiple ? 'Choose files' : 'Choose file')}
          variant="secondary"
          tone="brand"
          {size}
          {disabled}
          aria-describedby="{ids.id}-selection {ids.describedby ?? ''}"
          onclick={() => input?.click()}
        />
        <span class="eds-file__selection" id="{ids.id}-selection">{selection}</span>
      </div>
    {:else}
      <button
        type="button"
        class="eds-file__dropzone"
        data-over={over ? '' : undefined}
        {disabled}
        aria-labelledby="{ids.labelId} {ids.id}-prompt"
        aria-describedby={ids.describedby}
        onclick={() => input?.click()}
        {ondragover}
        ondragenter={ondragover}
        ondragleave={() => (over = false)}
        {ondrop}
      >
        <Icon icon={uploadIcon} />
        {#if over}
          <span class="eds-file__drop">{dropLabel}</span>
        {:else}
          <span class="eds-file__prompt" id="{ids.id}-prompt"
            >{prompt} <span class="eds-file__browse">{browseLabel}</span></span
          >
        {/if}
      </button>
    {/if}
    <span class="eds-file__hidden" role="status">{announcement}</span>
    {#if items.length}
      <ul class="eds-file__list" aria-label="{label}: files">
        {#each items as item (item.id ?? item.name)}
          {@const status = item.status ?? 'uploaded'}
          <li class="eds-file__item" data-status={status} {...tip.containerProps}>
            <span class="eds-file__icon"
              ><Icon
                icon={status === 'uploading' ? loader : status === 'error' ? errorIcon : fileIcon}
              /></span
            >
            <span class="eds-file__text">
              <span class="eds-file__name">{item.name}</span>
              <span class="eds-file__status">{statusText(item)}</span>
            </span>
            <span class="eds-file__actions">
              {#if status === 'uploading' && oncancel}
                <IconButton
                  icon={x}
                  label="Cancel {item.name}"
                  variant="tertiary"
                  tone="neutral"
                  {size}
                  onclick={() => oncancel(item)}
                />
              {/if}
              {#if status === 'error' && onretry}
                <IconButton
                  icon={refresh}
                  label="Retry {item.name}"
                  variant="tertiary"
                  tone="neutral"
                  {size}
                  onclick={() => onretry(item)}
                />
              {/if}
              {#if status !== 'uploading' && onremove}
                <IconButton
                  icon={trash}
                  label="Remove {item.name}"
                  variant="tertiary"
                  tone="neutral"
                  {size}
                  {disabled}
                  onclick={() => onremove(item)}
                />
              {/if}
            </span>
          </li>
        {/each}
      </ul>
      {#if tip.mounted}<TooltipBubble {tip} />{/if}
    {/if}
  {/snippet}
</Field>
