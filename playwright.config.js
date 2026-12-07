import { defineConfig, devices } from '@playwright/test';

export default defineConfig({
  testDir: './tests',
  use: {
    baseURL: 'http://127.0.0.1:4318',
    channel: 'chrome',
    trace: 'retain-on-failure',
  },
  projects: [{ name: 'Chrome', use: { ...devices['Desktop Chrome'] } }],
  webServer: {
    command: 'npm run dev -- --port 4318 --mode e2e',
    url: 'http://127.0.0.1:4318',
    env: { VITE_SUPABASE_URL: '', VITE_SUPABASE_PUBLISHABLE_KEY: '' },
  },
});
