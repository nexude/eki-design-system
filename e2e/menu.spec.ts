// Menu in a real browser (code Menu plan §5, E1–E6, C4–C14), against /menu.
import { expect, test, type Locator, type Page } from '@playwright/test';

test.beforeEach(async ({ page }) => {
  await page.goto('/menu');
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
const trigger = (page: Page, scope: string, name: string) =>
  page.locator(scope).getByRole('button', { name, exact: true });
const menu = (page: Page) => page.locator('.eds-menu').first();
const menuItem = (page: Page, label: string) =>
  page.locator('.eds-menu__item').filter({
    has: page.locator('.eds-menu__label', { hasText: new RegExp(`^${label}$`, 'i') })
  });

// Placed, and past the enter animation (its nudge moves the box)
const settled = async (l: Locator) => {
  await expect(l).toHaveAttribute('data-placed', '');
  await l.evaluate((e) => Promise.all(e.getAnimations().map((a) => a.finished)));
};
const nextFrame = (page: Page) =>
  page.evaluate(() => new Promise((r) => requestAnimationFrame(() => setTimeout(r, 50))));
// The menu closes on resize (C5): let a viewport change land before opening
async function resize(page: Page, width: number, height: number) {
  await page.setViewportSize({ width, height });
  await page.waitForFunction((h) => window.innerHeight === h, height);
  await nextFrame(page);
}
// A page scroll closes the menu (C5), so scroll the trigger into view first
async function open(page: Page, scope: string, name: string) {
  await trigger(page, scope, name).scrollIntoViewIfNeeded();
  await nextFrame(page);
  await trigger(page, scope, name).click();
  await settled(menu(page));
}

test('sizes: items Component/Height, widths by size, label starts with the heading (E1, E6)', async ({
  page
}) => {
  for (const [size, height, width, inset] of [
    ['s', 24, 240, 12],
    ['m', 40, 320, 16],
    ['l', 56, 400, 24]
  ] as const) {
    await open(page, `#size-${size}`, 'Actions');
    const m = menu(page);
    // Inside the border (Component/Stroke: 2 px at L)
    const left = (await box(m)).x + (await m.evaluate((e) => e.clientLeft));
    expect(Math.round((await box(m)).width)).toBe(width);
    expect(Math.round((await box(menuItem(page, 'Rename'))).height)).toBe(height);
    const heading = await m.locator('.eds-menu__heading').evaluate((h) => {
      const r = document.createRange();
      r.selectNodeContents(h);
      return r.getBoundingClientRect().left;
    });
    expect(Math.round(heading - left)).toBe(inset);
    await page.keyboard.press('Escape');
    await expect(page.locator('.eds-menu')).toHaveCount(0);
  }
});

test('surface: raised, Border/Input, Shadow M, in the top layer (C4)', async ({ page }) => {
  await open(page, '#size-m', 'Actions');
  const m = menu(page);
  expect(await style(m, 'background-color')).toBe(await token(page, 'color-surface-raised'));
  expect(await style(m, 'border-top-color')).toBe(
    await token(page, 'color-border-input', 'border-top-color')
  );
  expect(await style(m, 'box-shadow')).not.toBe('none');
  expect(await m.evaluate((e) => e.matches(':popover-open'))).toBe(true);
});

test('states: hover layer, keyboard-only ring, danger, disabled (C12)', async ({ page }) => {
  await open(page, '#size-m', 'Actions');
  const rename = menuItem(page, 'Rename');
  await rename.hover();
  await expect.poll(() => style(rename, 'opacity', '::before')).toBe('0.08');
  // Mouse: no ring
  expect(await style(rename, 'box-shadow')).toBe('none');
  // Keyboard: the ring
  await page.keyboard.press('ArrowDown');
  const exportItem = menuItem(page, 'Export');
  await expect(exportItem).toBeFocused();
  expect(await style(exportItem, 'box-shadow')).toContain('inset');
  expect(await style(menuItem(page, 'Delete'), 'color')).toBe(
    await token(page, 'color-text-danger', 'color')
  );
  expect(await style(menuItem(page, 'Share'), 'color')).toBe(
    await token(page, 'color-text-disabled', 'color')
  );
});

test('placement: under the trigger, end-aligned at the right, above near the bottom (C6)', async ({
  page
}) => {
  await open(page, '#size-m', 'Actions');
  const t = await box(trigger(page, '#size-m', 'Actions'));
  let m = await box(menu(page));
  expect(Math.round(m.x)).toBe(Math.round(t.x));
  expect(Math.round(m.y)).toBe(Math.round(t.y + t.height + 4));
  await page.keyboard.press('Escape');

  // The trigger at the bottom of a short screen: no room below, room above
  await resize(page, 1280, 520);
  await trigger(page, '#cases', 'More').evaluate((e) => e.scrollIntoView({ block: 'end' }));
  await nextFrame(page);
  await open(page, '#cases', 'More');
  const more = await box(trigger(page, '#cases', 'More'));
  m = await box(menu(page));
  expect(Math.round(m.x + m.width)).toBe(Math.round(more.x + more.width));
  expect(m.y + m.height).toBeLessThanOrEqual(more.y);
});

test('a submenu lines up with its item, and flips left at the edge', async ({ page }) => {
  await open(page, '#size-m', 'Actions');
  await menuItem(page, 'Export').hover();
  const sub = page.locator('.eds-menu').nth(1);
  await settled(sub);
  const parent = await box(menuItem(page, 'Export'));
  const first = await box(sub.locator('.eds-menu__item').first());
  expect(Math.round(first.y)).toBe(Math.round(parent.y));
  expect((await box(sub)).x).toBeGreaterThanOrEqual(parent.x + parent.width - 1);
  await page.keyboard.press('Escape');

  await open(page, '#cases', 'More');
  await menuItem(page, 'Export').hover();
  await settled(sub);
  expect((await box(sub)).x + (await box(sub)).width).toBeLessThanOrEqual(
    (await box(menuItem(page, 'Export'))).x + 1
  );
});

test('a tall menu is capped 8 px from the edges and scrolls', async ({ page }) => {
  await open(page, '#cases', 'Long list');
  const m = await box(menu(page));
  const vh = page.viewportSize()!.height;
  expect(m.y).toBeGreaterThanOrEqual(8);
  expect(m.y + m.height).toBeLessThanOrEqual(vh - 8);
  expect(await menu(page).evaluate((e) => e.scrollHeight > e.clientHeight)).toBe(true);
  // Scrolling inside the menu keeps it open
  await menu(page).evaluate((e) => e.scrollBy(0, 200));
  await expect(page.locator('.eds-menu')).toHaveCount(1);
});

test('closes on an outside click, page scroll and Esc; focus goes back (C5)', async ({ page }) => {
  const t = trigger(page, '#size-m', 'Actions');
  await open(page, '#size-m', 'Actions');
  await page.mouse.click(5, 5);
  await expect(page.locator('.eds-menu')).toHaveCount(0);

  await open(page, '#size-m', 'Actions');
  await page.evaluate(() => document.dispatchEvent(new Event('scroll')));
  await expect(page.locator('.eds-menu')).toHaveCount(0);

  await t.focus();
  await page.keyboard.press('ArrowDown');
  await expect(menuItem(page, 'Copy link')).toBeFocused();
  await page.keyboard.press('Escape');
  await expect(page.locator('.eds-menu')).toHaveCount(0);
  await expect(t).toBeFocused();
});

test('choosing: single select, multi select stays open, a context menu at the pointer', async ({
  page
}) => {
  await open(page, '#size-m', 'Helsinki');
  await menuItem(page, 'Turku').click();
  await expect(trigger(page, '#size-m', 'Turku')).toBeVisible();

  // All projects follows its Level 2 projects: some → mixed, all → checked
  await open(page, '#size-m', 'Filters');
  const all = menuItem(page, 'All projects');
  const home = menuItem(page, 'Home');
  await expect(all).toHaveAttribute('aria-checked', 'mixed');
  await home.click();
  await expect(home).toHaveAttribute('aria-checked', 'true');
  await expect(all).toHaveAttribute('aria-checked', 'true');
  await all.click();
  await expect(home).toHaveAttribute('aria-checked', 'false');
  await expect(all).toHaveAttribute('aria-checked', 'false');
  await expect(page.locator('.eds-menu')).toHaveCount(1);
  await page.keyboard.press('Escape');

  // Room below the pointer, so it opens there
  await resize(page, 1280, 1100);
  const area = await box(page.locator('#context-area'));
  await page.mouse.click(area.x + 100, area.y + 40, { button: 'right' });
  await settled(menu(page));
  const m = await box(menu(page));
  // The pointer lands on a fractional pixel: within 1 px
  expect(Math.abs(m.x - (area.x + 100))).toBeLessThanOrEqual(1);
  expect(Math.abs(m.y - (area.y + 40))).toBeLessThanOrEqual(1);
  await menuItem(page, 'Rename').click();
  await expect(page.locator('#state')).toHaveText('Rename');
});

test('status contents are centred, as in Figma (C13)', async ({ page }) => {
  for (const status of ['loading', 'empty', 'error']) {
    await open(page, '#cases', `Status ${status}`);
    const m = await box(menu(page));
    const text = await menu(page)
      .locator('.eds-menu__message')
      .evaluate((e) => {
        const r = document.createRange();
        r.selectNodeContents(e);
        const b = r.getBoundingClientRect();
        return { x: b.x, width: b.width };
      });
    expect(text.width).toBeGreaterThan(0);
    // 2 px: the loading spinner's box grows a little while it turns
    expect(Math.abs(text.x + text.width / 2 - (m.x + m.width / 2))).toBeLessThanOrEqual(2);
    await page.keyboard.press('Escape');
    await expect(page.locator('.eds-menu')).toHaveCount(0);
  }
});

test('a 320 px screen: every size keeps 8 px to both edges (#116)', async ({ page }) => {
  await resize(page, 320, 640);
  for (const [size, width] of [
    ['s', 240],
    ['m', 304],
    ['l', 304]
  ] as const) {
    await open(page, `#size-${size}`, 'Actions');
    const b = await box(menu(page));
    expect(Math.round(b.width)).toBe(width);
    expect(b.x).toBeGreaterThanOrEqual(8);
    expect(b.x + b.width).toBeLessThanOrEqual(312);
    await page.keyboard.press('Escape');
  }
});

test('screenshot', async ({ page }) => {
  await open(page, '#size-m', 'Actions');
  await menuItem(page, 'Export').hover();
  await settled(page.locator('.eds-menu').nth(1));
  await expect(page).toHaveScreenshot('menu-demo.png', {
    clip: { x: 0, y: 320, width: 1000, height: 360 }
  });
});
