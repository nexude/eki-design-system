// The Icon in a real browser (code Icon plan I6–I8, I10): what jsdom can't
// compute. Runs against /icons/demo.
import { expect, test, type Locator } from '@playwright/test';

test.beforeEach(async ({ page }) => {
  await page.goto('/icons/demo');
  // The plain-DOM case appears on hydration; wait for it so every check (and
  // the screenshot) sees the finished page
  await page.locator('#dom svg').nth(1).waitFor();
});

const box = async (l: Locator) => {
  const b = (await l.boundingBox())!;
  return [Math.round(b.width), Math.round(b.height)];
};
const strokeWidth = (l: Locator) =>
  l
    .locator('[stroke]')
    .first()
    .evaluate((e) => getComputedStyle(e).strokeWidth);
const shown = (l: Locator) =>
  l.evaluate((svg) =>
    [...svg.querySelectorAll('svg')].map((s) => getComputedStyle(s).display !== 'none')
  );

test('sizes: S 16 / 1 px, M 24 / 1 px, L 32 / 2 px (D6b)', async ({ page }) => {
  const icons = page.locator('#sizes svg.eds-icon');
  expect(await box(icons.nth(0))).toEqual([16, 16]);
  expect(await box(icons.nth(1))).toEqual([24, 24]);
  expect(await box(icons.nth(2))).toEqual([32, 32]);
  expect(await strokeWidth(icons.nth(0))).toBe('1px');
  expect(await strokeWidth(icons.nth(1))).toBe('1px');
  expect(await strokeWidth(icons.nth(2))).toBe('2px');
});

test('without a size prop the icon takes its region size (D4d)', async ({ page }) => {
  expect(await box(page.locator('#inherit-s svg.eds-icon'))).toEqual([16, 16]);
  expect(await box(page.locator('#inherit-m svg.eds-icon'))).toEqual([24, 24]);
  expect(await box(page.locator('#inherit-l svg.eds-icon'))).toEqual([32, 32]);
});

test('the S drawing shows at S only, also when inherited (I7)', async ({ page }) => {
  for (const id of ['#set-s', '#set-prop'])
    expect(await shown(page.locator(`${id} svg.eds-icon`).first()), id).toEqual([false, true]);
  for (const id of ['#set-m', '#set-l'])
    expect(await shown(page.locator(`${id} svg.eds-icon`).first()), id).toEqual([true, false]);
});

test('loader-2 spins (I8)', async ({ page }) => {
  const anim = await page.locator('#loader svg').evaluate((e) => getComputedStyle(e).animationName);
  expect(anim).toBe('eds-icon-spin');
});

test('colour is currentColor (I5)', async ({ page }) => {
  const [stroke, color] = await page
    .locator('.inverse svg path')
    .first()
    .evaluate((e) => [getComputedStyle(e).stroke, getComputedStyle(e.closest('span')!).color]);
  expect(stroke).toBe(color);
});

test('screenshot', async ({ page }) => {
  await expect(page.locator('main, .stage').first()).toHaveScreenshot('icon-demo.png', {
    mask: [page.locator('#loader')]
  });
});
