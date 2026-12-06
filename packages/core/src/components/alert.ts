import { expect, type Locator } from '@playwright/test';
import { step } from '../support/step';
import { Component } from './component';

/** Thông báo (flash, alert, toast) bên trong root. */
export class Alert extends Component {
  get message(): Locator {
    return this.ui.message(this.root);
  }

  @step
  async expectText(text: string | RegExp): Promise<void> {
    await expect(this.message).toHaveText(text);
  }
}
