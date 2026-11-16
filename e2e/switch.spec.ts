// Switch in a real browser (code ListItem plan C2, C6–C9), against /switch.
import { expect, test, type Locator, type Page } from '@playwright/test';

test.beforeEach(async ({ page }) => {
  await page.goto('/switch');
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
const border = async (l: Locator) => (await style(l, 'box-shadow')).match(/rgba?\([^)]*\)/)?.[0];

test('tracks are 80 × 40 / 48 × 24; the thumb is half (C6)', async ({ page }) => {
  for (const [size, w, h] of [
    ['m', 80, 40],
    ['s', 48, 24]
  ] as const) {
    const sw = page.locator(`#switch-${size}`).getByRole('switch', { name: 'Off', exact: true });
    const b = await box(sw);
    expect([Math.round(b.width), Math.round(b.height)]).toEqual([w, h]);
    const thumb = page.locator(`#switch-${size} .eds-switch__thumb`).first();
    expect(Math.round((await box(thumb)).width)).toBe(w / 2 - 1);
  }
});

test('on: the start half filled, the thumb at the end, Border/Contrast', async ({ page }) => {
  const on = page.locator('#switch-m').getByRole('switch', { name: 'On', exact: true });
  expect(await border(on)).toBe(await token(page, 'color-border-contrast', 'color'));
  const track = page.locator('#switch-m .eds-switch__track').nth(1);
  const fill = track.locator('.eds-switch__fill');
  expect(await style(fill, 'opacity')).toBe('1');
  expect(await style(fill, 'background-color')).toBe(await token(page, 'color-surface-inverse'));
  const t = await box(track);
  await expect
    .poll(async () => Math.round((await box(track.locator('.eds-switch__thumb'))).x - t.x))
    .toBe(40);
});

test('click and Space switch it; hover on adds the state layer', async ({ page }) => {
  const dark = page.locator('#dark');
  await dark.click();
  await expect(page.locator('#dark-value')).toHaveText('Dark mode: on');
  await page.keyboard.press('Space');
  await expect(page.locator('#dark-value')).toHaveText('Dark mode: off');
  const off = page.locator('#switch-m').getByRole('switch', { name: 'Off', exact: true });
  await off.hover();
  await expect.poll(() => border(off)).toBe(await token(page, 'color-border-strong', 'color'));
  const onTrack = page.locator('#switch-m .eds-switch__track').nth(1);
  await onTrack.hover();
  await expect.poll(() => style(onTrack.locator('.eds-switch__layer'), 'opacity')).toBe('0.08');
});

test('disabled: Border/Disabled and Surface/DisabledStrong', async ({ page }) => {
  const dis = page.locator('#switch-m').getByRole('switch', { name: 'On disabled' });
  expect(await border(dis)).toBe(await token(page, 'color-border-disabled', 'color'));
  const fill = page.locator('#switch-m .eds-switch__track').nth(3).locator('.eds-switch__fill');
  expect(await style(fill, 'background-color')).toBe(
    await token(page, 'color-surface-disabled-strong')
  );
});

test('screenshot', async ({ page }) => {
  await page.mouse.move(0, 0);
  await expect(page.locator('.stage')).toHaveScreenshot('switch-demo.png');
});
