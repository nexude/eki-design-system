// Accordion in a real browser (code Accordion plan C5–C12, F2), against /accordion.
import { expect, test, type Locator, type Page } from '@playwright/test';

const ready = async (page: Page, hash = '') => {
  await page.goto(`/accordion${hash}`);
  await page.locator('html[data-hydrated]').waitFor({ state: 'attached' });
};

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
const height = async (l: Locator) => Math.round((await l.boundingBox())!.height);
const accordion = (page: Page, size: string, variant: number) =>
  page.locator(`#size-${size} .eds-accordion`).nth(variant);
const header = (scope: Locator, name: string) => scope.getByRole('button', { name, exact: true });

test.describe('look', () => {
  test.beforeEach(({ page }) => ready(page));

  test('headers are Component/Height on one line and grow when the title wraps (C9)', async ({
    page
  }) => {
    for (const [size, h] of [
      ['m', 40],
      ['l', 56]
    ] as const) {
      for (const variant of [0, 1]) {
        const a = accordion(page, size, variant);
        expect(await height(header(a, 'Accordion title'))).toBe(h);
        expect(await height(a.locator('.eds-accordion__bar').nth(2))).toBe(h);
      }
    }
    const wrapped = accordion(page, 'm', 0).locator('.eds-accordion__header').nth(3);
    expect(await height(wrapped)).toBeGreaterThan(40);
  });

  test('items: Flush rows with rails, Outline in Border/Input with no fill', async ({ page }) => {
    const flush = accordion(page, 'm', 0);
    const subtle = await token(page, 'color-border-subtle', 'color');
    expect(await style(flush, 'border-top-color')).toBe(subtle);
    expect(await style(flush.locator('.eds-accordion__item').first(), 'border-bottom-color')).toBe(
      subtle
    );
    expect(await height(flush.locator('.eds-accordion__item').first())).toBe(41);
    const outline = accordion(page, 'm', 1);
    expect(await style(outline, 'row-gap')).toBe('8px');
    expect(await style(accordion(page, 'l', 1), 'row-gap')).toBe('12px');
    const item = outline.locator('.eds-accordion__item').first();
    expect(await style(item, 'background-color')).toBe('rgba(0, 0, 0, 0)');
    expect(await style(item, 'border-top-color')).toBe(
      await token(page, 'color-border-input', 'color')
    );
    expect(await height(outline.locator('.eds-accordion__item').first())).toBe(42);
    expect(await height(accordion(page, 'l', 0).locator('.eds-accordion__item').first())).toBe(58);
  });

  test('title: UI SemiBold, Text/Primary; body: UI Regular, inset by the padding', async ({
    page
  }) => {
    const a = accordion(page, 'm', 0);
    const title = header(a, 'Accordion title');
    expect(await style(title, 'font-weight')).toBe('600');
    expect(await style(title, 'color')).toBe(await token(page, 'color-text-primary', 'color'));
    const body = a.locator('.eds-accordion__body').nth(1);
    expect(await style(body, 'font-weight')).toBe('400');
    expect(await style(body, 'padding')).toBe('8px 16px 16px');
    const l = accordion(page, 'l', 0).locator('.eds-accordion__body').nth(1);
    expect(await style(l, 'padding')).toBe('12px 24px 24px');
    expect(await style(l, 'row-gap')).toBe('16px');
  });

  test('header: chevron, icon and title at the start, actions at the end', async ({ page }) => {
    for (const [size, chevron, title, control] of [
      ['m', 12, 40 + 24 + 4, 24],
      ['l', 16, 56 + 32 + 8, 40]
    ] as const) {
      const bar = accordion(page, size, 0).locator('.eds-accordion__bar').nth(2);
      const box = (await bar.boundingBox())!;
      const at = async (selector: string) => (await bar.locator(selector).boundingBox())!;
      expect(Math.round((await at('.eds-accordion__chevron')).x - box.x)).toBe(chevron);
      expect(Math.round((await at('.eds-accordion__title')).x - box.x)).toBe(title);
      const button = await at('.eds-button');
      expect(Math.round(button.width)).toBe(control);
      expect(Math.round(box.x + box.width - button.x - button.width)).toBe(8);
      expect(Math.round(button.y - box.y)).toBe(8);
      expect(Math.round((await at('.eds-tag')).height)).toBe(control);
    }
    const icon = accordion(page, 'm', 0).locator('.eds-accordion__chevron').first();
    expect(await style(icon, 'color')).toBe(await token(page, 'color-graphic-secondary', 'color'));
  });

  test('disabled: Text/Disabled, closed, the Flush rail stays Border/Subtle (F2)', async ({
    page
  }) => {
    const a = accordion(page, 'm', 0);
    const disabled = header(a, 'Disabled');
    await expect(disabled).toBeDisabled();
    expect(await style(disabled, 'color')).toBe(await token(page, 'color-text-disabled', 'color'));
    expect(await style(a.locator('[data-disabled]'), 'border-bottom-color')).toBe(
      await token(page, 'color-border-subtle', 'color')
    );
    expect(await style(accordion(page, 'm', 1).locator('[data-disabled]'), 'border-color')).toBe(
      await token(page, 'color-border-disabled', 'color')
    );
  });

  test('hover and pressed: the Graphic/Primary state layer; none when disabled', async ({
    page
  }) => {
    const a = accordion(page, 'm', 0);
    const title = header(a, 'Accordion title');
    await title.hover();
    await expect.poll(() => style(title, 'opacity', '::before')).toBe('0.08');
    expect(await style(title, 'background-color', '::before')).toBe(
      await token(page, 'color-graphic-primary')
    );
    await page.mouse.down();
    await expect.poll(() => style(title, 'opacity', '::before')).toBe('0.12');
    await page.mouse.up();
    const disabled = header(a, 'Disabled');
    await disabled.hover({ force: true });
    await page.waitForTimeout(300);
    expect(await style(disabled, 'opacity', '::before')).toBe('0');
  });

  test('focus: the inset ring on keyboard focus', async ({ page }) => {
    const first = header(accordion(page, 'm', 0), 'Accordion title');
    await first.focus();
    await page.keyboard.press('Shift+Tab');
    await page.keyboard.press('Tab');
    await expect(first).toBeFocused();
    expect(await style(first, 'box-shadow', '::after')).toContain('inset');
  });

  test('the chevron turns when open', async ({ page }) => {
    const a = accordion(page, 'm', 0);
    const chevron = (name: string) => header(a, name).locator('.eds-accordion__chevron svg');
    await expect.poll(() => style(chevron('Second item (open)'), 'rotate')).toBe('180deg');
    expect(await style(chevron('Accordion title'), 'rotate')).toBe('none');
  });

  test('screenshot', async ({ page }) => {
    await page.mouse.move(0, 0);
    await expect(page.locator('.stage')).toHaveScreenshot('accordion-demo.png', {
      fullPage: true
    });
  });
});

