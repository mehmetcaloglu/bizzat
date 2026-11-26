export type TrustProxyConfig = boolean | string

export interface AppConfig {
  nodeEnv: 'development' | 'test' | 'production'
  host: string
  port: number
  databaseUrl: string
  betterAuthUrl: string
  betterAuthSecret: string
  trustProxy: TrustProxyConfig
}

export function parseTrustProxy(raw: string | undefined): TrustProxyConfig {
  const trimmed = raw?.trim()
  if (!trimmed) return false

  const lowered = trimmed.toLowerCase()
  if (lowered === 'false') return false
  if (lowered === 'true') return true

  if (/^-?\d+$/.test(trimmed)) {
    throw new Error(
      'TRUST_PROXY does not accept numeric hop counts in Fastify 5; use false, true, or proxy ranges (e.g. loopback,uniquelocal)',
    )
  }

  return trimmed
}

export function loadConfig(env: NodeJS.ProcessEnv = process.env): AppConfig {
  const nodeEnv = env.NODE_ENV ?? 'development'
  if (!['development', 'test', 'production'].includes(nodeEnv)) {
    throw new Error(`Unsupported NODE_ENV: ${nodeEnv}`)
  }

  const databaseUrl = env.DATABASE_URL
  if (!databaseUrl) throw new Error('DATABASE_URL is required')

  const betterAuthUrl = env.BETTER_AUTH_URL
  if (!betterAuthUrl) throw new Error('BETTER_AUTH_URL is required')

  const betterAuthSecret = env.BETTER_AUTH_SECRET
  if (!betterAuthSecret || betterAuthSecret.length < 32) {
    throw new Error('BETTER_AUTH_SECRET must be at least 32 characters')
  }

  const port = Number(env.API_PORT ?? '4000')
  if (!Number.isInteger(port) || port <= 0 || port > 65535) {
    throw new Error('API_PORT must be a valid TCP port')
  }

  return {
    nodeEnv: nodeEnv as AppConfig['nodeEnv'],
    host: env.API_HOST ?? '0.0.0.0',
    port,
    databaseUrl,
    betterAuthUrl,
    betterAuthSecret,
    trustProxy: parseTrustProxy(env.TRUST_PROXY),
  }
}
