// Panel in a real browser (code Card and Panel plan C10–C12, F7, F8), against /panel.
import { expect, test, type Locator, type Page } from '@playwright/test';

test.beforeEach(async ({ page }) => {
  await page.goto('/panel');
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
const height = async (l: Locator) => Math.round((await l.boundingBox())!.height);
const panels = (page: Page, size: string) => page.locator(`#size-${size} .eds-panel`);

test('heights follow Figma: header Component/Height, divider outside it', async ({ page }) => {
  // Outline Link, Outline Accordion, Muted Link, Muted Accordion
  const expected = { m: [94, 94, 92, 92], l: [132, 132, 128, 128] };
  for (const [size, hs] of Object.entries(expected)) {
    for (const [i, h] of hs.entries()) expect(await height(panels(page, size).nth(i))).toBe(h);
    expect(await height(panels(page, size).first().locator('.eds-panel__header'))).toBe(
      size === 'm' ? 41 : 58
    );
  }
});

test('title: Label Bold, uppercase, Text/Secondary', async ({ page }) => {
  const title = panels(page, 'm').first().locator('.eds-panel__title');
  expect(await style(title, 'font-weight')).toBe('700');
  expect(await style(title, 'text-transform')).toBe('uppercase');
  expect(await style(title, 'color')).toBe(await token(page, 'color-text-secondary', 'color'));
});

test('muted: a filled step with a Surface/Background divider', async ({ page }) => {
  const muted = panels(page, 'm').nth(2);
  expect(await style(muted, 'background-color')).toBe(
    await token(page, 'color-surface-foreground')
  );
  expect(await style(muted.locator('.eds-panel__header'), 'border-bottom-color')).toBe(
    await token(page, 'color-surface-background', 'color')
  );
});

test('L: content gap Space/16, controls M (F8)', async ({ page }) => {
  const full = panels(page, 'l').nth(4);
  expect(await style(full.locator('.eds-panel__content'), 'row-gap')).toBe('16px');
  expect(await height(full.getByRole('button', { name: 'Action' }).first())).toBe(40);
  expect(await height(full.getByRole('link', { name: 'Open Full' }))).toBe(40);
});

test('folding keeps the body mounted; the chevron turns (C11)', async ({ page }) => {
  const groceries = page.locator('#groceries');
  await page.locator('#draft').fill('milk');
  const toggle = groceries.getByRole('button', { name: 'Collapse Groceries' });
  await expect.poll(() => style(toggle.locator('svg'), 'rotate')).toBe('180deg');
  await toggle.click();
  await expect(page.locator('#state')).toHaveText('Groceries folded, added 0, draft "milk"');
  await expect(page.locator('#draft')).toBeHidden();
  expect(await height(groceries)).toBe(40);
  await groceries.getByRole('button', { name: 'Expand Groceries' }).click();
  await expect(page.locator('#draft')).toHaveValue('milk');
  await groceries.getByRole('button', { name: 'Add' }).click();
  await expect(page.locator('#state')).toContainText('added 1');
});

test('screenshot', async ({ page }) => {
  await page.mouse.move(0, 0);
  await expect(page.locator('.stage')).toHaveScreenshot('panel-demo.png');
});