test.describe('behaviour', () => {
  test('single: opening one closes the others (C6)', async ({ page }) => {
    await ready(page);
    const single = page.locator('#single');
    await header(single, 'Step 2').click();
    await expect(header(single, 'Step 2')).toHaveAttribute('aria-expanded', 'true');
    await expect(header(single, 'Step 1')).toHaveAttribute('aria-expanded', 'false');
  });

  test('actions: a click on the Tag toggles the item, one on the IconButton does not', async ({
    page
  }) => {
    await ready(page);
    const a = accordion(page, 'm', 0);
    const item = header(a, 'Start icon and actions');
    await header(a, 'Options').click();
    await expect(page.locator('#action-clicks')).toHaveText('Options pressed: 1');
    await expect(item).toHaveAttribute('aria-expanded', 'false');
    const tag = (await a.locator('.eds-accordion__actions .eds-tag').boundingBox())!;
    await page.mouse.click(tag.x + tag.width / 2, tag.y + tag.height / 2);
    await expect(item).toHaveAttribute('aria-expanded', 'true');
  });

  test('keyboard: Tab moves between headers, Enter and Space toggle', async ({ page }) => {
    await ready(page);
    const single = page.locator('#single');
    await header(single, 'Step 1').focus();
    await page.keyboard.press('Tab');
    await expect(header(single, 'Step 2')).toBeFocused();
    await page.keyboard.press('Enter');
    await expect(header(single, 'Step 2')).toHaveAttribute('aria-expanded', 'true');
    await page.keyboard.press('Space');
    await expect(header(single, 'Step 2')).toHaveAttribute('aria-expanded', 'false');
  });

  test('closing keeps the body mounted (C7)', async ({ page }) => {
    await ready(page);
    const multiple = page.locator('#multiple');
    await header(multiple, 'Shipping').click();
    await page.locator('#draft').fill('fragile');
    await header(multiple, 'Shipping').click();
    await expect(page.locator('#state')).toHaveText('Shipping closed, draft "fragile"');
    await expect(page.locator('#draft')).toBeHidden();
    await header(multiple, 'Shipping').click();
    await expect(page.locator('#draft')).toHaveValue('fragile');
  });

  test('closed bodies are hidden="until-found"; a text match opens the item (C7)', async ({
    page
  }) => {
    await ready(page);
    const step3 = header(page.locator('#single'), 'Step 3');
    const region = page.locator(`#${await step3.getAttribute('aria-controls')}`);
    await expect(region).toHaveAttribute('hidden', 'until-found');
    await page.goto('/accordion#:~:text=kumquat');
    await page.locator('html[data-hydrated]').waitFor({ state: 'attached' });
    await expect(step3).toHaveAttribute('aria-expanded', 'true');
  });

  test('a URL hash opens the item that holds it (C8)', async ({ page }) => {
    await ready(page, '#refunds');
    await expect(header(page.locator('#multiple'), 'Returns')).toHaveAttribute(
      'aria-expanded',
      'true'
    );
    await expect(page.locator('#refunds')).toBeInViewport();
  });
});
