import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    environment: 'node',
    globals: true,
    testTimeout: 20_000,
    hookTimeout: 20_000,
    env: {
      NODE_ENV: 'test',
      AUTH_SECRET: 'test-secret-for-vitest-nimonton-studio-0123456789abcdef',
      STORAGE_PROVIDER: 'local',
      FRONTEND_URL: 'http://localhost:3000',
    },
  },
});
