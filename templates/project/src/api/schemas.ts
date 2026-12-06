import { z } from 'zod';

// Schema là nguồn duy nhất: vừa validate response, vừa sinh type.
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
