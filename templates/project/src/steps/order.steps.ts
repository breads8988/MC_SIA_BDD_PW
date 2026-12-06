import { need } from '@breads8988/pw-core';
import { Given, When, Then } from './bdd';
import { expect } from '../fixtures';
import { buildOrder } from '../data/order.factory';

// Thin steps: only call fixtures (pages, API, factories). No locators, no logic.

Given('a new order exists', async ({ createOrder, ctx }) => {
  const order = await createOrder(buildOrder());
  ctx.orderId = order.id;
});

When('the admin cancels the order', async ({ orderDetailPage, ctx }) => {
  await orderDetailPage.open(need(ctx.orderId, 'orderId'));
  await orderDetailPage.cancelOrder();
});

Then('the order status is {string}', async ({ ordersApi, ctx }, status: string) => {
  const order = await ordersApi.getOrder(need(ctx.orderId, 'orderId'));
  expect(order.status).toBe(status);
});
