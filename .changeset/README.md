# Changesets

Every PR that changes `packages/` adds a changeset: `pnpm changeset`, pick the packages and the bump
(patch: bug fix, minor: new component or option, major: a change to `UiProfile`, `defineProject`
or `createTest`, with an upgrade guide), then write one line for the changelog.

On `main`, the release workflow opens a "Version packages" PR; merging it publishes to npm.
