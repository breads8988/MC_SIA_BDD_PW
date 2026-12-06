# pw-bdd-core

Shared core for Playwright + playwright-bdd + TypeScript E2E projects.
Each project only declares its config and overrides the parts of the UI that deviate from the standard
(the UI profile); everything else comes from the core.

## Packages

| Package | Contents |
| --- | --- |
| `@breads/pw-core` | UI: `UiProfile` (`defaultProfile`, `defineProfile`, `nativeSelect`, `labelText`), `Form`, `Table`, `Alert`, `BasePage`, `@step`<br>Project: `defineProject`, `createConfig`, `registerAuthSetup`, `loginWithUi`, `loginWithApi`<br>Fixtures: `createTest`, `resolveRole`, `authFileFor`, `withCleanup`, `need`<br>API: `ApiClient`, `ApiError` |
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
| `pnpm test` | builds the shadcn app, generates BDD tests, runs every demo test |

## A project in five files

```ts
// project.config.ts: roles, environments, how to log in
export default defineProject({
  name: 'SIA',
  envs: { dev: 'https://dev.example.com', staging: 'https://staging.example.com' },
  roles: ['admin', 'staff'],
  login: { type: 'ui', path: '/users/sign_in', userLabel: 'Email', passwordLabel: 'Password', submitButton: 'Log in' },
});

// playwright.config.ts
export default createConfig(project);

// src/setup/auth.setup.ts (must live in the project: Playwright ignores test files in node_modules)
registerAuthSetup(project);

// src/fixtures/index.ts: core fixtures (ui, ctx, session by role tag) + the project's own
export const test = createTest<MyContext>(project).extend<{ claimPage: ClaimPage }>({ ... });

// src/steps/bdd.ts
export const { Given, When, Then } = createBdd(test);
```

- Credentials come from `<ROLE>_USERNAME` / `<ROLE>_PASSWORD` (environment or `.env`).
  A role without credentials is skipped by the auth setup; the other roles still run.
- The session is picked by tag, in both BDD scenarios (`@admin`) and plain API tests (`{ tag: '@admin' }`).
  No role tag: `defaultRole` if the project sets one, otherwise the test runs logged out.
  Two role tags on one test are an error.
- `createConfig` gives three Playwright projects: `setup`, `api` (`tests/api`), `ui` (`.feature` files).
  Extra config is merged with Playwright's `defineConfig` (projects merged by name).

See `examples/demo` for the full set: `project.config.ts`, `src/fixtures`, `src/steps`, `features`, `tests/api`.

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
three pages with different markup:

| Page | Markup | Profile |
| --- | --- | --- |
| `/standard.html` | plain HTML that follows ARIA | `defaultProfile` |
| `/legacy.html` | Bootstrap/Rails style, no roles | `src/profiles/legacy.profile.ts` |
| `/shadcn/` | real shadcn/ui components (Radix base), built from `examples/shadcn-app` | `src/profiles/shadcn.profile.ts` |

### shadcn/ui

Most shadcn components work with `defaultProfile` (Radix follows ARIA closely): Input + FieldLabel,
Button, Checkbox, Select, AlertDialog, Table. `shadcnProfile` only overrides three things:

- **Messages**: `FieldError` is `role="alert"` and `Spinner` is `role="status"`, so the default `message`
  would catch them. Messages are Sonner toasts (`[data-sonner-toast]`), rendered in a portal.
- **Field errors**: `Field` does not link the input to `FieldError` (no `aria-errormessage`, no
  `aria-describedby`), so the error is found inside the same `[data-slot="field"]`.
- **Loading**: `Spinner` is `[data-slot="spinner"]`, not `role="progressbar"`.

The profile targets the Radix base. shadcn also offers Base UI and React Aria bases, whose markup differs.

## Layout

```
packages/
  core/              # @breads/pw-core
  eslint-config/     # @breads/eslint-config
examples/demo/       # demo server (pages, login, claims API) + a project that uses the core
examples/shadcn-app/ # Vite + React app built with shadcn/ui, served by the demo at /shadcn/
templates/project/   # skeleton for new projects (to be rewritten in phase 3)
```

## Progress

- [x] Phase 0: pnpm workspace, 2 packages, tsup build
- [x] Phase 1: UiProfile, Form/Table/Alert, BasePage, @step, demo
- [x] Phase 2: defineProject, createConfig, auth, createTest, withCleanup, ApiClient
- [ ] Phase 3: full eslint-config (layered import rules), template
- [ ] Phase 4: changesets, publishing to GitHub Packages
- [ ] Phase 5: validation with SIA
