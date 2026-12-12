// Card and Panel in the DOM (code Card and Panel plan C2–C14). Look,
// heights, colours, hover and focus need real CSS: e2e/card.spec.ts and
// e2e/panel.spec.ts.
import { render, screen } from '@testing-library/svelte';
import userEvent from '@testing-library/user-event';
import { createRawSnippet } from 'svelte';
import { describe, expect, it, vi } from 'vitest';
import Card from '$lib/card/Card.svelte';
import Panel from '$lib/panel/Panel.svelte';
import bell from '$lib/icons/bell.js';
import externalLink from '$lib/icons/external-link.js';

const html = (markup: string) => createRawSnippet(() => ({ render: () => markup }));
const root = (c: HTMLElement, cls = 'eds-card') => c.querySelector(`.${cls}`) as HTMLElement;
const described = (el: Element) =>
  document.getElementById(el.getAttribute('aria-describedby') ?? '')?.textContent;

describe('Card', () => {
  it('Static by default: an h3 title, M, Raised, Vertical (C2, C3)', () => {
    const { container } = render(Card, { title: 'Project Aurora', description: 'Updated' });
    expect(screen.getByRole('heading', { level: 3, name: 'Project Aurora' })).toBeTruthy();
    expect(root(container).dataset).toMatchObject({
      size: 'm',
      surface: 'raised',
      layout: 'vertical',
      interaction: 'static'
    });
    expect(screen.queryByRole('link')).toBeNull();
    expect(screen.queryByRole('button')).toBeNull();
  });

  it('headingLevel sets the heading (C3)', () => {
    render(Card, { title: 'Aurora', headingLevel: 2 });
    expect(screen.getByRole('heading', { level: 2 })).toBeTruthy();
  });

  it('href: the title is the one link, described by the description, with an arrow (C5)', () => {
    const { container } = render(Card, { title: 'Guides', description: 'Read', href: '/g' });
    const link = screen.getByRole('link', { name: 'Guides' });
    expect(link.getAttribute('href')).toBe('/g');
    expect(link.closest('h3')).toBeTruthy();
    expect(described(link)).toBe('Read');
    expect(root(container).dataset.interaction).toBe('clickable');
    expect(container.querySelector('.eds-card__arrow svg')).toBeTruthy();
  });

  it('hasArrow={false} drops the arrow; arrowIcon swaps it (#76)', () => {
    const off = render(Card, { title: 'Board', href: '/b', hasArrow: false });
    expect(off.container.querySelector('.eds-card__arrow')).toBeNull();
    expect(root(off.container).dataset.interaction).toBe('clickable');
    off.unmount();
    const { container } = render(Card, { title: 'Docs', href: '/d', arrowIcon: externalLink });
    const svg = container.querySelector('.eds-card__arrow svg')!;
    expect(svg.innerHTML).toContain('M10 14L20 4');
  });

  it('isExternal: a new-tab link that says so to screen readers (#66)', () => {
    render(Card, { title: 'Run', description: '6.9 km', href: 'https://x.test', isExternal: true });
    const link = screen.getByRole('link', { name: 'Run' });
    expect(link.getAttribute('target')).toBe('_blank');
    expect(link.getAttribute('rel')).toBe('noopener noreferrer');
    const hints = link
      .getAttribute('aria-describedby')!
      .split(' ')
      .map((id) => document.getElementById(id)?.textContent);
    expect(hints).toEqual(['6.9 km', 'Opens in a new tab']);
  });

  it('isExternal: externalLabel names the hint; ignored without href', () => {
    const { unmount } = render(Card, {
      title: 'Run',
      href: 'https://x.test',
      isExternal: true,
      externalLabel: 'Avautuu uuteen välilehteen'
    });
    expect(described(screen.getByRole('link'))).toBe('Avautuu uuteen välilehteen');
    unmount();
    const { container } = render(Card, { title: 'Count', onclick: () => {}, isExternal: true });
    expect(screen.getByRole('button', { name: 'Count' }).hasAttribute('target')).toBe(false);
    expect(container.querySelector('.eds-card__hint')).toBeNull();
  });

  it('onclick: the title is a button; the menu is a separate target (C5, C7)', async () => {
    const onclick = vi.fn();
    const menuClick = vi.fn();
    render(Card, {
      title: 'Count',
      onclick,
      menu: html('<button type="button" class="menu">More</button>')
    });
    const menu = screen.getByRole('button', { name: 'More' });
    menu.addEventListener('click', menuClick);
    await userEvent.click(screen.getByRole('button', { name: 'Count' }));
    await userEvent.click(menu);
    expect(onclick).toHaveBeenCalledOnce();
    expect(menuClick).toHaveBeenCalledOnce();
    // The menu sits outside the title, so it isn't nested in the target
    expect(menu.closest('.eds-card__target')).toBeNull();
  });

  it('the menu spot is S in M cards and M in L cards (C7)', () => {
    const { container } = render(Card, { title: 'A', size: 'l', menu: html('<span>m</span>') });
    expect((container.querySelector('.eds-card__menu') as HTMLElement).dataset.size).toBe('m');
  });

  it('a clickable card renders no footer and warns (C14)', () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    const { container } = render(Card, {
      title: 'A',
      href: '/',
      footer: html('<button type="button">Act</button>')
    });
    expect(container.querySelector('.eds-card__footer')).toBeNull();
    expect(warn).toHaveBeenCalled();
    warn.mockRestore();
  });

  it('a static card renders the footer, the body, the tag and the icon', () => {
    const { container } = render(Card, {
      title: 'A',
      icon: bell,
      tag: { label: 'New' },
      children: html('<p>Body</p>'),
      footer: html('<button type="button">Act</button>')
    });
    expect(container.querySelector('.eds-card__footer button')).toBeTruthy();
    expect(container.querySelector('.eds-card__body p')?.textContent).toBe('Body');
    expect(container.querySelector('.eds-tag')?.textContent).toContain('New');
    expect(container.querySelector('.eds-card__start svg')).toBeTruthy();
  });

  it('media goes first; layout horizontal is a data attribute (C8)', () => {
    const { container } = render(Card, {
      title: 'A',
      layout: 'horizontal',
      media: html('<img alt="" src="data:," />')
    });
    expect(root(container).firstElementChild?.className).toBe('eds-card__media');
    expect(root(container).dataset.layout).toBe('horizontal');
  });

  it('a radio card is named by its title and selects its inputValue (C6)', async () => {
    const { container } = render(Card, {
      title: 'Team plan',
      description: '€29 / month',
      control: 'radio',
      name: 'plan',
      inputValue: 'team',
      group: 'basic'
    });
    const radio = screen.getByRole('radio', { name: 'Team plan' }) as HTMLInputElement;
    expect(described(radio)).toBe('€29 / month');
    expect(radio.checked).toBe(false);
    // The hit area over the card is a label for the input
    await userEvent.click(container.querySelector('.eds-card__hit')!);
    expect(radio.checked).toBe(true);
  });

  it('a checkbox card toggles from anywhere on the card (C6)', async () => {
    const { container } = render(Card, { title: 'Extras', control: 'checkbox' });
    const box = screen.getByRole('checkbox', { name: 'Extras' }) as HTMLInputElement;
    await userEvent.click(container.querySelector('.eds-card__hit')!);
    expect(box.checked).toBe(true);
    await userEvent.keyboard(' ');
    expect(box.checked).toBe(false);
  });

  it('passes other attributes to the root', () => {
    const { container } = render(Card, { title: 'A', id: 'x', 'data-test': 'y' });
    expect(root(container).id).toBe('x');
    expect(root(container).dataset.test).toBe('y');
  });
});

