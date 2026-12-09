// Dialog in a real browser (code Dialog plan C5–C12), against /dialog.
import { expect, test, type Locator, type Page } from '@playwright/test';

test.beforeEach(async ({ page }) => {
  await page.goto('/dialog');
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
  l.evaluate((e, [prop, pseudo]) => getComputedStyle(e, pseudo).getPropertyValue(prop), [
    prop,
    pseudo
  ] as const);
const box = async (l: Locator) => (await l.boundingBox())!;
const button = (scope: Page | Locator, name: string) =>
  scope.getByRole('button', { name, exact: true });
// Past the enter transition, whose Scale/Enter changes the box
const settled = (d: Locator) =>
  d.evaluate((e) => Promise.all(e.getAnimations().map((a) => a.finished)));
const open = async (page: Page, trigger: string, id: string) => {
  await button(page, trigger).click();
  const d = page.locator(`#${id}`);
  await expect(d).toHaveJSProperty('open', true);
  await settled(d);
  return d;
};
const state = (page: Page) => page.locator('#state');

test('widths 400 / 560 / 720; header 40 and footer 64, each plus its divider outside (#91)', async ({
  page
}) => {
  for (const [w, px] of [
    ['s', 400],
    ['m', 560],
    ['l', 720]
  ] as const) {
    const d = await open(page, `Open ${w.toUpperCase()}`, `dialog-${w}`);
    expect(Math.round((await box(d)).width)).toBe(px);
    const header = d.locator('.eds-overlay__header');
    const footer = d.locator('.eds-overlay__footer');
    expect(Math.round((await box(header)).height)).toBe(40 + 1);
    expect(Math.round((await box(footer)).height)).toBe(64 + 1);
    expect(await style(header, 'border-bottom-width')).toBe('1px');
    expect(await style(footer, 'border-top-width')).toBe('1px');
    await page.keyboard.press('Escape');
    await expect(d).toHaveJSProperty('open', false);
  }
});

test('header spacing: Space/8 start, no gap, the title padded Space/8 (#91)', async ({ page }) => {
  const d = await open(page, 'Open S', 'dialog-s');
  const header = d.locator('.eds-overlay__header');
  const title = d.locator('.eds-overlay__title');
  expect(await style(header, 'padding-left')).toBe(await token(page, 'space-8', 'padding-left'));
  expect(await style(header, 'padding-right')).toBe(
    await token(page, 'component-padding-x', 'padding-right')
  );
  expect(await style(header, 'column-gap')).toBe('0px');
  expect(await style(title, 'padding-left')).toBe(await token(page, 'space-8', 'padding-left'));
  expect(await style(title, 'padding-right')).toBe(await token(page, 'space-8', 'padding-right'));
  // Without a back button the title text starts 16 px in, as before
  const panel = await box(d.locator('.eds-overlay__panel'));
  const text = await title.evaluate((e) => {
    const r = document.createRange();
    r.selectNodeContents(e);
    return r.getBoundingClientRect().x;
  });
  expect(Math.round(text - panel.x)).toBe(16 + 1);
});

test('back button: before the title, Space/8 from the edge; it steps back without closing (#91)', async ({
  page
}) => {
  const d = await open(page, 'Two steps', 'steps');
  await expect(button(d, 'Back')).toHaveCount(0);
  await button(d, 'Next').click();
  const back = button(d, 'Back');
  const panel = await box(d.locator('.eds-overlay__panel'));
  const b = await box(back);
  const title = await box(d.locator('.eds-overlay__title'));
  expect(Math.round(b.x - panel.x)).toBe(8 + 1);
  expect(Math.round(title.x)).toBe(Math.round(b.x + b.width));
  await back.click();
  await expect(d).toHaveJSProperty('open', true);
  await expect(d.locator('.eds-overlay__title')).toHaveText('New project');
  await expect(button(d, 'Back')).toHaveCount(0);
});

test('Alert Danger: the icon Space/8 from the edge and from the title (#91)', async ({ page }) => {
  const d = await open(page, 'Delete page', 'delete');
  const panel = await box(d.locator('.eds-overlay__panel'));
  const icon = await box(d.locator('.eds-dialog__icon'));
  const title = await box(d.locator('.eds-overlay__title'));
  expect(Math.round(icon.x - panel.x)).toBe(8 + 1);
  expect(Math.round(title.x - (icon.x + icon.width))).toBe(0);
  expect(await style(d.locator('.eds-overlay__title'), 'padding-left')).toBe('8px');
});

test('surface, border, shadow and the scrim', async ({ page }) => {
  const d = await open(page, 'Open S', 'dialog-s');
  const panel = d.locator('.eds-dialog__panel');
  expect(await style(panel, 'background-color')).toBe(await token(page, 'color-surface-raised'));
  expect(await style(panel, 'border-top-color')).toBe(
    await token(page, 'color-border-subtle', 'border-top-color')
  );
  expect(await style(panel, 'box-shadow')).not.toBe('none');
  expect(await style(d, 'background-color', '::backdrop')).toBe(
    await token(page, 'color-surface-modal-overlay')
  );
  expect(await style(d.locator('.eds-overlay__title'), 'font-weight')).toBe('600');
});

test('narrow screens: 16 px gutters, the footer start wraps', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 700 });
  const d = await open(page, 'Rename a page', 'rename');
  const b = await box(d);
  expect(Math.round(b.x)).toBe(16);
  expect(Math.round(b.width)).toBe(360 - 32);
  const start = await box(d.locator('.eds-overlay__footer-start'));
  const actions = await box(d.locator('.eds-overlay__actions'));
  expect(actions.y).toBeGreaterThan(start.y);
  // The panel's 1 px border, then the footer's Space/12
  expect(Math.round(b.x + b.width - (actions.x + actions.width))).toBe(13);
});

