import { defineConfig, devices } from '@playwright/test';

/** E2E against the real stack (local PostgreSQL dev DB). Run: bun run e2e -- --trace off */
export default defineConfig({
  testDir: './e2e',
  fullyParallel: false,
  retries: 0,
  reporter: 'list',
  use: { baseURL: 'http://localhost:5173', trace: 'off' },
  projects: [
    { name: 'desktop', use: { ...devices['Desktop Chrome'], viewport: { width: 1440, height: 900 } } },
    { name: 'mobile', use: { ...devices['Pixel 7'] } },
  ],
  webServer: [
    { command: 'bun run --cwd apps/api start', url: 'http://localhost:4000/api/v1/health', reuseExistingServer: true },
    { command: 'bun run --cwd apps/web dev', url: 'http://localhost:5173', reuseExistingServer: true },
  ],
});
