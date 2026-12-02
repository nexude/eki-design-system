// Table in a real browser (Table plan C3–C8), against /table: the sizes
// from Figma's .Table/Cell, the row as a link, sorting, selection, the
// sticky header and first column, and screenshots in Light and Dark.
import { expect, test, type Locator, type Page } from '@playwright/test';

test.beforeEach(async ({ page }) => {
  await page.goto('/table');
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
const interactive = (page: Page) => page.locator('#interactive');
const row = (page: Page, name: string) =>
  interactive(page).getByRole('row').filter({ hasText: name });

test('rows are Component/Height; padding, header text and the rule follow the size', async ({
  page
}) => {
  for (const [size, height, padding, header, rule] of [
    ['s', 24, 8, 'body-xs', 1],
    ['m', 40, 12, 'body-s', 1],
    ['l', 56, 16, 'body-s', 2]
  ] as const) {
    const table = page.locator(`#size-${size} .eds-table`);
    for (const r of await table.getByRole('row').all())
      expect(Math.round((await box(r)).height)).toBe(height);
    const text = table.locator('tbody td[data-kind="meta"]').first();
    expect(await style(text, 'padding-left')).toBe(`${padding}px`);
    // The rule is painted inside the row, as in Figma
    expect(await style(text, 'background-size')).toMatch(new RegExp(`^100% ${rule}px`));
    expect(await style(text, 'background-image')).toContain(
      await token(page, 'color-border-subtle', 'color')
    );
    const th = table.locator('thead th').first();
    expect(await style(th, 'background-color')).toBe(await token(page, 'color-surface-raised'));
    expect(await style(th, 'font-size')).toBe(
      await token(page, `text-size-${header}`, 'font-size')
    );
    expect(await style(th, 'text-transform')).toBe('uppercase');
  }
});

test('S: tags are plain labels, actions have no padding; L puts the secondary value on a second line', async ({
  page
}) => {
  const s = page.locator('#size-s');
  await expect(s.locator('.eds-tag')).toHaveCount(0);
  await expect(s.locator('.eds-table__label').first()).toBeVisible();
  expect(await style(s.locator('td[data-kind="actions"]').first(), 'padding-right')).toBe('0px');
  const lead = page.locator('#two-line tbody th').first();
  const value = await box(lead.locator('.eds-table__value'));
  const secondary = await box(lead.locator('.eds-table__secondary'));
  expect(secondary.y).toBeGreaterThanOrEqual(value.y + value.height - 1);
  // M: on the same line
  const m = await interactive(page).locator('td[data-kind="number"]').first().boundingBox();
  expect(m!.height).toBe(40);
});

test('numbers end-align with tabular figures; long names truncate with a tooltip', async ({
  page
}) => {
  const number = interactive(page).locator('td[data-kind="number"]').first();
  expect(await style(number, 'text-align')).toBe('end');
  expect(await style(number, 'font-variant-numeric')).toBe('tabular-nums');
  // A 240 px lead column
  const long = page.locator('#scroll-table th .eds-table__value', { hasText: 'very long' }).first();
  expect(await style(long, 'text-overflow')).toBe('ellipsis');
  expect(await long.evaluate((e) => e.scrollWidth > e.clientWidth)).toBe(true);
  // The full text in a tooltip, not a native title (code Tooltip plan C9)
  expect(await long.getAttribute('title')).toBeNull();
  await long.hover();
  await expect(page.locator('.eds-tooltip:popover-open[data-placed]')).toHaveText(
    /has to truncate in its column 4/
  );
});

test('the whole row is the link; controls in it are not', async ({ page }) => {
  const aurora = row(page, 'Aurora research');
  await aurora.scrollIntoViewIfNeeded();
  const meta = await box(aurora.locator('td[data-kind="meta"]'));
  // Hover anywhere on the row: the state layer at Opacity/Hover
  await page.mouse.move(meta.x + 8, meta.y + meta.height / 2);
  await expect
    .poll(() => aurora.evaluate((e) => getComputedStyle(e).getPropertyValue('--eds-table-layer')))
    .not.toMatch(/transparent|rgba\(0, 0, 0, 0\)/);
  await page.mouse.click(meta.x + 8, meta.y + meta.height / 2);
  await expect(page).toHaveURL(/#p1$/);
  // The checkbox and the actions sit above the link
  await aurora.getByRole('checkbox').click();
  await expect(page.locator('#selected')).toHaveText('p2, p1');
  await aurora.getByRole('button', { name: 'Actions for Aurora research' }).click();
  await expect(page.locator('#state')).toHaveText('actions Aurora research');
  await expect(page).toHaveURL(/#p1$/);
});

test('sorting: the header button sorts through the app; aria-sort follows', async ({ page }) => {
  const words = interactive(page).getByRole('columnheader', { name: 'Words' });
  await words.getByRole('button').click();
  await expect(page.locator('#sort')).toHaveText('words ascending');
  await expect(words).toHaveAttribute('aria-sort', 'ascending');
  const names = () => interactive(page).locator('tbody .eds-table__value').allTextContents();
  expect((await names())[0]).toContain('very long name');
  await words.getByRole('button').click();
  await expect(words).toHaveAttribute('aria-sort', 'descending');
  expect((await names())[0]).toBe('Morning pages');
});

test('selection: select-all and the selected bar', async ({ page }) => {
  const all = interactive(page).getByRole('checkbox', { name: 'Select all' });
  await expect(all).toHaveJSProperty('indeterminate', true);
  const bar = await style(row(page, 'Borealis roadmap').locator('td').first(), 'box-shadow');
  expect(bar).toContain(await token(page, 'color-surface-inverse', 'color'));
  expect(bar).toMatch(/2px 0px 0px 0px inset|inset 2px 0px 0px 0px/);
  await all.click();
  await expect(page.locator('#selected')).toHaveText('p2, p3, p1, p4, p5');
  await all.click();
  await expect(page.locator('#selected')).toHaveText('none');
});

test('keyboard: the focused row link rings the whole row', async ({ page }) => {
  await row(page, 'Borealis roadmap').getByRole('checkbox').focus();
  await page.keyboard.press('Tab');
  const link = row(page, 'Borealis roadmap').getByRole('link');
  await expect(link).toBeFocused();
  const ring = await link.evaluate((e) => getComputedStyle(e, '::after').boxShadow);
  expect(ring).toContain(await token(page, 'color-border-focus', 'color'));
});

test('S checkbox is a 16 px box', async ({ page }) => {
  await page.locator('#scrolling').getByText('S', { exact: true }).click();
  const b = await box(page.locator('#scroll-table tbody .eds-checkbox__box').first());
  expect([Math.round(b.width), Math.round(b.height)]).toEqual([16, 16]);
});

test('scrolling: the header and the first column stay in view', async ({ page }) => {
  const wrap = page.locator('#scroll-table');
  const start = await box(wrap);
  await wrap.evaluate((e) => {
    e.scrollTop = 200;
    e.scrollLeft = 300;
  });
  // They stick inside the frame
  const frame = await wrap.evaluate((e) => ({ top: e.clientTop, left: e.clientLeft }));
  const header = await box(wrap.locator('thead th').nth(1));
  expect(Math.round(header.y)).toBe(Math.round(start.y + frame.top));
  const checkbox = await box(wrap.locator('tbody td[data-kind="checkbox"]').nth(8));
  const lead = await box(wrap.locator('tbody th[data-sticky]').nth(8));
  expect(Math.round(checkbox.x)).toBe(Math.round(start.x + frame.left));
  expect(Math.round(lead.x)).toBe(Math.round(start.x + frame.left + checkbox.width));
  // Sticky cells look like the others: the same rule, the header's
  // Surface/Raised, over an opaque surface so scrolled cells don't show
  const rule = await token(page, 'color-border-subtle', 'color');
  for (const cell of [
    wrap.locator('tbody th[data-sticky]').nth(8),
    wrap.locator('tbody td[data-kind="checkbox"]').nth(8),
    wrap.locator('thead th[data-sticky]')
  ]) {
    expect(await style(cell, 'background-image')).toContain(rule);
    expect(await style(cell, 'background-size')).toMatch(/^100% 1px/);
  }
  expect(await style(wrap.locator('tbody th[data-sticky]').nth(8), 'background-color')).toBe(
    await token(page, 'color-surface-background')
  );
  expect(await style(wrap.locator('thead th[data-sticky]'), 'background-color')).toBe(
    await token(page, 'color-surface-raised')
  );
});

test('room for a vertical scrollbar only where the table scrolls both ways (scroll plan T1)', async ({
  page
}) => {
  // The scrollbar's room: the box less its content and its frame
  const gutter = (l: Locator) =>
    l.evaluate((e) => {
      const cs = getComputedStyle(e);
      const frame = parseFloat(cs.borderLeftWidth) + parseFloat(cs.borderRightWidth);
      return e.offsetWidth - e.clientWidth - frame;
    });
  for (const id of ['#size-m', '#interactive', '#two-line'])
    expect(await gutter(page.locator(`${id} .eds-table`))).toBe(0);
  expect(await gutter(page.locator('#view-scroll .eds-table'))).toBe(0);
  expect(await gutter(page.locator('#scroll-table'))).toBe(16);
});

test('scroll="none": the header sticks to the view, below its app bar (T2)', async ({ page }) => {
  const view = page.locator('#view-scroll .view');
  await view.evaluate((e) => (e.scrollTop = 400));
  const top = (await box(view)).y + 1; // inside the view's border
  const header = await box(view.locator('thead th').first());
  expect(Math.round(header.y - top)).toBe(40);
});

test('the header height follows --eds-table-header-height (T3)', async ({ page }) => {
  const wrap = page.locator('#scroll-table');
  await wrap.evaluate((e) => e.style.setProperty('--eds-table-header-height', '24px'));
  expect(Math.round((await box(wrap.locator('thead th').nth(1))).height)).toBe(24);
  expect(Math.round((await box(wrap.locator('tbody tr').first())).height)).toBe(40);
});

test('a Border/Subtle frame closes the table; the last row draws no rule (Figma Table)', async ({
  page
}) => {
  const rule = await token(page, 'color-border-subtle', 'color');
  for (const size of ['s', 'm', 'l']) {
    const table = page.locator(`#size-${size} .eds-table`);
    const stroke = size === 'l' ? '2px' : '1px';
    for (const side of ['top', 'right', 'bottom', 'left']) {
      expect(await style(table, `border-${side}-width`)).toBe(stroke);
      expect(await style(table, `border-${side}-color`)).toBe(rule);
    }
    const rows = table.locator('tbody tr');
    expect(await style(rows.first().locator('td').first(), 'background-image')).toContain(rule);
    expect(await style(rows.last().locator('td').first(), 'background-image')).not.toContain(rule);
  }
  // Column rules stay on the last row
  const last = page.locator('#two-line tbody tr').last().locator('td').first();
  expect(await style(last, 'background-image')).toContain(rule);
  expect(await style(last, 'background-size')).toMatch(/^2px 100%/);
});

test('states: Loading, Empty and Error with Retry', async ({ page }) => {
  const states = page.locator('#states');
  await expect(states.getByRole('status')).toContainText('Loading…');
  await states.getByText('Error', { exact: true }).click();
  await expect(states.getByRole('status')).toContainText('Couldn’t load');
  await states.getByRole('button', { name: 'Retry' }).click();
  await expect(page.locator('#state')).toHaveText('retry 1');
  await states.getByText('Empty', { exact: true }).click();
  await expect(states.getByRole('status')).toContainText('No rows');
});

test('screenshots', async ({ page }) => {
  await page.mouse.move(0, 0);
  await expect(page.locator('#sizes')).toHaveScreenshot('table-sizes.png');
  await expect(page.locator('#interactive .eds-table')).toHaveScreenshot('table-interactive.png');
  await expect(page.locator('#two-line .eds-table')).toHaveScreenshot('table-two-line.png');
  await page.locator('#states').getByText('Error', { exact: true }).click();
  await expect(page.locator('#status-table')).toHaveScreenshot('table-error.png');
});
