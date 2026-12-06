// Nơi DUY NHẤT được đọc process.env (ESLint chặn ở chỗ khác).
import { existsSync } from 'node:fs';

if (existsSync('.env')) process.loadEnvFile('.env'); // Node 22+: nạp .env nếu có

type Env = 'dev' | 'staging' | 'prod';

const envs = {
  dev: { baseURL: 'http://localhost:3000' },
  staging: { baseURL: 'https://staging.example.com' },
  prod: { baseURL: 'https://example.com' },
} as const satisfies Record<Env, { baseURL: string }>;

type EnvName = keyof typeof envs;

function requireEnv(name: string, fallback?: string): string {
  const value = process.env[name] ?? fallback;
  if (value === undefined) throw new Error(`Thiếu biến môi trường ${name}`);
  return value;
}

const current = (process.env.ENV ?? 'dev') as EnvName;

export const env = {
  name: current,
  baseURL: process.env.BASE_URL ?? envs[current].baseURL,
  isCI: !!process.env.CI,
  accounts: {
    admin: { email: requireEnv('ADMIN_EMAIL', 'admin@example.com'), password: requireEnv('ADMIN_PASSWORD', 'change-me') },
    user: { email: requireEnv('USER_EMAIL', 'user@example.com'), password: requireEnv('USER_PASSWORD', 'change-me') },
  },
} as const;

export type Role = keyof typeof env.accounts;
