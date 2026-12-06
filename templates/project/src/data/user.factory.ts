import { randomUUID } from 'node:crypto';
import type { User } from '../api/schemas';

// Body sent to the API when creating a user (differs from the User the API returns).
export type NewUser = Omit<User, 'id' | 'createdAt' | 'phone'> & { password: string };
export type Credentials = { email: string; password: string };

// Factory: has defaults, tests override only what they care about. Emails are unique thanks to UUID.
export function buildUser(overrides: Partial<NewUser> = {}): NewUser {
  return {
    email: `user_${randomUUID()}@example.com`,
    password: 'Passw0rd!',
    role: 'user',
    ...overrides,
  };
}
