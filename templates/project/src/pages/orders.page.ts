import { expect } from '@playwright/test';
import { BasePage } from './base.page';

// The locators below are EXAMPLES: replace them to match the app's real UI.
export class OrdersPage extends BasePage {
  protected readonly url = '/orders';

  protected async waitForLoaded(): Promise<void> {
    await expect(this.page.getByRole('heading', { name: 'Orders' })).toBeVisible();
  }

  async placeOrder(qty: number): Promise<string> {
    await this.page.getByLabel('Qty').fill(String(qty));
    await this.page.getByRole('button', { name: 'Order' }).click();
    const id = await this.page.getByTestId('order-id').textContent();
    if (!id) throw new Error('Could not read the order id');
    return id.trim();
  }
}