test('focus: the title, autofocus wins, Cancel in an Alert; Tab skips the page; back to the opener', async ({
  page
}) => {
  let d = await open(page, 'Open S', 'dialog-s');
  await expect(d.locator('.eds-overlay__title')).toBeFocused();
  // The page is inert: Tab moves through the dialog, and past its end the
  // browser's own UI (the body here), never the page behind
  const seen = new Set<string>();
  for (let i = 0; i < 8; i++) {
    await page.keyboard.press('Tab');
    const where = await d.evaluate((e) =>
      e.contains(document.activeElement)
        ? document.activeElement?.textContent?.trim() || 'close'
        : document.activeElement === document.body
          ? 'body'
          : 'page'
    );
    expect(where).not.toBe('page');
    seen.add(where);
  }
  expect([...seen]).toEqual(expect.arrayContaining(['close', 'Cancel', 'Share']));
  await page.keyboard.press('Escape');
  await expect(button(page, 'Open S')).toBeFocused();

  d = await open(page, 'Rename a page', 'rename');
  await expect(d.getByRole('textbox', { name: 'Name' })).toBeFocused();
  await page.keyboard.press('Escape');

  d = await open(page, 'Delete page', 'delete');
  await expect(button(d, 'Cancel')).toBeFocused();
});

test('dismissal: Escape and the scrim; a drag from inside does not close it', async ({ page }) => {
  let d = await open(page, 'Open M', 'dialog-m');
  await page.keyboard.press('Escape');
  await expect(state(page)).toHaveText('width m: escape');

  d = await open(page, 'Open M', 'dialog-m');
  const b = await box(d);
  // Drag from the body text out to the scrim
  await page.mouse.move(b.x + 40, b.y + 60);
  await page.mouse.down();
  await page.mouse.move(10, 10);
  await page.mouse.up();
  await expect(d).toHaveJSProperty('open', true);
  await page.mouse.click(10, 10);
  await expect(d).toHaveJSProperty('open', false);
  await expect(state(page)).toHaveText('width m: scrim');
});

test('a dirty form ignores the scrim; Enter submits', async ({ page }) => {
  const d = await open(page, 'Rename a page', 'rename');
  await page.mouse.click(10, 10);
  await expect(d).toHaveJSProperty('open', false);

  await open(page, 'Rename a page', 'rename');
  await page.keyboard.type(' 2');
  await page.mouse.click(10, 10);
  await expect(d).toHaveJSProperty('open', true);
  // The scrim click moved focus to the dialog; Enter in the field submits
  await d.getByRole('textbox', { name: 'Name' }).press('Enter');
  await expect(d.locator('.eds-dialog__primary')).toHaveAttribute('aria-busy');
  await expect(state(page)).toHaveText('renamed to Weekly review 2');
  await expect(d).toHaveJSProperty('open', false);
});

