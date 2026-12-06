import type { Page } from '@playwright/test';
import { defaultProfile, type UiProfile } from '../profile/ui-profile';

/**
 * Page object mỏng: chỉ biết url và thế nào là "đã load xong".
 *
 * Khai báo field rồi gán trong constructor, KHÔNG khởi tạo bằng `this.page` ngay tại chỗ khai báo.
 */
export abstract class BasePage {
  /** Class con bắt buộc khai báo url */
  protected abstract readonly url: string;

  constructor(
    protected readonly page: Page,
    protected readonly ui: UiProfile = defaultProfile,
  ) {}

  async goto(): Promise<void> {
    await this.page.goto(this.url);
    await this.waitForLoaded();
  }

  /** Class con bắt buộc tự định nghĩa thế nào là "đã load xong" */
  protected abstract waitForLoaded(): Promise<void>;
}
