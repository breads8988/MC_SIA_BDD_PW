import { defineConfig } from 'eslint/config';
import tseslint from 'typescript-eslint';

// Blocks imports across the wrong layer: if an AI (or a person) gets it wrong, `npm run lint` fails.
const ban = (...patterns) => ({
  'no-restricted-imports': ['error', { patterns: patterns.map((group) => ({ group: [group] })) }],
});

export default defineConfig(
  { ignores: ['.features-gen/**', 'playwright-report/**', 'test-results/**', 'cucumber-report/**', 'blob-report/**', 'eslint.config.mjs'] },
  ...tseslint.configs.recommendedTypeChecked,
  {
    languageOptions: { parserOptions: { projectService: true } },
    rules: {
      '@typescript-eslint/no-floating-promises': 'error', // catches a missing await
      '@typescript-eslint/await-thenable': 'error',
      '@typescript-eslint/no-explicit-any': 'error',
      'no-empty-pattern': 'off', // fixtures that use no other fixture: ({}, use)
    },
  },
  // steps only call fixtures: no page objects, api client or @playwright/test imports
  { files: ['src/steps/**'], rules: ban('**/pages', '**/pages/**', '**/api/client*', '@playwright/test') },
  // page objects only do UI: no API calls, no knowledge of steps/fixtures
  { files: ['src/pages/**', 'src/components/**'], rules: ban('**/steps', '**/steps/**', '**/fixtures', '**/fixtures/**', '**/api', '**/api/**') },
  // api/data know nothing about the UI
  { files: ['src/api/**', 'src/data/**'], rules: ban('**/steps/**', '**/fixtures/**', '**/pages/**') },
  // only src/config may read process.env
  {
    files: ['src/**', 'tests/**'],
    ignores: ['src/config/**'],
    rules: { 'no-restricted-syntax': ['error', {
      selector: "MemberExpression[object.name='process'][property.name='env']",
      message: 'Only read process.env in src/config',
    }] },
  },
);
