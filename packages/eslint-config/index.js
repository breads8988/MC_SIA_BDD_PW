import { defineConfig } from 'eslint/config';
import tseslint from 'typescript-eslint';

// Locator and waiting rules: apply to the core and every project.
// Phase 3 adds layered import rules (boundaries) and requires a reason when a rule is disabled.
const playwrightRestrictions = [
  {
    selector: "CallExpression[callee.property.name='waitForTimeout']",
    message: 'Use expect/auto-waiting instead of sleeping.',
  },
  {
    selector: "CallExpression[callee.property.name='locator'] > Literal[value=/^(xpath=|\\/\\/|\\(\\/\\/)/]",
    message: 'XPath is a last resort: use eslint-disable-next-line with "-- reason".',
  },
  {
    selector: "CallExpression[callee.property.name='nth']",
    message: 'Do not use nth(): narrow down with filter/hasText.',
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
        'no-empty-pattern': 'off', // fixtures that use no other fixture: ({}, use)
        '@typescript-eslint/no-explicit-any': 'error',
        '@typescript-eslint/no-non-null-assertion': 'error',
        '@typescript-eslint/no-floating-promises': 'error',
      },
    },
  );
}
