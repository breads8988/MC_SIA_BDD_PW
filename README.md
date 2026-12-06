# pw-bdd-core

Shared core for Playwright + playwright-bdd + TypeScript E2E projects.
Each project only declares its config and overrides the parts of the UI that deviate from the standard
(the UI profile); everything else comes from the core.

## Packages

| Package | Contents |
| --- | --- |
| `@breads/pw-core` | `UiProfile` (`defaultProfile`, `defineProfile`, `nativeSelect`, `labelText`), `Form`, `Table` and `Alert` components, `BasePage`, `@step` decorator |
| `@breads/eslint-config` | Shared rules: no `waitForTimeout`, no XPath without a reason, no `nth()`, no `any`, no `!` |

## Setup

Requires Node 22.12 or later.

```bash
npx pnpm@12.26.0 install
npx pnpm@12.26.0 --filter demo exec playwright install chromium
```

If pnpm 12 is installed globally, drop the `npx pnpm@12.26.0` prefix and type `pnpm`.

## Commands

| Command | What it does |
| --- | --- |
| `pnpm build` | builds the packages in `packages/` |
| `pnpm check` | build + typecheck + lint (run before committing) |
| `pnpm test` | runs the demo tests |

## UI profiles in one minute

Components only define behavior (fill a form, choose an option, click a button in a row...).
How elements are found and operated comes from the profile:

```ts
import { defineProfile, nativeSelect } from '@breads/pw-core';

// An app that follows ARIA: use defaultProfile, nothing to write.
// An app that deviates: override only what differs.
export const myAppProfile = defineProfile({
  ...nativeSelect,                                  // dropdowns are native <select>
  message: (root) => root.locator('.alert'),        // flash messages have no role
});
```

See the full example in `examples/demo`: one page object and one set of tests run against
two pages with different markup (`public/standard.html` with `defaultProfile`,
`public/legacy.html` with `src/profiles/legacy.profile.ts`).

## Layout

```
packages/
  core/            # @breads/pw-core
  eslint-config/   # @breads/eslint-config
examples/demo/     # server + sample HTML pages + tests for the core
templates/project/ # skeleton for new projects (to be rewritten in phase 3)
```

## Progress

- [x] Phase 0: pnpm workspace, 2 packages, tsup build
- [x] Phase 1: UiProfile, Form/Table/Alert, BasePage, @step, demo
- [ ] Phase 2: defineProject, createConfig, auth, createTest, withCleanup, ApiClient
- [ ] Phase 3: full eslint-config (layered import rules), template
- [ ] Phase 4: changesets, publishing to GitHub Packages
- [ ] Phase 5: validation with SIA
