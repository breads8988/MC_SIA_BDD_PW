# pw-bdd-core

Shared core for Playwright + playwright-bdd + TypeScript E2E projects.
Each project only declares its config and overrides the parts of the UI that deviate from the standard
(the UI profile); everything else comes from the core.

The packages are **private**, on GitHub Packages. A project that uses them needs:

```bash
# .npmrc of the project (the template has it)
@breads8988:registry=https://npm.pkg.github.com
```

```bash
# once per machine: a GitHub token with read:packages (pnpm ignores tokens in a repository .npmrc)
pnpm config set --location=global //npm.pkg.github.com/:_authToken <token>
pnpm add -D @breads8988/pw-core @breads8988/eslint-config @playwright/test playwright-bdd zod eslint typescript
```

In GitHub Actions of another repository, the built-in `GITHUB_TOKEN` works once that repository is added
under each package's Package settings → "Manage Actions access". The template's CI does the rest.

## Packages

| Package | Contents |
| --- | --- |
| `@breads8988/pw-core` | UI: `UiProfile` (`defaultProfile`, `defineProfile`, `nativeSelect`, `labelText`), `Form`, `Table`, `Alert`, `BasePage`, `@step`<br>Project: `defineProject`, `createConfig`, `registerAuthSetup`, `loginWithUi`, `loginWithApi`<br>Fixtures: `createTest`, `resolveRole`, `authFileFor`, `withCleanup`, `need`<br>API: `ApiClient`, `ApiError` |
| `@breads8988/eslint-config` | `breads({ ignores, layers })`: no `waitForTimeout`, no XPath (string or template literal) without a reason, no `nth()`, no `any`, no `!`, every `eslint-disable` needs `-- reason`<br>`projectLayers`: layered import rules for projects (steps → fixtures → pages / api / data), `process.env` only in config |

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
| `pnpm check` | build + typecheck + lint, plus `check` of `templates/project` (run before committing) |
| `pnpm test` | eslint-config negative tests, then every demo test (builds the shadcn app, generates BDD tests) |
| `pnpm create-project <dir>` | creates a new project from `templates/project` |
| `pnpm verify-packages` | packs the packages and runs the demo and a new project on the tarballs, outside the workspace |
| `pnpm changeset` | records a change to `packages/` for the next release |

## A new project

```bash
pnpm create-project ../my-project            # depends on the published packages (^version)
pnpm create-project ../my-project --local    # depends on this checkout's packages (file:), to try it before publishing
```

The new project passes `pnpm check` right after `pnpm install`. Its `CLAUDE.md` has the rules for
writing tests, and `eslint.config.mjs` turns on the layer rules:

| Layer | Folder | May import |
| --- | --- | --- |
| steps | `src/steps` | fixtures, data (never `@playwright/test`) |
| fixtures | `src/fixtures` | pages, components, api, data, config, profile |
| pages | `src/pages` | components, profile, config |
| components | `src/components` | profile |
| api | `src/api` | data, config |
| data | `src/data` | nothing |
| tests | `tests` | fixtures, api, data, config |
| config | `project.config.ts`, `playwright.config.ts`, `src/config` | profile (`src/ui-profile.ts`) |

## Releasing

1. A PR that changes `packages/` adds a changeset (`pnpm changeset`). CI fails without one.
   Patch: bug fix. Minor: new component or option. Major: a change to `UiProfile`, `defineProject`
   or `createTest`, with an upgrade guide.
2. On `main`, the release workflow opens a "Version packages" PR that bumps the versions and writes the changelogs.
3. Merging that PR publishes to GitHub Packages, tags the release and creates a GitHub release.

The release uses the built-in `GITHUB_TOKEN` (no secret to create). It needs
"Allow GitHub Actions to create and approve pull requests" in Settings → Actions → General.

CI (`.github/workflows`):

| Workflow | When | What |
| --- | --- | --- |
| `ci.yml` | every PR and `main` | secret scan (gitleaks, whole history), check, test, changeset status, `verify-packages` |
| `release.yml` | `main` | "Version packages" PR, then publish |
| `weekly-upgrade.yml` | Monday | the demo on the latest Playwright and playwright-bdd; opens an issue when it breaks |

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
import { defineProfile, nativeSelect } from '@breads8988/pw-core';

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
  core/              # @breads8988/pw-core
  eslint-config/     # @breads8988/eslint-config (test/: a fixture project with deliberately bad files)
examples/demo/       # demo server (pages, login, claims API) + a project that uses the core
examples/shadcn-app/ # Vite + React app built with shadcn/ui, served by the demo at /shadcn/
templates/project/   # skeleton for new projects, a workspace member so `pnpm check` covers it
scripts/             # create-project.mjs, verify-packages.mjs
.changeset/          # pending changesets and the changesets config
```

## Progress

- [x] Phase 0: pnpm workspace, 2 packages, tsup build
- [x] Phase 1: UiProfile, Form/Table/Alert, BasePage, @step, demo
- [x] Phase 2: defineProject, createConfig, auth, createTest, withCleanup, ApiClient
- [x] Phase 3: full eslint-config (layered import rules), template, create-project script
- [x] Phase 4: changesets, CI with secret scan, private publishing to GitHub Packages
- [ ] Phase 5: validation with SIA
