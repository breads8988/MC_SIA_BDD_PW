import { test, expect } from '@playwright/test';
import { ApiClient } from '../../src/api/client';
import { buildOrder } from '../../src/data/order.factory';

// Tầng API: phủ phần lớn logic nghiệp vụ. Không mở browser (chỉ dùng fixture `request`).
// Endpoint và giá trị là VÍ DỤ: thay theo API thật của app.
test.describe('Orders API', () => {
  test('tạo đơn hàng mới có trạng thái "pending"', { tag: '@smoke' }, async ({ request }) => {
    const api = new ApiClient(request);
    const order = await api.createOrder(buildOrder({ qty: 2 })); // response đã được Zod validate
    expect(order.status).toBe('pending');
  });

  // Data-driven: nhiều case validation ở tầng API thay vì nhiều test UI.
  for (const qty of [0, -1]) {
    test(`từ chối số lượng không hợp lệ: ${qty}`, async ({ request }) => {
      const res = await request.post('/api/orders', { data: buildOrder({ qty }) });
      expect(res.status()).toBe(400);
    });
  }
});
