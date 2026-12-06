import { breads } from '@breads/eslint-config';

// templates/ holds the old project skeleton; it is rewritten in phase 3, so it is not linted yet.
export default breads({ ignores: ['templates/**'] });
