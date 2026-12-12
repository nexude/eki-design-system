// Pagination in a real browser (code Tabs and Pagination plan B1–B9),
// against /pagination.
import { expect, test, type Locator, type Page } from '@playwright/test';

test.beforeEach(async ({ page }) => {
  await page.goto('/pagination');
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
    const nav = page.locator(`#pages-${size}`);
    expect(Math.round((await box(nav)).height)).toBe(h);
    const cell = nav.getByRole('button', { name: 'Page 1', exact: true });
    expect(Math.round((await box(cell)).height)).toBe(h);
    expect(Math.round((await box(cell)).width)).toBe(h);
    expect(Math.round((await box(nav.getByRole('button', { name: 'Next page' }))).width)).toBe(h);
  }
});

test('Pages: 1 … 4 5 6 … 10, the current one Surface/Inverse', async ({ page }) => {
  const nav = page.locator('#pages-m');
  await expect(nav.locator('.eds-pagination__page')).toHaveText([
    '1',
    '…',
    '4',
    '5',
    '6',
    '…',
    '10'
  ]);
  const current = nav.getByRole('button', { name: 'Page 5' });
  await expect(current).toHaveAttribute('aria-current', 'page');
  expect(await style(current, 'background-color')).toBe(await token(page, 'color-surface-inverse'));
  expect(await style(current, 'color')).toBe(await token(page, 'color-text-inverse', 'color'));
  expect(await style(nav.locator('[data-ellipsis]').first(), 'color')).toBe(
    await token(page, 'color-text-secondary', 'color')
  );
});

test('the width stays steady while paging', async ({ page }) => {
  const nav = page.locator('#pages-m');
  const w = Math.round((await box(nav)).width);
  for (const name of ['Page 1', 'Page 10', 'Page 6']) {
    await nav.getByRole('button', { name, exact: true }).click();
    expect(Math.round((await box(nav)).width)).toBe(w);
  }
});

test('Count: the range; the page size Select', async ({ page }) => {
  const nav = page.locator('#count-m');
  await expect(nav.locator('.eds-pagination__readout')).toHaveText('21–30 of 100');
  await nav.getByRole('combobox', { name: 'Items per page' }).click();
  await page.getByRole('option', { name: '25' }).click();
  await expect(nav.locator('.eds-pagination__readout')).toHaveText('1–25 of 100');
});

test('Input: Enter commits, clamped; the field is Surface/Raised with Border/Input', async ({
  page
}) => {
  const nav = page.locator('#input-m');
  const input = nav.getByRole('textbox', { name: 'Page' });
  expect(Math.round((await box(input)).height)).toBe(40);
  expect(await style(input, 'background-color')).toBe(await token(page, 'color-surface-raised'));
  await input.fill('99');
  await input.press('Enter');
  await expect(input).toHaveValue('10');
  await expect(nav.getByRole('button', { name: 'Last page' })).toBeDisabled();
});

test('Dots: hollow Graphic/Secondary rings, the current filled Graphic/Primary', async ({
  page
}) => {
  const nav = page.locator('#dots-m');
  const current = nav.getByRole('button', { name: 'Slide 3' });
  const other = nav.getByRole('button', { name: 'Slide 1' });
  expect(Math.round((await box(current)).width)).toBe(24);
  expect(await style(current, 'background-color', '::after')).toBe(
    await token(page, 'color-graphic-primary')
  );
  expect(await style(other, 'border-top-color', '::after')).toBe(
    await token(page, 'color-graphic-secondary', 'color')
  );
  expect(
    await style(
      page.locator('#dots-l').getByRole('button', { name: 'Slide 1' }),
      'width',
      '::after'
    )
  ).toBe('12px');
});

test('Fill: the arrows at the edges', async ({ page }) => {
  const nav = page.locator('#stepper');
  const n = await box(nav);
  const prev = await box(nav.getByRole('button', { name: 'Previous page' }));
  const next = await box(nav.getByRole('button', { name: 'Next page' }));
  expect(Math.round(prev.x)).toBe(Math.round(n.x));
  expect(Math.round(next.x + next.width)).toBe(Math.round(n.x + n.width));
  await nav.getByRole('button', { name: 'Next page' }).click();
  await expect(nav).toContainText('2027');
});

test('keyboard: the outset focus ring on a page', async ({ page }) => {
  const cell = page.locator('#pages-m').getByRole('button', { name: 'Page 4' });
  await cell.focus();
  await page.keyboard.press('Tab');
  await page.keyboard.press('Shift+Tab');
  expect(await style(cell, 'outline-style')).toBe('solid');
});

test('links: pages and arrows are links', async ({ page }) => {
  const nav = page.locator('#links');
  await expect(nav.getByRole('link', { name: 'Page 8' })).toHaveAttribute('aria-current', 'page');
  await expect(nav.getByRole('link', { name: 'Next page' })).toHaveAttribute('href', '#page-9');
});

test('screenshot', async ({ page }) => {
  await page.mouse.move(0, 0);
  await expect(page.locator('.stage')).toHaveScreenshot('pagination-demo.png');
});
