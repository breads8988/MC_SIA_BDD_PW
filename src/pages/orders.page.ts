import { expect } from '@playwright/test';
import { BasePage } from './base.page';

// Locator dưới đây là VÍ DỤ: thay theo UI thật của app.
export class OrdersPage extends BasePage {
  protected readonly url = '/orders';

  protected async waitForLoaded(): Promise<void> {
    await expect(this.page.getByRole('heading', { name: 'Orders' })).toBeVisible();
  }

  async placeOrder(qty: number): Promise<string> {
    await this.page.getByLabel('Qty').fill(String(qty));
    await this.page.getByRole('button', { name: 'Order' }).click();
    const id = await this.page.getByTestId('order-id').textContent();
    if (!id) throw new Error('Không đọc được order id');
    return id.trim();
  }
}
