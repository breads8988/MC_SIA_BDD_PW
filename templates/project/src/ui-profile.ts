import { defineProfile } from '@breads8988/pw-core';

// How this app's UI library finds and operates elements.
// Start from the default (accessible markup: labels, roles, aria-invalid) and override
// only what the app does differently. Example, for an app that marks errors with a CSS class:
//
//   expectFieldError: async function (root, label, errorText) {
//     const field = this.field(root, label);
//     await expect(field).toHaveClass(/is-invalid/);
//     await expect(root.locator('.invalid-feedback', { hasText: errorText })).toBeVisible();
//   },
export const uiProfile = defineProfile({});
