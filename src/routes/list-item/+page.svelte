<script lang="ts">
  // ListItem (code ListItem plan): every trailing part, state, tone, size,
  // the label case, the action and the control rows. Also the Playwright
  // target (e2e/list-item.spec.ts): ids are part of that test.
  import ListItem from '$lib/list-item/ListItem.svelte';
  import type { ListItemSize } from '$lib/list-item/types';
  import bell from '$lib/icons/bell.js';
  import inbox from '$lib/icons/inbox.js';
  import language from '$lib/icons/language.js';
  import moon from '$lib/icons/moon.js';
  import settings from '$lib/icons/settings.js';
  import trash from '$lib/icons/trash.js';
  import x from '$lib/icons/x.js';
  import DemoStage from '../DemoStage.svelte';

  const sizes: ListItemSize[] = ['m', 'l'];
  let notifications = $state(true);
  let digest = $state(false);
  let lang = $state('en');
  let tabs = $state(['Inbox', 'My videography style', 'Table / miter saw workbench']);
  let current = $state('My videography style');
  let clicks = $state(0);
  const noop = () => {};
</script>

<DemoStage title="ListItem">
  {#snippet intro()}
    <p>
      <code
        >&lt;ListItem label="Notifications" icon={'{bell}'} href="/settings" hasChevron /&gt;</code
      >. Rows set their own size (M by default), so the Size switch above doesn't change them.
    </p>
  {/snippet}

  {#each sizes as size (size)}
    <section id="size-{size}">
      <h2 class="eds-text-label-s-medium">Size {size.toUpperCase()}</h2>
      <div class="list">
        <ListItem {size} label="None" icon={bell} onclick={noop} />
        <ListItem {size} label="Chevron" icon={settings} href="#chevron" hasChevron />
        <ListItem {size} label="Value" icon={language} value="English" hasChevron onclick={noop} />
        <ListItem {size} label="Value, no chevron" icon={inbox} value="12" onclick={noop} />
        <ListItem {size} label="Selected" icon={bell} href="#selected" hasChevron isSelected />
        <ListItem {size} label="Danger" icon={trash} tone="danger" onclick={noop} />
        <ListItem {size} label="Disabled" icon={bell} onclick={noop} hasChevron disabled />
        <ListItem {size} label="Static" icon={bell} />
        <ListItem {size} label="Static value" icon={language} value="English" />
        <ListItem
          {size}
          label="Static tag"
          icon={bell}
          tag={{ label: 'Connected', status: 'success' }}
        />
        <ListItem
          {size}
          label="Description"
          description="Messages and mentions, and everything else that needs your attention today"
          icon={bell}
          onclick={noop}
          hasDivider
        />
        <ListItem
          {size}
          label="Action"
          labelCase="asTyped"
          icon={inbox}
          href="#action"
          action={{ icon: x, label: 'Close Action', onclick: noop }}
        />
        <ListItem {size} label="Switch" icon={moon} control="switch" checked />
        <ListItem {size} label="Checkbox" icon={bell} control="checkbox" />
        <ListItem
          {size}
          label="Radio"
          icon={language}
          control="radio"
          name="radio-{size}"
          inputValue="a"
          group="a"
        />
      </div>
    </section>
  {/each}

  <section>
    <h2 class="eds-text-label-s-medium">truncate: one line with an ellipsis</h2>
    <div class="list narrow" id="truncate">
      <ListItem
        label="A page with a long name that doesn't fit the sidebar"
        labelCase="asTyped"
        href="#long"
        truncate
      >
        {#snippet start()}<span aria-hidden="true">📄</span>{/snippet}
      </ListItem>
      <ListItem label="Weekly groceries" labelCase="asTyped" href="#inbox" isSelected truncate>
        {#snippet start()}<span aria-hidden="true">📥</span>{/snippet}
      </ListItem>
      <ListItem
        label="A page with a long name that wraps without truncate"
        labelCase="asTyped"
        href="#wrap"
      />
    </div>
  </section>

  <section>
    <h2 class="eds-text-label-s-medium">Behaviour</h2>
    <div class="list" id="tabs">
      {#each tabs as tab (tab)}
        <ListItem
          label={tab}
          labelCase="asTyped"
          href="#{tab}"
          isSelected={tab === current}
          onclick={() => (current = tab)}
          action={{
            icon: x,
            label: `Close ${tab}`,
            onclick: () => (tabs = tabs.filter((t) => t !== tab))
          }}
        >
          {#snippet start()}<span aria-hidden="true">📄</span>{/snippet}
        </ListItem>
      {/each}
    </div>
    <div class="list" id="settings">
      <ListItem
        id="notifications"
        label="Notifications"
        control="switch"
        bind:checked={notifications}
      />
      <ListItem
        id="digest"
        label="Weekly digest"
        description="Every Monday"
        control="checkbox"
        bind:checked={digest}
      />
      {#each [['en', 'English'], ['fi', 'Suomi']] as [code, name] (code)}
        <ListItem
          label={name}
          labelCase="asTyped"
          control="radio"
          name="lang"
          inputValue={code}
          bind:group={lang}
        />
      {/each}
      <ListItem id="counter" label="Count clicks" onclick={() => clicks++} value={String(clicks)} />
    </div>
    <p class="eds-text-ui-s-regular secondary" id="settings-value">
      Notifications {notifications ? 'on' : 'off'}, digest {digest ? 'on' : 'off'}, language {lang}
    </p>
    <div class="list">
      <div id="plain" class="eds-list-item" data-size="m">
        <div class="eds-list-item__target">
          <span class="eds-list-item__text">
            <span class="eds-list-item__label" data-label="Plain markup">Plain markup</span>
          </span>
        </div>
      </div>
    </div>
  </section>
</DemoStage>

<style>
  section {
    margin-top: var(--space-32);
  }
  .list {
    display: flex;
    flex-direction: column;
    max-width: 400px;
    margin-top: var(--space-16);
    background: var(--color-surface-raised);
  }
  /* Sidebar-narrow, so the long labels overflow */
  .narrow {
    max-width: 240px;
  }
  .secondary {
    color: var(--color-text-secondary);
  }
</style>
