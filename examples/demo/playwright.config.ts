import { defineConfig, devices } from '@playwright/test';

const port = 4173;
const baseURL = `http://127.0.0.1:${String(port)}`;
const isCI = Boolean(process.env.CI);

// Giai đoạn 1: chỉ test component + profile. Giai đoạn 2 sẽ chuyển sang createConfig(project).
export default defineConfig({
  testDir: 'tests',
  fullyParallel: true,
  forbidOnly: isCI,
  retries: isCI ? 2 : 0,
  reporter: [['list'], ['html', { open: 'never' }]],
  use: {
    baseURL,
    trace: 'on-first-retry',
  },
  webServer: {
    command: 'node server.mjs',
    url: baseURL,
    reuseExistingServer: !isCI,
    env: { PORT: String(port) },
  },
  projects: [{ name: 'chromium', use: { ...devices['Desktop Chrome'] } }],
});
