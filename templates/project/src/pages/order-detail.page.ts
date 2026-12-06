import { expect, type Locator, type Page } from '@playwright/test';
import { Alert, BasePage, step, type UiProfile } from '@breads8988/pw-core';

// A page object only does UI. Locators go through `this.ui` (the profile) where the core has one.
// The url, texts and labels below are EXAMPLES: replace them to match the app's real UI.
export class OrderDetailPage extends BasePage {
  protected readonly url = '/orders';
  readonly status: Locator;
  readonly notification: Alert;

  // Declare fields, then assign them in the constructor (not from this.page at the declaration).
  constructor(page: Page, ui: UiProfile) {
    super(page, ui);
    this.status = page.getByTestId('order-status');
    this.notification = new Alert(page.locator('body'), ui);
  }

  async open(orderId: string): Promise<void> {
    await this.page.goto(`${this.url}/${orderId}`);
    await this.waitForLoaded();
  }

  @step
  async cancelOrder(): Promise<void> {
    await this.ui.button(this.page.locator('body'), 'Cancel order').click();
    const confirmDialog = this.ui.dialog(this.page, 'Cancel this order?');
    await this.ui.button(confirmDialog, 'Confirm').click();
    await this.notification.expectText('Order cancelled');
  }

  protected async waitForLoaded(): Promise<void> {
    await expect(this.page.getByRole('heading', { name: 'Order detail' })).toBeVisible();
  }
}
