import { defineConfig, devices } from '@playwright/test';
import { defineBddConfig, cucumberReporter } from 'playwright-bdd';
import { env } from './src/config';

// Test UI sinh từ .feature (chạy `npx bddgen` trước).
const bddTestDir = defineBddConfig({
  features: 'features/**/*.feature',
  steps: ['src/steps/**/*.ts', 'src/fixtures/**/*.ts'], // phải gồm cả fixtures
});

export default defineConfig({
  fullyParallel: true,
  forbidOnly: env.isCI,
  retries: env.isCI ? 2 : 0,
  workers: env.isCI ? 4 : undefined,
  reporter: env.isCI
    ? [['blob'], cucumberReporter('html', { outputFile: 'cucumber-report/index.html' })]
    : [['html', { open: 'never' }], cucumberReporter('html', { outputFile: 'cucumber-report/index.html' })],
  use: {
    baseURL: env.baseURL,
    trace: 'on-first-retry',
    screenshot: 'only-on-failure',
  },
  projects: [
    // 1. Đăng nhập một lần cho mỗi role, lưu cookie vào .auth/<role>.json
    { name: 'setup', testDir: 'src/setup', testMatch: /.*\.setup\.ts/ },

    // 2. Test API: nhiều, nhanh, không browser
    { name: 'api', testDir: 'tests/api', dependencies: ['setup'] },

    // 3. Test UI: ít, các luồng quan trọng, viết bằng Gherkin
    {
      name: 'ui',
      testDir: bddTestDir,
      dependencies: ['setup'],
      use: { ...devices['Desktop Chrome'] },
    },
  ],
});
