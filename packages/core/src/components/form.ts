import type { Locator } from '@playwright/test';
import { step } from '../support/step';
import { Component } from './component';

export class Form extends Component {
  field(label: string): Locator {
    return this.ui.field(this.root, label);
  }

  /** Điền nhiều ô text cùng lúc: khoá là label (hoặc placeholder), giá trị là nội dung. */
  @step
  async fill(valuesByLabel: Record<string, string>): Promise<void> {
    for (const [label, value] of Object.entries(valuesByLabel)) {
      await this.field(label).fill(value);
    }
  }

  @step
  async choose(label: string, optionName: string): Promise<void> {
    await this.ui.chooseOption(this.root, label, optionName);
  }

  @step
  async setChecked(label: string, checked: boolean): Promise<void> {
    await this.ui.setChecked(this.root, label, checked);
  }

  @step
  async submit(buttonName = 'Submit'): Promise<void> {
    await this.ui.button(this.root, buttonName).click();
  }

  @step
  async expectFieldError(label: string, errorText: string | RegExp): Promise<void> {
    await this.ui.expectFieldError(this.root, label, errorText);
  }
}
