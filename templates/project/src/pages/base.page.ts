import type { Page } from '@playwright/test';

export abstract class BasePage {
  // class con BẮT BUỘC phải khai báo url
  protected abstract readonly url: string;

  constructor(protected readonly page: Page) {}

  async goto(): Promise<void> {
    await this.page.goto(this.url);
    await this.waitForLoaded();
  }

  // class con BẮT BUỘC tự định nghĩa thế nào là "đã load xong"
  protected abstract waitForLoaded(): Promise<void>;
}
