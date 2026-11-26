import type { Kysely } from 'kysely'
import Fastify, { type FastifyInstance } from 'fastify'
import type { BizzatAuth } from './auth/auth.js'
import { authRoutes } from './auth/auth.routes.js'
import { registerErrorHandling } from './common/errors/error-handler.js'
import type { TrustProxyConfig } from './config/env.js'
import type { Database } from './db/client.js'
import { apartmentRoutes } from './modules/apartments/apartment.routes.js'
import type { ContactRevealLimits } from './modules/listings/contact-reveal-guard.js'
import { listingRoutes } from './modules/listings/listing.routes.js'
import { moderationRoutes } from './modules/moderation/moderation.routes.js'
import { adminRoutes } from './modules/staff/admin.routes.js'
import { staffRoutes } from './modules/staff/staff.routes.js'
import { systemRoutes } from './modules/system/system.routes.js'
import { meRoutes } from './modules/users/me.routes.js'
import {
  createVerificationProvider,
  type VerificationProvider,
} from './modules/verifications/verification.provider.js'
import { locationRoutes } from './reference/location.routes.js'
import { vehicleCatalogRoutes } from './reference/vehicle/vehicle-catalog.routes.js'

export interface BuildAppOptions {
  readinessCheck: () => Promise<void>
  auth?: BizzatAuth
  authBaseUrl?: string
  db?: Kysely<Database>
  verificationProvider?: VerificationProvider
  contactRevealLimits?: ContactRevealLimits
  logger?: boolean
  trustProxy?: TrustProxyConfig
}

export function buildApp(options: BuildAppOptions): FastifyInstance {
  const app = Fastify({
    logger: options.logger ?? true,
    trustProxy: options.trustProxy ?? false,
  })

  registerErrorHandling(app)
  app.register(systemRoutes, {
    prefix: '/api/v1',
    readinessCheck: options.readinessCheck,
  })

  if (options.db) {
    app.register(locationRoutes, {
      prefix: '/api/v1',
      db: options.db,
    })
    app.register(vehicleCatalogRoutes, {
      prefix: '/api/v1',
      db: options.db,
    })
  }

  if (options.auth && options.authBaseUrl && options.db) {
    app.register(authRoutes, {
      auth: options.auth,
      baseUrl: options.authBaseUrl,
    })
    app.register(meRoutes, {
      prefix: '/api/v1',
      auth: options.auth,
      db: options.db,
    })
    app.register(listingRoutes, {
      prefix: '/api/v1',
      auth: options.auth,
      db: options.db,
      verificationProvider: options.verificationProvider ?? createVerificationProvider(),
      ...(options.contactRevealLimits ? { contactRevealLimits: options.contactRevealLimits } : {}),
    })
    app.register(apartmentRoutes, {
      prefix: '/api/v1',
      auth: options.auth,
      db: options.db,
      verificationProvider: options.verificationProvider ?? createVerificationProvider(),
      ...(options.contactRevealLimits ? { contactRevealLimits: options.contactRevealLimits } : {}),
    })
    app.register(moderationRoutes, {
      prefix: '/api/v1',
      auth: options.auth,
      db: options.db,
    })
    app.register(staffRoutes, {
      prefix: '/api/v1',
      auth: options.auth,
      db: options.db,
    })
    app.register(adminRoutes, {
      prefix: '/api/v1',
      auth: options.auth,
      db: options.db,
    })
  }

  return app
}
