import { test, expect } from '../../src/fixtures';
import { buildOrder } from '../../src/data/order.factory';

// API layer: covers most of the business logic, no browser.
// Same fixtures and role tags as the BDD scenarios. Endpoints and values are EXAMPLES.
test.describe('Orders API', () => {
  test('a new order is pending', { tag: ['@admin', '@smoke'] }, async ({ createOrder }) => {
    const order = await createOrder(buildOrder({ quantity: 2 }));
    expect(order.status).toBe('pending');
  });

  // Data-driven: many validation cases at the API layer instead of many UI tests.
  for (const quantity of [0, -1]) {
    test(`rejects an invalid quantity: ${String(quantity)}`, { tag: '@admin' }, async ({ ordersApi }) => {
      await expect(ordersApi.createOrder(buildOrder({ quantity }))).rejects.toMatchObject({ status: 400 });
    });
  }
});
