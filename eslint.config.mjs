import { breads } from '@breads/eslint-config';

// templates/ là khung project cũ, sẽ viết lại ở giai đoạn 3 nên chưa lint.
export default breads({ ignores: ['templates/**'] });
