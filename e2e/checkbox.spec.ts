// Checkbox and RadioButton in a real browser (code ListItem plan C2–C10),
// against /checkbox. Colours are compared with the tokens as the browser
// resolves them, so the checks hold in Light and Dark.
import { expect, test, type Locator, type Page } from '@playwright/test';

test.beforeEach(async ({ page }) => {
  await page.goto('/checkbox');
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
const input = (page: Page, section: string, name: string) =>
  page.locator(`#${section}`).getByRole(section.startsWith('radio') ? 'radio' : 'checkbox', {
    name,
    exact: true
  });

test('rows and boxes are Component/Height: 40 px at M, 24 px at S', async ({ page }) => {
  for (const [size, px] of [
    ['m', 40],
    ['s', 24]
  ] as const) {
    for (const row of await page.locator(`#checkbox-${size} .eds-checkbox`).all())
      expect(Math.round((await box(row)).height)).toBe(px);
    for (const section of [`checkbox-${size}`, `radio-${size}`]) {
      const b = await box(input(page, section, 'Unchecked'));
      expect([Math.round(b.width), Math.round(b.height)]).toEqual([px, px]);
    }
  }
});

test('M: Space/16 to the text, a 32 px check and a 24 px radio dot', async ({ page }) => {
  const row = page.locator('#checkbox-m .eds-checkbox').first();
  expect(await style(row, 'column-gap')).toBe('16px');
  const check = page
    .locator('#checkbox-m .eds-checkbox')
    .nth(1)
    .locator('.eds-checkbox__check svg');
  expect(Math.round((await box(check)).width)).toBe(32);
  const dot = page.locator('#radio-m .eds-checkbox__dot').nth(1);
  await expect(dot).toBeVisible();
  expect(Math.round((await box(dot)).width)).toBe(24);
});

test('colours: rest, checked, radio ring and dot, disabled (§4)', async ({ page }) => {
  const off = input(page, 'checkbox-m', 'Unchecked');
  expect(await border(off)).toBe(await token(page, 'color-border-input', 'color'));
  expect(await style(off, 'background-color')).toBe(await token(page, 'color-surface-raised'));
  const on = input(page, 'checkbox-m', 'Checked');
  expect(await style(on, 'background-color')).toBe(await token(page, 'color-surface-inverse'));
  const mixed = input(page, 'checkbox-m', 'Mixed');
  await expect(
    page.locator('#checkbox-m .eds-checkbox').nth(2).locator('.eds-checkbox__minus')
  ).toBeVisible();
  // Set after hydration (a DOM property only), so it may still be fading in
  await expect
    .poll(() => style(mixed, 'background-color'))
    .toBe(await token(page, 'color-surface-inverse'));

  const radio = input(page, 'radio-m', 'Checked');
  expect(await border(radio)).toBe(await token(page, 'color-border-contrast', 'color'));
  expect(await style(radio, 'box-shadow')).toContain('2px');

  const dis = input(page, 'checkbox-m', 'Disabled');
  expect(await border(dis)).toBe(await token(page, 'color-border-disabled', 'color'));
  const radioDis = input(page, 'radio-m', 'Disabled');
  expect(await border(radioDis)).toBe(await token(page, 'color-border-disabled', 'color'));
  expect(await style(page.locator('#checkbox-m .eds-checkbox').nth(3), 'color')).toBe(
    await token(page, 'color-text-disabled', 'color')
  );
});

test('hover: unchecked changes its border, checked adds the state layer (C7)', async ({ page }) => {
  const off = input(page, 'checkbox-m', 'Unchecked');
  await page.getByText('Unchecked').first().hover();
  await expect.poll(() => border(off)).toBe(await token(page, 'color-border-strong', 'color'));
  await page.getByText('Checked', { exact: true }).first().hover();
  const layer = page.locator('#checkbox-m .eds-checkbox').nth(1).locator('.eds-checkbox__layer');
  await expect.poll(() => style(layer, 'opacity')).toBe('0.08');
});

test('focus: the outset ring on the box, keyboard only (C8)', async ({ page }) => {
  const off = input(page, 'checkbox-m', 'Unchecked');
  await off.click();
  expect(await style(off, 'outline-style')).toBe('none');
  await page.keyboard.press('Shift+Tab');
  await page.keyboard.press('Tab');
  await expect(off).toBeFocused();
  expect(await style(off, 'outline-color')).toBe(await token(page, 'color-border-focus', 'color'));
});

test('behaviour: mixed clears on click; radios move with arrow keys', async ({ page }) => {
  await page.locator('#all').click();
  await expect(page.locator('#all-value')).toHaveText('All: on');
  const group = page.locator('#frequency');
  await group.getByRole('radio', { name: 'Weekly' }).click();
  await page.keyboard.press('ArrowRight');
  await expect(group.getByRole('radio', { name: 'Monthly' })).toBeChecked();
  await expect(page.locator('#frequency-value')).toHaveText('Frequency: monthly');
});

test('to-do: checked is struck through in Text/Secondary', async ({ page }) => {
  const label = page.locator('.eds-checkbox:has(#milk) .eds-checkbox__label');
  expect(await style(label, 'text-decoration-line')).toBe('line-through');
  expect(await style(label, 'color')).toBe(await token(page, 'color-text-secondary', 'color'));
  await page.locator('#milk').click();
  expect(await style(label, 'text-decoration-line')).toBe('none');
});

test('hit area: S rows reach 44 px (C10)', async ({ page }) => {
  const row = page.locator('#checkbox-s .eds-checkbox').first();
  const b = await box(row);
  const hit = await page.evaluate(
    ([x, y]) => document.elementFromPoint(x, y)?.closest('.eds-checkbox')?.textContent?.trim(),
    [b.x + b.width / 2, b.y - 8]
  );
  expect(hit).toBe('Unchecked');
});

test('screenshot', async ({ page }) => {
  await page.mouse.move(0, 0);
  await expect(page.locator('.stage')).toHaveScreenshot('checkbox-demo.png');
});
