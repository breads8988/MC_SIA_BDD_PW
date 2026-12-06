import { defineConfig } from 'eslint/config';
import tseslint from 'typescript-eslint';

// Luật locator và chờ đợi: áp cho lõi và mọi project.
// Giai đoạn 3 sẽ thêm luật import theo lớp (boundaries) và bắt buộc ghi lý do khi tắt luật.
const playwrightRestrictions = [
  {
    selector: "CallExpression[callee.property.name='waitForTimeout']",
    message: 'Dùng expect/auto-wait, không sleep.',
  },
  {
    selector: "CallExpression[callee.property.name='locator'] > Literal[value=/^(xpath=|\\/\\/|\\(\\/\\/)/]",
    message: 'XPath là đường cuối: eslint-disable-next-line kèm "-- lý do".',
  },
  {
    selector: "CallExpression[callee.property.name='nth']",
    message: 'Không dùng nth(): lọc bằng filter/hasText.',
  },
];

const defaultIgnores = [
  '**/dist/**',
  '**/node_modules/**',
  '**/.features-gen/**',
  '**/playwright-report/**',
  '**/test-results/**',
  '**/blob-report/**',
  '**/cucumber-report/**',
];

/**
 * @param {{ ignores?: string[] }} [options]
 */
export function breads(options = {}) {
  const extraIgnores = options.ignores ?? [];

  return defineConfig(
    { ignores: [...defaultIgnores, ...extraIgnores] },
    {
      files: ['**/*.ts'],
      extends: [tseslint.configs.strictTypeChecked],
      languageOptions: { parserOptions: { projectService: true } },
      rules: {
        'no-restricted-syntax': ['error', ...playwrightRestrictions],
        'no-empty-pattern': 'off', // fixture không dùng fixture khác: ({}, use)
        '@typescript-eslint/no-explicit-any': 'error',
        '@typescript-eslint/no-non-null-assertion': 'error',
        '@typescript-eslint/no-floating-promises': 'error',
      },
    },
  );
}
