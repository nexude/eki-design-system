// SideNavigation in a real browser (code SideNavigation plan C2–C9), against
// /side-navigation and the site's own shell.
import { expect, test, type Locator, type Page } from '@playwright/test';

const ready = async (page: Page, path = '/side-navigation') => {
  await page.goto(path);
  await page.locator('html[data-hydrated]').waitFor({ state: 'attached' });
};
const token = (page: Page, name: string, prop = 'background-color') =>
  page.evaluate(
    ([name, prop]) => {
      const probe = document.createElement('div');
      probe.style.setProperty(prop, `var(--${name})`);
      document.body.append(probe);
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
const nav = (page: Page, size: string) => page.locator(`#nav-${size}`);

test.describe('the component', () => {
  test.beforeEach(({ page }) => ready(page));

  test('rows and legends are Component/Height: 40 at M, 56 at L', async ({ page }) => {
    for (const [size, h] of [
      ['m', 40],
      ['l', 56]
    ] as const) {
      expect(await height(nav(page, size).locator('.eds-side-nav__row').first())).toBe(h);
      expect(await height(nav(page, size).locator('.eds-side-nav__legend').first())).toBe(h);
    }
  });

  test('current: a 2 px Graphic/Primary bar and a SemiBold label, no fill', async ({ page }) => {
    const row = nav(page, 'm').locator('[aria-current="page"]');
    await expect(row).toContainText('Weekly review');
    expect(await style(row, 'width', '::after')).toBe('2px');
    expect(await style(row, 'background-color', '::after')).toBe(
      await token(page, 'color-graphic-primary')
    );
    expect(await style(row.locator('.eds-side-nav__label'), 'font-weight')).toBe('600');
    expect(await style(row, 'background-color')).toBe('rgba(0, 0, 0, 0)');
  });

  test('a Border/Subtle rule under the header and above the footer', async ({ page }) => {
    const subtle = await token(page, 'color-border-subtle', 'color');
    const header = nav(page, 'm').locator('.eds-side-nav__header');
    const footer = nav(page, 'm').locator('.eds-side-nav__footer');
    expect(await style(header, 'border-bottom-width')).toBe('1px');
    expect(await style(header, 'border-bottom-color')).toBe(subtle);
    expect(await style(footer, 'border-top-width')).toBe('1px');
    expect(await style(footer, 'border-top-color')).toBe(subtle);
  });

  test('Space/8 above, below and between the sections, at M and L', async ({ page }) => {
    for (const size of ['m', 'l']) {
      const sections = nav(page, size).locator('.eds-side-nav__sections');
      expect(await style(sections, 'padding-top')).toBe('8px');
      expect(await style(sections, 'padding-bottom')).toBe('8px');
      expect(await style(sections, 'row-gap')).toBe('8px');
      const [a, b] = await sections.locator('.eds-side-nav__section').all();
      const first = (await a.boundingBox())!;
      const second = (await b.boundingBox())!;
      expect(Math.round(second.y - (first.y + first.height))).toBe(8);
    }
  });

  test('rows sit Space/8 in on both sides; the S scrollbar fills the end padding', async ({
    page
  }) => {
    const sections = nav(page, 'm').locator('.eds-side-nav__sections');
    const gutter = await sections.evaluate((e) => e.offsetWidth - e.clientWidth);
    expect(gutter).toBe(8);
    const s = (await sections.boundingBox())!;
    const r = (await nav(page, 'm').locator('.eds-side-nav__row').first().boundingBox())!;
    expect(Math.round(r.x - s.x)).toBe(8);
    expect(Math.round(s.x + s.width - (r.x + r.width))).toBe(8);
  });

  test('legend: Label Medium uppercase in Text/Secondary; value Text/Secondary', async ({
    page
  }) => {
    const legend = nav(page, 'm').locator('.eds-side-nav__legend').first();
    expect(await style(legend, 'text-transform')).toBe('uppercase');
    expect(await style(legend, 'color')).toBe(await token(page, 'color-text-secondary', 'color'));
    expect(await style(nav(page, 'm').locator('.eds-side-nav__value').first(), 'color')).toBe(
      await token(page, 'color-text-secondary', 'color')
    );
  });

  test('hover: the Graphic/Primary state layer; focus: the inset ring', async ({ page }) => {
    const row = nav(page, 'm').getByRole('link', { name: /Design/ });
    await row.hover();
    await expect.poll(() => style(row, 'opacity', '::before')).toBe('0.08');
    await row.focus();
    await page.keyboard.press('Shift+Tab');
    await page.keyboard.press('Tab');
    await expect(row).toBeFocused();
    expect(await style(row, 'box-shadow')).toContain('inset');
  });

  test('the legend action sits on the row, centred with the chevron', async ({ page }) => {
    for (const size of ['m', 'l']) {
      const add = nav(page, size).getByRole('button', { name: 'New tab' });
      const chev = nav(page, size).locator('.eds-side-nav__chevron').first();
      const a = (await add.boundingBox())!;
      const c = (await chev.boundingBox())!;
      expect(Math.round(a.y + a.height / 2)).toBe(Math.round(c.y + c.height / 2));
      expect(a.x + a.width).toBeLessThan(c.x);
    }
  });

  test('behaviour: pick, close, add, collapse', async ({ page }) => {
    const m = nav(page, 'm');
    await m.getByRole('button', { name: /^Woodworking/ }).click();
    await expect(page.locator('#state')).toContainText('Current: Woodworking');
    await m.getByRole('button', { name: 'Close Weekly review' }).click();
    await expect(m.getByRole('button', { name: /^Weekly review/ })).toHaveCount(0);
    await m.getByRole('button', { name: 'New tab' }).click();
    await expect(page.locator('#state')).toContainText('tabs added: 1');
    const recents = m.getByRole('button', { name: 'Recents' });
    await expect(recents).toHaveAttribute('aria-expanded', 'false');
    await recents.click();
    await expect(m.getByRole('link', { name: 'Garden notes' })).toBeVisible();
  });

  test('a long label: an ellipsis and the full text in a tooltip', async ({ page }) => {
    const label = nav(page, 'm').locator('.eds-side-nav__label', { hasText: 'very long' });
    expect(await style(label, 'text-overflow')).toBe('ellipsis');
    await label.hover();
    await expect(page.locator('.eds-tooltip:popover-open[data-placed]')).toContainText(
      'very long name'
    );
  });

  test('screenshot', async ({ page }) => {
    await page.mouse.move(0, 0);
    await expect(page.locator('.stage')).toHaveScreenshot('side-navigation-demo.png');
  });
});

test.describe('the site shell', () => {
  test('from 1024 px: the sidebar marks the current page', async ({ page }) => {
    await ready(page, '/dialog');
    const current = page.locator('.sidebar [aria-current="page"]');
    await expect(current).toHaveText('Dialog');
    await expect(page.getByRole('button', { name: 'Open navigation' })).toBeHidden();
  });

  test('on a phone: a menu button opens it in a Drawer that closes on navigation', async ({
    page
  }) => {
    await page.setViewportSize({ width: 375, height: 760 });
    await ready(page, '/dialog');
    await expect(page.locator('.sidebar')).toBeHidden();
    await page.getByRole('button', { name: 'Open navigation' }).click();
    const drawer = page.locator('dialog.eds-drawer');
    await expect(drawer).toHaveJSProperty('open', true);
    await drawer.getByRole('link', { name: 'Tooltip' }).click();
    await expect(page).toHaveURL(/\/tooltip$/);
    await expect(drawer).toHaveJSProperty('open', false);
  });
});
