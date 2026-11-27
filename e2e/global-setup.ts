import { execFileSync } from 'node:child_process'
import { rmSync } from 'node:fs'

export default async function globalSetup(): Promise<void> {
  const databaseUrl = process.env.TEST_DATABASE_URL ?? process.env.DATABASE_URL
  if (!databaseUrl) {
    throw new Error('TEST_DATABASE_URL or DATABASE_URL is required for E2E setup.')
  }

  rmSync('/tmp/bizzat-e2e-media', { recursive: true, force: true })

  const env: NodeJS.ProcessEnv = {
    ...process.env,
    NODE_ENV: 'test',
    DATABASE_URL: databaseUrl,
    BETTER_AUTH_URL: `http://127.0.0.1:${process.env.E2E_WEB_PORT ?? '3100'}`,
    BETTER_AUTH_SECRET:
      process.env.BETTER_AUTH_SECRET ?? 'bizzat-e2e-auth-secret-00000000000001',
  }

  execFileSync('node', ['apps/api/dist/db/migrate-cli.js'], {
    stdio: 'inherit',
    env,
  })
  execFileSync(
    'node',
    ['apps/api/dist/reference/import/import-cli.js', 'data/reference/locations/fixture.locations.json'],
    { stdio: 'inherit', env },
  )
  execFileSync(
    'node',
    ['apps/api/dist/reference/vehicle/catalog-import-cli.js', 'data/reference/vehicles/fixture.catalog.json'],
    { stdio: 'inherit', env },
  )
}
