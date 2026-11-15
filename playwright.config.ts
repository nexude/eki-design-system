import { defineConfig, devices } from '@playwright/test';

// Browser checks of the demo pages (D11b): computed sizes and strokes that
// jsdom can't compute, and screenshots in Light and Dark.
// Screenshot baselines are per OS (font rendering differs), and only the
// Windows ones are committed, so CI runs the checks but skips the image
// comparison (ignoreSnapshots). Update locally: npm run e2e -- --update-snapshots
export default defineConfig({
  testDir: 'e2e',
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  ignoreSnapshots: !!process.env.CI,
  reporter: process.env.CI ? 'github' : 'list',
  use: { baseURL: 'http://localhost:5191' },
  expect: { toHaveScreenshot: { animations: 'disabled' } },
  projects: [
    { name: 'light', use: { ...devices['Desktop Chrome'], colorScheme: 'light' } },
    { name: 'dark', use: { ...devices['Desktop Chrome'], colorScheme: 'dark' } }
  ],
  webServer: {
    command: 'npm run dev',
    url: 'http://localhost:5191',
    reuseExistingServer: !process.env.CI,
    timeout: 120_000
  }
});
