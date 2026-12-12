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
  // Outline Link, Tabs, Accordion, then Muted Link, Tabs, Accordion
  const expected = { m: [94, 94, 94, 92, 92, 92], l: [132, 132, 132, 128, 128, 128] };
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
  const muted = panels(page, 'm').nth(3);
  expect(await style(muted, 'background-color')).toBe(
    await token(page, 'color-surface-foreground')
  );
  expect(await style(muted.locator('.eds-panel__header'), 'border-bottom-color')).toBe(
    await token(page, 'color-surface-background', 'color')
  );
});

test('L: content gap Space/16, controls M (F8)', async ({ page }) => {
  const full = panels(page, 'l').nth(6);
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

test('footer: Component/Height, the header divider above it, after the content (#75)', async ({
  page
}) => {
  for (const [surface, divider] of [
    ['outline', 'color-border-subtle'],
    ['muted', 'color-surface-background']
  ] as const) {
    for (const [size, h, stroke] of [
      ['m', 41, '1px'],
      ['l', 58, '2px']
    ] as const) {
      const panel = page.locator(`#bar-${surface}-${size}`);
      const bar = panel.locator('.eds-panel__footer');
      expect(await height(bar)).toBe(h);
      expect(await style(bar, 'border-top-width')).toBe(stroke);
      expect(await style(bar, 'border-top-color')).toBe(await token(page, divider, 'color'));
      expect(await style(bar, 'padding-left')).toBe('8px');
      // The same height as the header
      expect(await height(bar)).toBe(await height(panel.locator('.eds-panel__header')));
    }
  }
});

test('the footer stays put while the body scrolls; folded, it hides (#75)', async ({ page }) => {
  const panel = page.locator('#bar-outline-m');
  const list = panel.locator('.eds-panel__content');
  expect(await list.evaluate((e) => e.scrollHeight > e.clientHeight)).toBe(true);
  const p = (await panel.boundingBox())!;
  const bar = (await panel.locator('.eds-panel__footer').boundingBox())!;
  // The bar ends at the panel's inner bottom edge (1 px border)
  expect(Math.round(p.y + p.height - (bar.y + bar.height))).toBe(1);
  await list.evaluate((e) => (e.scrollTop = e.scrollHeight));
  const after = (await panel.locator('.eds-panel__footer').boundingBox())!;
  expect(after.y).toBe(bar.y);
  await expect(page.locator('#bar-folded .eds-panel__footer')).toBeHidden();
});

test('the content scrolls with the EDS scrollbar at the panel edge, in the end padding', async ({
  page
}) => {
  for (const [size, width, end] of [
    ['m', 8, '8px'],
    ['l', 16, '8px']
  ] as const) {
    const content = page.locator(`#bar-outline-${size} .eds-panel__content`);
    expect(await content.evaluate((e) => e.classList.contains('eds-scroll'))).toBe(true);
    expect(await style(content, 'overflow-y')).toBe('auto');
    expect(await style(content, 'scrollbar-gutter')).toBe('stable');
    // The end padding gives up the scrollbar's width
    expect(await style(content, 'padding-right')).toBe(end);
    const sb = await content.evaluate((e) => e.offsetWidth - e.clientWidth);
    expect(sb).toBe(width);
    // The scrollbar ends at the panel's inner edge (its 1 px border)
    const p = (await page.locator(`#bar-outline-${size}`).boundingBox())!;
    const c = (await content.boundingBox())!;
    expect(Math.round(p.x + p.width - (c.x + c.width))).toBe(size === 'm' ? 1 : 2);
  }
});

test('tabs fill the header after the title; the indicator sits on the divider', async ({
  page
}) => {
  for (const size of ['m', 'l']) {
    const panel = panels(page, size).nth(1);
    const header = (await panel.locator('.eds-panel__header').boundingBox())!;
    const tab = panel.getByRole('tab', { name: 'Overview' });
    const t = (await tab.boundingBox())!;
    // The header's height without its divider
    expect(Math.round(t.height)).toBe(size === 'm' ? 40 : 56);
    expect(Math.round(t.y)).toBe(Math.round(header.y));
    const title = (await panel.locator('.eds-panel__title').boundingBox())!;
    expect(t.x).toBeGreaterThanOrEqual(title.x + title.width - 0.5);
  }
  const files = panels(page, 'm').nth(1).getByRole('tab', { name: 'Files' });
  await files.click();
  await expect(files).toHaveAttribute('aria-selected', 'true');
});

test('without scrolls a panel is no scroll container: the wheel scrolls the page (#107)', async ({
  page
}) => {
  const content = panels(page, 'm').first().locator('.eds-panel__content');
  expect(await style(content, 'overflow-y')).toBe('visible');
  expect(await style(content, 'overscroll-behavior-y')).toBe('auto');
  expect(await content.evaluate((e) => e.classList.contains('eds-scroll'))).toBe(false);
  expect(await style(content, 'padding-right')).toBe('16px');
  await page.setViewportSize({ width: 1280, height: 600 });
  await content.scrollIntoViewIfNeeded();
  const before = await page.evaluate(() => scrollY);
  const box = (await content.boundingBox())!;
  await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
  await page.mouse.wheel(0, 200);
  await expect.poll(() => page.evaluate(() => scrollY)).toBeGreaterThan(before);
});

test('screenshot', async ({ page }) => {
  await page.mouse.move(0, 0);
  await expect(page.locator('.stage')).toHaveScreenshot('panel-demo.png');
});
