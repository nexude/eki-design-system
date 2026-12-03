// Scrollbars in a real browser (code scrollbar plan C2–C7), against
// /scrollbar and /dialog. Headless Chromium hides scrollbars from
// screenshots unless told not to; this spec shows them, to read the pixels.
import { expect, test, type Locator, type Page } from '@playwright/test';

test.use({ launchOptions: { ignoreDefaultArgs: ['--hide-scrollbars'] } });

test.beforeEach(async ({ page }) => {
  await page.goto('/scrollbar');
  await page.locator('html[data-hydrated]').waitFor({ state: 'attached' });
});

/** A token mixed as the state layer over Surface/Raised, as the browser
 *  paints it */
const layer = (page: Page, opacity: 'hover' | 'pressed') =>
  page.evaluate((opacity) => {
    const probe = document.createElement('div');
    probe.style.background = `linear-gradient(color-mix(in srgb, var(--color-graphic-primary) calc(var(--opacity-${opacity}) * 100%), transparent)), var(--color-surface-raised)`;
    probe.style.cssText += ';width:4px;height:4px;position:fixed;top:0;left:0;z-index:9999';
    document.body.append(probe);
    return probe;
  }, opacity);
const token = (page: Page, name: string) =>
  page.evaluate((name) => {
    const probe = document.createElement('div');
    probe.style.color = `var(--${name})`;
    document.body.append(probe);
    const value = getComputedStyle(probe).color;
    probe.remove();
    return value;
  }, name);

/** Pixels at points inside an element's box, read from a screenshot */
async function pixels(page: Page, el: Locator, points: [number, number][]) {
  const b = (await el.boundingBox())!;
  const shot = await page.screenshot({
    clip: { x: b.x, y: b.y, width: b.width, height: b.height }
  });
  return page.evaluate(
    async ([b64, points]) => {
      const img = new Image();
      img.src = `data:image/png;base64,${b64}`;
      await img.decode();
      const c = document.createElement('canvas');
      c.width = img.width;
      c.height = img.height;
      const ctx = c.getContext('2d')!;
      ctx.drawImage(img, 0, 0);
      return points.map(([x, y]) => {
        const [r, g, bl] = ctx.getImageData(x < 0 ? img.width + x : x, y, 1, 1).data;
        return `rgb(${r}, ${g}, ${bl})`;
      });
    },
    [shot.toString('base64'), points] as const
  );
}
/** Painted colour of a probe element (for mixed tokens) */
async function probeColour(page: Page, opacity: 'hover' | 'pressed') {
  await layer(page, opacity);
  const shot = await page.screenshot({ clip: { x: 0, y: 0, width: 2, height: 2 } });
  const colour = await page.evaluate(async (b64) => {
    const img = new Image();
    img.src = `data:image/png;base64,${b64}`;
    await img.decode();
    const c = document.createElement('canvas');
    c.width = 2;
    c.height = 2;
    const ctx = c.getContext('2d')!;
    ctx.drawImage(img, 0, 0);
    const [r, g, b] = ctx.getImageData(1, 1, 1, 1).data;
    return `rgb(${r}, ${g}, ${b})`;
  }, shot.toString('base64'));
  await page.evaluate(() => document.body.lastElementChild?.remove());
  return colour;
}
/** Same colour within rounding (the scrollbar and a probe blend apart by 1) */
const near = (a: string, b: string) => {
  const n = (s: string) => s.match(/\d+/g)!.map(Number);
  return n(a).every((v, i) => Math.abs(v - n(b)[i]) <= 2);
};
const scrollbarSize = (el: Locator) =>
  el.evaluate((e) => {
    const cs = getComputedStyle(e);
    const bx = parseFloat(cs.borderLeftWidth) + parseFloat(cs.borderRightWidth);
    const by = parseFloat(cs.borderTopWidth) + parseFloat(cs.borderBottomWidth);
    return { v: e.offsetWidth - e.clientWidth - bx, h: e.offsetHeight - e.clientHeight - by };
  });

