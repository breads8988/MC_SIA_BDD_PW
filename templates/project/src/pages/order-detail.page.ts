import { expect } from '@playwright/test';
import { BasePage } from './base.page';
import { step } from '../support/step';

// Locator dưới đây là VÍ DỤ: thay theo UI thật của app.
export class OrderDetailPage extends BasePage {
  protected readonly url = '/orders';

  // Deep link: vào thẳng trang chi tiết, không đi qua menu/danh sách.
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
