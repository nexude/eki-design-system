<script lang="ts">
  import { resolve } from '$app/paths';
</script>

<main>
  <h1 class="eds-text-heading-l">Eki Design System</h1>
  <p class="eds-text-body-m-regular">
    The demo of <code>@nexude/eds</code>, the Svelte components and tokens of the Eki Design System.
    How things look lives in Figma, the rules in
    <a href="https://github.com/nexude/eki-design-system/blob/main/docs/conventions.md"
      ><code>docs/conventions.md</code></a
    >; these pages show how the code behaves.
  </p>
  <ul class="eds-text-ui-m-medium">
    <li><a href={resolve('/tokens')}>Tokens</a>: every variable, mode, text style and shadow</li>
    <li><a href={resolve('/icons')}>Icons</a>: every icon, searchable</li>
    <li><a href={resolve('/icons/demo')}>Icon</a>: the component's cases</li>
    <li><a href={resolve('/button')}>Button and IconButton</a>: every variant, tone and state</li>
    <li>
      <a href={resolve('/tag')}>Tag, IconTag and Choice</a>: every variant, status, size and state
    </li>
    <li>
      <a href={resolve('/checkbox')}>Checkbox and RadioButton</a>: every size, format and state
    </li>
    <li><a href={resolve('/switch')}>Switch</a>: both sizes and every state</li>
    <li>
      <a href={resolve('/list-item')}>ListItem</a>: every trailing part, state, tone and control row
    </li>
    <li><a href={resolve('/card')}>Card</a>: every surface, interaction, layout and size</li>
    <li><a href={resolve('/panel')}>Panel</a>: both surfaces, Link and Accordion, both sizes</li>
    <li>
      <a href={resolve('/accordion')}>Accordion</a>: Flush and Contained, both sizes, single and
      multiple
    </li>
    <li>
      <a href={resolve('/tooltip')}>Tooltip</a>: labels, placements, truncation and the Toggletip
    </li>
    <li>
      <a href={resolve('/menu')}>Menu</a>: actions, single and multi select, submenu, context menu,
      states
    </li>
    <li>
      <a href={resolve('/notification')}>Notification</a>: inline, banner and toast, every status
      and size
    </li>
    <li>
      <a href={resolve('/dialog')}>Dialog</a>: widths, Alert, a form, long content, nested, a toast
      on top
    </li>
    <li>
      <a href={resolve('/drawer')}>Drawer</a>: end, start, bottom sheet (drag it down), a form, a
      288 nav drawer
    </li>
    <li>
      <a href={resolve('/command-palette')}>CommandPalette</a>: ⌘K / Ctrl K, groups, async search,
      Loading / Empty / Error
    </li>
    <li>
      <a href={resolve('/scrollbar')}>Scrollbar</a>: vertical, horizontal, both; hover and focus
      show the thumb
    </li>
    <li>
      <a href={resolve('/inputs')}>Inputs</a>: every field input side by side at M and L, in each
      state
    </li>
    <li>
      <a href={resolve('/select')}>Select</a>: single, multiple with tags, a long list, in a dialog;
      PhoneInput
    </li>
    <li>
      <a href={resolve('/date')}>Date</a>: DateInput (typing and the calendar popover) and an inline
      Calendar
    </li>
    <li>
      <a href={resolve('/file-input')}>FileInput</a>: the button and the dropzone, and a fake upload
    </li>
    <li>
      <a href={resolve('/table')}>Table</a>: sizes, sorting, row links, selection, column rules,
      states
    </li>
  </ul>
</main>

<style>
  main {
    max-width: 720px;
    padding: var(--layout-padding-vertical-l) var(--layout-padding-horizontal-l);
  }
  a {
    color: var(--color-text-brand);
  }
</style>
