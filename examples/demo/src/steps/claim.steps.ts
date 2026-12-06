import { need } from '@breads8988/pw-core';
import { Given, Then } from './bdd';
import { expect } from '../fixtures';

Given('a claim for {string} exists', async ({ createClaim, ctx }, requester: string) => {
  const claim = await createClaim({ requester });
  ctx.claimId = claim.id;
});

Then('the claim for {string} can be read back', async ({ claimsApi, ctx }, requester: string) => {
  const claim = await claimsApi.getClaim(need(ctx.claimId, 'claimId'));
  expect(claim.requester).toBe(requester);
});
