import { breads } from '@breads8988/eslint-config';

export default breads({
  ignores: [
    'templates/**',
    // Deliberately broken files used by the eslint-config tests.
    'packages/eslint-config/test/fixture-project/**',
  ],
});
