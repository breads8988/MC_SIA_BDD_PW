import { breads, projectLayers } from '@breads8988/eslint-config';

// Shared rules + the layer rules: an import across the wrong layer fails `pnpm lint`.
export default breads({ layers: projectLayers });
