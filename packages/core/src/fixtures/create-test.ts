import { existsSync } from 'node:fs';
import { test as bddTest } from 'playwright-bdd';
import type { ProjectDefinition } from '../project/define-project';
import type { UiProfile } from '../profile/ui-profile';

/**
 * Picks the role for a test from its tags (`@admin`, `@staff`...).
 * No role tag: `defaultRole`, or `undefined` (logged out) when the project has none.
 * More than one role tag is an error.
 */
export function resolveRole<Role extends string>(
  project: ProjectDefinition<Role>,
  tags: readonly string[],
): Role | undefined {
  const taggedRoles = project.roles.filter((role) => tags.includes(`@${role}`));
  if (taggedRoles.length > 1) {
    throw new Error(`A test can have only one role tag, found: ${taggedRoles.map((role) => `@${role}`).join(', ')}`);
  }
  return taggedRoles[0] ?? project.defaultRole;
}

/**
 * The storage state file for a role, or an error that says why it is missing
 * (usually: no credentials, so the auth setup skipped that role).
 */
export function authFileFor<Role extends string>(project: ProjectDefinition<Role>, role: Role): string {
  const authFile = project.authFile(role);
  if (!existsSync(authFile)) {
    const prefix = role.toUpperCase();
    throw new Error(
      `No session for role ${role} (${authFile} not found). ` +
        `Check ${prefix}_USERNAME / ${prefix}_PASSWORD and that the setup project ran.`,
    );
  }
  return authFile;
}

export interface CoreFixtures<Context> {
  /** The project's UI profile, for page objects and components */
  ui: UiProfile;
  /** State shared between the steps of one scenario (a new object per test) */
  ctx: Partial<Context>;
}

/**
 * Base `test` for a project: playwright-bdd's test, plus `ui`, `ctx`, and the session picked by role tag.
 *
 * Tags are read from both BDD scenarios (`$tags`) and plain tests (`{ tag: '@admin' }`),
 * so API tests and UI scenarios share the same role mechanism.
 *
 * Extend it with the project's own fixtures:
 * `createTest<MyContext>(project).extend<{ claimPage: ClaimPage }>({ ... })`
 */
export function createTest<Context extends object = Record<string, never>>(project: ProjectDefinition) {
  return bddTest.extend<CoreFixtures<Context>>({
    ui: async ({}, use) => {
      await use(project.ui);
    },

    ctx: async ({}, use) => {
      await use({});
    },

    storageState: async ({ $tags, storageState }, use, testInfo) => {
      const allTags = [...new Set([...$tags, ...testInfo.tags])];
      const role = resolveRole(project, allTags);

      if (role === undefined) {
        await use(storageState);
        return;
      }
      await use(authFileFor(project, role));
    },
  });
}
