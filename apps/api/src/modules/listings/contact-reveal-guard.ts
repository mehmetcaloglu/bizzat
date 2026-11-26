import { createHmac } from 'node:crypto'
import type { Kysely } from 'kysely'
import { AppError } from '../../common/errors/app-error.js'
import type { Database } from '../../db/client.js'

export const CONTACT_REVEAL_WINDOW_MS = 60 * 60 * 1000
export const GUEST_CONTACT_REVEAL_HOURLY_LIMIT = 15
export const MEMBER_CONTACT_REVEAL_HOURLY_LIMIT = 30

export interface ContactRevealLimits {
  guestHourlyLimit?: number
  memberHourlyLimit?: number
  windowMs?: number
}

export type ContactRevealActor =
  | { kind: 'user'; userId: string }
  | { kind: 'guest'; ipHash: string }

export function hashContactActorIp(
  ip: string,
  env: NodeJS.ProcessEnv = process.env,
): string {
  const secret = env.CONTACT_RATE_LIMIT_SECRET?.trim()
    || env.REPORT_RATE_LIMIT_SECRET?.trim()
    || env.BETTER_AUTH_SECRET
  if (!secret) {
    throw new Error('CONTACT_RATE_LIMIT_SECRET, REPORT_RATE_LIMIT_SECRET, or BETTER_AUTH_SECRET is required.')
  }
  return createHmac('sha256', secret).update(`contact:${ip}`).digest('hex')
}

export class ContactRevealGuard {
  private readonly guestHourlyLimit: number
  private readonly memberHourlyLimit: number
  private readonly windowMs: number

  constructor(
    private readonly db: Kysely<Database>,
    limits: ContactRevealLimits = {},
  ) {
    this.guestHourlyLimit = limits.guestHourlyLimit ?? GUEST_CONTACT_REVEAL_HOURLY_LIMIT
    this.memberHourlyLimit = limits.memberHourlyLimit ?? MEMBER_CONTACT_REVEAL_HOURLY_LIMIT
    this.windowMs = limits.windowMs ?? CONTACT_REVEAL_WINDOW_MS
  }

  /**
   * Checks whether the actor may reveal the contact phone for `listingId`.
   * Returns `alreadyCounted = true` when the same listing was already revealed
   * by the same actor inside the active rate-limit window so page refreshes do
   * not burn extra quota or bloat the event table.
   */
  async assertAllowed(
    listingId: string,
    actor: ContactRevealActor,
  ): Promise<{ alreadyCounted: boolean }> {
    const windowStart = new Date(Date.now() - this.windowMs)
    const limit = actor.kind === 'user' ? this.memberHourlyLimit : this.guestHourlyLimit

    const rows = actor.kind === 'user'
      ? await this.db
          .selectFrom('listing_contact_reveals')
          .select('listing_id')
          .distinct()
          .where('actor_user_id', '=', actor.userId)
          .where('created_at', '>=', windowStart)
          .execute()
      : await this.db
          .selectFrom('listing_contact_reveals')
          .select('listing_id')
          .distinct()
          .where('actor_ip_hash', '=', actor.ipHash)
          .where('created_at', '>=', windowStart)
          .execute()

    if (rows.some((row) => row.listing_id === listingId)) {
      return { alreadyCounted: true }
    }

    if (rows.length >= limit) {
      throw new AppError(
        429,
        'RATE_LIMITED',
        'Kısa sürede çok fazla telefon numarası görüntüledin. Bir süre sonra tekrar dene.',
      )
    }

    return { alreadyCounted: false }
  }

  async recordReveal(
    listingId: string,
    actor: ContactRevealActor,
  ): Promise<void> {
    await this.db
      .insertInto('listing_contact_reveals')
      .values({
        listing_id: listingId,
        actor_user_id: actor.kind === 'user' ? actor.userId : null,
        actor_ip_hash: actor.kind === 'guest' ? actor.ipHash : null,
      })
      .execute()
  }
}
