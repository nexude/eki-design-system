// Tabs in a real browser (code Tabs and Pagination plan A1–A6), against /tabs.
import { expect, test, type Locator, type Page } from '@playwright/test';

test.beforeEach(async ({ page }) => {
  await page.goto('/tabs');
  await page.locator('html[data-hydrated]').waitFor({ state: 'attached' });
});

const token = (page: Page, name: string, prop = 'background-color') =>
  page.evaluate(
    ([name, prop]) => {
      const probe = document.createElement('div');
      probe.style.setProperty(prop, `var(--${name})`);
      document.querySelector('.stage')!.append(probe);
      const value = getComputedStyle(probe).getPropertyValue(prop);
      probe.remove();
      return value;
    },
    [name, prop]
  );
const style = (l: Locator, prop: string, pseudo?: string) =>
  l.evaluate((e, [prop, pseudo]) => getComputedStyle(e, pseudo || null).getPropertyValue(prop), [
    prop,
    pseudo ?? ''
  ] as const);
const box = async (l: Locator) => (await l.boundingBox())!;

test('heights follow Figma: Component/Height, 40 in M and 56 in L', async ({ page }) => {
  for (const [size, h] of [
    ['m', 40],
    ['l', 56]
  ] as const) {
    const tab = page.locator(`#tabs-${size}-hug`).getByRole('tab').first();
    expect(Math.round((await box(tab)).height)).toBe(h);
    expect(await style(tab, 'padding-left')).toBe(size === 'm' ? '8px' : '16px');
  }
});

test('selected: Bold Text/Primary, a Graphic/Primary indicator over the Border/Subtle rail', async ({
  page
}) => {
  const tabs = page.locator('#tabs-m-hug');
  const selected = tabs.getByRole('tab', { selected: true });
  const other = tabs.getByRole('tab', { name: 'Activity' });
  expect(await style(selected, 'font-weight')).toBe('700');
  expect(await style(selected, 'color')).toBe(await token(page, 'color-text-primary', 'color'));
  expect(await style(other, 'font-weight')).toBe('500');
  expect(await style(other, 'color')).toBe(await token(page, 'color-text-secondary', 'color'));
  expect(await style(other, 'text-transform')).toBe('uppercase');
  expect(await style(selected, 'height', '::after')).toBe('2px');
  expect(await style(selected, 'background-color', '::after')).toBe(
    await token(page, 'color-graphic-primary')
  );
  expect(await style(tabs.locator('.eds-tabs__list'), 'background-image')).toContain('gradient');
});

test('selecting never shifts the row: a tab keeps its Bold width', async ({ page }) => {
  const tabs = page.locator('#tabs-m-hug');
  const before = await Promise.all(
    (await tabs.getByRole('tab').all()).map(async (t) => Math.round((await box(t)).width))
  );
  await tabs.getByRole('tab', { name: 'Members' }).click();
  const after = await Promise.all(
    (await tabs.getByRole('tab').all()).map(async (t) => Math.round((await box(t)).width))
  );
  expect(after).toEqual(before);
});

test('Fill: the tabs share the row; Hug: as wide as the tabs', async ({ page }) => {
  const fill = page.locator('#tabs-m-fill');
  const hug = page.locator('#tabs-m-hug');
  const stage = await box(page.locator('#size-m'));
  expect(Math.round((await box(fill)).width)).toBe(Math.round(stage.width));
  const tabs = await hug.getByRole('tab').all();
  let sum = 0;
  for (const t of tabs) sum += (await box(t)).width;
  expect(Math.round((await box(hug)).width)).toBe(Math.round(sum));
});

test('keyboard: one Tab stop, arrows select, focus ring inset', async ({ page }) => {
  const tabs = page.locator('#tabs-l-hug');
  await tabs.getByRole('tab', { selected: true }).focus();
  await page.keyboard.press('ArrowRight');
  const activity = tabs.getByRole('tab', { name: 'Activity' });
  await expect(activity).toBeFocused();
  await expect(activity).toHaveAttribute('aria-selected', 'true');
  expect(await style(activity, 'box-shadow')).toContain('inset');
});

test('disabled: Text/Disabled, not selectable', async ({ page }) => {
  const files = page.locator('#rich-m').getByRole('tab', { name: 'Files' });
  await expect(files).toBeDisabled();
  expect(await style(files, 'color')).toBe(await token(page, 'color-text-disabled', 'color'));
});

test('overflow: a fade and "More tabs" list the hidden tabs; picking one selects it', async ({
  page
}) => {
  const tabs = page.locator('#overflow');
  await expect(tabs).toHaveAttribute('data-overflowing', '');
  const more = tabs.getByRole('button', { name: 'More tabs' });
  await expect(more).toBeVisible();
  expect(Math.round((await box(more)).height)).toBe(40);
  // The button sits at the row's end
  const row = await box(tabs);
  const b = await box(more);
  expect(Math.round(row.x + row.width - (b.x + b.width))).toBe(0);
  // Scroll first: the menu closes on page scroll, and the click's own
  // scroll-into-view can arrive after it opens
  await more.scrollIntoViewIfNeeded();
  await more.click();
  const menu = page.getByRole('menu', { name: 'More tabs' });
  await expect(menu.getByRole('menuitem', { name: 'History' })).toBeVisible();
  await expect(menu.getByRole('menuitem', { name: 'Overview' })).toHaveCount(0);
  await menu.getByRole('menuitem', { name: 'History' }).click();
  await expect(page.locator('#overflow-state')).toHaveText('Selected: history');
  // Scrolled into view, clear of the fade and the button
  const history = await box(tabs.getByRole('tab', { name: 'History' }));
  expect(history.x + history.width).toBeLessThanOrEqual(b.x + 0.5);
});

test('no overflow, no button', async ({ page }) => {
  await expect(page.locator('#tabs-m-hug .eds-tabs__overflow')).toHaveCount(0);
});

test('navigation: links, the current one marked', async ({ page }) => {
  const nav = page.getByRole('navigation', { name: 'Filter tasks' });
  await expect(nav.getByRole('link', { name: 'Open' })).toHaveAttribute('aria-current', 'page');
});

test('screenshot', async ({ page }) => {
  await page.mouse.move(0, 0);
  await expect(page.locator('.stage')).toHaveScreenshot('tabs-demo.png');
});
