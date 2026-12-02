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
const query = (d: Locator) => d.getByRole('combobox');
/** The search row's height (with its divider), the field's x / y / width /
 *  height in it, and the close button's gap / size / distance to the end */
const searchRow = (d: Locator) =>
  d.locator('.eds-palette__search').evaluate((row) => {
    const r = row.getBoundingClientRect();
    const f = row.querySelector('.eds-field__input')!.getBoundingClientRect();
    const c = row.querySelector('.eds-palette__close')!.getBoundingClientRect();
    const n = Math.round;
    return {
      row: n(r.height),
      field: [n(f.x - r.x), n(f.y - r.y), n(f.width), n(f.height)],
      close: [n(c.x - f.right), n(c.width), n(r.right - c.right)]
    };
  });

test('M: 560 wide, 15 % from the top, centred; rows and bars as in Figma', async ({ page }) => {
  const view = page.viewportSize()!;
  const d = await openWith(page, 'keys');
  const b = await box(d);
  expect(Math.round(b.width)).toBe(560);
  expect(Math.round(b.x)).toBe(Math.round((view.width - 560) / 2));
  expect(Math.round(b.y)).toBe(Math.round(view.height * 0.15));
  // The search row: a SearchInput M and a close IconButton M, 8 all round
  // and between them (Eki's header)
  expect(await searchRow(d)).toEqual({ row: 56 + 1, field: [8, 8, 494, 40], close: [8, 40, 8] });
  await expect(d.getByRole('button', { name: 'Close', exact: true })).toBeVisible();
  expect(Math.round((await box(d.locator('.eds-menu__item').first())).height)).toBe(40);
  expect(Math.round((await box(d.locator('.eds-palette__footer'))).height)).toBe(40 + 1);
  const panel = d.locator('.eds-palette__panel');
  expect(await style(panel, 'background-color')).toBe(await token(page, 'color-surface-raised'));
  expect(await style(d, 'background-color', '::backdrop')).toBe(
    await token(page, 'color-surface-modal-overlay')
  );
  await expect(query(d)).toBeFocused();
});

test('L: 720 wide, 56 rows, the search row 16 all round', async ({ page }) => {
  const d = await openWith(page, 'L');
  expect(Math.round((await box(d)).width)).toBe(720);
  expect(await searchRow(d)).toEqual({
    row: 88 + 2,
    field: [16, 16, 612, 56],
    close: [16, 56, 16]
  });
  expect(Math.round((await box(d.locator('.eds-menu__item').first())).height)).toBe(56);
});

test('the close button closes it', async ({ page }) => {
  const d = await openWith(page, 'M');
  await d.getByRole('button', { name: 'Close', exact: true }).click();
  await expect(d).toHaveJSProperty('open', false);
  await expect(page.locator('#state')).toHaveText('closed: close');
});

test('phones: a bottom sheet, the search at the bottom, no hints; drags down', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 760 });
  const d = await openWith(page, 'M');
  const b = await box(d);
  expect([Math.round(b.x), Math.round(b.width), Math.round(b.y + b.height)]).toEqual([0, 375, 760]);
  // Handle 16 + header 40 on top; the field fills the bottom row (no close
  // there; the header has it); no key hints
  const sheet = await box(d.locator('.eds-palette__sheet'));
  expect(Math.round(sheet.height)).toBe(56);
  await expect(d.locator('.eds-overlay__title')).toHaveText('Search');
  const row = await box(d.locator('.eds-palette__search'));
  const results = await box(d.locator('.eds-palette__results'));
  expect(row.y).toBeGreaterThan(results.y);
  expect(Math.round(row.y + row.height)).toBe(760);
  expect(Math.round((await box(d.locator('.eds-palette__search .eds-field__input'))).width)).toBe(
    375 - 16
  );
  await expect(d.locator('.eds-palette__close')).toBeHidden();
  await expect(d.locator('.eds-palette__footer')).toBeHidden();
  await expect(query(d)).toBeFocused();
  await expect(d).toHaveScreenshot('palette-phone.png');

  const h = await box(d.locator('.eds-palette__handle'));
  await page.mouse.move(h.x + h.width / 2, h.y + 8);
  await page.mouse.down();
  await page.mouse.move(h.x + h.width / 2, h.y + b.height / 2, { steps: 10 });
  await page.mouse.up();
  await expect(d).toHaveJSProperty('open', false);
  await expect(page.locator('#state')).toHaveText('closed: drag');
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
  await expect(query(d)).toHaveValue('');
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

test('a result can navigate: goto() in onselect lands on the page (#58)', async ({ page }) => {
  // Two full page loads (Enter, then click): more than the default 30 s under load
  test.slow();
  for (const how of ['Enter', 'click'] as const) {
    await page.goto('/command-palette');
    await page.locator('html[data-hydrated]').waitFor({ state: 'attached' });
    const d = await openWith(page, 'M');
    await query(d).fill('go to table');
    if (how === 'Enter') await page.keyboard.press('Enter');
    else await d.getByRole('option', { name: /Go to Table/i }).click();
    await expect(page).toHaveURL(/\/table$/);
  }
});

test('a result can open another overlay: focus lands in it, not on the opener (#58)', async ({
  page
}) => {
  // Two full page loads (Enter, then click): more than the default 30 s under load
  test.slow();
  for (const how of ['Enter', 'click'] as const) {
    await page.goto('/command-palette');
    await page.locator('html[data-hydrated]').waitFor({ state: 'attached' });
    const d = await openWith(page, 'M');
    await query(d).fill('new project');
    if (how === 'Enter') await page.keyboard.press('Enter');
    else await d.getByRole('option', { name: /New project/i }).click();
    const dialog = page.locator('#new-project');
    await expect(dialog).toHaveJSProperty('open', true);
    await expect(d).toHaveJSProperty('open', false);
    await expect.poll(() => dialog.evaluate((e) => e.contains(document.activeElement))).toBe(true);
  }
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

test('narrow screens above phones: L keeps Space/16 gutters', async ({ page }) => {
  await page.setViewportSize({ width: 700, height: 700 });
  const d = await openWith(page, 'L');
  const b = await box(d);
  expect([Math.round(b.x), Math.round(b.width)]).toEqual([16, 700 - 32]);
});

test('screenshot', async ({ page }) => {
  await page.mouse.move(0, 0);
  const d = await openWith(page, 'M');
  await expect(d).toHaveScreenshot('palette-results.png');
  await page.keyboard.type('zzz');
  await expect(d).toHaveScreenshot('palette-empty.png');
});
