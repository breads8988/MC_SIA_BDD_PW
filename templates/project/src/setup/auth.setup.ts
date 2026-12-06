import { test as setup, expect } from '@playwright/test';
import { env } from '../config';

const ROLES = ['admin', 'user'] as const;

for (const role of ROLES) {
  setup(`login ${role}`, async ({ request }) => {
    // Option 1: log in through the API (fastest, works when the session lives in a cookie)
    const res = await request.post('/api/auth/login', { data: env.accounts[role] });
    expect(res.ok()).toBeTruthy();
    await request.storageState({ path: `.auth/${role}.json` }); // save cookies
  });
}
