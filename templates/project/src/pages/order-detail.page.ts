import { expect } from '@playwright/test';
import { BasePage } from './base.page';
import { step } from '../support/step';

// The locators below are EXAMPLES: replace them to match the app's real UI.
export class OrderDetailPage extends BasePage {
  protected readonly url = '/orders';

  // Deep link: go straight to the detail page, without the menu/list.
  @step
  async open(orderId: string): Promise<void> {
    await this.page.goto(`${this.url}/${orderId}`);
    await this.waitForLoaded();
  }

  protected async waitForLoaded(): Promise<void> {
    await expect(this.page.getByRole('heading', { name: /Order/ })).toBeVisible();
  }

  @step
  async cancelOrder(): Promise<void> {
    await this.page.getByRole('button', { name: 'Cancel order' }).click();
  }
}