test('Alert: no close button, ignores the scrim, Escape = Cancel', async ({ page }) => {
  const d = await open(page, 'Delete page', 'delete');
  await expect(d).toHaveAttribute('role', 'alertdialog');
  await expect(button(d, 'Close')).toHaveCount(0);
  await expect(d.locator('.eds-dialog__icon')).toBeVisible();
  expect(await style(d.locator('.eds-dialog__primary'), 'background-color')).toBe(
    await token(page, 'color-surface-danger')
  );
  await page.mouse.click(10, 10);
  await expect(d).toHaveJSProperty('open', true);
  await page.keyboard.press('Escape');
  await expect(d).toHaveJSProperty('open', false);
  await expect(state(page)).toHaveText('delete: cancel');
});

test('long content scrolls the body; the page behind does not scroll', async ({ page }) => {
  const d = await open(page, 'Long content', 'long');
  const vh = page.viewportSize()!.height;
  const b = await box(d);
  expect(Math.round(b.y)).toBeGreaterThanOrEqual(32);
  expect(Math.round(b.y + b.height)).toBeLessThanOrEqual(vh - 32);
  const body = d.locator('.eds-overlay__body');
  const header = await box(d.locator('.eds-overlay__header'));
  await body.hover();
  await page.mouse.wheel(0, 600);
  await expect.poll(() => body.evaluate((e) => e.scrollTop)).toBeGreaterThan(0);
  expect((await box(d.locator('.eds-overlay__header'))).y).toBe(header.y);
  await page.mouse.move(10, 10);
  await page.mouse.wheel(0, 600);
  expect(await page.evaluate(() => scrollY)).toBe(0);
  expect(await page.evaluate(() => getComputedStyle(document.documentElement).overflow)).toBe(
    'hidden'
  );
});

test('a Menu inside a dialog works; nested dialogs close one at a time', async ({ page }) => {
  let d = await open(page, 'With a menu', 'with-menu');
  await button(d, 'List').click();
  await page.getByRole('menuitemradio', { name: 'Board' }).click();
  await expect(button(d, 'Board')).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(d).toHaveJSProperty('open', false);

  d = await open(page, 'Nested', 'outer');
  const inner = page.locator('#inner');
  await button(d, 'Delete project').click();
  await expect(inner).toHaveJSProperty('open', true);
  await page.keyboard.press('Escape');
  await expect(inner).toHaveJSProperty('open', false);
  await expect(d).toHaveJSProperty('open', true);
  await expect(button(d, 'Delete project')).toBeFocused();
});

test('a toast shows above an open dialog and its scrim (C12)', async ({ page }) => {
  const d = await open(page, 'With a toast', 'with-toast');
  await button(d, 'Export').click();
  const item = page.locator('.eds-toaster__item');
  await expect(item).toBeVisible();
  await settled(item);
  // The open dialog makes the page inert, so hit tests skip the toast; read
  // the pixel instead: inside the toast it's the Success fill, not dimmed
  const b = await box(item);
  const shot = await page.screenshot({
    clip: { x: Math.round(b.x + 4), y: Math.round(b.y + b.height - 4), width: 1, height: 1 }
  });
  const pixel = await page.evaluate(async (data) => {
    const img = new Image();
    img.src = `data:image/png;base64,${data}`;
    await img.decode();
    const c = document.createElement('canvas');
    c.width = c.height = 1;
    const ctx = c.getContext('2d')!;
    ctx.drawImage(img, 0, 0);
    const [r, g, bl] = ctx.getImageData(0, 0, 1, 1).data;
    return `rgb(${r}, ${g}, ${bl})`;
  }, shot.toString('base64'));
  expect(pixel).toBe(await token(page, 'color-surface-success-subtle'));
  await expect(d).toHaveJSProperty('open', true);
});

test('screenshot', async ({ page }) => {
  await open(page, 'Rename a page', 'rename');
  await page.mouse.move(0, 0);
  // The centred dialog starts on a fractional pixel (its height follows the
  // text), so its footer buttons round to one row or the next between runs
  // (about 180 pixels); sizes are checked exactly above
  await expect(page).toHaveScreenshot('dialog-form.png', { maxDiffPixels: 400 });
  await page.keyboard.press('Escape');
  await open(page, 'Delete page', 'delete');
  await expect(page).toHaveScreenshot('dialog-alert.png');
});
