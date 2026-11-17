// Every input on the shared field anatomy, in a real browser (code inputs
// plan C1–C7, C22), against /inputs. The shared checks loop over KINDS, so
// an input that drifts from the others fails here.
import { expect, test, type Locator, type Page } from '@playwright/test';

/** data-kind on /inputs; each stage adds its inputs. `validates`: has the
 *  error and success states (SearchInput doesn't) */
const KINDS = [
  { kind: 'text-field', validates: true },
  { kind: 'text-area', validates: true },
  { kind: 'search-input', validates: false },
  { kind: 'password-input', validates: true },
  { kind: 'number-input', validates: true },
  { kind: 'select', validates: true },
  { kind: 'date-input', validates: true },
  { kind: 'phone-input', validates: true }
];
/** Inputs with buttons inside, and the state that shows them */
const WITH_BUTTONS = [
  { kind: 'search-input', state: 'filled' },
  { kind: 'password-input', state: 'enabled' },
  { kind: 'number-input', state: 'enabled' },
  { kind: 'select', state: 'filled' },
  { kind: 'date-input', state: 'enabled' }
];
const SIZES = [
  { size: 'm', height: 40, stroke: 1, selected: 2, pad: 12 },
  { size: 'l', height: 56, stroke: 2, selected: 4, pad: 16 }
] as const;

test.beforeEach(async ({ page }) => {
  await page.goto('/inputs');
  await page.locator('html[data-hydrated]').waitFor({ state: 'attached' });
});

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
const field = (page: Page, size: string, kind: string, state: string) =>
  page.locator(`#size-${size} [data-kind=${kind}] .eds-field:has([data-state=${state}])`);
const box = (l: Locator) => l.locator('.eds-field__input');

for (const { kind, validates } of KINDS) {
  test.describe(kind, () => {
    test('height, padding, stroke and text sizes per size', async ({ page }) => {
      for (const s of SIZES) {
        const f = field(page, s.size, kind, 'enabled');
        const input = box(f);
        // TextArea is taller (120 / 160); every other input is Component/Height
        if (kind !== 'text-area') {
          expect(Math.round((await input.boundingBox())!.height)).toBe(s.height);
        }
        expect(await style(input, 'border-top-width')).toBe(`${s.stroke}px`);
        expect(await style(input, 'padding-left')).toBe(`${s.pad}px`);
        expect(await style(f.locator('.eds-field__label'), 'font-size')).toBe(
          await token(page, s.size === 'm' ? 'text-size-body-s' : 'text-size-body-m', 'font-size')
        );
        expect(await style(f.locator('.eds-field__native'), 'font-size')).toBe(
          await token(page, s.size === 'm' ? 'text-size-body-m' : 'text-size-body-l', 'font-size')
        );
      }
    });

    test('borders: rest, hover, editing, Danger, Danger hover, disabled', async ({ page }) => {
      const input = box(field(page, 'm', kind, 'enabled'));
      const control = field(page, 'm', kind, 'enabled').locator('.eds-field__control');
      expect(await style(input, 'border-top-color')).toBe(await token(page, 'color-border-input'));
      expect(await style(control, 'background-color')).toBe(
        await token(page, 'color-surface-raised', 'background-color')
      );
      await input.hover();
      expect(await style(input, 'border-top-color')).toBe(await token(page, 'color-border-strong'));
      await input.click();
      expect(await style(input, 'border-top-color')).toBe(
        await token(page, 'color-border-contrast')
      );
      expect(await style(input, 'box-shadow')).toContain('inset');
      expect(await style(control, 'background-color')).toBe('rgba(0, 0, 0, 0)');

      if (validates) {
        const danger = box(field(page, 'm', kind, 'error'));
        expect(await style(danger, 'border-top-color')).toBe(
          await token(page, 'color-border-danger')
        );
        await danger.hover();
        expect(await style(danger, 'border-top-color')).toBe(
          await token(page, 'color-border-danger')
        );
      }

      const disabled = field(page, 'm', kind, 'disabled');
      expect(await style(box(disabled), 'border-top-color')).toBe(
        await token(page, 'color-border-disabled')
      );
      expect(await style(disabled.locator('.eds-field__label'), 'color')).toBe(
        await token(page, 'color-text-disabled', 'color')
      );
    });

    test('the focus ring shows for the keyboard, not for a click', async ({ page }) => {
      const f = field(page, 'm', kind, 'enabled');
      await box(f).click();
      expect(await style(box(f), 'outline-style')).toBe('none');
      await page.keyboard.press('Shift+Tab');
      await page.keyboard.press('Tab');
      expect(await style(box(f), 'outline-style')).toBe('solid');
      expect(await style(box(f), 'outline-color')).toBe(
        await token(page, 'color-border-focus', 'outline-color')
      );
    });

    test('Danger shows an Inline message named in aria-describedby', async ({ page }) => {
      test.skip(!validates, 'no error state');
      const f = field(page, 'm', kind, 'error');
      const message = f.locator('.eds-field__message');
      await expect(message).toHaveAttribute('data-status', 'danger');
      const control = f.locator('[aria-invalid=true]');
      await expect(control).toHaveAttribute('aria-describedby', /message/);
    });
  });
}

for (const { kind, state } of WITH_BUTTONS) {
  test(`${kind}: buttons inside, one size down, no borders; their focus isn't editing`, async ({
    page
  }) => {
    for (const [size, px] of [
      ['m', 24],
      ['l', 40]
    ] as const) {
      const f = field(page, size, kind, state);
      await box(f).scrollIntoViewIfNeeded();
      const buttons = box(f).locator('.eds-button');
      expect(await buttons.count()).toBeGreaterThan(0);
      for (const b of await buttons.all()) {
        const bb = (await b.boundingBox())!;
        expect([Math.round(bb.width), Math.round(bb.height)]).toEqual([px, px]);
        expect(await style(b, 'border-top-style')).toBe('none');
      }
      // Space/8 from the end of the field to the last button
      const last = (await buttons.last().boundingBox())!;
      const outer = (await box(f).boundingBox())!;
      const stroke = size === 'm' ? 1 : 2;
      expect(Math.round(outer.x + outer.width - stroke - (last.x + last.width))).toBe(8);
    }
    const f = field(page, 'm', kind, state);
    await box(f).locator('.eds-button').first().focus();
    expect(await style(box(f), 'border-top-color')).not.toBe(
      await token(page, 'color-border-contrast')
    );
  });
}

test('TextField: a press on the padding focuses the input', async ({ page }) => {
  const f = field(page, 'l', 'text-field', 'enabled');
  await box(f).scrollIntoViewIfNeeded();
  const b = (await box(f).boundingBox())!;
  await page.mouse.click(b.x + 4, b.y + b.height / 2);
  await expect(f.locator('input')).toBeFocused();
});

test('screenshot', async ({ page }) => {
  await page.mouse.move(0, 0);
  await expect(page.locator('#size-m')).toHaveScreenshot('inputs-m.png');
  await expect(page.locator('#size-l')).toHaveScreenshot('inputs-l.png');
});