describe('Panel', () => {
  it('a region named by its h2 title, Outline M by default (C2, C3)', () => {
    const { container } = render(Panel, { title: 'Tasks' });
    const region = screen.getByRole('region', { name: 'Tasks' });
    expect(region.tagName).toBe('SECTION');
    expect(screen.getByRole('heading', { level: 2, name: 'Tasks' })).toBeTruthy();
    expect(root(container, 'eds-panel').dataset).toMatchObject({ size: 'm', surface: 'outline' });
    expect(root(container, 'eds-panel').hasAttribute('data-open')).toBe(true);
  });

  it('href: an arrow link named "Open <title>" after the title (C10)', () => {
    render(Panel, { title: 'Tasks', href: '/tasks' });
    const link = screen.getByRole('link', { name: 'Open Tasks' });
    expect(link.getAttribute('href')).toBe('/tasks');
    expect(screen.getByRole('heading').querySelector('a')).toBeNull();
  });

  it('collapsible: the chevron folds the panel and keeps the body mounted (C11)', async () => {
    const { container } = render(Panel, {
      title: 'Groceries',
      collapsible: true,
      children: html('<input aria-label="Note" />')
    });
    const toggle = screen.getByRole('button', { name: 'Collapse Groceries' });
    expect(toggle.getAttribute('aria-expanded')).toBe('true');
    const content = document.getElementById(toggle.getAttribute('aria-controls')!)!;
    expect(content.hidden).toBe(false);
    await userEvent.click(toggle);
    expect(toggle.getAttribute('aria-expanded')).toBe('false');
    expect(toggle.getAttribute('aria-label')).toBe('Expand Groceries');
    expect(content.hidden).toBe(true);
    expect(container.querySelector('input')).toBeTruthy();
    expect(root(container, 'eds-panel').hasAttribute('data-open')).toBe(false);
  });

  it('open is ignored without collapsible', () => {
    const { container } = render(Panel, { title: 'A', open: false });
    expect(root(container, 'eds-panel').hasAttribute('data-open')).toBe(true);
  });

  it('the action is one Primary Brand button; controls are S in M, M in L (C12)', async () => {
    const onclick = vi.fn();
    const { container } = render(Panel, {
      title: 'Tasks',
      size: 'l',
      tag: { label: 'Due' },
      action: { label: 'New', onclick }
    });
    const button = screen.getByRole('button', { name: 'New' });
    expect(button.dataset).toMatchObject({ variant: 'primary', tone: 'brand' });
    expect((container.querySelector('.eds-panel__end') as HTMLElement).dataset.size).toBe('m');
    expect((container.querySelector('.eds-tag') as HTMLElement).dataset.size).toBe('m');
    await userEvent.click(button);
    expect(onclick).toHaveBeenCalledOnce();
  });

  it('headingLevel sets the heading (C3)', () => {
    render(Panel, { title: 'A', headingLevel: 3 });
    expect(screen.getByRole('heading', { level: 3 })).toBeTruthy();
  });

  it('footer: a bar after the content, only when given, folded with it (#75)', async () => {
    const none = render(Panel, { title: 'A', children: html('<p>Body</p>') });
    expect(none.container.querySelector('.eds-panel__footer')).toBeNull();
    none.unmount();

    const { container } = render(Panel, {
      title: 'Projects',
      collapsible: true,
      scrolls: true,
      children: html('<p>Body</p>'),
      footer: html('<button>Add project</button>')
    });
    const bar = container.querySelector('.eds-panel__footer') as HTMLElement;
    expect(bar.previousElementSibling!.classList.contains('eds-panel__content')).toBe(true);
    expect(bar.parentElement!.classList.contains('eds-panel')).toBe(true);
    expect(bar.querySelector('button')!.textContent).toBe('Add project');
    expect(bar.hidden).toBe(false);
    // scrolls: the content scrolls with the EDS scrollbar, S in M panels
    const content = container.querySelector('.eds-panel__content') as HTMLElement;
    expect(content.classList.contains('eds-scroll')).toBe(true);
    expect(content.dataset.scrollWidth).toBe('s');
    await userEvent.click(screen.getByRole('button', { name: 'Collapse Projects' }));
    expect(bar.hidden).toBe(true);
  });

  it('without scrolls the content is no scroll container (#107)', () => {
    const { container } = render(Panel, { title: 'A', children: html('<p>Body</p>') });
    const content = container.querySelector('.eds-panel__content') as HTMLElement;
    expect(content.classList.contains('eds-scroll')).toBe(false);
    expect(content.dataset.scrollWidth).toBeUndefined();
    expect(content.dataset.scrollbar).toBeUndefined();
  });

  it('tabs: rendered after the title, in the header start (Interaction = Tabs)', () => {
    const { container } = render(Panel, {
      title: 'Project',
      tabs: html('<div role="tablist"><button role="tab">Overview</button></div>')
    });
    const tabs = container.querySelector('.eds-panel__tabs') as HTMLElement;
    expect(tabs.parentElement!.classList.contains('eds-panel__start')).toBe(true);
    expect(tabs.previousElementSibling!.classList.contains('eds-panel__title')).toBe(true);
    expect(screen.getByRole('tab', { name: 'Overview' })).toBeTruthy();
  });
});
