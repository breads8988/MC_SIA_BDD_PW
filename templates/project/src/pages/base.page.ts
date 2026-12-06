import type { Page } from '@playwright/test';

export abstract class BasePage {
  // subclasses MUST declare url
  protected abstract readonly url: string;

  constructor(protected readonly page: Page) {}

  async goto(): Promise<void> {
    await this.page.goto(this.url);
    await this.waitForLoaded();
  }

  // subclasses MUST define what "loaded" means
  protected abstract waitForLoaded(): Promise<void>;
}
