import { expect, type Page } from '@playwright/test';
import { BasePage } from './base.page';
import { Header } from '../components/header.component';

export class ProductsPage extends BasePage {
  protected readonly url = '/products';
  // the page "has a" header rather than "is a" header
  readonly header: Header;

  constructor(page: Page) {
    super(page);
    this.header = new Header(page.locator('header'));
  }

  protected async waitForLoaded(): Promise<void> {
    await expect(this.page.getByRole('heading', { name: 'Products' })).toBeVisible();
  }
}
