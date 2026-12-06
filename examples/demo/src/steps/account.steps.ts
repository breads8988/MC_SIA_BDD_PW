import { When, Then } from './bdd';
import { expect } from '../fixtures';

When('I open my account page', async ({ accountPage }) => {
  await accountPage.goto();
});

Then('I see {string}', async ({ accountPage }, sessionStatus: string) => {
  await expect(accountPage.sessionStatus).toHaveText(sessionStatus);
});