test('Table, scrolling both ways: the header band and its rule run over the scrollbar; the thumb starts below the header (Table scroll plan T4)', async ({
  page
}) => {
  await page.goto('/table');
  await page.locator('html[data-hydrated]').waitFor({ state: 'attached' });
  const wrap = page.locator('#scroll-table');
  // Hovered, so the thumb shows. Inside the 1 px frame: the header is 40 at
  // M (its rule on its last pixel), the scrollbar the 16 px left of the
  // frame's right edge, its rule on its first pixel
  await wrap.hover();
  await page.waitForTimeout(600);
  const [band, headerRule, thumb, columnRule, track] = await pixels(page, wrap, [
    [-8, 10],
    [-8, 40],
    [-8, 50],
    [-17, 120],
    [-16, 120]
  ]);
  const subtle = await token(page, 'color-border-subtle');
  expect(band).toBe(await token(page, 'color-surface-raised'));
  expect(headerRule).toBe(subtle);
  expect(thumb).toBe(await token(page, 'color-border-input'));
  // Figma's Scrollbar in the Table: a Border/Subtle rule faces the rows
  expect(columnRule).toBe(subtle);
  expect(track).not.toBe(subtle);
});

test('16 wide and tall; room kept when nothing overflows; none at the side of a strip', async ({
  page
}) => {
  expect(await scrollbarSize(page.locator('#vertical'))).toEqual({ v: 16, h: 0 });
  expect(await scrollbarSize(page.locator('#both'))).toEqual({ v: 16, h: 16 });
  expect(await scrollbarSize(page.locator('#short'))).toEqual({ v: 16, h: 0 });
  expect(await scrollbarSize(page.locator('#horizontal'))).toEqual({ v: 0, h: 16 });
  // Without the class the system's scrollbar stays
  expect((await scrollbarSize(page.locator('#plain'))).v).not.toBe(16);
});

test('Width S: an 8 track with Space/2 around a 4 thumb', async ({ page }) => {
  const box = page.locator('#narrow');
  expect(await scrollbarSize(box)).toEqual({ v: 8, h: 8 });
  const b = (await box.boundingBox())!;
  const raised = await token(page, 'color-surface-raised');
  const thumb = await token(page, 'color-border-input');
  await page.mouse.move(b.x + 40, b.y + 40);
  await page.waitForTimeout(400);
  // x: the thumb's middle (4 from the end, less the 1 px border: -5) and
  // the 2 px inset beside it (-2); y: 1 is inside the inset, 12 on the thumb
  expect(
    await pixels(page, box, [
      [-5, 12],
      [-2, 12],
      [-5, 1]
    ])
  ).toEqual([thumb, raised, raised]);
});

test('the thumb shows on hover and with focus inside: Border/Input, Space/4 around', async ({
  page
}) => {
  const box = page.locator('#vertical');
  const b = (await box.boundingBox())!;
  // x: the thumb's middle (16 from the end, less the 1 px border: -9), its
  // edge zone (-14); y: 2 is inside the 4 px inset, 12 is on the thumb
  const at = (): Promise<string[]> =>
    pixels(page, box, [
      [-9, 12],
      [-9, 2],
      [-14, 12]
    ]);
  const raised = await token(page, 'color-surface-raised');
  const thumb = await token(page, 'color-border-input');
  await page.mouse.move(0, 0);
  expect(await at()).toEqual([raised, raised, raised]);
  // It fades in (Medium, ease-out, no delay): part way at once, full after
  await page.mouse.move(b.x + 40, b.y + 40);
  await page.waitForTimeout(400);
  expect(await at()).toEqual([thumb, raised, raised]);
  await page.mouse.move(0, 0);
  await box.focus();
  await page.waitForTimeout(400);
  expect((await at())[0]).toBe(thumb);
});

