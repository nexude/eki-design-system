// RatingInput in a real browser (#115), against /rating. Colours are compared
// with the tokens as the browser resolves them, so the checks hold in Light
// and Dark.
import { expect, test, type Locator, type Page } from '@playwright/test';

test.beforeEach(async ({ page }) => {
  await page.goto('/rating');
  await page.locator('html[data-hydrated]').waitFor({ state: 'attached' });
});

const token = (page: Page, name: string) =>
  page.evaluate((name) => {
    const probe = document.createElement('div');
    probe.style.color = `var(--${name})`;
    document.querySelector('.stage')!.append(probe);
    const value = getComputedStyle(probe).color;
    probe.remove();
    return value;
  }, name);
const style = (l: Locator, prop: string) =>
  l.evaluate((e, prop) => getComputedStyle(e).getPropertyValue(prop), prop);
const box = async (l: Locator) => (await l.boundingBox())!;
const row = (page: Page, section: string, name: string) =>
  page.locator(`#${section} .eds-rating`, {
    has: page.getByRole('slider', { name, exact: true })
  });
const fills = (r: Locator) =>
  r.locator('.eds-rating__star').evaluateAll((s) => s.map((e) => (e as SVGElement).dataset.fill));
const value = (page: Page) => page.locator('#rating-value');

/** The middle of a zone: 0.5 is the first half of star 1, 5 the second half of star 5 */
async function zone(r: Locator, rating: number) {
  // page.mouse doesn't scroll
  await r.scrollIntoViewIfNeeded();
  const b = await box(r);
  const padding = parseFloat(await style(r, 'padding-left'));
  const stars = b.width - 2 * padding;
  return [b.x + padding + (stars * (rating * 2 - 0.5)) / 10, b.y + b.height / 2] as const;
}

test('sizes: 24 px stars in a 40 px row at M, 16 in 24 at S, with side padding', async ({
  page
}) => {
  for (const [size, star, height, padding] of [
    ['m', 24, 40, 8],
    ['s', 16, 24, 4]
  ] as const) {
    const r = row(page, `rating-${size}`, 'No rating');
    const b = await box(r);
    expect([Math.round(b.width), Math.round(b.height)]).toEqual([star * 5 + 2 * padding, height]);
    const first = await box(r.locator('svg').first());
    expect([Math.round(first.x - b.x), Math.round(first.width)]).toEqual([padding, star]);
  }
});

test('colours: empty, filled and disabled', async ({ page }) => {
  const r = row(page, 'rating-m', 'Half stars');
  const outline = r.locator('.eds-rating__outline').last();
  expect(await style(outline, 'fill')).toBe(await token(page, 'color-surface-raised'));
  expect(await style(outline, 'stroke')).toBe(await token(page, 'color-graphic-secondary'));
  expect(await style(r.locator('.eds-rating__fill').first(), 'fill')).toBe(
    await token(page, 'color-graphic-primary')
  );
  const off = row(page, 'rating-m', 'Disabled with a value');
  expect(await style(off.locator('.eds-rating__outline').last(), 'fill')).toBe('none');
  expect(await style(off.locator('.eds-rating__outline').last(), 'stroke')).toBe(
    await token(page, 'color-border-disabled')
  );
  expect(await style(off.locator('.eds-rating__fill').first(), 'fill')).toBe(
    await token(page, 'color-graphic-disabled')
  );
});

for (const size of ['m', 's']) {
  test(`hover previews both zones of a star, also below the value (${size})`, async ({ page }) => {
    const r = row(page, `rating-${size}`, 'Half stars');
    await page.mouse.move(...(await zone(r, 4.5)));
    expect(await fills(r)).toEqual(['full', 'full', 'full', 'full', 'half']);
    await page.mouse.move(...(await zone(r, 5)));
    expect(await fills(r)).toEqual(Array(5).fill('full'));
    expect(await style(r.locator('.eds-rating__layer').first(), 'opacity')).toBe('0.08');
    await page.mouse.move(...(await zone(r, 1.5)));
    expect(await fills(r)).toEqual(['full', 'half', 'empty', 'empty', 'empty']);
    await expect
      .poll(() => style(r.locator('.eds-rating__outline').last(), 'stroke'))
      .toBe(await token(page, 'color-border-strong'));
    await page.mouse.move(0, 0);
    expect(await fills(r)).toEqual(['full', 'full', 'full', 'half', 'empty']);
  });
}

test('a click sets the rating; a click on the current one clears it', async ({ page }) => {
  const r = row(page, 'behaviour', 'Your rating');
  await page.mouse.click(...(await zone(r, 4.5)));
  await expect(value(page)).toHaveText('4.5');
  await expect(r.getByRole('slider')).toBeFocused();
  await page.mouse.click(...(await zone(r, 4.5)));
  await expect(value(page)).toHaveText('null');
  // The result shows, although the pointer is still over the star
  expect(await fills(r)).toEqual(Array(5).fill('empty'));
  await page.mouse.move(...(await zone(r, 2)));
  expect(await fills(r)).toEqual(['full', 'full', 'empty', 'empty', 'empty']);
});

