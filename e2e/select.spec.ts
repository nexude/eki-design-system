// Select and PhoneInput behaviour in a real browser (code inputs plan C13,
// C15, C16), against /select. Looks are in inputs.spec.ts.
import { expect, test, type Page } from '@playwright/test';

test.beforeEach(async ({ page }) => {
  await page.goto('/select');
  await page.locator('html[data-hydrated]').waitFor({ state: 'attached' });
});

const combo = (page: Page, testid: string) => page.getByTestId(testid);
const list = (page: Page) => page.getByRole('listbox');
const values = (page: Page) => page.locator('#values');
const activeLabel = (page: Page, testid: string) =>
  combo(page, testid).evaluate((e) => {
    const id = e.getAttribute('aria-activedescendant');
    return id ? document.getElementById(id)?.textContent?.trim() : null;
  });

test('a click opens the list right below the field, as wide, in the top layer', async ({
  page
}) => {
  const c = combo(page, 'city');
  await c.click();
  await expect(list(page)).toBeVisible();
  await expect(c).toHaveAttribute('aria-expanded', 'true');
  await expect(c).toBeFocused();
  // Past the enter animation, whose nudge moves the list
  await list(page).evaluate((e) => Promise.all(e.getAnimations().map((a) => a.finished)));
  const field = (await c.locator('xpath=..').boundingBox())!;
  const l = (await list(page).boundingBox())!;
  expect(Math.round(l.y)).toBe(Math.round(field.y + field.height));
  expect(Math.round(l.width)).toBe(Math.round(field.width));
  expect(await list(page).evaluate((e) => e.matches(':popover-open'))).toBe(true);
  await page.getByRole('option', { name: 'Tampere' }).click();
  await expect(list(page)).toHaveCount(0);
  await expect(c).toHaveText(/Tampere/);
  await expect(values(page)).toContainText('tampere');
});

test('keyboard: down opens, arrows skip disabled, Enter picks, Escape closes', async ({ page }) => {
  const c = combo(page, 'city');
  await c.focus();
  await page.keyboard.press('ArrowDown');
  await expect(list(page)).toBeVisible();
  expect(await activeLabel(page, 'city')).toBe('Helsinki');
  await page.keyboard.press('ArrowDown');
  await page.keyboard.press('ArrowDown');
  expect(await activeLabel(page, 'city')).toBe('Tampere');
  await page.keyboard.press('ArrowDown');
  expect(await activeLabel(page, 'city')).toBe('Turku');
  await page.keyboard.press('End');
  expect(await activeLabel(page, 'city')).toBe('Jyväskylä');
  await page.keyboard.press('Enter');
  await expect(list(page)).toHaveCount(0);
  await expect(values(page)).toContainText('jyvaskyla');
  await page.keyboard.press('ArrowUp');
  await expect(list(page)).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(list(page)).toHaveCount(0);
  await expect(c).toBeFocused();
});

test('typeahead: closed it opens on the match; open it jumps', async ({ page }) => {
  const c = combo(page, 'year');
  await c.focus();
  await page.keyboard.type('19');
  await expect(list(page)).toBeVisible();
  expect(await activeLabel(page, 'year')).toBe('1999');
  await page.keyboard.press('Enter');
  await expect(values(page)).toContainText('1999');
});

test('clearable: Clear empties it and focuses the field', async ({ page }) => {
  const c = combo(page, 'city');
  await c.click();
  await page.getByRole('option', { name: 'Oulu' }).click();
  await page.getByRole('button', { name: 'Clear', exact: true }).first().click();
  await expect(c).toHaveText(/Choose a city/);
  await expect(c).toBeFocused();
});

test('multiple: stays open while toggling; tags under the field', async ({ page }) => {
  const c = combo(page, 'topics');
  await c.click();
  await page.getByRole('option', { name: 'Writing' }).click();
  await expect(list(page)).toBeVisible();
  await expect(list(page)).toHaveAttribute('aria-multiselectable', 'true');
  await page.getByRole('option', { name: 'Design' }).click();
  await expect(values(page)).toContainText('research,writing');
  await page.keyboard.press('Escape');
  const field = page.locator('.eds-field:has([data-testid=topics])');
  await field.getByRole('button', { name: 'Remove Research' }).click();
  await expect(values(page)).toContainText(' writing ·');
  await field.getByRole('button', { name: 'Clear all' }).click();
  await expect(c).toBeFocused();
  await expect(c).toHaveText(/Pick topics/);
});

test('multiple: +N when the labels do not fit; Show all past two rows', async ({ page }) => {
  const c = combo(page, 'topics-l');
  await expect(c.locator('.eds-select__more')).toHaveText(/\+\d/);
  const field = page.locator('.eds-field:has([data-testid=topics-l])');
  const showAll = field.getByRole('button', { name: /Show all \(7\)/ });
  await expect(showAll).toBeVisible();
  const before = await field.locator('.eds-select__tag-list li:visible').count();
  expect(before).toBeLessThan(7);
  await showAll.click();
  await expect(field.locator('.eds-select__tag-list li:visible')).toHaveCount(7);
  await expect(field.getByRole('button', { name: 'Show less' })).toBeVisible();
});

test('inside a dialog: Escape closes the list, not the dialog', async ({ page }) => {
  await page.getByRole('button', { name: 'Open a dialog' }).click();
  const c = combo(page, 'dialog-city');
  await c.click();
  await expect(list(page)).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(list(page)).toHaveCount(0);
  await expect(page.getByRole('dialog')).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(page.getByRole('dialog')).toHaveCount(0);
});

test('PhoneInput: country by typeahead, E.164 without the trunk 0', async ({ page }) => {
  const field = page.locator('.eds-field:has([data-testid=phone])');
  const code = field.getByRole('combobox');
  await expect(code).toHaveText(/\+358/);
  await field.getByRole('textbox').fill('040 123 4567');
  await expect(values(page)).toContainText('+358401234567 · FI');
  await code.focus();
  await page.keyboard.type('swe');
  await page.keyboard.press('Enter');
  await expect(code).toHaveText(/\+46/);
  await expect(values(page)).toContainText('+46401234567 · SE');
  await expect(field.getByRole('textbox')).toBeFocused();
});
