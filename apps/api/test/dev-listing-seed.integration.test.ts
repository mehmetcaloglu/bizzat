import { readFile } from 'node:fs/promises'
import { afterAll, beforeAll, describe, expect, it } from 'vitest'
import type { FastifyInstance } from 'fastify'
import { sql, type Kysely } from 'kysely'
import { createAuth, createAuthPool } from '../src/auth/auth.js'
import { buildApp } from '../src/app.js'
import { checkDatabase } from '../src/db/check.js'
import { migrateAuth } from '../src/auth/auth-migrator.js'
import { createDatabase, type Database } from '../src/db/client.js'
import { migrateBootstrap, migrateDomain } from '../src/db/migrator.js'
import {
  DEVELOPMENT_APARTMENT_LISTING_FIXTURES,
  seedDevelopmentApartmentListings,
  type DevelopmentApartmentListingFixture,
} from '../src/modules/listings/dev-apartment-seed.js'
import {
  DEVELOPMENT_CAR_LISTING_FIXTURES,
  seedDevelopmentCarListings,
  type DevelopmentCarListingFixture,
} from '../src/modules/listings/dev-listing-seed.js'
import type { NormalizedLocationSnapshot } from '../src/reference/import/location-import.types.js'
import { importLocationSnapshot } from '../src/reference/import/location-importer.js'

const databaseUrl = process.env.TEST_DATABASE_URL
if (!databaseUrl) throw new Error('TEST_DATABASE_URL is required')
const secret = process.env.BETTER_AUTH_SECRET ?? 'bizzat-test-auth-secret-00000000000001'
const baseUrl = process.env.BETTER_AUTH_URL ?? 'http://localhost:3000'

const listingId = '0199f000-0000-7000-8000-000000000091'
const productionGuardListingId = '0199f000-0000-7000-8000-000000000092'
const paginationListingIds = [
  '0199f000-0000-7000-8000-000000000093',
  '0199f000-0000-7000-8000-000000000094',
  '0199f000-0000-7000-8000-000000000095',
] as const
const apartmentListingId = '0199f000-0000-7000-8000-000000000096'
const apartmentProductionGuardListingId = '0199f000-0000-7000-8000-000000000097'
let db: Kysely<Database>
let app: FastifyInstance
const authPool = createAuthPool(databaseUrl)
const auth = createAuth({ databaseUrl, baseUrl, secret }, authPool)
const userId = crypto.randomUUID()
let modelId: string

const fixture: DevelopmentCarListingFixture = {
  id: listingId,
  vehicleCatalogKey: 'seed-test:car:model',
  location: {
    providerCode: 'listing-seed-test',
    provinceSourceKey: '34',
    districtSourceKey: '34-test',
    neighborhoodSourceKey: '34-test-center',
  },
  modelYear: 2024,
  mileageKm: 21500,
  priceAmount: 1234000,
  description: 'Tamamen geliştirme testi için oluşturulmuş deterministik örnek otomobil ilanı.',
}

const apartmentFixture: DevelopmentApartmentListingFixture = {
  id: apartmentListingId,
  transactionType: 'rent',
  location: fixture.location,
  title: 'Test kiralık daire ilanı',
  description: 'Tamamen geliştirme testi için oluşturulmuş deterministik örnek kiralık daire ilanı.',
  priceAmount: 25000,
  roomCount: '2+1',
  grossM2: 90,
  netM2: 80,
  buildingAge: 5,
  floor: 3,
  totalFloors: 6,
  heating: 'combi',
  bathroomCount: 1,
  kitchen: 'closed',
  balcony: true,
  elevator: true,
  parking: 'open',
  furnished: false,
  occupancy: 'empty',
  inSite: true,
  deedStatus: 'condominium',
  depositAmount: 30000,
  contactPhoneE164: '+905550000096',
  showPhone: true,
  publishedDaysAgo: 0,
}

