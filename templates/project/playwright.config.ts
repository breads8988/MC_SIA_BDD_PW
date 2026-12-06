import { defineConfig, devices } from '@playwright/test';
import { defineBddConfig, cucumberReporter } from 'playwright-bdd';
import { env } from './src/config';

// UI tests are generated from .feature files (run `npx bddgen` first).
const bddTestDir = defineBddConfig({
  features: 'features/**/*.feature',
  steps: ['src/steps/**/*.ts', 'src/fixtures/**/*.ts'], // must include fixtures too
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
    // 1. Log in once per role, save cookies to .auth/<role>.json
    { name: 'setup', testDir: 'src/setup', testMatch: /.*\.setup\.ts/ },

    // 2. API tests: many, fast, no browser
    { name: 'api', testDir: 'tests/api', dependencies: ['setup'] },

    // 3. UI tests: few, critical flows only, written in Gherkin
    {
      name: 'ui',
      testDir: bddTestDir,
      dependencies: ['setup'],
      use: { ...devices['Desktop Chrome'] },
    },
  ],
});
