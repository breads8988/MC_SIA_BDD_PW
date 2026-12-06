import { z } from 'zod';

// The schema is the single source of truth: it validates responses and produces types.
export const UserSchema = z.object({
  id: z.number(),
  email: z.email(),
  role: z.enum(['admin', 'user']),
  createdAt: z.string(),
  phone: z.string().nullable(),
});
export type User = z.infer<typeof UserSchema>;

export const OrderSchema = z.object({
  id: z.string(),
  status: z.string(),
});
export type Order = z.infer<typeof OrderSchema>;
