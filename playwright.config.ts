import { defineConfig, devices } from '@playwright/test'

const apiPort = Number(process.env.E2E_API_PORT ?? '4100')
const webPort = Number(process.env.E2E_WEB_PORT ?? '3100')
const apiBaseUrl = `http://127.0.0.1:${apiPort}`
const webBaseUrl = `http://127.0.0.1:${webPort}`
const databaseUrl = process.env.TEST_DATABASE_URL ?? process.env.DATABASE_URL

if (!databaseUrl) {
  throw new Error('TEST_DATABASE_URL or DATABASE_URL is required to run E2E tests.')
}

const betterAuthSecret =
  process.env.BETTER_AUTH_SECRET ?? 'bizzat-e2e-auth-secret-00000000000001'

export default defineConfig({
  testDir: './e2e',
  fullyParallel: false,
  workers: 1,
  retries: process.env.CI ? 1 : 0,
  timeout: 60_000,
  expect: {
    timeout: 15_000,
  },
  reporter: process.env.CI ? [['list'], ['html', { open: 'never' }]] : 'list',
  globalSetup: './e2e/global-setup.ts',
  use: {
    baseURL: webBaseUrl,
    headless: true,
    locale: 'tr-TR',
    trace: 'on-first-retry',
    video: 'off',
    screenshot: 'only-on-failure',
  },
  projects: [
    {
      name: 'chromium',
      use: { ...devices['Desktop Chrome'] },
    },
  ],
  webServer: [
    {
      command: 'node apps/api/dist/server.js',
      url: `${apiBaseUrl}/api/v1/ready`,
      reuseExistingServer: false,
      timeout: 30_000,
      env: {
        ...process.env,
        NODE_ENV: 'test',
        API_HOST: '127.0.0.1',
        API_PORT: String(apiPort),
        DATABASE_URL: databaseUrl,
        BETTER_AUTH_URL: webBaseUrl,
        BETTER_AUTH_SECRET: betterAuthSecret,
        EIDS_PROVIDER: 'mock',
        BIZZAT_MEDIA_ROOT: '/tmp/bizzat-e2e-media',
        TRUST_PROXY: 'loopback,uniquelocal',
      },
    },
    {
      command: `pnpm --filter @bizzat/web exec next dev --hostname 127.0.0.1 --port ${webPort}`,
      url: webBaseUrl,
      reuseExistingServer: false,
      timeout: 60_000,
      env: {
        ...process.env,
        API_PROXY_TARGET: apiBaseUrl,
        NEXT_TELEMETRY_DISABLED: '1',
      },
    },
  ],
})
