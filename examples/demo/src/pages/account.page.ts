import { expect, type Locator, type Page } from '@playwright/test';
import { BasePage, type UiProfile } from '@breads8988/pw-core';

export class AccountPage extends BasePage {
  protected readonly url = '/account';
  readonly sessionStatus: Locator;

  constructor(page: Page, ui: UiProfile) {
    super(page, ui);
    this.sessionStatus = page.getByTestId('session-status');
  }

  protected async waitForLoaded(): Promise<void> {
    await expect(this.page.getByRole('heading', { name: 'Account' })).toBeVisible();
  }
}
