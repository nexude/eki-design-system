// Tag, IconTag and Choice in a real browser (code Tag plan T2, T5–T8, T10,
// T13), against /tag. Colours are compared with the tokens as the browser
// resolves them, so the checks hold in Light and Dark.
import { expect, test, type Locator, type Page } from '@playwright/test';

test.beforeEach(async ({ page }) => {
  await page.goto('/tag');
  await page.locator('html[data-hydrated]').waitFor({ state: 'attached' });
});

/** A token as the browser resolves it, e.g. 'color-surface-raised' → 'rgb(…)' */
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
/** The inset border colour drawn with box-shadow */
const border = async (l: Locator) => (await style(l, 'box-shadow')).match(/rgba?\([^)]*\)/)?.[0];

test('heights 24 / 40; IconTags are squares; the Size switch doesn’t change tags (T2)', async ({
  page
}) => {
  for (const [size, px] of [
    ['s', 24],
    ['m', 40]
  ] as const) {
    for (const t of await page.locator(`#size-${size} .eds-tag`).all()) {
      expect(Math.round((await box(t)).height), await t.innerText()).toBe(px);
    }
    for (const t of await page.locator(`#icontag-${size} .eds-tag`).all()) {
      const b = await box(t);
      expect([Math.round(b.width), Math.round(b.height)]).toEqual([px, px]);
    }
  }
  await page.locator('select[name="size"]').selectOption('l');
  expect(Math.round((await box(page.locator('#informative-m .eds-tag').first())).height)).toBe(40);
});

test('colours per variant follow the tokens (§1 table)', async ({ page }) => {
  const [gym, , warning] = await page.locator('#informative-m .eds-tag').all();
  expect(await style(gym, 'background-color')).toBe(await token(page, 'color-surface-raised'));
  expect(await style(gym, 'color')).toBe(await token(page, 'color-text-secondary', 'color'));
  expect(await style(warning, 'background-color')).toBe(
    await token(page, 'color-surface-warning-subtle')
  );
  expect(await style(warning, 'color')).toBe(await token(page, 'color-text-warning', 'color'));

  const link = page.locator('#link-m .eds-tag').first();
  expect(await border(link)).toBe(await token(page, 'color-border-brand', 'color'));
  expect(await style(link, 'color')).toBe(await token(page, 'color-text-brand', 'color'));

  const [off, on] = await page.locator('#selectable-m .eds-tag').all();
  expect(await border(off)).toBe(await token(page, 'color-border-input', 'color'));
  expect(await style(off, 'background-color')).toBe(await token(page, 'color-surface-raised'));
  expect(await style(on, 'background-color')).toBe(await token(page, 'color-surface-inverse'));
  expect(await style(on, 'color')).toBe(await token(page, 'color-text-inverse', 'color'));
  expect(await style(on, 'font-weight')).toBe('700');
  // Icons take the Graphic counterpart
  const icon = page.locator('#selectable-m .eds-tag').nth(4).locator('svg');
  expect(await style(icon, 'color')).toBe(await token(page, 'color-graphic-primary', 'color'));
});

test('hover: the border on unselected Selectable, a state layer on Link and Selected (T6)', async ({
  page
}) => {
  const off = page.locator('#selectable-m .eds-tag').first();
  await off.hover();
  await expect.poll(() => border(off)).toBe(await token(page, 'color-border-strong', 'color'));
  expect(await style(off, 'opacity', '::before')).toBe('0');

  const on = page.locator('#selectable-m .eds-tag').nth(1);
  await on.hover();
  await expect.poll(() => style(on, 'opacity', '::before')).toBe('0.08');

  const link = page.locator('#link-m .eds-tag').first();
  await link.hover();
  await expect.poll(() => style(link, 'opacity', '::before')).toBe('0.08');
  await page.mouse.down();
  await expect.poll(() => style(link, 'opacity', '::before')).toBe('0.12');
  await page.mouse.up();
});

