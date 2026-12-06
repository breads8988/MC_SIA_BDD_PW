import { z } from 'zod';

export const SessionUserSchema = z.object({
  username: z.string(),
  role: z.enum(['admin', 'staff']),
});
export type SessionUser = z.infer<typeof SessionUserSchema>;

export const ClaimSchema = z.object({
  id: z.string(),
  requester: z.string(),
  status: z.literal('open'),
  createdBy: z.string(),
});
export type Claim = z.infer<typeof ClaimSchema>;

export interface NewClaim {
  requester: string;
}

export const FlakyResultSchema = z.object({ attempts: z.number() });
