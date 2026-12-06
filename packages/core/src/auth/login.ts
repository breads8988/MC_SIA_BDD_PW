import { expect, test as setup, type APIRequestContext, type Page } from '@playwright/test';
import type { ApiLoginConfig, Credentials, ProjectDefinition, UiLoginConfig } from '../project/define-project';
import type { UiProfile } from '../profile/ui-profile';

/** Fills the login page and waits until the browser has left it. */
export async function loginWithUi(
  page: Page,
  loginConfig: UiLoginConfig,
  ui: UiProfile,
  credentials: Credentials,
): Promise<void> {
  const pageBody = page.locator('body');

  await page.goto(loginConfig.path);
  await ui.field(pageBody, loginConfig.userLabel).fill(credentials.username);
  await ui.field(pageBody, loginConfig.passwordLabel).fill(credentials.password);
  await ui.button(pageBody, loginConfig.submitButton).click();

  await expect(page).not.toHaveURL((currentUrl) => currentUrl.pathname === loginConfig.path);
}

/** Calls the login endpoint. On success the session cookie is stored in `request`. */
export async function loginWithApi(
  request: APIRequestContext,
  loginConfig: ApiLoginConfig,
  credentials: Credentials,
): Promise<void> {
  const requestBody = loginConfig.buildBody?.(credentials) ?? credentials;
  const response = await request.post(loginConfig.endpoint, { data: requestBody });
  expect(response.ok(), `POST ${loginConfig.endpoint} -> ${String(response.status())}`).toBeTruthy();
}

/**
 * Registers one setup test per role: log in, save the session to `.auth/<role>.json`.
 * A role without credentials is skipped, so the other roles (and untagged tests) still run.
 *
 * Call it from the project's `src/setup/auth.setup.ts`:
 * the file must live in the project, Playwright ignores test files inside node_modules.
 */
export function registerAuthSetup<Role extends string>(project: ProjectDefinition<Role>): void {
  for (const role of project.roles) {
    setup(`login: ${role}`, async ({ page, request }) => {
      setup.skip(!project.hasCredentials(role), `No credentials for role ${role}`);

      const credentials = project.credentials(role);
      const authFile = project.authFile(role);
      const loginConfig = project.login;

      if (loginConfig.type === 'ui') {
        await loginWithUi(page, loginConfig, project.ui, credentials);
        await page.context().storageState({ path: authFile });
      } else {
        await loginWithApi(request, loginConfig, credentials);
        await request.storageState({ path: authFile });
      }
    });
  }
}
