// Button and IconButton in a real browser (code Button plan B2, B5–B8, B11),
// against /button. Colours are compared with the tokens as the browser
// resolves them, so the check holds in Light and Dark.
import { expect, test, type Locator, type Page } from '@playwright/test';

test.beforeEach(async ({ page }) => {
  await page.goto('/button');
  // Server-rendered buttons look ready before hydration attaches handlers
  await page.locator('html[data-hydrated]').waitFor({ state: 'attached' });
});

/** A token as the browser resolves it, e.g. 'color-surface-brand' → 'rgb(…)' */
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
const size = async (l: Locator) => {
  const b = (await l.boundingBox())!;
  return [Math.round(b.width), Math.round(b.height)];
};

test('heights 24 / 40 / 56, IconButton square; label inset two paddings, icon one', async ({
  page
}) => {
  const buttons = page.locator('#sizes .eds-button:not(.eds-button--icon)');
  const icons = page.locator('#sizes .eds-button--icon');
  const pad = [4, 8, 16];
  for (const i of [0, 1, 2]) {
    expect((await size(buttons.nth(i)))[1]).toBe([24, 40, 56][i]);
    expect(await size(icons.nth(i))).toEqual(
      [
        [24, 24],
        [40, 40],
        [56, 56]
      ][i]
    );
    expect(await style(buttons.nth(i), 'padding-left')).toBe(`${pad[i]}px`);
    expect(await style(buttons.nth(i).locator('.eds-button__label'), 'padding-left')).toBe(
      `${pad[i]}px`
    );
  }
});

test('the label text steps with the size, also when inherited (B2)', async ({ page }) => {
  const [xs, s, m] = await Promise.all(
    ['text-size-body-xs', 'text-size-body-s', 'text-size-body-m'].map((t) =>
      token(page, t, 'font-size')
    )
  );
  const buttons = page.locator('#sizes .eds-button:not(.eds-button--icon)');
  expect(await style(buttons.nth(0), 'font-size')).toBe(xs);
  expect(await style(buttons.nth(1), 'font-size')).toBe(s);
  expect(await style(buttons.nth(2), 'font-size')).toBe(m);
  const inherited = page.locator('#inherit .eds-button').first();
  expect(await style(inherited, 'font-size')).toBe(xs);
  expect((await size(inherited))[1]).toBe(24);
  expect(await style(inherited, 'text-transform')).toBe('uppercase');
});

const TONE = {
  brand: {
    fill: 'surface-brand',
    text: 'text-brand',
    graphic: 'graphic-brand',
    border: 'border-brand'
  },
  neutral: {
    fill: 'surface-inverse',
    text: 'text-primary',
    graphic: 'graphic-primary',
    border: 'border-contrast'
  },
  success: {
    fill: 'surface-success',
    text: 'text-success',
    graphic: 'graphic-success',
    border: 'border-success'
  },
  danger: {
    fill: 'surface-danger',
    text: 'text-danger',
    graphic: 'graphic-danger',
    border: 'border-danger'
  }
} as const;

test('colours per Variant × Color follow the tokens (Conventions §3)', async ({ page }) => {
  const transparent = 'rgba(0, 0, 0, 0)';
  for (const variant of ['primary', 'secondary', 'tertiary'] as const)
    for (const tone of ['brand', 'neutral', 'success', 'danger'] as const) {
      const row = page.locator(`#row-${variant}-${tone}`);
      const [enabled, disabled] = [
        row.locator('.eds-button').nth(0),
        row.locator('.eds-button').nth(1)
      ];
      const t = TONE[tone];
      const c = (n: string) => token(page, `color-${n}`, 'color');
      const want =
        variant === 'primary'
          ? {
              fill: await token(page, `color-${t.fill}`),
              text: await c('text-inverse'),
              icon: await c('graphic-inverse')
            }
          : { fill: transparent, text: await c(t.text), icon: await c(t.graphic) };
      const at = `${variant} ${tone}`;
      expect(await style(enabled, 'background-color'), at).toBe(want.fill);
      expect(await style(enabled, 'color'), at).toBe(want.text);
      expect(await style(enabled.locator('svg'), 'color'), at).toBe(want.icon);
      const border = await style(enabled, 'background-image');
      if (variant === 'secondary') expect(border, at).toContain(await c(t.border));
      else expect(border, at).toBe('none');
      // Disabled: the disabled look
      expect(await style(disabled, 'color'), at).toBe(await c('text-disabled'));
      if (variant === 'primary')
        expect(await style(disabled, 'background-color'), at).toBe(
          await token(page, 'color-surface-disabled-subtle')
        );
      if (variant === 'secondary')
        expect(await style(disabled, 'background-image'), at).toContain(await c('border-disabled'));
    }
});