beforeAll(async () => {
  db = createDatabase(databaseUrl)
  await migrateBootstrap(db)
  await migrateAuth(auth)
  await migrateDomain(db)
  app = buildApp({
    logger: false,
    readinessCheck: () => checkDatabase(db),
    auth,
    authBaseUrl: baseUrl,
    db,
  })

  await sql`
    insert into auth."user" (id, name, email, "emailVerified", "createdAt", "updatedAt")
    values (${userId}::uuid, 'Seed Test User', ${`seed-${userId}@example.com`}, false, now(), now())
  `.execute(db)

  const brand = await db.insertInto('vehicle_brands')
    .values({ catalog_key: 'seed-test', name: 'Seed Test', active: true })
    .onConflict((conflict) => conflict.column('catalog_key').doUpdateSet({ active: true }))
    .returning('id')
    .executeTakeFirstOrThrow()
  const series = await db.insertInto('vehicle_series')
    .values({ brand_id: brand.id, catalog_key: 'seed-test:car', name: 'Seed Car', active: true })
    .onConflict((conflict) => conflict.column('catalog_key').doUpdateSet({ active: true }))
    .returning('id')
    .executeTakeFirstOrThrow()
  const model = await db.insertInto('vehicle_models')
    .values({
      series_id: series.id,
      catalog_key: fixture.vehicleCatalogKey,
      name: 'Seed Model',
      active: true,
      selection_path: JSON.stringify([{ key: fixture.vehicleCatalogKey, name: 'Seed Model' }]),
    })
    .onConflict((conflict) => conflict.column('catalog_key').doUpdateSet({ active: true }))
    .returning('id')
    .executeTakeFirstOrThrow()
  modelId = model.id

  const snapshot: NormalizedLocationSnapshot = {
    provider: { code: fixture.location.providerCode, sourceName: 'Seed Test', version: '1' },
    provinces: [{ sourceKey: '34', code: '34', name: 'İstanbul' }],
    districts: [{ sourceKey: '34-test', provinceSourceKey: '34', name: 'Test İlçesi' }],
    neighborhoods: [{
      sourceKey: '34-test-center',
      districtSourceKey: '34-test',
      name: 'Test Mahallesi',
      kind: 'mahalle',
    }],
  }
  await importLocationSnapshot(db, snapshot)
})

afterAll(async () => {
  await app.close()
  const cleanupListingIds = [
    listingId,
    productionGuardListingId,
    ...paginationListingIds,
    apartmentListingId,
    apartmentProductionGuardListingId,
  ]
  await db.deleteFrom('car_details').where('listing_id', 'in', cleanupListingIds).execute()
  await db.deleteFrom('apartment_details')
    .where('listing_id', 'in', [apartmentListingId, apartmentProductionGuardListingId])
    .execute()
  await db.deleteFrom('listings').where('id', 'in', cleanupListingIds).execute()
  await sql`delete from auth."user" where id = ${userId}::uuid`.execute(db)
  await db.deleteFrom('vehicle_models').where('catalog_key', '=', fixture.vehicleCatalogKey).execute()
  await db.deleteFrom('vehicle_series').where('catalog_key', '=', 'seed-test:car').execute()
  await db.deleteFrom('vehicle_brands').where('catalog_key', '=', 'seed-test').execute()
  await db.destroy()
  await authPool.end()
})

