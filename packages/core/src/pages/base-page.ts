import type { Page } from '@playwright/test';
import { defaultProfile, type UiProfile } from '../profile/ui-profile';

/**
 * Thin page object: only knows its url and what "loaded" means.
 *
 * Declare fields and assign them in the constructor. Do NOT initialize them from `this.page`
 * at the declaration site.
 */
export abstract class BasePage {
  /** Subclasses must declare the url */
  protected abstract readonly url: string;

  constructor(
    protected readonly page: Page,
    protected readonly ui: UiProfile = defaultProfile,
  ) {}

  async goto(): Promise<void> {
    await this.page.goto(this.url);
    await this.waitForLoaded();
  }

  /** Subclasses must define what "loaded" means */
  protected abstract waitForLoaded(): Promise<void>;
}
