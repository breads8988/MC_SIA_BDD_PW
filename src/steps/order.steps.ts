import { Given, When, Then } from './bdd';
import { expect } from '../fixtures';
import { buildOrder } from '../data/order.factory';

// Step mỏng: chỉ gọi fixture (page object / api), không chứa locator hay logic.

Given('có một đơn hàng mới', async ({ api, ctx }) => {
  ctx.orderId = (await api.createOrder(buildOrder())).id; // tạo data qua API, không qua UI
});

When('admin mở trang chi tiết đơn hàng', async ({ orderDetailPage, ctx }) => {
  if (!ctx.orderId) throw new Error('Thiếu step tạo đơn hàng');
  await orderDetailPage.open(ctx.orderId);
});

When('admin hủy đơn hàng', async ({ orderDetailPage }) => {
  await orderDetailPage.cancelOrder();
});

Then('đơn hàng ở trạng thái {string}', async ({ api, ctx }, status: string) => {
  if (!ctx.orderId) throw new Error('Thiếu step tạo đơn hàng');
  const order = await api.getOrder(ctx.orderId);
  expect(order.status).toBe(status);
});
