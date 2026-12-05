import { test as setup, expect } from '@playwright/test';
import { env } from '../config';

const ROLES = ['admin', 'user'] as const;

for (const role of ROLES) {
  setup(`login ${role}`, async ({ request }) => {
    // Cách 1: login qua API (nhanh nhất, dùng khi session nằm trong cookie)
    const res = await request.post('/api/auth/login', { data: env.accounts[role] });
    expect(res.ok()).toBeTruthy();
    await request.storageState({ path: `.auth/${role}.json` }); // lưu cookie
  });
}
