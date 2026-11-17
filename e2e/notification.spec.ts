// Notification and Toaster in a real browser (code Notification plan C6–C11,
// F2), against /notification. Toast timers run on Playwright's clock.
import { expect, test, type Locator, type Page } from '@playwright/test';

test.beforeEach(async ({ page }) => {
  await page.clock.install();
  await page.goto('/notification');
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
const style = (l: Locator, prop: string) =>
  l.evaluate((e, prop) => getComputedStyle(e).getPropertyValue(prop), prop);
const box = async (l: Locator) => (await l.boundingBox())!;
const note = (page: Page, size: string, type: string, status: string) =>
  page.locator(`#size-${size} .eds-notification[data-type=${type}][data-status=${status}]`);
const toastItems = (page: Page) => page.locator('.eds-toaster__item');
const button = (page: Page, name: string) => page.getByRole('button', { name, exact: true });

test('one edge per type on Component/Stroke; the toast has Shadow M', async ({ page }) => {
  for (const [size, px] of [
    ['m', '1px'],
    ['l', '2px']
  ] as const) {
    const inline = note(page, size, 'inline', 'info');
    expect(await style(inline, 'border-left-width')).toBe(px);
    expect(await style(inline, 'border-bottom-width')).toBe('0px');
    expect(await style(note(page, size, 'banner', 'info'), 'border-bottom-width')).toBe(px);
    const t = note(page, size, 'toast', 'info');
    expect(await style(t, 'border-top-width')).toBe(px);
    expect(await style(t, 'box-shadow')).not.toBe('none');
  }
});

test('status colours: Subtle fill, status edge and icon; Info uses Brand', async ({ page }) => {
  for (const [status, name] of [
    ['info', 'brand'],
    ['success', 'success'],
    ['warning', 'warning'],
    ['danger', 'danger']
  ] as const) {
    const n = note(page, 'm', 'inline', status);
    expect(await style(n, 'background-color')).toBe(
      await token(page, `color-surface-${name}-subtle`)
    );
    expect(await style(n, 'border-left-color')).toBe(
      await token(page, `color-border-${name}`, 'border-left-color')
    );
    expect(await style(n.locator('.eds-notification__icon'), 'color')).toBe(
      await token(page, `color-graphic-${name}`, 'color')
    );
  }
});

test('padding by size, and the first line centred on the icon (C11, F2)', async ({ page }) => {
  for (const [size, y, icon] of [
    ['m', '8px', 24],
    ['l', '12px', 32]
  ] as const) {
    const n = note(page, size, 'inline', 'info');
    expect(await style(n, 'padding-top')).toBe(y);
    const i = await box(n.locator('.eds-notification__icon'));
    expect(Math.round(i.height)).toBe(icon);
    const t = await box(n.locator('.eds-notification__title'));
    expect(Math.abs(i.y + i.height / 2 - (t.y + t.height / 2))).toBeLessThanOrEqual(1);
  }
});

test('the toast stack: bottom end, 360 wide, clears a bottom nav (C8)', async ({ page }) => {
  await button(page, 'Toast Danger').click();
  const item = toastItems(page).first();
  await expect(item).toBeVisible();
  // Past the enter animation, whose nudge moves the box
  await item.evaluate((e) => Promise.all(e.getAnimations().map((a) => a.finished)));
  const vp = page.viewportSize()!;
  let b = await box(item);
  expect(Math.round(b.width)).toBe(360);
  expect(Math.round(vp.height - (b.y + b.height))).toBe(16);
  expect(await page.locator('.eds-toaster').evaluate((e) => e.matches(':popover-open'))).toBe(true);
  await page.getByLabel('Clear a 64 px bottom nav').check();
  b = await box(item);
  expect(Math.round(vp.height - (b.y + b.height))).toBe(16 + 64);
});

test('Info hides after 5 s with a fade; Danger stays (C6, C10)', async ({ page }) => {
  await button(page, 'Toast Info').click();
  await button(page, 'Toast Danger').click();
  await expect(toastItems(page)).toHaveCount(2);
  await page.clock.runFor(4900);
  await expect(toastItems(page).first()).not.toHaveAttribute('data-leaving');
  await page.clock.runFor(200);
  await expect(toastItems(page).first()).toHaveAttribute('data-leaving', '');
  expect(await style(toastItems(page).first(), 'animation-name')).toBe('eds-toast-exit');
  // The fade ends and the toast goes; Danger stays
  await expect(toastItems(page)).toHaveCount(1, { timeout: 2000 });
  await page.clock.runFor(60_000);
  await expect(toastItems(page)).toHaveCount(1);
});

test('hovering the stack pauses the timers', async ({ page }) => {
  await button(page, 'Toast Success').click();
  await toastItems(page).first().hover();
  await page.clock.runFor(10_000);
  await expect(toastItems(page).first()).not.toHaveAttribute('data-leaving');
  await page.mouse.move(5, 5);
  await page.clock.runFor(5100);
  await expect(toastItems(page)).toHaveCount(0, { timeout: 2000 });
});

test('at most 5 shown; the rest wait (C7)', async ({ page }) => {
  for (let i = 0; i < 7; i++) await button(page, 'Toast Warning').click();
  await expect(toastItems(page)).toHaveCount(5);
  await toastItems(page).first().getByRole('button', { name: 'Dismiss' }).click();
  await expect(toastItems(page)).toHaveCount(5);
  await expect(page.locator('.eds-toaster .eds-notification__title').last()).toHaveText(
    'Warning 6'
  );
});

test('an action runs and closes its toast', async ({ page }) => {
  await button(page, 'Toast with action').click();
  await toastItems(page).getByRole('button', { name: 'Reload' }).click();
  await expect(page.locator('#state')).toHaveText('Reload');
  await expect(toastItems(page)).toHaveCount(0, { timeout: 2000 });
});

test('screenshot', async ({ page }) => {
  await page.mouse.move(0, 0);
  await expect(page.locator('#size-m')).toHaveScreenshot('notification-m.png');
  await expect(page.locator('#options')).toHaveScreenshot('notification-options.png');
});
