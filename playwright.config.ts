import { defineConfig } from '@playwright/test';

export default defineConfig({
  testDir:'tests/e2e',
  testMatch:'**/*.spec.ts',
  reporter:[['list'],['html',{ open:'never' }]],
  forbidOnly:Boolean(process.env.CI),
  timeout:60000,
  use:{
    baseURL:'http://127.0.0.1:4381',
    reducedMotion:'reduce',
    actionTimeout:10000,
    trace:'retain-on-failure',
    screenshot:'only-on-failure',
  },
  webServer:{
    command:'node tests/support/serve.mjs',
    timeout:120000,
    url:'http://127.0.0.1:4381/teste/',
  },
});
