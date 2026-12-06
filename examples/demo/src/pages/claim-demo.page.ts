import { expect, type Locator, type Page } from '@playwright/test';
import { Alert, BasePage, Form, Table, step, type UiProfile } from '@breads/pw-core';

/**
 * Page object dùng chung cho cả 2 trang demo (chuẩn ARIA và legacy).
 * Page không biết trang nào: mọi khác biệt về markup nằm trong profile.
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
    this.emptyClaimsText = this.tableSection.getByText('Không có claim');
  }

  protected async waitForLoaded(): Promise<void> {
    await expect(this.page.getByRole('heading', { level: 1 })).toBeVisible();
  }

  @step
  async reloadClaims(): Promise<void> {
    await this.ui.button(this.tableSection, 'Tải lại').click();
  }

  @step
  async waitForIdle(): Promise<void> {
    await this.ui.waitForIdle(this.page);
  }

  @step
  async deleteAllClaims(): Promise<void> {
    await this.ui.button(this.tableSection, 'Xoá tất cả').click();
    const confirmDialog = this.ui.dialog(this.page, 'Xác nhận xoá');
    await this.ui.button(confirmDialog, 'Đồng ý').click();
  }
}
