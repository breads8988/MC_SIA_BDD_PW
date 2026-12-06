import { defineProject } from '@breads8988/pw-core';
import { uiProfile } from './src/ui-profile';

// Everything the core needs to know about this project.
// ENV picks the environment (default: the first one); BASE_URL overrides its URL.
// Each role logs in with <ROLE>_USERNAME / <ROLE>_PASSWORD from .env.
export default defineProject({
  name: 'My project',
  envs: {
    dev: 'https://dev.example.com',
    staging: 'https://staging.example.com',
  },
  roles: ['admin', 'user'],
  login: {
    type: 'ui',
    path: '/login',
    userLabel: 'Email',
    passwordLabel: 'Password',
    submitButton: 'Sign in',
  },
  ui: uiProfile,
});