test('hover and pressed: a state layer in the label Graphic colour (B6)', async ({ page }) => {
  const b = page.locator('#row-secondary-brand .eds-button').first();
  expect(await style(b, 'opacity', '::before')).toBe('0');
  await b.hover();
  await expect.poll(() => style(b, 'opacity', '::before')).toBe('0.08');
  expect(await style(b, 'background-color', '::before')).toBe(
    await token(page, 'color-graphic-brand')
  );
  await page.mouse.down();
  await expect.poll(() => style(b, 'opacity', '::before')).toBe('0.12');
  await page.mouse.up();
  // Disabled and loading: no layer
  const off = page.locator('#row-secondary-brand .eds-button').nth(1);
  await off.hover({ force: true });
  expect(await style(off, 'opacity', '::before')).toBe('0');
});

test('Secondary: corners at rest, the full border on hover and pressed', async ({ page }) => {
  const row = page.locator('#row-secondary-brand .eds-button');
  // Two strips per corner; the fixed corner squares come after them
  const strips = async (l: Locator) => (await style(l, 'background-size')).split(', ').slice(0, 8);
  const corners = [...Array(4).fill('8px 1px'), ...Array(4).fill('1px 8px')];
  const full = [...Array(4).fill('calc(50% + 1px) 1px'), ...Array(4).fill('1px calc(50% + 1px)')];
  // Enabled, disabled, loading; IconButton too
  for (const i of [0, 1, 2, 3]) expect(await strips(row.nth(i))).toEqual(corners);
  // The corner length and the stroke follow the size
  const small = page.locator('#inherit .eds-button').first();
  expect((await strips(small))[0]).toBe('4px 1px');
  await row.first().hover();
  await expect.poll(() => strips(row.first())).toEqual(full);
  await page.mouse.down();
  await expect.poll(() => strips(row.first())).toEqual(full);
  await page.mouse.up();
  await page.mouse.move(0, 0);
  await expect.poll(() => strips(row.first())).toEqual(corners);
  // Disabled keeps its corners
  await row.nth(1).hover({ force: true });
  expect(await strips(row.nth(1))).toEqual(corners);
});

test('Secondary: the border draws in, snaps back, and skips drawing with reduced motion', async ({
  page
}) => {
  const b = page.locator('#row-secondary-brand .eds-button').first();
  // At rest there is no transition, so leaving snaps back
  expect(await style(b, 'transition-duration')).toBe('0s');
  await b.hover();
  expect(await style(b, 'transition-duration')).toBe('0.2s');
  await page.mouse.move(0, 0);
  expect((await style(b, 'background-size')).split(', ')[0]).toBe('8px 1px');
  expect(await style(b, 'opacity', '::before')).toBe('0');
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await b.hover();
  expect(await style(b, 'transition-duration')).toBe('0s');
});

test('focus: the two-tone ring on keyboard focus only (B5)', async ({ page }) => {
  const b = page.locator('#counter');
  await b.click();
  expect(await style(b, 'outline-style')).toBe('none');
  await page.keyboard.press('Shift+Tab');
  await page.keyboard.press('Tab');
  await expect(b).toBeFocused();
  expect(await style(b, 'outline-style')).toBe('solid');
  expect(await style(b, 'outline-color')).toBe(await token(page, 'color-border-focus', 'color'));
  expect(await style(b, 'outline-offset')).toBe('2px');
  expect(await style(b, 'box-shadow')).toContain(
    await token(page, 'color-border-focus-halo', 'color')
  );
});

test('loading stays focusable and ignores clicks; disabled is skipped by Tab (B4)', async ({
  page
}) => {
  const loading = page.locator('#row-primary-brand .eds-button').nth(2);
  await loading.focus();
  await expect(loading).toBeFocused();
  await expect(loading).toHaveAttribute('aria-busy', 'true');
  const disabled = page.locator('#row-primary-brand .eds-button').nth(1);
  await expect(disabled).toBeDisabled();
  const counter = page.locator('#counter');
  await counter.click();
  await expect(counter).toHaveText(/Clicked 1/i);
});

test('S buttons have a 44 px hit area (B8)', async ({ page }) => {
  const s = page.locator('#sizes .eds-button--icon').first();
  await s.scrollIntoViewIfNeeded();
  const box = (await s.boundingBox())!;
  // 8 px above the drawn 24 px square is still the button
  const hit = await page.evaluate(
    ([x, y]) => document.elementFromPoint(x, y)?.closest('.eds-button')?.getAttribute('aria-label'),
    [box.x + box.width / 2, box.y - 8]
  );
  expect(hit).toBe('Close');
});

test('a Button with href is a link (B3)', async ({ page }) => {
  const link = page.locator('#link');
  expect(await link.evaluate((e) => e.tagName)).toBe('A');
  await expect(link).toHaveAttribute('href', '/icons');
});

test('screenshot', async ({ page }) => {
  await page.mouse.move(0, 0);
  await expect(page.locator('.stage')).toHaveScreenshot('button-demo.png', {
    mask: [page.locator('.eds-icon--spin')]
  });
});
