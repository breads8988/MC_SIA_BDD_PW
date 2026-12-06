import type { Locator } from '@playwright/test';
import { step } from '../support/step';
import { Component } from './component';

export class Table extends Component {
  /** Dòng chứa đoạn text (ví dụ mã claim). */
  row(text: string): Locator {
    return this.ui.tableRow(this.root, text);
  }

  /** Bấm nút trong một dòng, ví dụ nút "Xoá" của dòng "CL-001". */
  @step
  async clickInRow(rowText: string, buttonName: string): Promise<void> {
    await this.ui.button(this.row(rowText), buttonName).click();
  }
}
