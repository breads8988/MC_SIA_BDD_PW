# my-project

End-to-end tests built on [`@breads8988/pw-core`](https://github.com/breads8988/pw-bdd-core).

## Setup

```bash
pnpm config set --location=global //npm.pkg.github.com/:_authToken <token with read:packages>
pnpm install
pnpm exec playwright install chromium
cp .env.example .env   # credentials per role
```

Set the environments, roles and login form in `project.config.ts`.

## Commands

| Command | What it does |
| --- | --- |
| `pnpm check` | typecheck + lint (layer rules) + BDD generation |
| `pnpm test` | every test: login setup, API tests, BDD scenarios |
| `pnpm test:api` | API tests only |
| `pnpm test:ui` | BDD scenarios only |
| `ENV=staging pnpm test` | run against another environment |

Rules for writing tests: `CLAUDE.md`.
