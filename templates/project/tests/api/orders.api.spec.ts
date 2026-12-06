import { test, expect } from '@playwright/test';
import { ApiClient } from '../../src/api/client';
import { buildOrder } from '../../src/data/order.factory';

// API layer: covers most of the business logic. No browser (only the `request` fixture).
// Endpoints and values are EXAMPLES: replace them with the app's real API.
test.describe('Orders API', () => {
  test('a new order has status "pending"', { tag: '@smoke' }, async ({ request }) => {
    const api = new ApiClient(request);
    const order = await api.createOrder(buildOrder({ qty: 2 })); // the response is already validated by Zod
    expect(order.status).toBe('pending');
  });

  // Data-driven: many validation cases at the API layer instead of many UI tests.
  for (const qty of [0, -1]) {
    test(`rejects an invalid quantity: ${qty}`, async ({ request }) => {
      const res = await request.post('/api/orders', { data: buildOrder({ qty }) });
      expect(res.status()).toBe(400);
    });
  }
});
