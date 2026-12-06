import { createTest, withCleanup } from '@breads8988/pw-core';
import project from '../../project.config';
import { AccountPage } from '../pages/account.page';
import { ClaimsApi } from '../api/claims.api';
import type { Claim, NewClaim } from '../api/schemas';

/** State shared between the steps of one scenario */
export interface DemoContext {
  claimId: string;
}

interface DemoFixtures {
  accountPage: AccountPage;
  claimsApi: ClaimsApi;
  /** Creates a claim through the API; every claim created is deleted after the test */
  createClaim: (newClaim: NewClaim) => Promise<Claim>;
}

export const test = createTest<DemoContext>(project).extend<DemoFixtures>({
  accountPage: async ({ page, ui }, use) => {
    await use(new AccountPage(page, ui));
  },

  claimsApi: async ({ request }, use) => {
    await use(new ClaimsApi(request, { retryDelayMs: 50 }));
  },

  createClaim: async ({ claimsApi }, use) => {
    await withCleanup(
      use,
      (newClaim: NewClaim) => claimsApi.createClaim(newClaim),
      (claim) => claimsApi.deleteClaim(claim.id),
    );
  },
});

export { expect } from '@playwright/test';
