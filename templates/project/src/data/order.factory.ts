// Test data factories: a valid object by default, override only what the test is about.
export interface NewOrder {
  productId: number;
  quantity: number;
}

export function buildOrder(overrides: Partial<NewOrder> = {}): NewOrder {
  return { productId: 1, quantity: 1, ...overrides };
}
