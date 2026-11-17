// CommandPalette in a real browser (code overlays plan C10–C18), against
// /command-palette, which filters its own list (“slow” = Loading, “fail” = Error).
import { expect, test, type Locator, type Page } from '@playwright/test';

test.beforeEach(async ({ page }) => {
  await page.goto('/command-palette');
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
  l.evaluate((e, [prop, pseudo]) => getComputedStyle(e, pseudo).getPropertyValue(prop), [
    prop,
    pseudo
  ] as const);
const box = async (l: Locator) => (await l.boundingBox())!;
const palette = (page: Page) => page.locator('#palette');
const settled = (d: Locator) =>
  d.evaluate((e) => Promise.all(e.getAnimations({ subtree: true }).map((a) => a.finished)));
const openWith = async (page: Page, how: 'keys' | 'M' | 'L') => {
  if (how === 'keys') await page.keyboard.press('Control+k');
  else await page.getByRole('button', { name: `Open ${how}`, exact: true }).click();
  const d = palette(page);
  await expect(d).toHaveJSProperty('open', true);
  await settled(d);
  return d;
};
const active = (d: Locator) => d.locator('[data-active] .eds-menu__label');

test('M: 560 wide, 15 % from the top, centred; rows and bars as in Figma', async ({ page }) => {
  const view = page.viewportSize()!;
  const d = await openWith(page, 'keys');
  const b = await box(d);
  expect(Math.round(b.width)).toBe(560);
  expect(Math.round(b.x)).toBe(Math.round((view.width - 560) / 2));
  expect(Math.round(b.y)).toBe(Math.round(view.height * 0.15));
  // Input row: the icon 8 from every edge of the 40 row, the query UI/L
  const row = await box(d.locator('.eds-palette__input'));
  const icon = await box(d.locator('.eds-palette__input .eds-icon'));
  expect([Math.round(icon.x - row.x), Math.round(icon.y - row.y), Math.round(icon.width)]).toEqual([
    8, 8, 24
  ]);
  expect(Math.round(row.height)).toBe(40 + 1);
  expect(await style(d.locator('.eds-palette__query'), 'font-size')).toBe(
    await token(page, 'text-size-body-l', 'font-size')
  );
  expect(Math.round((await box(d.locator('.eds-menu__item').first())).height)).toBe(40);
  expect(Math.round((await box(d.locator('.eds-palette__footer'))).height)).toBe(40 + 1);
  const panel = d.locator('.eds-palette__panel');
  expect(await style(panel, 'background-color')).toBe(await token(page, 'color-surface-raised'));
  expect(await style(d, 'background-color', '::backdrop')).toBe(
    await token(page, 'color-surface-modal-overlay')
  );
  await expect(d.locator('.eds-palette__query')).toBeFocused();
});

test('L: 720 wide, 56 rows, the icon 16 in, the query UI/XL', async ({ page }) => {
  const d = await openWith(page, 'L');
  expect(Math.round((await box(d)).width)).toBe(720);
  const row = await box(d.locator('.eds-palette__input'));
  const icon = await box(d.locator('.eds-palette__input .eds-icon'));
  expect([Math.round(icon.x - row.x), Math.round(icon.y - row.y), Math.round(icon.width)]).toEqual([
    16, 16, 32
  ]);
  expect(Math.round((await box(d.locator('.eds-menu__item').first())).height)).toBe(56);
  expect(await style(d.locator('.eds-palette__query'), 'font-size')).toBe(
    await token(page, 'text-size-body-xl', 'font-size')
  );
});

test('keys: filter, arrows wrap past disabled, Enter runs, Escape clears then closes', async ({
  page
}) => {
  const opener = page.getByRole('button', { name: 'Open M', exact: true });
  await opener.focus();
  const d = await openWith(page, 'M');
  await expect(active(d)).toHaveText('Project Aurora');
  // The active result shows the hover state layer
  expect(Number(await style(d.locator('[data-active]'), 'opacity', '::before'))).toBeGreaterThan(0);
  await page.keyboard.type('proj');
  await page.keyboard.press('ArrowUp');
  await expect(active(d)).toHaveText('Create project');
  await page.keyboard.press('ArrowDown');
  await expect(active(d)).toHaveText('Project Aurora');
  await page.keyboard.press('Escape');
  await expect(d.locator('.eds-palette__query')).toHaveValue('');
  await expect(d).toHaveJSProperty('open', true);
  await page.keyboard.press('Escape');
  await expect(d).toHaveJSProperty('open', false);
  await expect(page.locator('#state')).toHaveText('closed: escape');
  await expect(opener).toBeFocused();

  await openWith(page, 'keys');
  await page.keyboard.type('kitchen');
  await page.keyboard.press('Enter');
  await expect(d).toHaveJSProperty('open', false);
  await expect(page.locator('#state')).toHaveText('ran Kitchen renovation');
});

test('hover makes a result active; a click runs it; a scrim click closes', async ({ page }) => {
  const d = await openWith(page, 'M');
  const row = d.locator('.eds-menu__item', { hasText: 'Lamp and light order' });
  await row.hover();
  await expect(active(d)).toHaveText('Lamp and light order');
  await row.click();
  await expect(page.locator('#state')).toHaveText('ran Lamp and light order');
  await openWith(page, 'M');
  await page.mouse.click(20, page.viewportSize()!.height - 20);
  await expect(d).toHaveJSProperty('open', false);
  await expect(page.locator('#state')).toHaveText('closed: scrim');
});

test('Loading, Empty and Error', async ({ page }) => {
  const d = await openWith(page, 'M');
  const state = d.locator('.eds-palette__state');
  await page.keyboard.type('slow');
  await expect(state).toHaveAttribute('data-status', 'loading');
  await expect(state).toContainText('Searching…');
  await page.keyboard.press('Escape');
  await page.keyboard.type('zzz');
  await expect(state).toHaveAttribute('data-status', 'empty');
  await expect(state).toContainText('No results');
  await page.keyboard.press('Escape');
  await page.keyboard.type('fail');
  await expect(state).toHaveAttribute('data-status', 'error');
  await expect(state).toContainText('Search failed');
  await expect(d.getByRole('combobox')).toHaveAttribute('aria-expanded', 'false');
});

test('narrow screens: Space/16 gutters', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 700 });
  const d = await openWith(page, 'M');
  const b = await box(d);
  expect([Math.round(b.x), Math.round(b.width)]).toEqual([16, 375 - 32]);
});

test('screenshot', async ({ page }) => {
  await page.mouse.move(0, 0);
  const d = await openWith(page, 'M');
  await expect(d).toHaveScreenshot('palette-results.png');
  await page.keyboard.type('zzz');
  await expect(d).toHaveScreenshot('palette-empty.png');
});
