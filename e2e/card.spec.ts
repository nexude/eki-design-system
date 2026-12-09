// Card in a real browser (code Card and Panel plan C4–C8, F4), against /card.
import { expect, test, type Locator, type Page } from '@playwright/test';

test.beforeEach(async ({ page }) => {
  await page.goto('/card');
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
const card = (page: Page, size: string, surface: string, title: string) =>
  page.locator(`#size-${size} .grid[data-surface="${surface}"] .eds-card`).filter({
    has: page.locator('.eds-card__title', { hasText: new RegExp(`^${title}$`) })
  });

test('padding, gaps and heights follow Figma (M 129 px, L padding 24)', async ({ page }) => {
  const m = card(page, 'm', 'raised', 'Static');
  expect(Math.round((await box(m)).height)).toBe(129);
  const content = (l: Locator) => l.locator('.eds-card__content');
  expect(await style(content(m), 'padding-top')).toBe('16px');
  expect(await style(content(m), 'row-gap')).toBe('12px');
  const l = card(page, 'l', 'raised', 'Static');
  expect(await style(content(l), 'padding-top')).toBe('24px');
  expect(await style(content(l), 'row-gap')).toBe('16px');
  expect(await style(l, 'border-top-width')).toBe('2px');
  // The menu: IconButton S in M cards, M in L cards (F5)
  expect((await box(m.locator('.eds-card__menu .eds-button'))).height).toBe(24);
  expect((await box(l.locator('.eds-card__menu .eds-button'))).height).toBe(40);
});

test('surfaces and borders (F4)', async ({ page }) => {
  const subtle = await token(page, 'color-border-subtle', 'color');
  const input = await token(page, 'color-border-input', 'color');
  expect(await style(card(page, 'm', 'raised', 'Static'), 'border-top-color')).toBe(subtle);
  expect(await style(card(page, 'm', 'raised', 'Clickable'), 'border-top-color')).toBe(input);
  expect(await style(card(page, 'm', 'raised', 'Selectable'), 'border-top-color')).toBe(input);
  expect(await style(card(page, 'm', 'raised', 'Static'), 'background-color')).toBe(
    await token(page, 'color-surface-raised')
  );
  expect(await style(card(page, 'm', 'outline', 'Static'), 'background-color')).toBe(
    'rgba(0, 0, 0, 0)'
  );
  const muted = card(page, 'm', 'muted', 'Static');
  expect(await style(muted, 'background-color')).toBe(
    await token(page, 'color-surface-foreground')
  );
  expect(await style(muted, 'border-top-width')).toBe('0px');
  // Selected: the inset Border/Contrast ring
  expect(await style(card(page, 'm', 'raised', 'Selected'), 'box-shadow', '::after')).toContain(
    'inset'
  );
});

test('selected ring follows the input, also with an unbound group', async ({ page }) => {
  const ring = (title: string) => style(card(page, 'm', 'raised', title), 'box-shadow', '::after');
  expect(await ring('Selected')).toContain('inset');
  expect(await ring('Selectable')).toBe('none');
  // The demo grid passes group="b" without binding it, so each card keeps its own copy
  await card(page, 'm', 'raised', 'Selectable').click({ position: { x: 20, y: 40 } });
  await expect.poll(() => ring('Selectable')).toContain('inset');
  expect(await ring('Selected')).toBe('none');
});

test('hover and pressed: state layer + Border/Strong on clickable cards only', async ({ page }) => {
  const strong = await token(page, 'color-border-strong', 'color');
  const clickable = card(page, 'm', 'raised', 'Clickable');
  await clickable.hover();
  await expect.poll(() => style(clickable, 'opacity', '::before')).toBe('0.08');
  await expect.poll(() => style(clickable, 'border-top-color')).toBe(strong);
  await page.mouse.down();
  await expect.poll(() => style(clickable, 'opacity', '::before')).toBe('0.12');
  await page.mouse.up();
  const plain = card(page, 'm', 'raised', 'Static');
  await plain.hover();
  expect(await style(plain, 'opacity', '::before')).toBe('0');
});

test('focus: the outset ring on the card, for the title link and the indicator', async ({
  page
}) => {
  const ring = await token(page, 'color-border-focus', 'color');
  const counter = page.locator('#counter');
  const target = counter.getByRole('button', { name: 'Count clicks' });
  await target.focus();
  await page.keyboard.press('Shift+Tab');
  await page.keyboard.press('Tab');
  await expect(target).toBeFocused();
  expect(await style(counter, 'outline-color')).toBe(ring);

  const extras = page.locator('#extras');
  const box = extras.getByRole('checkbox');
  await box.focus();
  await page.keyboard.press('Shift+Tab');
  await page.keyboard.press('Tab');
  await expect(box).toBeFocused();
  expect(await style(extras, 'outline-color')).toBe(ring);
  expect(await style(box, 'outline-style')).toBe('none');
});

test('behaviour: the whole card selects; the menu is its own target', async ({ page }) => {
  // The hit area and the stretched link lie over the text, so click the card
  const team = page.locator('#plans .eds-card').nth(1);
  await team.click({ position: { x: 20, y: 40 } });
  await page.locator('#extras').click({ position: { x: 20, y: 40 } });
  await page.locator('#counter').click({ position: { x: 20, y: 50 } });
  await page.locator('#counter').getByRole('button', { name: 'More actions' }).click();
  await expect(page.locator('#state')).toHaveText('Plan team, extras on, clicks 1, menu 1');
  await page.locator('#plans').getByRole('radio', { name: 'Team plan' }).focus();
  await page.keyboard.press('ArrowLeft');
  await expect(page.locator('#state')).toContainText('Plan basic');
});

test('the arrow: off leaves the menu at the end; a swapped icon takes its spot (#76, #66)', async ({
  page
}) => {
  const plain = page.locator('#no-arrow');
  await expect(plain.locator('.eds-card__arrow')).toHaveCount(0);
  const header = await plain.locator('.eds-card__header').boundingBox();
  const menu = await plain.locator('.eds-card__menu').boundingBox();
  expect(Math.round(menu!.x + menu!.width)).toBe(Math.round(header!.x + header!.width));

  const external = page.locator('#external');
  const arrow = external.locator('.eds-card__arrow svg');
  await expect(arrow).toHaveCSS('width', '24px');
  await expect(external.locator('.eds-card__arrow')).toHaveCSS(
    'color',
    await page.evaluate(() => {
      const probe = document.createElement('span');
      probe.style.color = 'var(--color-graphic-secondary)';
      document.body.append(probe);
      const c = getComputedStyle(probe).color;
      probe.remove();
      return c;
    })
  );
  const link = external.getByRole('link', { name: 'Opens another site' });
  await expect(link).toHaveAttribute('target', '_blank');
  await expect(link).toHaveAttribute('rel', 'noopener noreferrer');
});

test('screenshot', async ({ page }) => {
  await page.mouse.move(0, 0);
  await expect(page.locator('.stage')).toHaveScreenshot('card-demo.png');
});