test('selecting doesn’t change the width (T5, Conventions §4)', async ({ page }) => {
  for (const size of ['s', 'm']) {
    const t = page.locator(`#selectable-${size} .eds-tag`).first();
    const before = (await box(t)).width;
    await t.click();
    await expect(t).toHaveAttribute('aria-pressed', 'true');
    expect((await box(t)).width).toBe(before);
  }
  // In a Choice, moving the selection keeps every item's width
  const items = page.locator('#choice-m [aria-label="Day"] .eds-tag');
  const widths = async () =>
    Promise.all((await items.all()).map(async (i) => (await box(i)).width));
  const before = await widths();
  await items.nth(2).click();
  expect(await widths()).toEqual(before);
});

test('Choice: neighbours overlap by one stroke; hover and focus go on top (T7)', async ({
  page
}) => {
  const items = page.locator('#choice-m [aria-label="Day"] .eds-tag');
  const [a, b] = [await box(items.nth(0)), await box(items.nth(1))];
  expect(Math.round(b.x - (a.x + a.width))).toBe(-1);
  await items.nth(1).hover();
  expect(await style(items.nth(1), 'z-index')).toBe('2');
  expect(await border(items.nth(1))).toBe(await token(page, 'color-border-strong', 'color'));
});

test('focus: the two-tone ring on keyboard focus only', async ({ page }) => {
  const t = page.locator('#toggle');
  await t.click();
  expect(await style(t, 'outline-style')).toBe('none');
  await page.keyboard.press('Shift+Tab');
  await page.keyboard.press('Tab');
  await expect(t).toBeFocused();
  expect(await style(t, 'outline-style')).toBe('solid');
  expect(await style(t, 'outline-color')).toBe(await token(page, 'color-border-focus', 'color'));
});

test('Choice keyboard: one Tab stop, arrows select and skip disabled (T10)', async ({ page }) => {
  const group = page.locator('#drinks');
  await group.getByRole('radio', { name: '1 drink' }).click();
  await page.keyboard.press('ArrowRight');
  await expect(group.getByRole('radio', { name: '5+' })).toBeFocused();
  await expect(page.locator('#drinks-value')).toHaveText('Drinks: 5');
  await page.keyboard.press('ArrowRight');
  await expect(group.getByRole('radio', { name: '0 drinks' })).toBeFocused();
  await page.keyboard.press('Tab');
  // Tab leaves the group: it has a single Tab stop
  expect(await group.evaluate((g) => g.contains(document.activeElement))).toBe(false);
});

test('hit area: 44 px around S tags, only vertical inside a Choice (T8)', async ({ page }) => {
  const hitAt = (x: number, y: number) =>
    page.evaluate(
      ([x, y]) => document.elementFromPoint(x, y)?.closest('.eds-tag')?.textContent?.trim() ?? null,
      [x, y]
    );
  const solo = page.locator('#selectable-s .eds-tag').first();
  await solo.scrollIntoViewIfNeeded();
  const s = await box(solo);
  expect(await hitAt(s.x + s.width / 2, s.y - 8)).toBe('Strength');

  const item = page.locator('#choice-s [aria-label="Day"] .eds-tag').nth(1);
  const c = await box(item);
  expect(await hitAt(c.x + c.width / 2, c.y - 8)).toBe('Free');
  // just past the item's start edge is the neighbour, not this item
  expect(await hitAt(c.x - 3, c.y + c.height / 2)).toBe('Work');
});

test('removable: the remove button removes the tag', async ({ page }) => {
  await page.getByRole('button', { name: 'Remove Svelte' }).click();
  await expect(page.getByRole('button', { name: 'Remove Svelte' })).toHaveCount(0);
});

test('screenshot', async ({ page }) => {
  await page.mouse.move(0, 0);
  await expect(page.locator('.stage')).toHaveScreenshot('tag-demo.png');
});

