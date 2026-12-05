import { type APIRequestContext, expect } from '@playwright/test';
import { z } from 'zod';
import { OrderSchema, UserSchema, type Order, type User } from './schemas';
import type { NewUser } from '../data/user.factory';
import type { NewOrder } from '../data/order.factory';

// GET + validate bằng Zod: sai cấu trúc -> throw, test fail.
export async function getParsed<S extends z.ZodType>(
  api: APIRequestContext,
  url: string,
  schema: S,
): Promise<z.infer<S>> {
  const res = await api.get(url);
  expect(res.ok(), `${url} -> ${res.status()}`).toBeTruthy();
  return schema.parse(await res.json());
}

// Dùng cho cả test API (tests/api) lẫn bước Given của test UI.
// Endpoint dưới đây là VÍ DỤ: thay bằng endpoint thật của app.
export class ApiClient {
  constructor(private readonly request: APIRequestContext) {}

  async post<T, B>(url: string, body: B, schema: z.ZodType<T>): Promise<T> {
    const res = await this.request.post(url, { data: body });
    expect(res.ok(), `${url} -> ${res.status()}`).toBeTruthy();
    return schema.parse(await res.json());
  }

  createUser(user: NewUser): Promise<User> {
    return this.post('/api/users', user, UserSchema);
  }

  createOrder(order: NewOrder): Promise<Order> {
    return this.post('/api/orders', order, OrderSchema);
  }

  getOrder(id: string): Promise<Order> {
    return getParsed(this.request, `/api/orders/${id}`, OrderSchema);
  }
}
