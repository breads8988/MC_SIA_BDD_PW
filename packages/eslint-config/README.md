# @breads8988/eslint-config

Shared ESLint rules for Playwright + playwright-bdd projects (flat config, typescript-eslint strict).

Private package on GitHub Packages: add `@breads8988:registry=https://npm.pkg.github.com` to the
project's `.npmrc` and a token with `read:packages` to your user config.

```bash
pnpm add -D @breads8988/eslint-config eslint typescript
```

```js
// eslint.config.mjs
import { breads, projectLayers } from '@breads8988/eslint-config';

export default breads({ layers: projectLayers });
```

- No `waitForTimeout`, no `nth()`, no XPath (string or template literal) without a reason.
- No `any`, no `!`, no floating promises.
- Every `eslint-disable` needs a reason: `// eslint-disable-next-line rule -- reason`.
- `layers`: import rules between layers. `projectLayers` is the standard set: steps only use fixtures,
  pages never call the API, the API knows nothing about the UI, `process.env` only in config files.
  Pass your own `{ name, pattern, allow, forbiddenPackages }` list for a different layout.

See the [repository](https://github.com/breads8988/PW-BDD-CORE#readme) for the layer table.
