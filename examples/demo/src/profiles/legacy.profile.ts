import { expect } from '@playwright/test';
import { defineProfile, labelText, nativeSelect } from '@breads8988/pw-core';

/**
 * Profile for a Bootstrap/Rails style app (public/legacy.html).
 * Only overrides what deviates from the standard; field, button, link... keep the defaults.
 */
export const legacyProfile = defineProfile({
  // The dropdown is a native <select>
  ...nativeSelect,

  // Custom checkbox: the <input> is hidden (not in the accessibility tree), so click its label
  checkbox: (root, label) => root.getByLabel(labelText(label)),
  async setChecked(root, label, checked) {
    const checkboxInput = this.checkbox(root, label);
    const isChecked = await checkboxInput.isChecked();
    if (isChecked !== checked) {
      // Short CSS, reason: the label wraps a hidden input and has no role of its own
      await root.locator('label.custom-check').filter({ hasText: labelText(label) }).click();
    }
  },

  // Short CSS, reason: Bootstrap flash messages have no role
  message: (root) => root.locator('.alert'),

  // The validation error sits in .invalid-feedback, in the same .form-group as the field, with no aria
  async expectFieldError(root, label, errorText) {
    // The locator inside `has` is resolved RELATIVE TO the outer element, so it must start from page.
    // Do not use this.field(root, ...): it would look for root inside .form-group and find nothing.
    const fieldInGroup = root.page().getByLabel(labelText(label));
    const fieldGroup = root.locator('.form-group').filter({ has: fieldInGroup });
    await expect(fieldGroup.locator('.invalid-feedback')).toHaveText(errorText);
  },

  // Short CSS, reason: the table is a <div> grid with no row role
  tableRow: (root, text) => root.locator('.grid-row').filter({ hasText: text }),

  // Short CSS, reason: the Bootstrap modal has no dialog role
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
