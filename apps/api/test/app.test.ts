import { afterEach, describe, expect, it } from 'vitest'
import type { FastifyInstance } from 'fastify'
import { buildApp } from '../src/app.js'
import { loadConfig, parseTrustProxy } from '../src/config/env.js'
import { hashContactActorIp } from '../src/modules/listings/contact-reveal-guard.js'
import { escapeLikePattern } from '../src/modules/listings/listing.repository.js'
import { hashReporterIp } from '../src/modules/moderation/report-abuse.js'

let app: FastifyInstance | undefined

afterEach(async () => {
  if (app) await app.close()
  app = undefined
})

describe('system endpoints', () => {
  it('keeps liveness independent from readiness dependencies', async () => {
    app = buildApp({
      logger: false,
      readinessCheck: async () => {
        throw new Error('health must not call readiness')
      },
    })

    const response = await app.inject({ method: 'GET', url: '/api/v1/health' })

    expect(response.statusCode).toBe(200)
    expect(response.json()).toEqual({ status: 'ok' })
  })

  it('returns ready when dependency check succeeds', async () => {
    app = buildApp({ logger: false, readinessCheck: async () => undefined })

    const response = await app.inject({ method: 'GET', url: '/api/v1/ready' })

    expect(response.statusCode).toBe(200)
    expect(response.json()).toEqual({ status: 'ready', database: 'ok' })
  })

  it('returns standard 503 when readiness dependency fails', async () => {
    app = buildApp({
      logger: false,
      readinessCheck: async () => {
        throw new Error('database offline')
      },
    })

    const response = await app.inject({ method: 'GET', url: '/api/v1/ready' })
    const body = response.json()

    expect(response.statusCode).toBe(503)
    expect(body.error.code).toBe('DEPENDENCY_UNAVAILABLE')
    expect(body.error.requestId).toEqual(expect.any(String))
  })

  it('returns the common shape for unknown routes', async () => {
    app = buildApp({ logger: false, readinessCheck: async () => undefined })

    const response = await app.inject({ method: 'GET', url: '/api/v1/not-real' })
    const body = response.json()

    expect(response.statusCode).toBe(404)
    expect(body.error.code).toBe('ROUTE_NOT_FOUND')
    expect(body.error.requestId).toEqual(expect.any(String))
  })
})

describe('trustProxy configuration', () => {
  it('parses boolean and proxy address/range strings safely and rejects numeric hop counts', () => {
    expect(parseTrustProxy(undefined)).toBe(false)
    expect(parseTrustProxy('')).toBe(false)
    expect(parseTrustProxy('false')).toBe(false)
    expect(parseTrustProxy('true')).toBe(true)
    expect(parseTrustProxy('loopback,uniquelocal')).toBe('loopback,uniquelocal')
    expect(parseTrustProxy('127.0.0.1')).toBe('127.0.0.1')
    expect(() => parseTrustProxy('1')).toThrow(/numeric hop counts/)
    expect(() => parseTrustProxy('-1')).toThrow(/numeric hop counts/)
  })

  it('defaults TRUST_PROXY to false in loadConfig and passes parsed values through', () => {
    const baseEnv = {
      NODE_ENV: 'test',
      DATABASE_URL: 'postgresql://bizzat:test@127.0.0.1:5432/bizzat_test',
      BETTER_AUTH_URL: 'http://localhost:3000',
      BETTER_AUTH_SECRET: 'bizzat-test-auth-secret-00000000000001',
    }

    expect(loadConfig(baseEnv).trustProxy).toBe(false)
    expect(loadConfig({ ...baseEnv, TRUST_PROXY: 'loopback,uniquelocal' }).trustProxy).toBe('loopback,uniquelocal')
    expect(loadConfig({ ...baseEnv, TRUST_PROXY: 'true' }).trustProxy).toBe(true)
  })

  it('ignores x-forwarded-for by default and honors it for trusted proxy ranges', async () => {
    let observedIp = ''

    app = buildApp({ logger: false, readinessCheck: async () => undefined })
    app.get('/__test-ip', async (request) => {
      observedIp = request.ip
      return { ip: request.ip }
    })

    await app.inject({
      method: 'GET',
      url: '/__test-ip',
      headers: { 'x-forwarded-for': '203.0.113.42' },
    })
    expect(observedIp).toBe('127.0.0.1')
    await app.close()

    app = buildApp({
      logger: false,
      trustProxy: 'loopback,uniquelocal',
      readinessCheck: async () => undefined,
    })
    app.get('/__test-ip', async (request) => {
      observedIp = request.ip
      return { ip: request.ip }
    })

    await app.inject({
      method: 'GET',
      url: '/__test-ip',
      remoteAddress: '10.0.0.5',
      headers: { 'x-forwarded-for': '198.51.100.7, 203.0.113.42' },
    })
    expect(observedIp).toBe('203.0.113.42')
  })
})

describe('search and contact abuse helpers', () => {
  it('escapes LIKE wildcard and escape characters in keyword search input', () => {
    expect(escapeLikePattern('100% temiz_arac\\satilik')).toBe('100\\% temiz\\_arac\\\\satilik')
    expect(escapeLikePattern('Renault Clio 2024')).toBe('Renault Clio 2024')
  })

  it('hashes contact reveal IPs with domain separation from report IP hashes', () => {
    const env = { BETTER_AUTH_SECRET: 'bizzat-test-auth-secret-00000000000001' }
    const contactHash = hashContactActorIp('203.0.113.10', env)
    const reportHash = hashReporterIp('203.0.113.10', env)

    expect(contactHash).toMatch(/^[0-9a-f]{64}$/)
    expect(contactHash).not.toBe(reportHash)
    expect(
      hashContactActorIp('203.0.113.10', {
        ...env,
        CONTACT_RATE_LIMIT_SECRET: 'dedicated-contact-secret-000000000001',
      }),
    ).not.toBe(contactHash)
  })
})
