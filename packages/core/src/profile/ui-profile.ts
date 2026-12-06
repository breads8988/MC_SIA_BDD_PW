import { expect, type Locator, type Page } from '@playwright/test';
import { labelText } from './label-text';

/**
 * Cách tìm phần tử và cách thao tác với các phần tử cơ bản.
 *
 * Component trong lõi chỉ định nghĩa hành vi; mọi chỗ "tìm phần tử ở đâu, thao tác thế nào"
 * đều đi qua profile. App theo chuẩn accessibility dùng `defaultProfile`;
 * app lệch chuẩn chỉ ghi đè phần khác bằng `defineProfile`.
 *
 * Các hàm hành vi khai báo `this: UiProfile`: luôn gọi dạng `ui.chooseOption(...)`,
 * TypeScript sẽ báo lỗi nếu tách hàm ra biến riêng rồi gọi (mất `this`).
 */
export interface UiProfile {
  // --- Tìm phần tử ---
  field(root: Locator, label: string): Locator;
  button(root: Locator, name: string): Locator;
  link(root: Locator, name: string): Locator;
  checkbox(root: Locator, label: string): Locator;
  radio(root: Locator, label: string): Locator;
  selectOpen(root: Locator, label: string): Locator;
  option(page: Page, name: string): Locator;
  /** Flash, alert, toast */
  message(root: Locator): Locator;
  /** Root của modal, dùng để giới hạn phạm vi các nút bên trong */
  dialog(page: Page, title?: string): Locator;
  tableRow(root: Locator, text: string): Locator;

  // --- Hành vi (hay khác nhau giữa các thư viện UI) ---
  chooseOption(this: UiProfile, root: Locator, label: string, optionName: string): Promise<void>;
  setChecked(this: UiProfile, root: Locator, label: string, checked: boolean): Promise<void>;
  expectFieldError(this: UiProfile, root: Locator, label: string, errorText: string | RegExp): Promise<void>;
  /** Đợi hết spinner/overlay đang tải */
  waitForIdle(this: UiProfile, page: Page): Promise<void>;
}

/** Mặc định theo chuẩn accessibility (ARIA): đa số app không phải sửa. */
export const defaultProfile: UiProfile = {
  field: (root, label) => {
    const byLabel = root.getByLabel(labelText(label));
    const byPlaceholder = root.getByPlaceholder(label, { exact: true });
    return byLabel.or(byPlaceholder);
  },
  button: (root, name) => root.getByRole('button', { name, exact: true }),
  link: (root, name) => root.getByRole('link', { name, exact: true }),
  checkbox: (root, label) => root.getByRole('checkbox', { name: labelText(label) }),
  radio: (root, label) => root.getByRole('radio', { name: labelText(label) }),
  selectOpen: (root, label) => root.getByRole('combobox', { name: labelText(label) }),
  option: (page, name) => page.getByRole('option', { name, exact: true }),
  message: (root) => root.getByRole('alert').or(root.getByRole('status')),
  dialog: (page, title) => {
    if (title === undefined) {
      return page.getByRole('dialog');
    }
    return page.getByRole('dialog', { name: title });
  },
  tableRow: (root, text) => root.getByRole('row').filter({ hasText: text }),

  async chooseOption(root, label, optionName) {
    await this.selectOpen(root, label).click();
    await this.option(root.page(), optionName).click();
  },

  async setChecked(root, label, checked) {
    await this.checkbox(root, label).setChecked(checked);
  },

  // Chuẩn ARIA: ô lỗi có aria-invalid và aria-errormessage (hoặc aria-describedby) trỏ tới câu báo lỗi
  async expectFieldError(root, label, errorText) {
    const field = this.field(root, label);
    await expect(field).toHaveAttribute('aria-invalid', 'true');
    await expect(field).toHaveAccessibleErrorMessage(errorText);
  },

  async waitForIdle(page) {
    await expect(page.getByRole('progressbar')).toHaveCount(0);
  },
};

/** Dùng cho app có thẻ `<select>` gốc thay vì dropdown tự chế. */
export const nativeSelect: Pick<UiProfile, 'chooseOption'> = {
  async chooseOption(root, label, optionName) {
    const selectElement = this.field(root, label);
    await selectElement.selectOption({ label: optionName });
  },
};

/** Tạo profile mới: lấy `defaultProfile`, ghi đè phần khác chuẩn. */
export function defineProfile(overrides: Partial<UiProfile>): UiProfile {
  return { ...defaultProfile, ...overrides };
}
