import { sql, type Kysely, type Transaction } from 'kysely'
import type { Database } from '../../db/client.js'

export type SeedDatabase = Kysely<Database> | Transaction<Database>

export interface DevelopmentSeedLocation {
  providerCode: string
  provinceSourceKey: string
  districtSourceKey: string
  neighborhoodSourceKey: string
}

export async function requireSeedOwner(
  db: SeedDatabase,
  ownerUserId: string,
): Promise<void> {
  const result = await sql<{ id: string }>`
    select id from auth."user" where id = ${ownerUserId}::uuid
  `.execute(db)
  if (!result.rows[0]) {
    throw new Error(`Development listing seed owner not found: ${ownerUserId}`)
  }
}

export async function requireListingType(
  db: SeedDatabase,
  code: string,
): Promise<string> {
  const row = await db
    .selectFrom('listing_types')
    .select('id')
    .where('code', '=', code)
    .executeTakeFirst()
  if (!row) throw new Error(`Development listing seed requires listing type ${code}`)
  return row.id
}

export async function requireSeedLocation(
  db: SeedDatabase,
  location: DevelopmentSeedLocation,
  listingId: string,
): Promise<{ province_id: string; district_id: string; neighborhood_id: string }> {
  const result = await sql<{
    province_id: string
    district_id: string
    neighborhood_id: string
  }>`
    select p.id as province_id, d.id as district_id, n.id as neighborhood_id
    from reference_data_providers provider
    join provinces p on p.provider_id = provider.id
    join districts d on d.provider_id = provider.id and d.province_id = p.id
    join neighborhoods n on n.provider_id = provider.id and n.district_id = d.id
    where provider.code = ${location.providerCode}
      and p.source_key = ${location.provinceSourceKey}
      and d.source_key = ${location.districtSourceKey}
      and n.source_key = ${location.neighborhoodSourceKey}
      and p.active = true
      and d.active = true
      and n.active = true
  `.execute(db)

  const row = result.rows[0]
  if (!row) {
    throw new Error(`Development listing seed location not found for listing ${listingId}`)
  }
  return row
}
