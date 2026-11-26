import { sql, type Kysely, type RawBuilder } from 'kysely'
import type { Database } from '../../db/client.js'
import {
  requireListingType,
  requireSeedLocation,
  requireSeedOwner,
  type DevelopmentSeedLocation,
} from './dev-seed-helpers.js'

export type DevelopmentApartmentRoomCount =
  | 'studio' | '1+0' | '1+1' | '1.5+1' | '2+0' | '2+1' | '2.5+1' | '2+2'
  | '3+0' | '3+1' | '3.5+1' | '3+2' | '4+0' | '4+1' | '4.5+1' | '4+2'
  | '5+1' | '5+2' | '6+1' | '7+1' | '8+1' | '9+1' | '10+'

export type DevelopmentApartmentFloorLabel =
  | 'garden' | 'basement' | 'ground' | 'entrance' | 'high_entrance'
  | 'detached' | 'villa' | 'attic'

export interface DevelopmentApartmentListingFixture {
  id: string
  transactionType: 'sale' | 'rent'
  location: DevelopmentSeedLocation
  title: string
  description: string
  priceAmount: number
  roomCount: DevelopmentApartmentRoomCount
  grossM2: number
  netM2?: number | null
  buildingAge?: number | null
  floor?: number | null
  floorLabel?: DevelopmentApartmentFloorLabel | null
  totalFloors?: number | null
  heating: 'none' | 'stove' | 'central' | 'combi' | 'underfloor'
    | 'air_conditioning' | 'heat_pump' | 'solar' | 'fireplace'
  bathroomCount: number
  kitchen: 'open' | 'closed'
  balcony?: boolean
  elevator?: boolean
  parking?: 'none' | 'open' | 'closed' | 'both'
  furnished?: boolean
  occupancy?: 'empty' | 'tenant' | 'owner'
  inSite?: boolean
  deedStatus: 'condominium' | 'easement' | 'shared' | 'detached' | 'land'
    | 'cooperative' | 'usufruct' | 'foreign' | 'unregistered'
  creditEligible?: boolean | null
  swapAvailable?: boolean | null
  depositAmount?: number | null
  contactPhoneE164: string
  showPhone: boolean
  publishedDaysAgo?: number
}

