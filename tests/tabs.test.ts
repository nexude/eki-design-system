// Tabs in the DOM (code Tabs and Pagination plan A1–A6). Look, heights,
// overflow and the indicator need real CSS: e2e/tabs.spec.ts.
import { render, screen } from '@testing-library/svelte';
import userEvent from '@testing-library/user-event';
import { createRawSnippet } from 'svelte';
import { describe, expect, it, vi } from 'vitest';
import Tabs from '$lib/tabs/Tabs.svelte';
import home from '$lib/icons/home.js';

const items = [
  { id: 'overview', label: 'Overview', icon: home },
  { id: 'activity', label: 'Activity', count: 12 },
  { id: 'members', label: 'Members', disabled: true },
  { id: 'files', label: 'Files' }
];

describe('Tabs', () => {
  it('a named tablist; the first enabled tab is selected and the only Tab stop', () => {
    const { container } = render(Tabs, { label: 'Views', items });
    expect(screen.getByRole('tablist', { name: 'Views' })).toBeTruthy();
    const tabs = screen.getAllByRole('tab');
    expect(tabs.map((t) => t.getAttribute('aria-selected'))).toEqual([
      'true',
      'false',
      'false',
      'false'
    ]);
    expect(tabs.map((t) => t.tabIndex)).toEqual([0, -1, -1, -1]);
    const root = container.querySelector('.eds-tabs') as HTMLElement;
    expect(root.dataset).toMatchObject({ size: 'm', width: 'hug', surface: 'background' });
    expect(root.hasAttribute('data-divider')).toBe(true);
  });

  it('a tab: icon, the label with its Bold copy, a count Tag; disabled is disabled', () => {
    render(Tabs, { label: 'Views', items });
    const [overview, activity, members] = screen.getAllByRole('tab');
    expect(overview.querySelector('.eds-icon')).toBeTruthy();
    expect((overview.querySelector('.eds-tab__label') as HTMLElement).dataset.label).toBe(
      'Overview'
    );
    expect(activity.querySelector('.eds-tag')!.textContent!.trim()).toBe('12');
    expect((members as HTMLButtonElement).disabled).toBe(true);
  });

  it('click selects; arrows, Home and End move focus and selection, skipping disabled', async () => {
    const onchange = vi.fn();
    render(Tabs, { label: 'Views', items, onchange });
    const tabs = screen.getAllByRole('tab');
    await userEvent.click(tabs[1]);
    expect(tabs[1].getAttribute('aria-selected')).toBe('true');
    expect(onchange).toHaveBeenLastCalledWith('activity');
    await userEvent.keyboard('{ArrowRight}');
    expect(document.activeElement).toBe(tabs[3]);
    expect(tabs[3].getAttribute('aria-selected')).toBe('true');
    await userEvent.keyboard('{ArrowRight}');
    expect(document.activeElement).toBe(tabs[0]);
    await userEvent.keyboard('{End}');
    expect(document.activeElement).toBe(tabs[3]);
    await userEvent.keyboard('{Home}');
    expect(document.activeElement).toBe(tabs[0]);
    expect(onchange).toHaveBeenLastCalledWith('overview');
  });

  it('panel: one tabpanel labelled by the selected tab, which controls it', async () => {
    render(Tabs, {
      label: 'Views',
      items,
      value: 'activity',
      panel: createRawSnippet((id: () => string) => ({ render: () => `<p>Panel ${id()}</p>` }))
    });
    const panel = screen.getByRole('tabpanel');
    const tab = screen.getByRole('tab', { name: /Activity/ });
    expect(panel.getAttribute('aria-labelledby')).toBe(tab.id);
    expect(tab.getAttribute('aria-controls')).toBe(panel.id);
    expect(panel.textContent).toBe('Panel activity');
  });

  it('controls: aria-controls points at the app’s own panel', () => {
    render(Tabs, { label: 'Views', items: [{ id: 'a', label: 'A', controls: 'my-panel' }] });
    expect(screen.getByRole('tab').getAttribute('aria-controls')).toBe('my-panel');
  });

  it('hrefs: a nav of links, the current one aria-current="page", no tablist', () => {
    render(Tabs, {
      label: 'Filter',
      value: 'open',
      items: [
        { id: 'all', label: 'All', href: '/all' },
        { id: 'open', label: 'Open', href: '/open' }
      ]
    });
    expect(screen.queryByRole('tablist')).toBeNull();
    expect(screen.getByRole('navigation', { name: 'Filter' })).toBeTruthy();
    expect(screen.getByRole('link', { name: 'Open' }).getAttribute('aria-current')).toBe('page');
    expect(screen.getByRole('link', { name: 'All' }).hasAttribute('aria-current')).toBe(false);
  });

  it('size, width, divider and surface set data attributes', () => {
    const { container } = render(Tabs, {
      label: 'Views',
      items,
      size: 'l',
      width: 'fill',
      divider: false,
      surface: 'raised'
    });
    const root = container.querySelector('.eds-tabs') as HTMLElement;
    expect(root.dataset).toMatchObject({ size: 'l', width: 'fill', surface: 'raised' });
    expect(root.hasAttribute('data-divider')).toBe(false);
  });
});
