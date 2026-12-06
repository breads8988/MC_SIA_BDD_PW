import { devices } from '@playwright/test';
import { createConfig } from '@breads8988/pw-core';
import project from './project.config';

const isCI = Boolean(process.env.CI);

// createConfig gives the standard setup / api / ui projects.
// The demo adds its server and two extra projects: component tests and unit tests of the core helpers.
export default createConfig(project, {}, {
  webServer: {
    command: 'node server.mjs',
    url: project.baseURL,
    reuseExistingServer: !isCI,
  },
  projects: [
    { name: 'components', testDir: 'tests/components', use: { ...devices['Desktop Chrome'] } },
    { name: 'unit', testDir: 'tests/unit' },
  ],
});
