import { defineConfig, devices } from '@playwright/test';

const port = 4173;

export default defineConfig({
  testDir: '../../tests/e2e',
  outputDir: '../../test-results',
  reporter: process.env.CI ? 'github' : 'list',
  fullyParallel: true,
  forbidOnly: Boolean(process.env.CI),
  use: {
    baseURL: `http://127.0.0.1:${port}`,
    trace: 'retain-on-failure',
  },
  projects: [
    { name: 'desktop', use: { ...devices['Desktop Chrome'] } },
    { name: 'mobile', use: { ...devices['Pixel 7'] } },
  ],
  // Tests the production build, the same files the container serves.
  webServer: {
    command: `npx vp build && npx vp preview --host 127.0.0.1 --port ${port} --strictPort`,
    cwd: '../..',
    url: `http://127.0.0.1:${port}`,
    reuseExistingServer: !process.env.CI,
  },
});
