import { z } from 'zod';
import { ApiClient } from '@breads8988/pw-core';
import { OrderSchema } from './schemas';
import type { NewOrder } from '../data/order.factory';

// One method per endpoint. Every response is parsed with its schema.
// The endpoints below are EXAMPLES: replace them with the app's real API.
export class OrdersApi extends ApiClient {
  createOrder(newOrder: NewOrder) {
    return this.post('/api/orders', newOrder, OrderSchema);
  }

  getOrder(orderId: string) {
    return this.get(`/api/orders/${orderId}`, OrderSchema);
  }

  deleteOrder(orderId: string) {
    return this.delete(`/api/orders/${orderId}`, z.undefined());
  }
}