export const DEVELOPMENT_APARTMENT_LISTING_FIXTURES: readonly DevelopmentApartmentListingFixture[] = [
  {
    id: '0199f000-0000-7000-8000-000000000101',
    transactionType: 'sale',
    location: {
      providerCode: 'fixture-tr',
      provinceSourceKey: '34',
      districtSourceKey: '34-gungoren',
      neighborhoodSourceKey: '34-gungoren-haznedar',
    },
    title: 'Güngören Haznedar’da site içinde 3+1 satılık daire',
    description: 'Geliştirme ortamı için oluşturulmuş örnek daire ilanı. Site içinde, geniş kullanım alanlı ve ulaşımı kolay bir daireyi temsil eden sahte veridir.',
    priceAmount: 6950000,
    roomCount: '3+1',
    grossM2: 145,
    netM2: 128,
    buildingAge: 5,
    floor: 4,
    totalFloors: 8,
    heating: 'combi',
    bathroomCount: 2,
    kitchen: 'closed',
    balcony: true,
    elevator: true,
    parking: 'closed',
    inSite: true,
    deedStatus: 'condominium',
    creditEligible: true,
    swapAvailable: false,
    contactPhoneE164: '+905551120001',
    showPhone: true,
    publishedDaysAgo: 0,
  },
  {
    id: '0199f000-0000-7000-8000-000000000102',
    transactionType: 'sale',
    location: {
      providerCode: 'fixture-tr',
      provinceSourceKey: '34',
      districtSourceKey: '34-sariyer',
      neighborhoodSourceKey: '34-sariyer-maslak',
    },
    title: 'Sarıyer Maslak’ta ferah 2+1 satılık daire',
    description: 'Geliştirme ortamı için oluşturulmuş örnek daire ilanı. Merkezi konumda, bakımlı ve aydınlık bir 2+1 daireyi temsil eden sahte veridir.',
    priceAmount: 8400000,
    roomCount: '2+1',
    grossM2: 105,
    netM2: 92,
    buildingAge: 9,
    floor: 7,
    totalFloors: 12,
    heating: 'central',
    bathroomCount: 1,
    kitchen: 'open',
    balcony: true,
    elevator: true,
    parking: 'closed',
    inSite: true,
    deedStatus: 'condominium',
    creditEligible: true,
    swapAvailable: true,
    contactPhoneE164: '+905551120002',
    showPhone: true,
    publishedDaysAgo: 1,
  },
  {
    id: '0199f000-0000-7000-8000-000000000103',
    transactionType: 'sale',
    location: {
      providerCode: 'fixture-tr',
      provinceSourceKey: '06',
      districtSourceKey: '06-cankaya',
      neighborhoodSourceKey: '06-cankaya-balgat',
    },
    title: 'Çankaya Balgat’ta bakımlı 4+1 satılık daire',
    description: 'Geliştirme ortamı için oluşturulmuş örnek daire ilanı. Aile kullanımına uygun, geniş metrekareli bir 4+1 daireyi temsil eden sahte veridir.',
    priceAmount: 7250000,
    roomCount: '4+1',
    grossM2: 180,
    netM2: 160,
    buildingAge: 13,
    floor: 2,
    totalFloors: 6,
    heating: 'combi',
    bathroomCount: 2,
    kitchen: 'closed',
    balcony: true,
    elevator: true,
    parking: 'open',
    occupancy: 'owner',
    deedStatus: 'condominium',
    creditEligible: true,
    swapAvailable: true,
    contactPhoneE164: '+905551120003',
    showPhone: false,
    publishedDaysAgo: 2,
  },
  {
    id: '0199f000-0000-7000-8000-000000000104',
    transactionType: 'sale',
    location: {
      providerCode: 'fixture-tr',
      provinceSourceKey: '34',
      districtSourceKey: '34-gungoren',
      neighborhoodSourceKey: '34-gungoren-mareşal-cakmak',
    },
    title: 'Güngören’de yatırımlık 1+1 satılık daire',
    description: 'Geliştirme ortamı için oluşturulmuş örnek daire ilanı. Yeni binada, kiracı çıkması beklenmeyen kompakt bir 1+1 daireyi temsil eden sahte veridir.',
    priceAmount: 3150000,
    roomCount: '1+1',
    grossM2: 60,
    netM2: 52,
    buildingAge: 3,
    floor: 5,
    totalFloors: 10,
    heating: 'combi',
    bathroomCount: 1,
    kitchen: 'open',
    balcony: true,
    elevator: true,
    parking: 'closed',
    occupancy: 'tenant',
    inSite: true,
    deedStatus: 'condominium',
    creditEligible: true,
    swapAvailable: false,
    contactPhoneE164: '+905551120004',
    showPhone: true,
    publishedDaysAgo: 3,
  },
  {
    id: '0199f000-0000-7000-8000-000000000105',
    transactionType: 'rent',
    location: {
      providerCode: 'fixture-tr',
      provinceSourceKey: '34',
      districtSourceKey: '34-sariyer',
      neighborhoodSourceKey: '34-sariyer-maslak',
    },
    title: 'Maslak’ta eşyalı 2+1 kiralık daire',
    description: 'Geliştirme ortamı için oluşturulmuş örnek kiralık daire ilanı. İş merkezlerine yakın, eşyalı ve taşınmaya hazır bir daireyi temsil eden sahte veridir.',
    priceAmount: 48000,
    roomCount: '2+1',
    grossM2: 95,
    netM2: 84,
    buildingAge: 7,
    floor: 6,
    totalFloors: 10,
    heating: 'central',
    bathroomCount: 1,
    kitchen: 'open',
    balcony: true,
    elevator: true,
    parking: 'closed',
    furnished: true,
    inSite: true,
    deedStatus: 'condominium',
    depositAmount: 60000,
    contactPhoneE164: '+905551120005',
    showPhone: true,
    publishedDaysAgo: 4,
  },
  {
    id: '0199f000-0000-7000-8000-000000000106',
    transactionType: 'rent',
    location: {
      providerCode: 'fixture-tr',
      provinceSourceKey: '06',
      districtSourceKey: '06-cankaya',
      neighborhoodSourceKey: '06-cankaya-balgat',
    },
    title: 'Balgat’ta merkezi konumda 3+1 kiralık daire',
    description: 'Geliştirme ortamı için oluşturulmuş örnek kiralık daire ilanı. Toplu taşımaya yakın, geniş ve bakımlı bir 3+1 daireyi temsil eden sahte veridir.',
    priceAmount: 32000,
    roomCount: '3+1',
    grossM2: 130,
    netM2: 115,
    buildingAge: 11,
    floor: 3,
    totalFloors: 7,
    heating: 'combi',
    bathroomCount: 2,
    kitchen: 'closed',
    balcony: true,
    elevator: true,
    parking: 'open',
    occupancy: 'owner',
    deedStatus: 'condominium',
    depositAmount: 40000,
    contactPhoneE164: '+905551120006',
    showPhone: false,
    publishedDaysAgo: 5,
  },
  {
    id: '0199f000-0000-7000-8000-000000000107',
    transactionType: 'rent',
    location: {
      providerCode: 'fixture-tr',
      provinceSourceKey: '34',
      districtSourceKey: '34-gungoren',
      neighborhoodSourceKey: '34-gungoren-haznedar',
    },
    title: 'Haznedar’da metroya yakın 1+1 kiralık daire',
    description: 'Geliştirme ortamı için oluşturulmuş örnek kiralık daire ilanı. Metro durağına yürüme mesafesinde, eşyalı bir 1+1 daireyi temsil eden sahte veridir.',
    priceAmount: 20000,
    roomCount: '1+1',
    grossM2: 55,
    netM2: 47,
    buildingAge: 6,
    floor: 2,
    totalFloors: 5,
    heating: 'combi',
    bathroomCount: 1,
    kitchen: 'open',
    balcony: false,
    elevator: false,
    parking: 'none',
    furnished: true,
    deedStatus: 'condominium',
    depositAmount: 25000,
    contactPhoneE164: '+905551120007',
    showPhone: true,
    publishedDaysAgo: 6,
  },
]

