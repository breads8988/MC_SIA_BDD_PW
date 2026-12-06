import { expect, type Locator, type Page } from '@playwright/test';
import { BasePage } from './base.page';
import type { Credentials } from '../data/user.factory';

export class LoginPage extends BasePage {
  protected readonly url = '/login';
  readonly email: Locator;
  readonly password: Locator;
  readonly submit: Locator;

  constructor(page: Page) {
    super(page);
    this.email = page.getByLabel('Email');
    this.password = page.getByLabel('Password');
    this.submit = page.getByRole('button', { name: 'Sign in' });
  }

  protected async waitForLoaded(): Promise<void> {
    await expect(this.email).toBeVisible();
  }

  async login({ email, password }: Credentials): Promise<void> {
    await this.email.fill(email);
    await this.password.fill(password);
    await this.submit.click();
  }
}
