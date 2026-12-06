import { z } from 'zod';

// The schema is the single source of truth: it validates responses and produces the types.
// The fields below are EXAMPLES: replace them with the app's real API.
export const OrderSchema = z.object({
  id: z.string(),
  productId: z.number(),
  quantity: z.number(),
  status: z.enum(['pending', 'cancelled', 'shipped']),
});
export type Order = z.infer<typeof OrderSchema>;
