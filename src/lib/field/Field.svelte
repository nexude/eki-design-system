<script lang="ts">
  // Private: the field anatomy around every input (Conventions §6, code
  // inputs plan C1–C6). Label (+ *) › the control › Message › Description,
  // with the ids wired. The control comes in as a snippet that gets the ids.
  // `group` makes it a fieldset with a legend (SelectionGroup).
  import '../styles/field.css';
  import { onMount, type Snippet } from 'svelte';
  import Notification from '../notification/Notification.svelte';
  import { trackModality } from './modality.js';
  import type { FieldIds, FieldProps, FieldSize } from './types.js';

  let {
    id,
    label,
    hasLabel = true,
    required = false,
    description,
    error,
    success,
    size = 'm',
    disabled = false,
    group = false,
    groupRole,
    labelFor = true,
    labelSuffix,
    class: className = '',
    style,
    children,
    footer
  }: Omit<FieldProps, 'style' | 'size'> & {
    id: string;
    style?: string;
    /** RatingInput also has S */
    size?: FieldSize | 's';
    /** A fieldset and legend instead of a div and label */
    group?: boolean;
    /** 'radiogroup' for radios: then the group itself carries required and invalid */
    groupRole?: 'radiogroup';
    /** Off: the label isn't tied with `for` (a button control uses aria-labelledby) */
    labelFor?: boolean;
    /** Read with the label but not shown, e.g. a unit: " (€)" */
    labelSuffix?: string;
    children: Snippet<[FieldIds]>;
    /** Extra text next to the description (TextArea's counter); give it `${id}-footer` */
    footer?: Snippet;
  } = $props();

  onMount(trackModality);

  const labelId = $derived(`${id}-label`);
  const messageId = $derived(`${id}-message`);
  const descriptionId = $derived(`${id}-description`);
  const invalid = $derived(Boolean(error));
  const describedby = $derived(
    [
      error || success ? messageId : '',
      description ? descriptionId : '',
      footer ? `${id}-footer` : ''
    ]
      .filter(Boolean)
      .join(' ') || undefined
  );
  const ids = $derived({ id, labelId, describedby, invalid });
</script>

{#snippet labelText()}
  {label}{#if labelSuffix}<span class="eds-field__hidden">{labelSuffix}</span
    >{/if}{#if required}<span class="eds-field__required" aria-hidden="true">*</span>{/if}
{/snippet}

{#snippet rest()}
  {#if error}
    <Notification class="eds-field__message" id={messageId} status="danger" size="m" text={error} />
  {:else if success}
    <Notification
      class="eds-field__message"
      id={messageId}
      status="success"
      size="m"
      text={success}
    />
  {/if}
  {#if description || footer}
    <div class="eds-field__footer">
      {#if description}<p class="eds-field__description" id={descriptionId}>{description}</p>{/if}
      {@render footer?.()}
    </div>
  {/if}
{/snippet}

{#if group}
  <fieldset
    class={['eds-field', className].filter(Boolean).join(' ')}
    data-size={size}
    data-invalid={invalid ? '' : undefined}
    {style}
    {disabled}
    role={groupRole}
    aria-invalid={groupRole && invalid ? 'true' : undefined}
    aria-required={groupRole && required ? 'true' : undefined}
    aria-describedby={describedby}
  >
    <legend class="eds-field__label" id={labelId} data-hidden={hasLabel ? undefined : ''}>
      {@render labelText()}
    </legend>
    {@render children(ids)}
    {@render rest()}
  </fieldset>
{:else}
  <div
    class={['eds-field', className].filter(Boolean).join(' ')}
    data-size={size}
    data-invalid={invalid ? '' : undefined}
    data-disabled={disabled ? '' : undefined}
    {style}
  >
    <label
      class="eds-field__label"
      id={labelId}
      for={labelFor ? id : undefined}
      data-hidden={hasLabel ? undefined : ''}
    >
      {@render labelText()}
    </label>
    {@render children(ids)}
    {@render rest()}
  </div>
{/if}