test('stacked Choice: items share the width, emoji above label, two heights tall (#69)', async ({
  page
}) => {
  const group = page.locator('#mood [role="radiogroup"]');
  const items = group.getByRole('radio');
  const g = await box(group);
  const boxes = await Promise.all((await items.all()).map(box));
  const widths = boxes.map((b) => Math.round(b.width));
  expect(Math.max(...widths) - Math.min(...widths)).toBeLessThanOrEqual(1);
  expect(Math.round(boxes.at(-1)!.x + boxes.at(-1)!.width)).toBe(Math.round(g.x + g.width));
  const height = await page.evaluate(() => {
    const t = document.querySelector('#mood .eds-tag') as HTMLElement;
    return (
      t.getBoundingClientRect().height /
      parseFloat(getComputedStyle(t).getPropertyValue('--component-height'))
    );
  });
  expect(height).toBeCloseTo(2, 1);
  const first = items.first();
  const emoji = await box(first.locator('.eds-tag__emoji'));
  const label = await box(first.locator('.eds-tag__label'));
  expect(emoji.y + emoji.height).toBeLessThanOrEqual(label.y + 1);
});

test('stacked Choice fits 320 px without sideways scroll', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 800 });
  const overflow = await page.evaluate(() => {
    const g = document.querySelector('#mood [role="radiogroup"]') as HTMLElement;
    return g.scrollWidth - g.clientWidth;
  });
  expect(overflow).toBeLessThanOrEqual(0);
});

test('deselectable Choice: Space on the checked item clears it (#68)', async ({ page }) => {
  const group = page.locator('#mood');
  const good = group.getByRole('radio', { name: 'Good' });
  await good.click();
  await expect(page.locator('#mood-value')).toHaveText('Mood: good');
  await page.keyboard.press('Space');
  await expect(page.locator('#mood-value')).toHaveText('Mood: none');
  await page.keyboard.press('ArrowRight');
  await expect(page.locator('#mood-value')).toHaveText('Mood: fantastic');
});

test('stacked Choice with icons: the icon sits above the label at Icon/Size (#69)', async ({
  page
}) => {
  const item = page.locator('#stacked-icons').getByRole('radio', { name: 'List' });
  const icon = await box(item.locator('svg.eds-icon:visible').first());
  const label = await box(item.locator('.eds-tag__label'));
  expect(icon.y + icon.height).toBeLessThanOrEqual(label.y + 1);
  const size = await item.evaluate((el) =>
    parseFloat(getComputedStyle(el).getPropertyValue('--icon-size'))
  );
  expect(Math.round(icon.width)).toBe(size);
  // Centred over the label
  expect(Math.abs(icon.x + icon.width / 2 - (label.x + label.width / 2))).toBeLessThanOrEqual(1);
});

test('dropdown: a menu trigger with the Selectable look; it never toggles itself (#77)', async ({
  page
}) => {
  const tag = page.locator('#dropdown');
  await expect(tag).not.toHaveAttribute('aria-pressed');
  await expect(tag).toHaveAttribute('aria-haspopup', 'menu');
  expect(await style(tag, 'background-color')).toBe(await token(page, 'color-surface-raised'));
  // Menus close on page scroll (S1): scroll first, so the click's own
  // scroll-into-view doesn't close the menu it opens
  await tag.scrollIntoViewIfNeeded();
  await page.waitForTimeout(100);
  await tag.click();
  await expect(tag).toHaveAttribute('aria-expanded', 'true');
  await expect(tag).not.toHaveAttribute('data-selected');
  // The chevron points up while the menu is open
  await expect.poll(() => style(tag.locator('.eds-icon').last(), 'rotate')).toBe('180deg');
  await page.getByRole('menuitemcheckbox', { name: 'Garden' }).click();
  await page.keyboard.press('Escape');
  await expect(tag).toHaveAttribute('aria-expanded', 'false');
  // A filter is applied: the app sets the Selected look and the label
  await expect(tag).toHaveText('Garden');
  await expect(tag).toHaveAttribute('data-selected', '');
  expect(await style(tag, 'background-color')).toBe(await token(page, 'color-surface-inverse'));
});
