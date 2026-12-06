import { expect, type Locator, type Page } from '@playwright/test';
import { Alert, BasePage, Form, Table, step, type UiProfile } from '@breads8988/pw-core';

/**
 * One page object shared by both demo pages (ARIA standard and legacy).
 * The page does not know which markup it is on: every difference lives in the profile.
 */
export class ClaimDemoPage extends BasePage {
  protected readonly url: string;
  readonly form: Form;
  readonly formAlert: Alert;
  readonly claims: Table;
  readonly emptyClaimsText: Locator;
  private readonly tableSection: Locator;

  constructor(page: Page, ui: UiProfile, url: string) {
    super(page, ui);
    this.url = url;

    const formSection = page.getByTestId('claim-form');
    this.form = new Form(formSection, ui);
    this.formAlert = new Alert(formSection, ui);

    this.tableSection = page.getByTestId('claim-table');
    this.claims = new Table(this.tableSection, ui);
    this.emptyClaimsText = this.tableSection.getByText('No claims');
  }

  protected async waitForLoaded(): Promise<void> {
    await expect(this.page.getByRole('heading', { level: 1 })).toBeVisible();
  }

  @step
  async reloadClaims(): Promise<void> {
    await this.ui.button(this.tableSection, 'Reload').click();
  }

  @step
  async waitForIdle(): Promise<void> {
    await this.ui.waitForIdle(this.page);
  }

  @step
  async deleteAllClaims(): Promise<void> {
    await this.ui.button(this.tableSection, 'Delete all').click();
    const confirmDialog = this.ui.dialog(this.page, 'Confirm deletion');
    await this.ui.button(confirmDialog, 'Confirm').click();
  }
}
