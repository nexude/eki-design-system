// Content loading in a real browser, against /loading.
import { expect, test, type Locator, type Page } from '@playwright/test';

test.beforeEach(async ({ page }) => {
  await page.goto('/loading');
  await page.locator('html[data-hydrated]').waitFor({ state: 'attached' });
});

const token = (page: Page, name: string) =>
  page.evaluate((name) => {
    const probe = document.createElement('div');
    probe.style.backgroundColor = `var(--${name})`;
    document.querySelector('.stage')!.append(probe);
    const value = getComputedStyle(probe).backgroundColor;
    probe.remove();
    return value;
  }, name);
const box = async (l: Locator) => (await l.boundingBox())!;
const pick = async (page: Page, option: string) => {
  await page.locator('#controls').getByRole('combobox').click();
  await page.getByRole('option', { name: option, exact: true }).click();
};

test('Skeleton: Surface/Subtle; Text is one line high with a bar inside', async ({ page }) => {
  const block = page.locator('#block');
  await expect(block).toHaveCSS('background-color', await token(page, 'color-surface-subtle'));
  expect(await box(block)).toMatchObject({ width: 160, height: 96 });
  const text = page.locator('#text');
  const lineHeight = await text.evaluate((e) =>
    parseFloat(getComputedStyle(e.parentElement!).lineHeight)
  );
  expect((await box(text)).height).toBeCloseTo(lineHeight, 0);
  await expect(text).toHaveCSS('background-clip', 'content-box');
  await expect(text).toHaveCSS('padding-top', '4px');
});

test('the pulse: full, down to 45% in 100 ms, and every skeleton together', async ({ page }) => {
  await page.locator('#block').scrollIntoViewIfNeeded();
  // Skeletons added later join the same beat
  const pulse = await page.evaluate(async () => {
    const wait = () => new Promise((r) => requestAnimationFrame(() => setTimeout(r, 100)));
    await wait();
    const late = document.querySelector('#text')!;
    (late as HTMLElement).style.display = 'none';
    await wait();
    (late as HTMLElement).style.display = '';
    await wait();
    const all = [...document.querySelectorAll('.eds-skeleton')].flatMap((e) => e.getAnimations());
    const starts = [...new Set(all.map((a) => a.startTime))];
    const block = document.querySelector('#block')!;
    const animation = block.getAnimations()[0];
    animation.pause();
    const at = [0, 700, 750, 800, 1500, 1550].map((t) => {
      animation.currentTime = t;
      return Number(Number(getComputedStyle(block).opacity).toFixed(3));
    });
    return { count: all.length, starts, at, ms: animation.effect!.getTiming().duration };
  });
  expect(pulse.count).toBeGreaterThan(20);
  expect(pulse.starts).toEqual([0]);
  expect(pulse.ms).toBe(1600);
  expect(pulse.at).toEqual([1, 1, 0.725, 0.45, 0.45, 0.725]);
});

test('reduced motion: skeletons stay still', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await expect(page.locator('#block')).toHaveCSS('animation-name', 'none');
  await expect(page.locator('#block')).toHaveCSS('opacity', '1');
});

test('LoadStatus: Component/Height, 40 in M and 24 in S', async ({ page }) => {
  for (const [size, height] of [
    ['m', 40],
    ['s', 24]
  ] as const)
    for (const line of await page.locator(`#statuses .eds-load-status[data-size="${size}"]`).all())
      expect((await box(line)).height).toBe(height);
});

test('a loading card is as high as the loaded one', async ({ page }) => {
  for (const size of ['m', 'l'])
    expect((await box(page.locator(`#card-loading-${size}`))).height).toBeCloseTo(
      (await box(page.locator(`#card-${size}`))).height,
      0
    );
});

test('Table: skeleton rows and the status row are Component/Height', async ({ page }) => {
  for (const [size, height] of [
    ['s', 24],
    ['m', 40],
    ['l', 56]
  ] as const) {
    const rows = page.locator(`#table-${size} tbody tr`);
    await expect(rows).toHaveCount(6);
    for (const row of await rows.all()) expect((await box(row)).height).toBe(height);
  }
});

test('the region: reserved space, skeletons, then the content, without moving', async ({
  page
}) => {
  await pick(page, '2 seconds');
  await page.getByRole('button', { name: 'Reload' }).click();
  const region = page.locator('#library');
  const grid = region.locator('.grid');
  await expect(region).toHaveAttribute('data-phase', 'waiting');
  const skeleton = region.locator('.eds-card[data-loading]').first();
  await expect(skeleton).toHaveCSS('visibility', 'hidden');
  const before = await box(grid);
  await expect(region).toHaveAttribute('data-phase', 'loading');
  await expect(skeleton).toBeVisible();
  expect((await box(grid)).y).toBe(before.y);
  await expect(region.locator('#count')).toHaveText('4 so far');
  await expect(region.locator('.eds-card[data-loading]')).toHaveCount(2);
  await expect(region.locator('#count')).toHaveText('6 items');
  await expect(region.locator('.eds-card[data-loading]')).toHaveCount(0);
  expect((await box(grid)).y).toBe(before.y);
  await expect(region.getByRole('status')).toHaveText('6 items loaded');
});

test('after scrolling, late items wait for a click', async ({ page }) => {
  await pick(page, '2 seconds');
  await page.getByRole('button', { name: 'Reload' }).click();
  const region = page.locator('#library');
  await expect(region.locator('#count')).toHaveText('4 so far');
  await page.mouse.wheel(0, 40);
  await expect(region).toHaveAttribute('data-phase', 'ready');
  await expect(region.locator('#count')).toHaveText('4 so far');
  await region.getByRole('button', { name: 'Show 2 shared items' }).click();
  await expect(region.locator('#count')).toHaveText('6 items');
});

test('a failure keeps what loaded; Retry brings the rest; a refresh has no skeletons', async ({
  page
}) => {
  await pick(page, '0.2 seconds');
  await page.locator('#controls').getByText('Fail').click();
  await page.getByRole('button', { name: 'Reload' }).click();
  const region = page.locator('#library');
  await expect(region.getByRole('status')).toHaveText('Couldn’t load shared items.');
  await expect(region.locator('#count')).toHaveText('4 so far');
  await page.locator('#controls').getByText('Fail').click();
  await region.getByRole('button', { name: 'Retry' }).click();
  await expect(region.locator('#count')).toHaveText('6 items');
  await pick(page, 'Never');
  await page.getByRole('button', { name: 'Refresh' }).click();
  await expect(region).toHaveAttribute('data-phase', 'loading');
  await expect(region.locator('.eds-card[data-loading]')).toHaveCount(0);
});

test('screenshot', async ({ page }) => {
  await expect(page.locator('#library')).toHaveAttribute('data-phase', 'loaded');
  await page.mouse.move(0, 0);
  await expect(page.locator('.stage')).toHaveScreenshot('loading-demo.png');
});
