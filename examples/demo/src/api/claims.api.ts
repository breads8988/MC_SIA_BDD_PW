import { z } from 'zod';
import { ApiClient } from '@breads8988/pw-core';
import { ClaimSchema, FlakyResultSchema, SessionUserSchema, type NewClaim } from './schemas';

/** One method per endpoint of the demo server. */
export class ClaimsApi extends ApiClient {
  me() {
    return this.get('/api/me', SessionUserSchema);
  }

  createClaim(newClaim: NewClaim) {
    return this.post('/api/claims', newClaim, ClaimSchema);
  }

  getClaim(claimId: string) {
    return this.get(`/api/claims/${claimId}`, ClaimSchema);
  }

  deleteClaim(claimId: string) {
    return this.delete(`/api/claims/${claimId}`, z.undefined());
  }

  /** Fails with 503 twice per key, then succeeds: exercises the GET retry */
  flaky(key: string) {
    return this.get(`/api/flaky/${key}`, FlakyResultSchema);
  }
}
