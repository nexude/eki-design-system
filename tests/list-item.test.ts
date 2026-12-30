// ListItem in the DOM (code ListItem plan L1–L8, C11). Look, heights,
// colours and focus need real CSS: e2e/list-item.spec.ts.
import { render, screen } from '@testing-library/svelte';
import userEvent from '@testing-library/user-event';
import { createRawSnippet } from 'svelte';
import { describe, expect, it, vi } from 'vitest';
import ListItem from '$lib/list-item/ListItem.svelte';
import bell from '$lib/icons/bell.js';
import x from '$lib/icons/x.js';

/** The text aria-describedby points to */
const described = (el: Element) =>
  document.getElementById(el.getAttribute('aria-describedby') ?? '')?.textContent;

const root = (c: HTMLElement) => c.querySelector('.eds-list-item') as HTMLElement;
const target = (c: HTMLElement) => c.querySelector('.eds-list-item__target') as HTMLElement;

describe('ListItem', () => {
  it('truncate: data-truncate, and no native title: the tooltip shows the label when cut off (#59)', () => {
    const { container } = render(ListItem, {
      label: 'A long page name',
      truncate: true,
      href: '#'
    });
    const row = container.querySelector('.eds-list-item')!;
    expect(row.hasAttribute('data-truncate')).toBe(true);
    // The overflow tooltip replaced it (code Tooltip plan C9; tests/tooltip.test.ts)
    expect(row.querySelector('.eds-list-item__label')!.hasAttribute('title')).toBe(false);
    const plain = render(ListItem, { label: 'Wraps', href: '#' }).container;
    expect(plain.querySelector('[data-truncate]')).toBeNull();
    expect(plain.querySelector('.eds-list-item__label')!.hasAttribute('title')).toBe(false);
  });

  it('href → a link, onclick → a button, neither → Static (L3)', () => {
    const link = render(ListItem, { label: 'Inbox', href: '/inbox' });
    expect(target(link.container).tagName).toBe('A');
    expect(screen.getByRole('link', { name: 'Inbox' }).getAttribute('href')).toBe('/inbox');
    link.unmount();

    const button = render(ListItem, { label: 'Sign out', onclick: () => {} });
    expect(target(button.container).tagName).toBe('BUTTON');
    button.unmount();

    const plain = render(ListItem, { label: 'Version' });
    expect(target(plain.container).tagName).toBe('DIV');
    expect(root(plain.container).hasAttribute('data-static')).toBe(true);
  });

  it('M and uppercase by default; labelCase asTyped (L1, L2)', () => {
    const a = render(ListItem, { label: 'Inbox' });
    expect(root(a.container).dataset.size).toBe('m');
    expect(root(a.container).hasAttribute('data-case')).toBe(false);
    a.unmount();
    const b = render(ListItem, { label: 'My page', labelCase: 'asTyped', size: 'l' });
    expect(root(b.container).dataset).toMatchObject({ size: 'l', case: 'as-typed' });
  });

  it('the label carries data-label for the Bold width reserve (L9)', () => {
    const { container } = render(ListItem, { label: 'Inbox' });
    expect(container.querySelector('.eds-list-item__label')!.getAttribute('data-label')).toBe(
      'Inbox'
    );
  });

  it('selected: aria-current page on a link, true on a button (L8)', () => {
    const link = render(ListItem, { label: 'Inbox', href: '/', isSelected: true });
    expect(screen.getByRole('link').getAttribute('aria-current')).toBe('page');
    expect(root(link.container).hasAttribute('data-selected')).toBe(true);
    link.unmount();
    render(ListItem, { label: 'Inbox', onclick: () => {}, isSelected: true });
    expect(screen.getByRole('button').getAttribute('aria-current')).toBe('true');
  });

  it('trailing parts are what is given (L4)', () => {
    const { container } = render(ListItem, {
      label: 'Language',
      value: 'English',
      hasChevron: true,
      onclick: () => {}
    });
    expect(container.querySelector('.eds-list-item__value')!.textContent).toBe('English');
    expect(container.querySelector('.eds-list-item__chevron svg')).toBeTruthy();
    expect(root(container).hasAttribute('data-trailing-text')).toBe(true);
  });

  it('a Tag only on Static rows; an action only on interactive rows (L4)', () => {
    const a = render(ListItem, { label: 'Sync', tag: { label: 'On' }, onclick: () => {} });
    expect(a.container.querySelector('.eds-tag')).toBeNull();
    a.unmount();
    const b = render(ListItem, { label: 'Sync', tag: { label: 'On', status: 'success' } });
    expect(b.container.querySelector('.eds-tag')!.getAttribute('data-status')).toBe('success');
    b.unmount();
    const c = render(ListItem, {
      label: 'Sync',
      action: { icon: x, label: 'Close', onclick: () => {} }
    });
    expect(c.container.querySelector('.eds-list-item__action')).toBeNull();
  });

  it('the action is a sibling of the row target, not inside it (L5)', async () => {
    const onclick = vi.fn();
    const close = vi.fn();
    const { container } = render(ListItem, {
      label: 'Inbox',
      onclick,
      action: { icon: x, label: 'Close tab', onclick: close }
    });
    const action = screen.getByRole('button', { name: 'Close tab' });
    expect(target(container).contains(action)).toBe(false);
    expect(action.parentElement).toBe(root(container));
    expect(action.dataset.size).toBe('s');
    await userEvent.click(action);
    expect(close).toHaveBeenCalledOnce();
    expect(onclick).not.toHaveBeenCalled();
  });

  it('actions sit beside the target on every row, and replace action (#127)', () => {
    const actions = createRawSnippet(() => ({ render: () => '<button>Edit</button>' }));
    for (const props of [{ onclick: () => {} }, { href: '/' }, {}]) {
      const { container, unmount } = render(ListItem, {
        label: 'Inbox',
        actions,
        action: { icon: x, label: 'Close', onclick: () => {} },
        ...props
      });
      const edit = screen.getByRole('button', { name: 'Edit' });
      expect(target(container).contains(edit)).toBe(false);
      expect(edit.parentElement!.parentElement).toBe(root(container));
      expect(screen.queryByRole('button', { name: 'Close' })).toBeNull();
      unmount();
    }
  });

  it('the start snippet replaces the icon (L7)', () => {
    const { container } = render(ListItem, { label: 'Inbox', icon: bell });
    expect(container.querySelector('.eds-list-item__target > svg.eds-icon')).toBeTruthy();
  });

  it('disabled: a link loses its href, a button is disabled, the action too', () => {
    const a = render(ListItem, { label: 'Inbox', href: '/', disabled: true });
    expect(target(a.container).hasAttribute('href')).toBe(false);
    expect(target(a.container).getAttribute('aria-disabled')).toBe('true');
    a.unmount();
    render(ListItem, {
      label: 'Inbox',
      onclick: () => {},
      disabled: true,
      action: { icon: x, label: 'Close', onclick: () => {} }
    });
    expect((screen.getByRole('button', { name: 'Inbox' }) as HTMLButtonElement).disabled).toBe(
      true
    );
    expect((screen.getByRole('button', { name: 'Close' }) as HTMLButtonElement).disabled).toBe(
      true
    );
  });

  it('a switch row: the row is the label, clicking anywhere toggles (C11)', async () => {
    const { container } = render(ListItem, {
      label: 'Notifications',
      description: 'Messages and mentions',
      control: 'switch'
    });
    expect(target(container).tagName).toBe('LABEL');
    const sw = screen.getByRole('switch', { name: 'Notifications' }) as HTMLInputElement;
    expect(described(sw)).toBe('Messages and mentions');
    await userEvent.click(screen.getByText('Notifications'));
    expect(sw.checked).toBe(true);
  });

  it('a radio row selects its inputValue into the group (C11)', async () => {
    render(ListItem, {
      label: 'Suomi',
      control: 'radio',
      name: 'lang',
      inputValue: 'fi',
      group: 'en'
    });
    const radio = screen.getByRole('radio', { name: 'Suomi' }) as HTMLInputElement;
    expect(radio.checked).toBe(false);
    await userEvent.click(screen.getByText('Suomi'));
    expect(radio.checked).toBe(true);
  });

  it('a checkbox row is named by the label only, not the value or description', () => {
    render(ListItem, { label: 'Digest', description: 'Weekly', control: 'checkbox' });
    expect(screen.getByRole('checkbox', { name: 'Digest' })).toBeTruthy();
  });
});
