import { Given, When, Then } from './bdd';
import { expect } from '../fixtures';
import { buildOrder } from '../data/order.factory';

// Thin steps: only call fixtures (page objects / api), no locators or logic.

Given('a new order exists', async ({ api, ctx }) => {
  ctx.orderId = (await api.createOrder(buildOrder())).id; // create data through the API, not the UI
});

When('the admin opens the order detail page', async ({ orderDetailPage, ctx }) => {
  if (!ctx.orderId) throw new Error('Missing the step that creates the order');
  await orderDetailPage.open(ctx.orderId);
});

When('the admin cancels the order', async ({ orderDetailPage }) => {
  await orderDetailPage.cancelOrder();
});

Then('the order status is {string}', async ({ api, ctx }, status: string) => {
  if (!ctx.orderId) throw new Error('Missing the step that creates the order');
  const order = await api.getOrder(ctx.orderId);
  expect(order.status).toBe(status);
});
