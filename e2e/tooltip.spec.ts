// Tooltip in a real browser (code Tooltip plan C2–C11), against /tooltip.
import { expect, test, type Locator, type Page } from '@playwright/test';

test.beforeEach(async ({ page }) => {
  await page.goto('/tooltip');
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
const style = (l: Locator, prop: string) =>
  l.evaluate((e, prop) => getComputedStyle(e).getPropertyValue(prop), prop);
const box = async (l: Locator) => (await l.boundingBox())!;
/** The bubble that's open now (not one still fading out) */
const shown = (page: Page) =>
  page.locator('.eds-tooltip:popover-open[data-placed]:not([data-closing])');
/** Its box once the enter animation (a 4 px nudge) has finished */
const settled = async (l: Locator) => {
  await l.evaluate((e) => Promise.all(e.getAnimations().map((a) => a.finished)));
  return box(l);
};

test('look: Surface/Brand, Body/S in Text/Inverse, Space/8 × Space/12, Shadow M (C11)', async ({
  page
}) => {
  await page.locator('#place-top').hover();
  const tip = shown(page);
  await expect(tip).toHaveText('Tooltip on the top');
  expect(await style(tip, 'background-color')).toBe(await token(page, 'color-surface-brand'));
  expect(await style(tip, 'color')).toBe(await token(page, 'color-text-inverse', 'color'));
  expect(await style(tip, 'padding')).toBe('8px 12px');
  expect(await style(tip, 'font-weight')).toBe('400');
  expect(await style(tip, 'box-shadow')).not.toBe('none');
});

test('each placement sits 12 px from its trigger (an 8 px arrow + Space/4), centred', async ({
  page
}) => {
  for (const placement of ['top', 'bottom', 'start', 'end']) {
    await page.mouse.move(0, 0);
    await expect(shown(page)).toHaveCount(0);
    const trigger = page.locator(`#place-${placement}`);
    await trigger.hover();
    const tip = shown(page);
    await expect(tip).toHaveText(`Tooltip on the ${placement}`);
    const t = await box(trigger);
    const b = await settled(tip);
    if (placement === 'top' || placement === 'bottom') {
      expect(Math.round(b.x + b.width / 2)).toBe(Math.round(t.x + t.width / 2));
      const gap = placement === 'top' ? t.y - (b.y + b.height) : b.y - (t.y + t.height);
      expect(Math.round(gap)).toBe(12);
    } else {
      expect(Math.round(b.y + b.height / 2)).toBe(Math.round(t.y + t.height / 2));
      const gap = placement === 'start' ? t.x - (b.x + b.width) : b.x - (t.x + t.width);
      expect(Math.round(gap)).toBe(12);
    }
  }
});

test('hover waits; the pointer can move onto the bubble; leaving closes it (C4)', async ({
  page
}) => {
  const trigger = page.locator('#place-bottom');
  await trigger.hover();
  await page.waitForTimeout(250);
  await expect(shown(page)).toHaveCount(0);
  await expect(shown(page)).toHaveCount(1);
  const b = await settled(shown(page));
  await page.mouse.move(b.x + b.width / 2, b.y + b.height / 2, { steps: 4 });
  await page.waitForTimeout(300);
  await expect(shown(page)).toHaveCount(1);
  await page.mouse.move(0, 0);
  await expect(shown(page)).toHaveCount(0);
});

test('keyboard focus opens at once, Escape closes; described by it (C3, C4)', async ({ page }) => {
  const trigger = page.locator('#place-end');
  await page.locator('#place-start').focus();
  await page.keyboard.press('Tab');
  await expect(trigger).toBeFocused();
  await expect(shown(page)).toHaveText('Tooltip on the end');
  const id = await trigger.getAttribute('aria-describedby');
  expect(await shown(page).getAttribute('id')).toBe(id);
  await page.keyboard.press('Escape');
  await expect(shown(page)).toHaveCount(0);
});

test('a mouse click focuses without opening it', async ({ page }) => {
  await page.locator('#place-top').click();
  await page.mouse.move(0, 0);
  await page.waitForTimeout(700);
  await expect(shown(page)).toHaveCount(0);
});

test('at the edge it flips to the other side (C2)', async ({ page }) => {
  const trigger = page.locator('#flip-start');
  await trigger.hover();
  const tip = shown(page);
  await expect(tip).toHaveAttribute('data-side', 'right');
  expect((await box(tip)).x).toBeGreaterThan((await box(trigger)).x);
});

test('a long text wraps at 320 px', async ({ page }) => {
  await page.locator('#long-trigger').hover();
  const b = await settled(shown(page));
  expect(Math.round(b.width)).toBe(320);
  expect(b.height).toBeGreaterThan(40);
});

test('IconButton shows its label, aria-hidden; tooltip={false} none (Q1)', async ({ page }) => {
  await page.getByRole('button', { name: 'Copy link' }).hover();
  await expect(shown(page)).toHaveText('Copy link');
  await expect(shown(page)).toHaveAttribute('aria-hidden', 'true');
  await page.getByRole('button', { name: 'No tooltip' }).hover();
  await page.waitForTimeout(700);
  await expect(shown(page)).toHaveCount(0);
});

test('truncated ListItem: the full label only when it is cut off (C8, C9)', async ({ page }) => {
  await page.locator('#cut').hover();
  await expect(shown(page)).toHaveText(/A page with a very long name/);
  await page.mouse.move(0, 0);
  await expect(shown(page)).toHaveCount(0);
  await page.locator('#fits').hover();
  await page.waitForTimeout(700);
  await expect(shown(page)).toHaveCount(0);
  await expect(page.locator('#cut .eds-list-item__label')).not.toHaveAttribute('title');
});

test('Toggletip: a click opens and announces it, Escape closes (C10)', async ({ page }) => {
  const info = page.getByRole('button', { name: 'About statuses' });
  await info.click();
  await expect(shown(page)).toHaveText('Statuses order the columns of the project board.');
  await expect(info).toHaveAttribute('aria-expanded', 'true');
  await expect(page.getByRole('status')).toHaveText(
    'Statuses order the columns of the project board.'
  );
  await page.keyboard.press('Escape');
  await expect(shown(page)).toHaveCount(0);
  await expect(info).toHaveAttribute('aria-expanded', 'false');
});

test('screenshot', async ({ page }) => {
  await page.locator('#place-top').hover();
  await expect(shown(page)).toHaveCount(1);
  await expect(page.locator('#placements')).toHaveScreenshot('tooltip-top.png');
  await page.mouse.move(0, 0);
  await page.locator('#long-trigger').hover();
  await expect(shown(page)).toHaveCount(1);
  const t = await box(page.locator('#long-trigger'));
  await settled(shown(page));
  await expect(page).toHaveScreenshot('tooltip-long.png', {
    clip: { x: 0, y: t.y - 140, width: 600, height: 200 }
  });
});
