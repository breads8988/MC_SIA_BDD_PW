import { test, expect } from '@playwright/test';
import { defaultProfile, defineProfile, nativeSelect, type UiProfile } from '@breads8988/pw-core';
import { ClaimDemoPage } from '../../src/pages/claim-demo.page';
import { legacyProfile } from '../../src/profiles/legacy.profile';
import { shadcnProfile } from '../../src/profiles/shadcn.profile';

// The same tests and the same page object run against three different kinds of markup.
// Only the profile changes: that is what the core needs to prove.
interface Variant {
  name: string;
  path: string;
  ui: UiProfile;
}

const variants: Variant[] = [
  { name: 'ARIA-standard page + defaultProfile', path: '/standard.html', ui: defaultProfile },
  { name: 'legacy page + legacyProfile', path: '/legacy.html', ui: legacyProfile },
  { name: 'shadcn/ui page (Radix) + shadcnProfile', path: '/shadcn/', ui: shadcnProfile },
];

for (const variant of variants) {
  test.describe(variant.name, () => {
    let claimPage: ClaimDemoPage;

    test.beforeEach(async ({ page }) => {
      claimPage = new ClaimDemoPage(page, variant.ui, variant.path);
      await claimPage.goto();
    });

    test('a label with a trailing * is still found, without matching "Email confirmation"', async () => {
      // Checked through values, not ids: React/Radix generate their own ids
      await claimPage.form.fill({ Email: 'john@example.com' });

      await expect(claimPage.form.field('Email')).toHaveValue('john@example.com');
      await expect(claimPage.form.field('Email confirmation')).toHaveValue('');
    });

    test('Form: fill every kind of field (label, placeholder, dropdown, checkbox) and save', async () => {
      await claimPage.form.fill({
        Email: 'john@example.com',
        'Full name': 'John Doe',
        'Search customer': 'Acme Corp',
      });
      await claimPage.form.choose('Claim type', 'Accident');
      await claimPage.form.setChecked('I agree to the terms', true);
      await claimPage.form.submit('Save');

      await claimPage.formAlert.expectText('Saved: John Doe | Accident | agreed to terms | customer: Acme Corp');
    });

    test('Form: an empty Email shows an error on the Email field', async () => {
      await claimPage.form.submit('Save');

      await claimPage.form.expectFieldError('Email', 'Email is required');
    });

    test('Table: delete one row', async () => {
      await claimPage.claims.clickInRow('CL-001', 'Delete');

      await expect(claimPage.claims.row('CL-001')).toHaveCount(0);
      await expect(claimPage.claims.row('CL-002')).toBeVisible();
    });

    test('waitForIdle: waits for the spinner to disappear before moving on', async () => {
      await claimPage.claims.clickInRow('CL-001', 'Delete');
      await claimPage.reloadClaims();
      await claimPage.waitForIdle();

      // Deliberately short timeout: if waitForIdle did not wait for the spinner (800ms),
      // the row would not be back yet
      await expect(claimPage.claims.row('CL-001')).toBeVisible({ timeout: 100 });
    });

    test('Dialog: delete all claims through the confirmation dialog', async () => {
      await claimPage.deleteAllClaims();

      await expect(claimPage.emptyClaimsText).toBeVisible();
    });
  });
}

test.describe('defineProfile(nativeSelect) on the ARIA-standard page', () => {
  test('choose an option in a native <select>', async ({ page }) => {
    const nativeSelectProfile = defineProfile(nativeSelect);
    const claimPage = new ClaimDemoPage(page, nativeSelectProfile, '/standard.html');
    await claimPage.goto();

    await claimPage.form.choose('Contact channel', 'Phone');

    await expect(claimPage.form.field('Contact channel')).toHaveValue('Phone');
  });
});
