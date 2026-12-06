export interface NewOrder {
  productId: number;
  qty: number;
}

export function buildOrder(overrides: Partial<NewOrder> = {}): NewOrder {
  return { productId: 1, qty: 1, ...overrides };
}
