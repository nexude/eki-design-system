// fonts.css in a real browser: the faces it declares load. The demo imports
// it in its root layout.
import { expect, test } from '@playwright/test';

test('Plex Sans has a real italic for emphasis in body text', async ({ page }) => {
  await page.goto('/list-item');
  await page.locator('html[data-hydrated]').waitFor({ state: 'attached' });
  const italic = await page.evaluate(async () => {
    const faces = [...document.fonts].filter(
      (f) => f.family.replace(/"/g, '') === 'IBM Plex Sans' && f.style === 'italic'
    );
    // Emphasised Latin body text, as an app would draw it
    await document.fonts.load('italic 400 16px "IBM Plex Sans"', 'Emphasis');
    return faces.map((f) => ({ weight: f.weight, status: f.status }));
  });
  expect(italic.length).toBeGreaterThan(0);
  expect(italic.every((f) => f.weight === '400')).toBe(true);
  expect(italic.some((f) => f.status === 'loaded')).toBe(true);
});
