import { type APIRequestContext, expect } from '@playwright/test';
import { z } from 'zod';
import { OrderSchema, UserSchema, type Order, type User } from './schemas';
import type { NewUser } from '../data/user.factory';
import type { NewOrder } from '../data/order.factory';

// GET + Zod validation: a wrong shape throws and the test fails.
export async function getParsed<S extends z.ZodType>(
  api: APIRequestContext,
  url: string,
  schema: S,
): Promise<z.infer<S>> {
  const res = await api.get(url);
  expect(res.ok(), `${url} -> ${res.status()}`).toBeTruthy();
  return schema.parse(await res.json());
}

// Used by both API tests (tests/api) and the Given steps of UI tests.
// The endpoints below are EXAMPLES: replace them with the app's real endpoints.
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