test('a drag sets where it ends, also outside the row and back on the value', async ({ page }) => {
  const r = row(page, 'behaviour', 'Your rating');
  await page.mouse.move(...(await zone(r, 1)));
  await page.mouse.down();
  await page.mouse.move(...(await zone(r, 2.5)));
  await expect(value(page)).toHaveText('3.5');
  await page.mouse.up();
  await expect(value(page)).toHaveText('2.5');
  const [x, y] = await zone(r, 2.5);
  await page.mouse.down();
  await page.mouse.move(x + 40, y);
  await page.mouse.move(x, y);
  await page.mouse.up();
  await expect(value(page)).toHaveText('2.5');
  await page.mouse.down();
  await page.mouse.move(x + 400, y);
  await page.mouse.up();
  await expect(value(page)).toHaveText('5');
});

test('keyboard: arrows, Home, End and Delete', async ({ page }) => {
  const input = page.locator('#behaviour').getByRole('slider');
  await input.focus();
  for (const [key, expected] of [
    ['ArrowRight', '4'],
    ['ArrowDown', '3.5'],
    ['End', '5'],
    ['Home', '0.5'],
    ['ArrowLeft', 'null'],
    ['ArrowUp', '0.5'],
    ['Delete', 'null']
  ]) {
    await page.keyboard.press(key);
    await expect(value(page)).toHaveText(expected);
  }
});

test('focus: one ring around the row, keyboard only', async ({ page }) => {
  const r = row(page, 'behaviour', 'Your rating');
  await page.mouse.click(...(await zone(r, 2)));
  expect(await style(r, 'outline-style')).toBe('none');
  await page.keyboard.press('Shift+Tab');
  await page.keyboard.press('Tab');
  await expect(r.getByRole('slider')).toBeFocused();
  expect(await style(r, 'outline-style')).toBe('solid');
  expect(await style(r, 'outline-color')).toBe(await token(page, 'color-border-focus'));
});

test('a click in the side padding sets the nearest end', async ({ page }) => {
  const r = row(page, 'behaviour', 'Your rating');
  await r.scrollIntoViewIfNeeded();
  const b = await box(r);
  await page.mouse.click(b.x + 2, b.y + b.height / 2);
  await expect(value(page)).toHaveText('0.5');
  await page.mouse.click(b.x + b.width - 2, b.y + b.height / 2);
  await expect(value(page)).toHaveText('5');
});

test('disabled ignores the pointer', async ({ page }) => {
  const r = row(page, 'rating-m', 'Disabled with a value');
  await page.mouse.click(...(await zone(r, 1)));
  expect(await fills(r)).toEqual(['full', 'full', 'full', 'half', 'empty']);
});

test('right to left: the row and its zones are mirrored', async ({ page }) => {
  await page.evaluate(() => (document.documentElement.dir = 'rtl'));
  const r = row(page, 'behaviour', 'Your rating');
  await r.scrollIntoViewIfNeeded();
  const b = await box(r);
  await page.mouse.click(b.x + b.width - 5, b.y + b.height / 2);
  await expect(value(page)).toHaveText('0.5');
});

test('hit area: S rows reach 44 px, and the label keeps its own clicks', async ({ page }) => {
  const r = row(page, 'rating-s', 'No rating');
  const b = await box(r);
  const at = (y: number) =>
    page.evaluate(([x, y]) => document.elementFromPoint(x, y)?.className.toString(), [
      b.x + 8,
      y
    ] as const);
  expect(await at(b.y + b.height + 8)).toBe('eds-rating');
  expect(await at(b.y - 8)).toContain('eds-field__label');
});

test('read only: the same box as the input, no hover, no focus stop', async ({ page }) => {
  for (const [i, size] of [
    [136, 40],
    [88, 24]
  ].entries()) {
    const r = page.getByRole('img', { name: 'My rating: 3.5 out of 5' }).nth(i);
    const b = await box(r);
    expect([Math.round(b.width), Math.round(b.height)]).toEqual(size);
    await page.mouse.move(...(await zone(r, 5)));
    expect(await fills(r)).toEqual(['full', 'full', 'full', 'half', 'empty']);
    expect(await style(r, 'cursor')).toBe('auto');
    const quiet = await token(page, 'color-graphic-secondary');
    const [fill, outline] = [r.locator('.eds-rating__fill'), r.locator('.eds-rating__outline')];
    expect(await style(fill.first(), 'fill')).toBe(quiet);
    expect(await style(fill.last(), 'stroke')).toBe(quiet);
    expect(await style(outline.last(), 'stroke')).toBe(quiet);
    expect(await style(outline.last(), 'fill')).toBe('none');
  }
  await expect(page.locator('#read-only :is(input, button, a, [tabindex])')).toHaveCount(0);
});

test('screenshot', async ({ page }) => {
  await page.mouse.move(0, 0);
  await expect(page.locator('.stage')).toHaveScreenshot('rating-demo.png');
});
