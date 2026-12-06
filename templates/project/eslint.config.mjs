import { defineConfig } from 'eslint/config';
import tseslint from 'typescript-eslint';

// Chặn import sai lớp: AI (hoặc người) viết sai là `npm run lint` fail.
const ban = (...patterns) => ({
  'no-restricted-imports': ['error', { patterns: patterns.map((group) => ({ group: [group] })) }],
});

export default defineConfig(
  { ignores: ['.features-gen/**', 'playwright-report/**', 'test-results/**', 'cucumber-report/**', 'blob-report/**', 'eslint.config.mjs'] },
  ...tseslint.configs.recommendedTypeChecked,
  {
    languageOptions: { parserOptions: { projectService: true } },
    rules: {
      '@typescript-eslint/no-floating-promises': 'error', // bắt quên await
      '@typescript-eslint/await-thenable': 'error',
      '@typescript-eslint/no-explicit-any': 'error',
      'no-empty-pattern': 'off', // fixture không dùng fixture khác: ({}, use)
    },
  },
  // steps chỉ gọi fixture: không import page object, api client hay @playwright/test
  { files: ['src/steps/**'], rules: ban('**/pages', '**/pages/**', '**/api/client*', '@playwright/test') },
  // page object chỉ làm UI: không gọi API, không biết steps/fixtures
  { files: ['src/pages/**', 'src/components/**'], rules: ban('**/steps', '**/steps/**', '**/fixtures', '**/fixtures/**', '**/api', '**/api/**') },
  // api/data không biết UI
  { files: ['src/api/**', 'src/data/**'], rules: ban('**/steps/**', '**/fixtures/**', '**/pages/**') },
  // chỉ src/config được đọc process.env
  {
    files: ['src/**', 'tests/**'],
    ignores: ['src/config/**'],
    rules: { 'no-restricted-syntax': ['error', {
      selector: "MemberExpression[object.name='process'][property.name='env']",
      message: 'Chỉ đọc process.env trong src/config',
    }] },
  },
);
