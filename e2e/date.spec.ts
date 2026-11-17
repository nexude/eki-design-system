// DateInput and Calendar in a real browser (code inputs plan C14, C17),
// against /date, where today is 2026-11-17. Field looks are in inputs.spec.ts.
import { expect, test, type Page } from '@playwright/test';

test.beforeEach(async ({ page }) => {
  await page.goto('/date');
  await page.locator('html[data-hydrated]').waitFor({ state: 'attached' });
});

const values = (page: Page) => page.locator('#values');
const field = (page: Page, testid: string) =>
  page.locator(`.eds-field:has([data-testid=${testid}])`);
const popover = (page: Page) => page.getByRole('dialog', { name: 'Choose date' });

test('typing: d.m.yyyy, d.m. and ISO become ISO; the text is tidied on blur', async ({ page }) => {
  const input = page.getByTestId('due');
  await input.fill('24.12.');
  await expect(values(page)).toContainText('2026-12-24 ·');
  await input.fill('2027-01-05');
  await input.blur();
  await expect(input).toHaveValue('5.1.2027');
  await input.fill('31.2.2026');
  await expect(values(page)).toHaveText(/^ · /);
});

test('the button opens the calendar on the date; a day picks and closes', async ({ page }) => {
  const f = field(page, 'due');
  await f.getByRole('button', { name: 'Choose date' }).click();
  await expect(popover(page)).toBeVisible();
  expect(await popover(page).evaluate((e) => e.matches(':popover-open'))).toBe(true);
  // Today, with no value
  await expect(popover(page).locator('[data-current]')).toBeFocused();
  await expect(popover(page).locator('[data-current]')).toHaveAttribute('aria-current', 'date');
  await page.keyboard.press('ArrowRight');
  await page.keyboard.press('ArrowDown');
  await page.keyboard.press('Enter');
  await expect(popover(page)).toHaveCount(0);
  await expect(values(page)).toContainText('2026-11-25 ·');
  await expect(page.getByTestId('due')).toHaveValue('25.11.2026');
  await expect(page.getByTestId('due')).toBeFocused();
});

test('the popover sits under the field; Escape closes it back to the button', async ({ page }) => {
  const f = field(page, 'due');
  const button = f.getByRole('button', { name: 'Choose date' });
  await button.click();
  await popover(page).evaluate((e) => Promise.all(e.getAnimations().map((a) => a.finished)));
  const box = (await f.locator('.eds-field__input').boundingBox())!;
  const pop = (await popover(page).boundingBox())!;
  expect(Math.round(pop.y)).toBe(Math.round(box.y + box.height + 4));
  expect(Math.round(pop.x)).toBe(Math.round(box.x));
  await page.keyboard.press('Escape');
  await expect(popover(page)).toHaveCount(0);
  await expect(button).toBeFocused();
});

test('a click on the text opens it and keeps focus for typing; outside closes', async ({
  page
}) => {
  const input = page.getByTestId('due');
  await input.click();
  await expect(popover(page)).toBeVisible();
  await expect(input).toBeFocused();
  await page.mouse.click(5, 5);
  await expect(popover(page)).toHaveCount(0);
});

test('min and max: days outside are disabled; week numbers at L', async ({ page }) => {
  const f = field(page, 'start');
  await f.getByRole('button', { name: 'Choose date' }).click();
  const day9 = popover(page).locator('.eds-calendar__day', { hasText: /^9$/ });
  await expect(day9).toHaveAttribute('aria-disabled', 'true');
  await day9.click({ force: true });
  await expect(popover(page)).toBeVisible();
  await expect(popover(page).locator('tbody th').first()).toHaveText('44');
  const cell = (await popover(page)
    .locator('.eds-calendar__day', { hasText: /^20$/ })
    .boundingBox())!;
  expect([Math.round(cell.width), Math.round(cell.height)]).toEqual([56, 56]);
});

test('inline calendar: views, paging and the grid keys', async ({ page }) => {
  const cal = page.locator('#inline-m .eds-calendar');
  const title = cal.locator('.eds-calendar__title');
  await expect(title).toHaveText(/November 2026/i);
  await cal.getByRole('button', { name: 'Next month' }).click();
  await expect(title).toHaveText(/December 2026/i);
  await title.click();
  await expect(title).toHaveText('2026');
  await expect(cal.locator('.eds-calendar__cell')).toHaveCount(12);
  await title.click();
  await expect(title).toHaveText(/2020.2029/);
  await cal.getByRole('button', { name: '2027' }).click();
  await expect(title).toHaveText('2027');
  await cal.getByRole('button', { name: /^Mar/i }).click();
  await expect(title).toHaveText(/March 2027/i);
  // One tab stop in the grid; Page Down moves a month
  await expect(cal.locator('.eds-calendar__day[tabindex="0"]')).toHaveCount(1);
  await cal.locator('[data-current]').focus();
  await page.keyboard.press('PageDown');
  await expect(title).toHaveText(/April 2027/i);
  // The body keeps its height in every view
  const h = (await cal.locator('.eds-calendar__body').boundingBox())!.height;
  expect(Math.round(h)).toBe(24 + 8 + 6 * 40);
});

test('every view keeps the size; the title shows the view icon', async ({ page }) => {
  const cal = page.locator('#inline-m .eds-calendar');
  const title = cal.locator('.eds-calendar__title');
  const size = async () => {
    const b = (await cal.boundingBox())!;
    return [Math.round(b.width), Math.round(b.height)];
  };
  // calendar-week, -month, -time: three different drawings
  const icon = () => title.locator('svg').innerHTML();
  // Seven days and the week numbers wide (this one has them)
  const days = await size();
  expect(days[0]).toBe(24 + 7 * 40);
  const names = [await icon()];
  await title.click();
  expect(await size()).toEqual(days);
  names.push(await icon());
  // Months 3 × 4 fill the body, centred past half the week column each side
  const jan = (await cal.locator('.eds-calendar__cell').first().boundingBox())!;
  expect([Math.round(jan.width), Math.round(jan.height)]).toEqual([93, 68]);
  await title.click();
  expect(await size()).toEqual(days);
  names.push(await icon());
  const year = (await cal.locator('.eds-calendar__cell').first().boundingBox())!;
  expect([Math.round(year.width), Math.round(year.height)]).toEqual([140, 54]);
  expect(new Set(names.filter(Boolean)).size).toBe(3);
});

test('selected, today and markers look as in Figma', async ({ page }) => {
  const cal = page.locator('#inline-m .eds-calendar');
  const sel = cal.locator('.eds-calendar__day[data-selected]');
  await expect(sel).toHaveText('12');
  const bg = await sel.evaluate((e) => getComputedStyle(e).backgroundColor);
  const inverse = await page.evaluate(() => {
    const p = document.createElement('div');
    p.style.background = 'var(--color-surface-inverse)';
    document.querySelector('.stage')!.append(p);
    const v = getComputedStyle(p).backgroundColor;
    p.remove();
    return v;
  });
  expect(bg).toBe(inverse);
  const today = cal.locator('.eds-calendar__day[data-today]');
  await expect(today).toHaveText('17');
  expect(await today.evaluate((e) => getComputedStyle(e).fontWeight)).toBe('700');
  await expect(cal.locator('.eds-calendar__day[data-marker]')).toHaveCount(3);
});

test('screenshot', async ({ page }) => {
  await page.mouse.move(0, 0);
  await expect(page.locator('#inline-m')).toHaveScreenshot('calendar-m.png');
  await expect(page.locator('#inline-l')).toHaveScreenshot('calendar-l.png');
});