describe('development car listing seed', () => {
  it('keeps every default fixture resolvable by the committed small development fixtures', async () => {
    const vehicleCatalog = JSON.parse(await readFile(
      new URL('../../../data/reference/vehicles/fixture.catalog.json', import.meta.url),
      'utf8',
    )) as { models: Array<{ key: string }> }
    const locationCatalog = JSON.parse(await readFile(
      new URL('../../../data/reference/locations/fixture.locations.json', import.meta.url),
      'utf8',
    )) as {
      provider: { code: string }
      provinces: Array<{ sourceKey: string }>
      districts: Array<{ sourceKey: string; provinceSourceKey: string }>
      neighborhoods: Array<{ sourceKey: string; districtSourceKey: string }>
    }

    const modelKeys = new Set(vehicleCatalog.models.map((model) => model.key))

    for (const defaultFixture of DEVELOPMENT_CAR_LISTING_FIXTURES) {
      expect(modelKeys.has(defaultFixture.vehicleCatalogKey)).toBe(true)
      expect(locationCatalog.provider.code).toBe(defaultFixture.location.providerCode)
      expect(locationCatalog.provinces.some(
        (province) => province.sourceKey === defaultFixture.location.provinceSourceKey,
      )).toBe(true)
      expect(locationCatalog.districts.some(
        (district) => district.sourceKey === defaultFixture.location.districtSourceKey
          && district.provinceSourceKey === defaultFixture.location.provinceSourceKey,
      )).toBe(true)
      expect(locationCatalog.neighborhoods.some(
        (neighborhood) => neighborhood.sourceKey === defaultFixture.location.neighborhoodSourceKey
          && neighborhood.districtSourceKey === defaultFixture.location.districtSourceKey,
      )).toBe(true)
    }
  })

  it('upserts deterministic published fixtures without creating duplicates', async () => {
    const first = await seedDevelopmentCarListings(db, userId, 'test', [fixture])
    const second = await seedDevelopmentCarListings(db, userId, 'test', [fixture])

    expect(first).toEqual({ upserted: 1, listingIds: [listingId] })
    expect(second).toEqual({ upserted: 1, listingIds: [listingId] })

    const rows = await db.selectFrom('listings')
      .innerJoin('car_details', 'car_details.listing_id', 'listings.id')
      .select([
        'listings.id',
        'listings.status',
        'listings.price_amount',
        'listings.currency',
        'car_details.vehicle_model_id',
        'car_details.model_year',
        'car_details.mileage_km',
      ])
      .where('listings.id', '=', listingId)
      .execute()

    expect(rows).toHaveLength(1)
    expect(rows[0]).toMatchObject({
      id: listingId,
      status: 'published',
      price_amount: '1234000.00',
      currency: 'TRY',
      vehicle_model_id: modelId,
      model_year: 2024,
      mileage_km: 21500,
    })

    const publicResponse = await app.inject({
      method: 'GET',
      url: '/api/v1/listings/public/car-sale?limit=10',
      headers: { host: 'localhost:3000' },
    })
    expect(publicResponse.statusCode).toBe(200)
    expect(publicResponse.json().items).toContainEqual(expect.objectContaining({
      id: listingId,
      title: 'Geliştirme otomobil ilanı',
      priceAmount: 1234000,
      modelYear: 2024,
      mileageKm: 21500,
      location: expect.objectContaining({ provinceName: 'İstanbul' }),
      attributes: expect.objectContaining({
        fuelType: 'benzin',
        transmission: 'manuel',
        bodyType: 'sedan',
        color: 'Beyaz',
      }),
    }))
  })

  it('continues the public feed with a stable cursor', async () => {
    const fixtures = paginationListingIds.map((id, index) => ({
      ...fixture,
      id,
      title: `Pagination listing ${index + 1}`,
    }))
    await seedDevelopmentCarListings(db, userId, 'test', fixtures)

    const seen = new Set<string>()
    let cursor: string | null = null

    for (let page = 0; page < 20; page += 1) {
      const query = new URLSearchParams({ limit: '2' })
      if (cursor) query.set('cursor', cursor)
      const response = await app.inject({
        method: 'GET',
        url: `/api/v1/listings/public/car-sale?${query.toString()}`,
        headers: { host: 'localhost:3000' },
      })
      expect(response.statusCode).toBe(200)

      for (const item of response.json().items as Array<{ id: string }>) {
        seen.add(item.id)
      }
      cursor = response.json().nextCursor as string | null
      if (paginationListingIds.every((id) => seen.has(id)) || !cursor) break
    }

    for (const id of paginationListingIds) expect(seen.has(id)).toBe(true)
  })

  it('refuses to run in production', async () => {
    const productionFixture = { ...fixture, id: productionGuardListingId }

    await expect(seedDevelopmentCarListings(db, userId, 'production', [productionFixture]))
      .rejects.toThrow('Development listing seed is disabled in production')

    const row = await db.selectFrom('listings')
      .select('id')
      .where('id', '=', productionGuardListingId)
      .executeTakeFirst()
    expect(row).toBeUndefined()
  })
})

