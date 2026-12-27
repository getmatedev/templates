import { defineConfig } from '@playwright/test';

export default defineConfig({
  testDir: './tests/e2e',
  timeout: 180000,
  retries: process.env.CI ? 1 : 0,
  reporter: process.env.CI
    ? [['list'], ['junit', { outputFile: 'reports/junit.xml' }], ['json', { outputFile: 'reports/playwright-report.json' }]]
    : 'list',
  use: {
    headless: true,
  },
});
