// Drawer in a real browser (code overlays plan C5–C9), against /drawer.
import { expect, test, type Locator, type Page } from '@playwright/test';

test.beforeEach(async ({ page }) => {
  await page.goto('/drawer');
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
const button = (scope: Page | Locator, name: string) =>
  scope.getByRole('button', { name, exact: true });
// Past the slide, which moves the box
const settled = (d: Locator) =>
  d.evaluate((e) => Promise.all(e.getAnimations({ subtree: true }).map((a) => a.finished)));
const open = async (page: Page, trigger: string, id: string) => {
  await button(page, trigger).click();
  const d = page.locator(`#${id}`);
  await expect(d).toHaveJSProperty('open', true);
  await settled(d);
  return d;
};
const state = (page: Page) => page.locator('#state');

test('End and Start: full height, 400 / 560 wide, the border on the inner edge', async ({
  page
}) => {
  const view = page.viewportSize()!;
  for (const [trigger, id, w, side] of [
    ['end M', 'drawer-end-m', 400, 'left'],
    ['end L', 'drawer-end-l', 560, 'left'],
    ['start M', 'drawer-start-m', 400, 'right'],
    ['start L', 'drawer-start-l', 560, 'right']
  ] as const) {
    const d = await open(page, trigger, id);
    const b = await box(d);
    expect([Math.round(b.width), Math.round(b.height)]).toEqual([w, view.height]);
    expect(Math.round(b.x)).toBe(id.includes('end') ? view.width - w : 0);
    const panel = d.locator('.eds-drawer__panel');
    expect(await style(panel, `border-${side}-width`)).toBe('1px');
    expect(await style(panel, 'border-top-width')).toBe('0px');
    expect(Math.round((await box(d.locator('.eds-overlay__header'))).height)).toBe(40);
    const footer = await box(d.locator('.eds-overlay__footer'));
    expect([Math.round(footer.y + footer.height), Math.round(footer.height)]).toEqual([
      view.height,
      64
    ]);
    await page.keyboard.press('Escape');
    await expect(d).toHaveJSProperty('open', false);
  }
  await expect(state(page)).toHaveText('start l: escape');
});

test('surface, shadow, the scrim; focus on the title and back', async ({ page }) => {
  const d = await open(page, 'end M', 'drawer-end-m');
  const panel = d.locator('.eds-drawer__panel');
  expect(await style(panel, 'background-color')).toBe(await token(page, 'color-surface-raised'));
  expect(await style(panel, 'box-shadow')).not.toBe('none');
  expect(await style(d, 'background-color', '::backdrop')).toBe(
    await token(page, 'color-surface-modal-overlay')
  );
  await expect(d.locator('.eds-overlay__title')).toBeFocused();
  // A scrim click closes it; focus returns to the opener
  await page.mouse.click(40, 400);
  await expect(d).toHaveJSProperty('open', false);
  await expect(state(page)).toHaveText('end m: scrim');
  await expect(button(page, 'end M')).toBeFocused();
});

test('a dirty form ignores the scrim; Apply submits', async ({ page }) => {
  const d = await open(page, 'Filters', 'filters');
  await d.getByText('Done', { exact: true }).click();
  await page.mouse.click(40, 400);
  await expect(d).toHaveJSProperty('open', true);
  await button(d, 'Apply').click();
  await expect(d).toHaveJSProperty('open', false);
  await expect(state(page)).toHaveText('filters applied');
});

test('narrow screens leave Space/48 of scrim; the 288 nav drawer', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 700 });
  let d = await open(page, 'end L', 'drawer-end-l');
  expect(Math.round((await box(d)).width)).toBe(375 - 48);
  await page.keyboard.press('Escape');
  d = await open(page, 'Navigation', 'nav');
  const b = await box(d);
  expect([Math.round(b.x), Math.round(b.width)]).toEqual([0, 288]);
});

test('long content scrolls the body; the footer stays', async ({ page }) => {
  const d = await open(page, 'Long content', 'long');
  const body = d.locator('.eds-overlay__body');
  expect(await body.evaluate((e) => e.scrollHeight > e.clientHeight)).toBe(true);
  const before = await box(d.locator('.eds-overlay__footer'));
  await body.evaluate((e) => (e.scrollTop = 400));
  expect(await box(d.locator('.eds-overlay__footer'))).toEqual(before);
});

test('Bottom: full width, hugs, the handle; a short drag springs back, a long one closes', async ({
  page
}) => {
  const view = page.viewportSize()!;
  const d = await open(page, 'Bottom sheet', 'sheet');
  const b = await box(d);
  expect([Math.round(b.x), Math.round(b.width)]).toEqual([0, view.width]);
  expect(Math.round(b.y + b.height)).toBe(view.height);
  expect(b.height).toBeLessThan(view.height * 0.9);
  const handle = await box(d.locator('.eds-drawer__handle'));
  expect(Math.round(handle.height)).toBe(16);
  expect(await style(d.locator('.eds-drawer__handle'), 'background-color', '::before')).toBe(
    await token(page, 'color-border-input')
  );
  // The primary is full width, Space/16 from each side
  const done = await box(button(d, 'Done'));
  expect([Math.round(done.x), Math.round(done.width)]).toEqual([16, view.width - 32]);

  const x = handle.x + handle.width / 2;
  const y = handle.y + 8;
  await page.mouse.move(x, y);
  await page.mouse.down();
  await page.mouse.move(x, y + 30, { steps: 6 });
  await page.mouse.up();
  await settled(d);
  expect(Math.round((await box(d)).y)).toBe(Math.round(b.y));
  await expect(d).toHaveJSProperty('open', true);

  await page.mouse.move(x, y);
  await page.mouse.down();
  await page.mouse.move(x, y + b.height / 2, { steps: 10 });
  await page.mouse.up();
  await expect(d).toHaveJSProperty('open', false);
  await expect(state(page)).toHaveText('sheet: drag');
});

test('right to left: End opens from the left', async ({ page }) => {
  await page.evaluate(() => document.documentElement.setAttribute('dir', 'rtl'));
  const d = await open(page, 'end M', 'drawer-end-m');
  expect(Math.round((await box(d)).x)).toBe(0);
  expect(await style(d.locator('.eds-drawer__panel'), 'border-right-width')).toBe('1px');
});

test('screenshot', async ({ page }) => {
  await page.mouse.move(0, 0);
  const d = await open(page, 'end M', 'drawer-end-m');
  await expect(d).toHaveScreenshot('drawer-end.png');
  await page.keyboard.press('Escape');
  const s = await open(page, 'Bottom sheet', 'sheet');
  await expect(s).toHaveScreenshot('drawer-bottom.png');
});
