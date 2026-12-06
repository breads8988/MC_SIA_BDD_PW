import { expect } from '@playwright/test';
import { defineProfile, labelText } from '@breads8988/pw-core';

/**
 * Profile for shadcn/ui (Radix base), checked against examples/shadcn-app.
 *
 * Works with the defaults: Input + FieldLabel, Button, Checkbox (role="checkbox"),
 * Select (role="combobox" + role="option" in a portal), AlertDialog (role="alertdialog"), Table.
 *
 * Overridden here, because of how shadcn renders them:
 * - FieldError is role="alert" and Spinner is role="status": both would be caught by the default
 *   `message` (alert or status). Messages here are Sonner toasts, rendered in a portal at the end of body.
 * - Field does not link the input to FieldError (no aria-errormessage, no aria-describedby),
 *   so the error is found inside the same [data-slot="field"].
 * - Spinner is role="status" named "Loading", not role="progressbar".
 *
 * data-slot attributes are set by shadcn itself on every component, so they are stable selectors.
 */
export const shadcnProfile = defineProfile({
  // Toasts live in a portal, outside any root: always search from the page
  message: (root) => root.page().locator('[data-sonner-toast]'),

  async expectFieldError(root, label, errorText) {
    const field = this.field(root, label);
    await expect(field).toHaveAttribute('aria-invalid', 'true');

    // The locator inside `has` is resolved relative to the outer element, so it starts from page
    const labelElement = root.page().locator('[data-slot="field-label"]').filter({ hasText: labelText(label) });
    const fieldWrapper = root.locator('[data-slot="field"]').filter({ has: labelElement });
    await expect(fieldWrapper.locator('[data-slot="field-error"]')).toHaveText(errorText);
  },

  async waitForIdle(page) {
    await expect(page.locator('[data-slot="spinner"]')).toHaveCount(0);
  },
});