function listingTypeCode(fixture: DevelopmentApartmentListingFixture): string {
  return fixture.transactionType === 'sale' ? 'apartment_sale' : 'apartment_rent'
}

function publishedAtExpression(fixture: DevelopmentApartmentListingFixture): RawBuilder<Date> {
  return sql<Date>`now() - (${fixture.publishedDaysAgo ?? 0}::integer * interval '1 day')`
}

export async function seedDevelopmentApartmentListings(
  db: Kysely<Database>,
  ownerUserId: string,
  runtimeEnvironment = process.env.NODE_ENV,
  fixtures: readonly DevelopmentApartmentListingFixture[] = DEVELOPMENT_APARTMENT_LISTING_FIXTURES,
): Promise<{ upserted: number; listingIds: string[] }> {
  if (runtimeEnvironment === 'production') {
    throw new Error('Development listing seed is disabled in production')
  }

  await requireSeedOwner(db, ownerUserId)
  const listingIds: string[] = []

  await db.transaction().execute(async (transaction) => {
    for (const fixture of fixtures) {
      const listingTypeId = await requireListingType(transaction, listingTypeCode(fixture))
      const location = await requireSeedLocation(transaction, fixture.location, fixture.id)
      const publishedAt = publishedAtExpression(fixture)

      await transaction
        .insertInto('listings')
        .values({
          id: fixture.id,
          owner_user_id: ownerUserId,
          listing_type_id: listingTypeId,
          status: 'published',
          title: fixture.title,
          description: fixture.description,
          price_amount: String(fixture.priceAmount),
          currency: 'TRY',
          province_id: location.province_id,
          district_id: location.district_id,
          neighborhood_id: location.neighborhood_id,
          contact_phone_e164: fixture.contactPhoneE164,
          show_phone: fixture.showPhone,
          published_at: publishedAt,
        })
        .onConflict((conflict) => conflict.column('id').doUpdateSet({
          owner_user_id: ownerUserId,
          listing_type_id: listingTypeId,
          status: 'published',
          title: fixture.title,
          description: fixture.description,
          price_amount: String(fixture.priceAmount),
          currency: 'TRY',
          province_id: location.province_id,
          district_id: location.district_id,
          neighborhood_id: location.neighborhood_id,
          contact_phone_e164: fixture.contactPhoneE164,
          show_phone: fixture.showPhone,
          published_at: publishedAt,
          updated_at: sql`now()`,
        }))
        .execute()

      await transaction
        .insertInto('apartment_details')
        .values({
          listing_id: fixture.id,
          transaction_type: fixture.transactionType,
          room_count: fixture.roomCount,
          gross_m2: fixture.grossM2,
          net_m2: fixture.netM2 ?? null,
          building_age: fixture.buildingAge ?? null,
          floor: fixture.floor ?? null,
          floor_label: fixture.floorLabel ?? null,
          total_floors: fixture.totalFloors ?? null,
          heating: fixture.heating,
          bathroom_count: fixture.bathroomCount,
          kitchen: fixture.kitchen,
          balcony: fixture.balcony ?? false,
          elevator: fixture.elevator ?? false,
          parking: fixture.parking ?? 'none',
          furnished: fixture.furnished ?? false,
          occupancy: fixture.occupancy ?? 'empty',
          in_site: fixture.inSite ?? false,
          deed_status: fixture.deedStatus,
          credit_eligible: fixture.creditEligible ?? null,
          swap_available: fixture.swapAvailable ?? null,
          deposit_amount: fixture.depositAmount ?? null,
        })
        .onConflict((conflict) => conflict.column('listing_id').doUpdateSet({
          transaction_type: fixture.transactionType,
          room_count: fixture.roomCount,
          gross_m2: fixture.grossM2,
          net_m2: fixture.netM2 ?? null,
          building_age: fixture.buildingAge ?? null,
          floor: fixture.floor ?? null,
          floor_label: fixture.floorLabel ?? null,
          total_floors: fixture.totalFloors ?? null,
          heating: fixture.heating,
          bathroom_count: fixture.bathroomCount,
          kitchen: fixture.kitchen,
          balcony: fixture.balcony ?? false,
          elevator: fixture.elevator ?? false,
          parking: fixture.parking ?? 'none',
          furnished: fixture.furnished ?? false,
          occupancy: fixture.occupancy ?? 'empty',
          in_site: fixture.inSite ?? false,
          deed_status: fixture.deedStatus,
          credit_eligible: fixture.creditEligible ?? null,
          swap_available: fixture.swapAvailable ?? null,
          deposit_amount: fixture.depositAmount ?? null,
        }))
        .execute()

      listingIds.push(fixture.id)
    }
  })

  return { upserted: fixtures.length, listingIds }
}