describe('development apartment listing seed', () => {
  it('keeps every default apartment fixture resolvable by the committed location fixture', async () => {
    const locationCatalog = JSON.parse(await readFile(
      new URL('../../../data/reference/locations/fixture.locations.json', import.meta.url),
      'utf8',
    )) as {
      provider: { code: string }
      provinces: Array<{ sourceKey: string }>
      districts: Array<{ sourceKey: string; provinceSourceKey: string }>
      neighborhoods: Array<{ sourceKey: string; districtSourceKey: string }>
    }

    for (const defaultFixture of DEVELOPMENT_APARTMENT_LISTING_FIXTURES) {
      expect(locationCatalog.provider.code).toBe(defaultFixture.location.providerCode)
      expect(locationCatalog.provinces.some(
        (province) => province.sourceKey === defaultFixture.location.provinceSourceKey,
      )).toBe(true)
      expect(locationCatalog.districts.some(
        (district) => district.sourceKey === defaultFixture.location.districtSourceKey
          && district.provinceSourceKey === defaultFixture.location.provinceSourceKey,
      )).toBe(true)
      expect(locationCatalog.neighborhoods.some(
        (neighborhood) => neighborhood.sourceKey === defaultFixture.location.neighborhoodSourceKey
          && neighborhood.districtSourceKey === defaultFixture.location.districtSourceKey,
      )).toBe(true)
    }
  })

  it('upserts published apartment fixtures into the public rent feed', async () => {
    const first = await seedDevelopmentApartmentListings(db, userId, 'test', [apartmentFixture])
    const second = await seedDevelopmentApartmentListings(db, userId, 'test', [apartmentFixture])

    expect(first).toEqual({ upserted: 1, listingIds: [apartmentListingId] })
    expect(second).toEqual({ upserted: 1, listingIds: [apartmentListingId] })

    const rows = await db.selectFrom('listings')
      .innerJoin('listing_types', 'listing_types.id', 'listings.listing_type_id')
      .innerJoin('apartment_details', 'apartment_details.listing_id', 'listings.id')
      .select([
        'listings.id',
        'listings.status',
        'listings.price_amount',
        'listings.currency',
        'listing_types.code as listingTypeCode',
        'apartment_details.transaction_type as transactionType',
        'apartment_details.room_count as roomCount',
        'apartment_details.gross_m2 as grossM2',
        'apartment_details.deposit_amount as depositAmount',
      ])
      .where('listings.id', '=', apartmentListingId)
      .execute()

    expect(rows).toHaveLength(1)
    expect(rows[0]).toMatchObject({
      id: apartmentListingId,
      status: 'published',
      price_amount: '25000.00',
      currency: 'TRY',
      listingTypeCode: 'apartment_rent',
      transactionType: 'rent',
      roomCount: '2+1',
      grossM2: 90,
      depositAmount: '30000.00',
    })

    const publicResponse = await app.inject({
      method: 'GET',
      url: '/api/v1/listings/public/apartment?transactionType=rent&limit=10',
      headers: { host: 'localhost:3000' },
    })
    expect(publicResponse.statusCode).toBe(200)
    expect(publicResponse.json().items).toContainEqual(expect.objectContaining({
      id: apartmentListingId,
      type: 'apartment_rent',
      title: 'Test kiralık daire ilanı',
      priceAmount: 25000,
      roomCount: '2+1',
      grossM2: 90,
      location: expect.objectContaining({
        provinceName: 'İstanbul',
        districtName: 'Test İlçesi',
      }),
      attributes: expect.objectContaining({
        heating: 'combi',
        bathroomCount: 1,
        parking: 'open',
        furnished: false,
        depositAmount: 30000,
      }),
    }))
  })

  it('refuses to run in production', async () => {
    const productionFixture = { ...apartmentFixture, id: apartmentProductionGuardListingId }

    await expect(seedDevelopmentApartmentListings(db, userId, 'production', [productionFixture]))
      .rejects.toThrow('Development listing seed is disabled in production')

    const row = await db.selectFrom('listings')
      .select('id')
      .where('id', '=', apartmentProductionGuardListingId)
      .executeTakeFirst()
    expect(row).toBeUndefined()
  })
})
