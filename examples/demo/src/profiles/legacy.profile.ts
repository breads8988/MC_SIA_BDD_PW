import { expect } from '@playwright/test';
import { defineProfile, labelText, nativeSelect } from '@breads/pw-core';

/**
 * Profile cho app kiểu Bootstrap/Rails (public/legacy.html).
 * Chỉ ghi đè phần lệch chuẩn; field, button, link... vẫn dùng mặc định.
 */
export const legacyProfile = defineProfile({
  // Dropdown là <select> gốc
  ...nativeSelect,

  // Checkbox tự chế: <input> bị ẩn (không có trong accessibility tree), phải bấm vào label
  checkbox: (root, label) => root.getByLabel(labelText(label)),
  async setChecked(root, label, checked) {
    const checkboxInput = this.checkbox(root, label);
    const isChecked = await checkboxInput.isChecked();
    if (isChecked !== checked) {
      // CSS ngắn, lý do: label bọc input ẩn, không có role riêng
      await root.locator('label.custom-check').filter({ hasText: labelText(label) }).click();
    }
  },

  // CSS ngắn, lý do: flash Bootstrap không có role
  message: (root) => root.locator('.alert'),

  // Lỗi validation nằm trong .invalid-feedback cùng .form-group với ô nhập, không có aria
  async expectFieldError(root, label, errorText) {
    // Locator trong `has` được tìm TÍNH TỪ phần tử ngoài, nên phải bắt đầu từ page,
    // không dùng this.field(root, ...) (sẽ tìm root bên trong .form-group và không thấy gì).
    const fieldInGroup = root.page().getByLabel(labelText(label));
    const fieldGroup = root.locator('.form-group').filter({ has: fieldInGroup });
    await expect(fieldGroup.locator('.invalid-feedback')).toHaveText(errorText);
  },

  // CSS ngắn, lý do: bảng là lưới <div>, không có role row
  tableRow: (root, text) => root.locator('.grid-row').filter({ hasText: text }),

  // CSS ngắn, lý do: modal Bootstrap không có role dialog
  dialog: (page, title) => {
    const openModal = page.locator('.modal.show');
    if (title === undefined) {
      return openModal;
    }
    return openModal.filter({ hasText: title });
  },

  async waitForIdle(page) {
    await expect(page.locator('.spinner')).toHaveCount(0);
  },
});
