// FileInput in a real browser (code inputs plan C19) against /file-input,
// and SelectionGroup's layout against /inputs.
import { expect, test, type Locator, type Page } from '@playwright/test';

const token = (page: Page, name: string, prop = 'border-top-color') =>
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
const field = (page: Page, testid: string) =>
  page.locator(`.eds-field:has([data-testid=${testid}])`);

test.describe('FileInput', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/file-input');
    await page.locator('html[data-hydrated]').waitFor({ state: 'attached' });
  });

  test('the button: Secondary Brand at the field size; picking lists the file', async ({
    page
  }) => {
    const f = field(page, 'button-m');
    const button = f.getByRole('button', { name: 'Choose files' });
    expect(Math.round((await button.boundingBox())!.height)).toBe(40);
    await expect(button).toHaveAttribute('data-tone', 'brand');
    expect(
      Math.round(
        (await field(page, 'button-l').getByRole('button', { name: 'Choose file' }).boundingBox())!
          .height
      )
    ).toBe(56);
    const chooser = page.waitForEvent('filechooser');
    await button.click();
    await (
      await chooser
    ).setFiles({ name: 'Notes.txt', mimeType: 'text/plain', buffer: Buffer.from('hi') });
    await expect(page.locator('#state')).toHaveText('Notes.txt');
    const row = f.locator('.eds-file__item', { hasText: 'Notes.txt' });
    await expect(row).toHaveAttribute('data-status', 'uploading');
    await expect(row).toHaveAttribute('data-status', 'uploaded', { timeout: 3000 });
    expect(Math.round((await row.boundingBox())!.height)).toBe(40);
  });

  test('a failed upload shows its error and Retry', async ({ page }) => {
    const f = field(page, 'button-m');
    await f.locator('input[type=file]').setInputFiles({
      name: 'fail.png',
      mimeType: 'image/png',
      buffer: Buffer.from('x')
    });
    const row = f.locator('.eds-file__item', { hasText: 'fail.png' });
    await expect(row).toHaveAttribute('data-status', 'error', { timeout: 3000 });
    await expect(row).toContainText('Upload failed');
    expect(await style(row.locator('.eds-file__status'), 'color')).toBe(
      await token(page, 'color-text-danger', 'color')
    );
    await row.getByRole('button', { name: 'Retry fail.png' }).click();
    await expect(f.locator('.eds-file__item', { hasText: 'ok.png' })).toBeVisible();
  });

  test('the dropzone: dashed Border/Input, hover Strong, drag over Contrast; Danger', async ({
    page
  }) => {
    const zone = field(page, 'dropzone-m').locator('.eds-file__dropzone');
    expect(Math.round((await zone.boundingBox())!.height)).toBe(120);
    expect(await style(zone, 'border-top-style')).toBe('dashed');
    expect(await style(zone, 'border-top-color')).toBe(await token(page, 'color-border-input'));
    await zone.hover();
    expect(await style(zone, 'border-top-color')).toBe(await token(page, 'color-border-strong'));
    await zone.dispatchEvent('dragenter');
    await expect(zone).toHaveAttribute('data-over', '');
    await expect(zone).toContainText('Drop to upload');
    expect(await style(zone, 'border-top-color')).toBe(await token(page, 'color-border-contrast'));
    expect(await style(zone, 'border-top-width')).toBe('2px');
    await zone.dispatchEvent('dragleave');
    const danger = field(page, 'dropzone-l').locator('.eds-file__dropzone');
    expect(await style(danger, 'border-top-color')).toBe(await token(page, 'color-border-danger'));
    expect(Math.round((await danger.boundingBox())!.height)).toBe(160);
  });

  test('screenshot', async ({ page }) => {
    await page.mouse.move(0, 0);
    await expect(page.locator('.grid')).toHaveScreenshot('file-input.png');
  });
});

test.describe('SelectionGroup', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/inputs');
    await page.locator('html[data-hydrated]').waitFor({ state: 'attached' });
  });

  test('legend like a label; vertical (Component/Gap), horizontal (Space/24) and tag (Space/8) layouts', async ({
    page
  }) => {
    const groups = page.locator('#groups fieldset.eds-field');
    const first = groups.first();
    const legend = (await first.locator('legend').boundingBox())!;
    const opts = (await first.locator('.eds-field__options').boundingBox())!;
    expect(Math.round(opts.y - (legend.y + legend.height))).toBe(4);
    expect(await style(first.locator('legend'), 'font-size')).toBe(
      await token(page, 'text-size-body-s', 'font-size')
    );
    const radios = groups.nth(1).locator('.eds-checkbox, .eds-radio');
    const a = (await radios.nth(0).boundingBox())!;
    const b = (await radios.nth(1).boundingBox())!;
    expect(Math.round(b.x - (a.x + a.width))).toBe(24);
    expect(await style(first.locator('.eds-field__options'), 'row-gap')).toBe('8px');
    expect(await style(groups.nth(2).locator('.eds-field__options'), 'row-gap')).toBe('8px');
    await expect(page.getByRole('radiogroup', { name: /Delivery/ })).toBeVisible();
  });

  test('screenshot', async ({ page }) => {
    await page.mouse.move(0, 0);
    await expect(page.locator('#groups')).toHaveScreenshot('selection-group.png');
  });
});
