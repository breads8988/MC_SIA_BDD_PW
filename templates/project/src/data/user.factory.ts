import { randomUUID } from 'node:crypto';
import type { User } from '../api/schemas';

// Body gửi lên API khi tạo user (khác User mà API trả về).
export type NewUser = Omit<User, 'id' | 'createdAt' | 'phone'> & { password: string };
export type Credentials = { email: string; password: string };

// Factory: có default, test chỉ override phần quan tâm. Email unique nhờ UUID.
export function buildUser(overrides: Partial<NewUser> = {}): NewUser {
  return {
    email: `user_${randomUUID()}@example.com`,
    password: 'Passw0rd!',
    role: 'user',
    ...overrides,
  };
}
