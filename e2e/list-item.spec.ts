// ListItem in a real browser (code ListItem plan L1, L5, L8–L12, C11),
// against /list-item.
import { expect, test, type Locator, type Page } from '@playwright/test';

test.beforeEach(async ({ page }) => {
  await page.goto('/list-item');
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
  l.evaluate((e, [prop, pseudo]) => getComputedStyle(e, pseudo || null).getPropertyValue(prop), [
    prop,
    pseudo ?? ''
  ] as const);
const box = async (l: Locator) => (await l.boundingBox())!;
const row = (page: Page, size: string, label: string) =>
  page.locator(`#size-${size} .eds-list-item`).filter({
    has: page.locator('.eds-list-item__label', { hasText: new RegExp(`^${label}$`, 'i') })
  });

test('rows are min 40 / 56 px and hug; the action and controls keep them (L2, F3)', async ({
  page
}) => {
  for (const [size, px] of [
    ['m', 40],
    ['l', 56]
  ] as const) {
    for (const label of ['None', 'Chevron', 'Value', 'Action', 'Switch', 'Checkbox', 'Radio'])
      expect(Math.round((await box(row(page, size, label))).height), label).toBe(px);
    expect((await box(row(page, size, 'Description'))).height).toBeGreaterThan(px);
  }
  // The action: IconButton S in M rows, M in L rows, 8 px from the end
  for (const [size, px] of [
    ['m', 24],
    ['l', 40]
  ] as const) {
    const r = await box(row(page, size, 'Action'));
    const a = await box(row(page, size, 'Action').locator('.eds-list-item__action'));
    expect(Math.round(a.height)).toBe(px);
    expect(Math.round(r.x + r.width - (a.x + a.width))).toBe(8);
  }
});

test('padding-x: Component/Padding-X at M, Space/12 at L on the row and the label', async ({
  page
}) => {
  for (const [size, px] of [
    ['m', '8px'],
    ['l', '12px']
  ] as const) {
    const r = row(page, size, 'Chevron');
    const target = r.locator('.eds-list-item__target');
    expect(await style(target, 'padding-inline-start')).toBe(px);
    expect(await style(target, 'padding-inline-end')).toBe(px);
    expect(await style(r.locator('.eds-list-item__text'), 'padding-inline-start')).toBe(px);
  }
});

test('end padding: wider on L control rows and Static Value rows, as Figma', async ({ page }) => {
  const end = (size: string, label: string) =>
    style(row(page, size, label).locator('.eds-list-item__target'), 'padding-inline-end');
  for (const label of ['Switch', 'Checkbox', 'Radio']) {
    expect(await end('m', label), label).toBe('8px');
    expect(await end('l', label), label).toBe('16px');
  }
  expect(await end('m', 'Static value')).toBe('12px');
  expect(await end('l', 'Static value')).toBe('16px');
  expect(await end('m', 'Static tag')).toBe('8px');
  expect(await end('l', 'Static tag')).toBe('12px');
});

test('the label case: uppercase by default, asTyped as typed (L1)', async ({ page }) => {
  const label = (r: Locator) => r.locator('.eds-list-item__label');
  expect(await style(label(row(page, 'm', 'None')), 'text-transform')).toBe('uppercase');
  expect(await style(label(row(page, 'm', 'Action')), 'text-transform')).toBe('none');
});

test('colours per state follow the tokens (§4)', async ({ page }) => {
  const label = (r: Locator) => r.locator('.eds-list-item__label');
  expect(await style(label(row(page, 'm', 'None')), 'color')).toBe(
    await token(page, 'color-text-primary', 'color')
  );
  expect(await style(label(row(page, 'm', 'Danger')), 'color')).toBe(
    await token(page, 'color-text-danger', 'color')
  );
  expect(await style(label(row(page, 'm', 'Static')), 'color')).toBe(
    await token(page, 'color-text-secondary', 'color')
  );
  expect(await style(label(row(page, 'm', 'Disabled')), 'color')).toBe(
    await token(page, 'color-text-disabled', 'color')
  );
  expect(await style(row(page, 'm', 'Value').locator('.eds-list-item__chevron'), 'color')).toBe(
    await token(page, 'color-graphic-primary', 'color')
  );
  const selected = row(page, 'm', 'Selected');
  expect(await style(label(selected), 'font-weight')).toBe('700');
  const bar = selected.locator('.eds-list-item__target');
  expect(await style(bar, 'width', '::after')).toBe('2px');
  expect(await style(bar, 'background-color', '::after')).toBe(
    await token(page, 'color-surface-inverse')
  );
});

test('hover and pressed: the state layer on interactive rows only (L11)', async ({ page }) => {
  const target = (label: string) => row(page, 'm', label).locator('.eds-list-item__target');
  await target('None').hover();
  await expect.poll(() => style(target('None'), 'opacity', '::before')).toBe('0.08');
  await page.mouse.down();
  await expect.poll(() => style(target('None'), 'opacity', '::before')).toBe('0.12');
  await page.mouse.up();
  await target('Static').hover();
  expect(await style(target('Static'), 'opacity', '::before')).toBe('0');
  // Hovering the action hovers only the action (L5)
  await row(page, 'm', 'Action').locator('.eds-list-item__action').hover();
  expect(await style(target('Action'), 'opacity', '::before')).toBe('0');
});

test('selecting keeps the label width (L9)', async ({ page }) => {
  const tabs = page.locator('#tabs .eds-list-item__label');
  const widths = async () => Promise.all((await tabs.all()).map(async (t) => (await box(t)).width));
  const before = await widths();
  await page.locator('#tabs .eds-list-item__target').first().click();
  await expect(page.locator('#tabs .eds-list-item').first()).toHaveAttribute('data-selected');
  expect(await widths()).toEqual(before);
});

test('truncate: one line with an ellipsis; a label that fits shows none (#59)', async ({
  page
}) => {
  const labels = page.locator('#truncate .eds-list-item__label');
  const metrics = (l: Locator) =>
    l.evaluate((e) => ({
      overflows: e.scrollWidth > e.clientWidth,
      lines: Math.round(
        e.getBoundingClientRect().height / parseFloat(getComputedStyle(e).lineHeight)
      )
    }));
  const long = labels.nth(0);
  expect(await metrics(long)).toEqual({ overflows: true, lines: 1 });
  expect(await style(long, 'text-overflow')).toBe('ellipsis');
  // The full label in a tooltip, not a native title (code Tooltip plan C9)
  expect(await long.getAttribute('title')).toBeNull();
  await long.hover();
  await expect(page.locator('.eds-tooltip:popover-open[data-placed]')).toHaveText(/long name/);
  await page.mouse.move(0, 0);
  // Selected and short: the bold copy doesn't push it into an ellipsis
  expect(await metrics(labels.nth(1))).toEqual({ overflows: false, lines: 1 });
  // Without truncate it still wraps
  expect((await metrics(labels.nth(2))).lines).toBeGreaterThan(1);
});

test('truncate: no tooltip on a label that fits, at 90 % and 110 % zoom too', async ({ page }) => {
  const labels = page.locator('#truncate .eds-list-item__label');
  const open = page.locator('.eds-tooltip:popover-open[data-placed]');
  for (const zoom of ['1', '0.9', '1.1']) {
    await page.evaluate((z) => (document.documentElement.style.zoom = z), zoom);
    await page.mouse.move(0, 0);
    await labels.nth(1).hover();
    await page.waitForTimeout(800); // past the 500 ms hover delay
    await expect(open, `zoom ${zoom}`).toHaveCount(0);
  }
  // A label that is cut off still gets one
  await labels.first().hover();
  await expect(open).toHaveText(/long name/);
});

test('focus: the inset ring on the row, also for a control row (L12, C11)', async ({ page }) => {
  const ring = await token(page, 'color-border-focus', 'color');
  const t = row(page, 'm', 'None').locator('.eds-list-item__target');
  await t.focus();
  await page.keyboard.press('Shift+Tab');
  await page.keyboard.press('Tab');
  await expect(t).toBeFocused();
  expect(await style(t, 'box-shadow')).toContain(`${ring} 0px 0px 0px 2px inset`);

  const sw = page.locator('#notifications').getByRole('switch');
  await sw.focus();
  await page.keyboard.press('Shift+Tab');
  await page.keyboard.press('Tab');
  await expect(sw).toBeFocused();
  expect(await style(page.locator('#notifications'), 'box-shadow')).toContain(ring);
  expect(await style(sw, 'outline-style')).toBe('none');
});

test('behaviour: control rows toggle anywhere; the action closes without navigating', async ({
  page
}) => {
  await page.locator('#notifications').click({ position: { x: 20, y: 20 } });
  await page.getByText('Weekly digest').click();
  await page.locator('#settings').getByText('Suomi').click();
  await expect(page.locator('#settings-value')).toHaveText(
    'Notifications off, digest on, language fi'
  );
  await page.getByRole('button', { name: 'Close Inbox' }).click();
  await expect(page.locator('#tabs .eds-list-item')).toHaveCount(2);
  expect(new URL(page.url()).hash).toBe('');
  await page.locator('#counter').click();
  await expect(page.locator('#counter .eds-list-item__value')).toHaveText('1');
});

test('actions: the row reacts everywhere except on the controls (#127)', async ({ page }) => {
  const last = page.locator('#actions-last');
  for (const [size, height, control] of [
    ['m', 40, 24],
    ['l', 56, 40]
  ] as const) {
    const r = page.locator(`#actions-${size} .eds-list-item`).first();
    const edit = r.getByRole('button', { name: 'Edit' });
    const del = r.getByRole('button', { name: 'Delete' });
    const [b, d] = [await box(r), await box(del)];
    expect(Math.round(b.height)).toBe(height);
    expect(Math.round(d.height)).toBe(control);
    expect(Math.round(b.x + b.width - (d.x + d.width))).toBe(8);

    // The parts share one centre line, whatever their height
    for (const part of [r.getByText('22 Dec'), r.locator('.eds-tag'), r.locator('.eds-rating')]) {
      const p = await box(part);
      expect(Math.abs(p.y + p.height / 2 - (b.y + b.height / 2))).toBeLessThanOrEqual(1);
    }

    await edit.click();
    await expect(last).toHaveText('edit');
    await del.click();
    await expect(last).toHaveText('delete');
    // Text, a Tag and the stars belong to the row
    for (const part of [r.getByText('22 Dec'), r.locator('.eds-tag'), r.locator('.eds-rating')]) {
      await del.click();
      const p = await box(part);
      await page.mouse.click(p.x + p.width / 2, p.y + p.height / 2);
      await expect(last).toHaveText('row');
    }
    const t = r.locator('.eds-list-item__target');
    await r.getByText('22 Dec').hover({ force: true });
    await expect.poll(() => style(t, 'opacity', '::before')).toBe('0.08');
    await edit.hover();
    await expect.poll(() => style(t, 'opacity', '::before')).toBe('0');
    // The layer and the ring cover the whole row
    expect(await style(t, 'width', '::before')).toBe(`${b.width}px`);
    await t.focus();
    await page.keyboard.press('Shift+Tab');
    await page.keyboard.press('Tab');
    await expect(t).toBeFocused();
    expect(await style(r, 'box-shadow')).toContain('2px inset');
    expect(await style(t, 'box-shadow')).toBe('none');
  }
});

test('actions go below the label when it would get under 160 px (#127)', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 800 });
  for (const size of ['m', 'l']) {
    const r = page.locator(`#actions-${size} .eds-list-item`).first();
    const [b, t, a] = await Promise.all(
      [r, r.locator('.eds-list-item__target'), r.locator('.eds-list-item__actions')].map(box)
    );
    expect(a.y).toBeGreaterThanOrEqual(t.y + t.height - 1);
    expect(a.x).toBeGreaterThanOrEqual(b.x);
    expect(Math.round(a.x + a.width)).toBe(Math.round(b.x + b.width));
    await expect(r.locator('.eds-list-item__label')).toHaveText('Button row');
  }
});

test('screenshot', async ({ page }) => {
  await page.mouse.move(0, 0);
  await expect(page.locator('.stage')).toHaveScreenshot('list-item-demo.png');
});
