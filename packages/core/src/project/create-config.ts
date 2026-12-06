import { defineConfig, devices, type PlaywrightTestConfig, type ReporterDescription } from '@playwright/test';
import { cucumberReporter, defineBddConfig } from 'playwright-bdd';
import type { ProjectDefinition } from './define-project';

export interface BddPaths {
  /** Default: `features/**\/*.feature` */
  features?: string;
  /** Must include the fixtures file. Default: `src/steps/**\/*.ts` and `src/fixtures/**\/*.ts` */
  steps?: string[];
}

/**
 * Standard Playwright config for a project. Paths are relative to the project's playwright config.
 *
 * Three Playwright projects:
 * - `setup`: logs every role in once (`src/setup/*.setup.ts`)
 * - `api`: API tests in `tests/api`, no browser
 * - `ui`: tests generated from `.feature` files (run `bddgen` first)
 *
 * `configOverrides` are merged with Playwright's `defineConfig`: projects with the same name are merged,
 * new projects are appended, `use` is merged and web servers are added.
 */
export function createConfig(
  project: ProjectDefinition,
  bddPaths: BddPaths = {},
  ...configOverrides: PlaywrightTestConfig[]
) {
  const isCI = Boolean(process.env.CI);

  const bddTestDir = defineBddConfig({
    features: bddPaths.features ?? 'features/**/*.feature',
    steps: bddPaths.steps ?? ['src/steps/**/*.ts', 'src/fixtures/**/*.ts'],
    missingSteps: 'fail-on-gen',
  });

  const cucumberHtml = cucumberReporter('html', { outputFile: 'cucumber-report/index.html' });
  const reporters: ReporterDescription[] = isCI
    ? [['blob'], cucumberHtml]
    : [['list'], ['html', { open: 'never' }], cucumberHtml];

  const baseConfig: PlaywrightTestConfig = {
    fullyParallel: true,
    forbidOnly: isCI,
    retries: isCI ? 2 : 0,
    reporter: reporters,
    use: {
      baseURL: project.baseURL,
      testIdAttribute: project.testIdAttribute,
      trace: 'on-first-retry',
      screenshot: 'only-on-failure',
    },
    projects: [
      { name: 'setup', testDir: 'src/setup', testMatch: /.*\.setup\.ts/ },
      { name: 'api', testDir: 'tests/api', dependencies: ['setup'] },
      {
        name: 'ui',
        testDir: bddTestDir,
        dependencies: ['setup'],
        use: { ...devices['Desktop Chrome'] },
      },
    ],
  };

  return defineConfig(baseConfig, ...configOverrides);
}