test('both fade in with Easing/Enter and out with Easing/Exit; the track waits', async ({
  page
}) => {
  const box = page.locator('#vertical');
  const b = (await box.boundingBox())!;
  const timing = () => box.evaluate((e) => getComputedStyle(e).transitionTimingFunction);
  const enter = 'cubic-bezier(0, 0, 0.2, 1)';
  const exit = 'cubic-bezier(0.4, 0, 1, 1)';
  // A transition takes the timing of the state it goes to
  await page.mouse.move(0, 0);
  expect(await timing()).toBe(`${exit}, ${exit}`);
  await page.mouse.move(b.x + 40, b.y + 200);
  expect(await timing()).toBe(`${enter}, ${exit}`);
  await page.mouse.move(b.x + b.width - 9, b.y + 200);
  await expect(box).toHaveAttribute('data-scrollbar', 'hover');
  expect(await timing()).toBe(`${enter}, ${enter}`);
  expect(await box.evaluate((e) => getComputedStyle(e).transitionDuration)).toBe('0.2s, 0.2s');
  // Crossing the scrollbar quickly never shows its hover
  const raised = await token(page, 'color-surface-raised');
  await page.mouse.move(b.x + b.width - 60, b.y + 200);
  await page.mouse.move(b.x + b.width - 9, b.y + 200);
  await page.waitForTimeout(40);
  await page.mouse.move(b.x + b.width + 30, b.y + 200);
  await page.waitForTimeout(300);
  await expect(box).toHaveAttribute('data-scrollbar', 'rest');
  expect((await pixels(page, box, [[-9, 200]]))[0]).toBe(raised);
});

test('the scrollbar: hover lays the state layer over the track, dragging Pressed', async ({
  page
}) => {
  const box = page.locator('#vertical');
  const b = (await box.boundingBox())!;
  const hover = await probeColour(page, 'hover');
  const pressed = await probeColour(page, 'pressed');
  const x = b.x + b.width - 9;
  const raised = await token(page, 'color-surface-raised');
  await page.mouse.move(x, b.y + 200);
  // Nothing yet: the hover waits SCROLLBAR_HOVER_DELAY
  await expect(box).toHaveAttribute('data-scrollbar', 'rest');
  await expect(box).toHaveAttribute('data-scrollbar', 'hover');
  await page.waitForTimeout(300);
  const hovered = (await pixels(page, box, [[-9, 200]]))[0];
  expect(near(hovered, hover), `${hovered} ≈ ${hover}`).toBe(true);
  expect(hovered).not.toBe(raised);
  await page.mouse.move(x, b.y + 20);
  await page.mouse.down();
  await expect(box).toHaveAttribute('data-scrollbar', 'pressed');
  await page.waitForTimeout(300);
  const down = (await pixels(page, box, [[-9, 200]]))[0];
  expect(near(down, pressed), `${down} ≈ ${pressed}`).toBe(true);
  expect(down).not.toBe(hovered);
  await page.mouse.up();
});

test('EDS overlays scroll with it, with no extra room in the body', async ({ page }) => {
  await page.goto('/dialog');
  await page.locator('html[data-hydrated]').waitFor({ state: 'attached' });
  await page.getByRole('button', { name: 'Long content', exact: true }).click();
  const body = page.locator('#long .eds-overlay__body');
  await expect(body).toHaveClass(/eds-scroll/);
  await expect(body).toHaveAttribute('data-scrollbar', 'rest');
  expect(await scrollbarSize(body)).toEqual({ v: 16, h: 0 });
  expect(await body.evaluate((e) => getComputedStyle(e).scrollbarGutter)).toBe('auto');
});

test('screenshot', async ({ page }) => {
  const box = page.locator('#both');
  const b = (await box.boundingBox())!;
  await page.mouse.move(b.x + 40, b.y + 40);
  await expect(box).toHaveScreenshot('scrollbar-both.png');
});
