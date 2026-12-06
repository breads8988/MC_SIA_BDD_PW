import { expect, type Locator, type Page } from '@playwright/test';
import { escapeRegExp, labelText } from './label-text';

/**
 * How to find and interact with the basic elements of an app.
 *
 * Core components only define behavior; every "where is the element, how do I operate it"
 * decision goes through the profile. Apps that follow accessibility standards use
 * `defaultProfile`; apps that deviate override only what differs, via `defineProfile`.
 *
 * Behavior methods declare `this: UiProfile`: always call them as `ui.chooseOption(...)`.
 * TypeScript reports an error if a method is detached into a variable and called without `this`.
 */
export interface UiProfile {
  // --- Locators ---
  field(root: Locator, label: string): Locator;
  button(root: Locator, name: string): Locator;
  link(root: Locator, name: string): Locator;
  checkbox(root: Locator, label: string): Locator;
  radio(root: Locator, label: string): Locator;
  selectOpen(root: Locator, label: string): Locator;
  option(page: Page, name: string): Locator;
  /** Flash message, alert or toast */
  message(root: Locator): Locator;
  /** Root of a modal, used to scope the buttons inside it */
  dialog(page: Page, title?: string): Locator;
  tableRow(root: Locator, text: string): Locator;

  // --- Behavior (often differs between UI libraries) ---
  chooseOption(this: UiProfile, root: Locator, label: string, optionName: string): Promise<void>;
  setChecked(this: UiProfile, root: Locator, label: string, checked: boolean): Promise<void>;
  expectFieldError(this: UiProfile, root: Locator, label: string, errorText: string | RegExp): Promise<void>;
  /** Waits until loading spinners/overlays are gone */
  waitForIdle(this: UiProfile, page: Page): Promise<void>;
}

/** Default profile, based on accessibility (ARIA) standards: most apps need no changes. */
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
  // Both roles: confirmations are often role="alertdialog" (for example shadcn/Radix AlertDialog)
  dialog: (page, title) => {
    const dialogOptions = title === undefined ? {} : { name: title };
    return page.getByRole('dialog', dialogOptions).or(page.getByRole('alertdialog', dialogOptions));
  },
  tableRow: (root, text) => root.getByRole('row').filter({ hasText: text }),

  async chooseOption(root, label, optionName) {
    await this.selectOpen(root, label).click();
    await this.option(root.page(), optionName).click();
  },

  async setChecked(root, label, checked) {
    await this.checkbox(root, label).setChecked(checked);
  },

  // ARIA: an invalid field has aria-invalid, and points to its error text with either
  // aria-errormessage or aria-describedby (shadcn/Radix forms use aria-describedby).
  // With aria-describedby the description may also contain help text, so a RegExp is matched
  // against the whole description and a string must be contained in it.
  async expectFieldError(root, label, errorText) {
    const field = this.field(root, label);
    await expect(field).toHaveAttribute('aria-invalid', 'true');

    const errorMessageId = await field.getAttribute('aria-errormessage');
    if (errorMessageId) {
      await expect(field).toHaveAccessibleErrorMessage(errorText);
      return;
    }
    const descriptionPattern = typeof errorText === 'string' ? new RegExp(escapeRegExp(errorText)) : errorText;
    await expect(field).toHaveAccessibleDescription(descriptionPattern);
  },

  async waitForIdle(page) {
    await expect(page.getByRole('progressbar')).toHaveCount(0);
  },
};

/** For apps that use a native `<select>` instead of a custom dropdown. */
export const nativeSelect: Pick<UiProfile, 'chooseOption'> = {
  async chooseOption(root, label, optionName) {
    const selectElement = this.field(root, label);
    await selectElement.selectOption({ label: optionName });
  },
};

/** Creates a profile: starts from `defaultProfile` and overrides what differs. */
export function defineProfile(overrides: Partial<UiProfile>): UiProfile {
  return { ...defaultProfile, ...overrides };
}
