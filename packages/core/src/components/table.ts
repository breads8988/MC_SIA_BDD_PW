import type { Locator } from '@playwright/test';
import { step } from '../support/step';
import { Component } from './component';

export class Table extends Component {
  /** The row that contains the given text (for example a claim code). */
  row(text: string): Locator {
    return this.ui.tableRow(this.root, text);
  }

  /** Clicks a button inside a row, for example "Delete" in the row of "CL-001". */
  @step
  async clickInRow(rowText: string, buttonName: string): Promise<void> {
    await this.ui.button(this.row(rowText), buttonName).click();
  }
}
