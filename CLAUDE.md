# Rules for the `pw-bdd-core` repo (read before writing code)

This repo holds shared packages. It does NOT hold any project's business tests.
Rules for each project's code live in `templates/project/CLAUDE.md`.

Stack: pnpm workspace, Playwright Test, playwright-bdd, TypeScript (strict), tsup.

## Layout
- `packages/core`: `@breads8988/pw-core`, built with tsup to ESM + CJS + `.d.ts`.
- `packages/eslint-config`: `@breads8988/eslint-config`. `test/fixture-project` holds deliberately bad files:
  every new rule gets a `bad-*` file there and an entry in `test/lint.test.mjs`.
- `examples/demo`: `node:http` server + sample HTML pages + tests that exercise the core.
- `examples/shadcn-app`: Vite + React page built with real shadcn/ui components (Radix base), served by the demo at `/shadcn/`.
  Components in `src/components/ui` come from the shadcn CLI: add or update them with `npx shadcn@latest add`, do not hand-edit.
- `templates/project`: skeleton for new projects, a workspace member (`workspace:*` deps) so `pnpm check` covers it.
  `scripts/create-project.mjs` copies it and swaps `workspace:*` for the published version.

## Rules
- Golden rule: only move something into the core once it repeats in at least 2 projects
  (except the foundation: config, auth, tag fixtures).
- Components only have behavior; every way of finding/operating an element goes through `UiProfile`.
- Descriptive names for variables and parameters (`project`, `credentials`, `options`), no `p`, `c`, `o`.
- All code, comments, docs, test names and commit messages are in English.
- `@playwright/test` is a peerDependency of the core: never add it to `dependencies`.
- A change to `packages/` needs a changeset (`.changeset/<name>.md`, written by hand or with `pnpm changeset`).
  Never commit tokens, passwords or real URLs/credentials of a project: CI runs gitleaks on the whole history
  (`.gitleaks.toml`). Real credentials live only in each project's `.env` (gitignored) or CI secrets.
- Every core change needs a test in `examples/demo` that passes with both `defaultProfile` and an overriding profile.
- Forbidden: `any`, `as` (except `as const`), `!`, `@ts-ignore`, `waitForTimeout`, XPath, `nth()`.
- Locators passed to `filter({ has })` are resolved relative to the outer element: start them from `page`, not `root`.

## pnpm
If pnpm is not installed, use `npx pnpm@12.26.0 <command>` (the version pinned in `packageManager`).

## Before reporting done
```
pnpm check
pnpm test
pnpm verify-packages   # when package.json, exports or the build of a package changed
```
