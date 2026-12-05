import type { Locator } from '@playwright/test';

export class Header {
  constructor(private readonly root: Locator) {}
  async search(text: string): Promise<void> {
    await this.root.getByRole('searchbox').fill(text);
    await this.root.getByRole('searchbox').press('Enter');
  }
}
