import { existsSync } from 'node:fs';
import { defaultProfile, type UiProfile } from '../profile/ui-profile';

export interface Credentials {
  username: string;
  password: string;
}

/** Logs in through the login page. */
export interface UiLoginConfig {
  type: 'ui';
  /** Path of the login page, relative to baseURL */
  path: string;
  userLabel: string;
  passwordLabel: string;
  submitButton: string;
}

/** Logs in through an endpoint. The session must come back as a cookie. */
export interface ApiLoginConfig {
  type: 'api';
  /** Login endpoint, relative to baseURL */
  endpoint: string;
  /** Builds the request body. Default: `{ username, password }` */
  buildBody?: (credentials: Credentials) => unknown;
}

/** How the auth setup logs a role in. */
export type LoginConfig = UiLoginConfig | ApiLoginConfig;

export interface ProjectInput<Role extends string> {
  name: string;
  /** Base URL per environment. The first one is used when ENV is not set. */
  envs: Record<string, string>;
  roles: readonly Role[];
  /** Role used by tests that have no role tag. Without it, untagged tests run logged out. */
  defaultRole?: Role;
  login: LoginConfig;
  testIdAttribute?: string;
  ui?: UiProfile;
  /** Env file loaded when it exists. Default: `.env` */
  envFile?: string;
}

export interface ProjectDefinition<Role extends string = string> {
  name: string;
  roles: readonly Role[];
  defaultRole: Role | undefined;
  login: LoginConfig;
  testIdAttribute: string;
  ui: UiProfile;
  envName: string;
  baseURL: string;
  authFile(role: Role): string;
  hasCredentials(role: Role): boolean;
  /** Read lazily: only the auth setup calls it, so a role without credentials does not break other tests. */
  credentials(role: Role): Credentials;
}

function credentialEnvNames(role: string): { usernameVariable: string; passwordVariable: string } {
  const prefix = role.toUpperCase();
  return { usernameVariable: `${prefix}_USERNAME`, passwordVariable: `${prefix}_PASSWORD` };
}

function readCredentialsFromEnv(role: string): Partial<Credentials> {
  const { usernameVariable, passwordVariable } = credentialEnvNames(role);
  return {
    username: process.env[usernameVariable],
    password: process.env[passwordVariable],
  };
}

/**
 * Declares a project: roles, environments, how to log in, and its UI profile.
 * Credentials come from `<ROLE>_USERNAME` / `<ROLE>_PASSWORD` environment variables.
 *
 * The core is the config layer, so it is allowed to read `process.env` here.
 */
export function defineProject<const Role extends string>(input: ProjectInput<Role>): ProjectDefinition<Role> {
  const envFile = input.envFile ?? '.env';
  if (existsSync(envFile)) {
    process.loadEnvFile(envFile);
  }

  const envName = process.env.ENV ?? Object.keys(input.envs)[0];
  if (envName === undefined) {
    throw new Error(`Project ${input.name} declares no envs`);
  }
  const baseURL = process.env.BASE_URL ?? input.envs[envName];
  if (baseURL === undefined) {
    throw new Error(`ENV=${envName} is not in the envs of project ${input.name}`);
  }

  return {
    name: input.name,
    roles: input.roles,
    defaultRole: input.defaultRole,
    login: input.login,
    testIdAttribute: input.testIdAttribute ?? 'data-testid',
    ui: input.ui ?? defaultProfile,
    envName,
    baseURL,

    authFile: (role) => `.auth/${role}.json`,

    hasCredentials(role) {
      const { username, password } = readCredentialsFromEnv(role);
      return Boolean(username && password);
    },

    credentials(role) {
      const { username, password } = readCredentialsFromEnv(role);
      if (!username || !password) {
        const { usernameVariable, passwordVariable } = credentialEnvNames(role);
        throw new Error(`Missing ${usernameVariable} / ${passwordVariable} in the environment or env file`);
      }
      return { username, password };
    },
  };
}
