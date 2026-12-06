import { defineProject } from '@breads8988/pw-core';

// The demo project, as a real project would declare it.
// `viewer` has no credentials in .env.demo on purpose: the auth setup skips it,
// and a test tagged @viewer fails with a message that says why.
export default defineProject({
  name: 'Demo',
  envs: { local: 'http://127.0.0.1:4173' },
  envFile: '.env.demo',
  roles: ['admin', 'staff', 'viewer'],
  login: {
    type: 'ui',
    path: '/login',
    userLabel: 'Username',
    passwordLabel: 'Password',
    submitButton: 'Sign in',
  },
});
