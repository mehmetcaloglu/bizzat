import { type ColumnType, type Generated, type JSONColumnType, Kysely, PostgresDialect } from 'kysely'
import { Pool } from 'pg'
import type { VehicleSelectionNode } from '../reference/vehicle/catalog.types.js'

export type UserRole = 'user' | 'moderator' | 'admin'
export type VehicleMappingMethod = 'manual' | 'exact-rule' | 'curated-import'

export interface ProfilesTable {
  user_id: string
  role: UserRole
  account_status: Generated<string>
  suspended_until: ColumnType<Date | null, Date | string | null | undefined, Date | string | null | undefined>
  created_at: Generated<Date>
  updated_at: Generated<Date>
}

export interface ReferenceDataProvidersTable {
  id: Generated<string>
  code: string
  source_name: string
  source_url: string | null
  license: string | null
  created_at: Generated<Date>
}

export interface ReferenceDataImportsTable {
  id: Generated<string>
  provider_id: string
  version: string
  checksum_sha256: string
  imported_at: Generated<Date>
}

export interface ProvincesTable {
  id: Generated<string>
  provider_id: string
  source_key: string
  code: string
  name: string
  active: Generated<boolean>
  created_at: Generated<Date>
  updated_at: Generated<Date>
}

export interface DistrictsTable {
  id: Generated<string>
  provider_id: string
  source_key: string
  province_id: string
  name: string
  active: Generated<boolean>
  created_at: Generated<Date>
  updated_at: Generated<Date>
}

export interface NeighborhoodsTable {
  id: Generated<string>
  provider_id: string
  source_key: string
  district_id: string
  name: string
  kind: string | null
  active: Generated<boolean>
  created_at: Generated<Date>
  updated_at: Generated<Date>
}

export interface VehicleBrandsTable {
  id: Generated<string>
  catalog_key: string
  name: string
  active: Generated<boolean>
  created_at: Generated<Date>
  updated_at: Generated<Date>
}

export interface VehicleSeriesTable {
  id: Generated<string>
  brand_id: string
  catalog_key: string
  name: string
  active: Generated<boolean>
  created_at: Generated<Date>
  updated_at: Generated<Date>
}

export interface VehicleModelsTable {
  id: Generated<string>
  series_id: string
  catalog_key: string
  name: string
  selection_path: JSONColumnType<
    VehicleSelectionNode[] | null,
    string | null,
    string | null
  >
  active: Generated<boolean>
  created_at: Generated<Date>
  updated_at: Generated<Date>
}

export interface VehicleSourceProvidersTable {
  id: Generated<string>
  code: string
  source_name: string
  source_url: string | null
  license: string | null
  created_at: Generated<Date>
}

export interface VehicleSourceImportsTable {
  id: Generated<string>
  provider_id: string
  version: string
  checksum_sha256: string
  imported_at: Generated<Date>
}

export interface VehicleSourceRecordsTable {
  id: Generated<string>
  provider_id: string
  source_key: string
  brand_raw: string
  type_raw: string
  available_model_years: number[]
  active: Generated<boolean>
  mapping_needs_review: Generated<boolean>
  first_seen_import_id: string
  last_seen_import_id: string
  created_at: Generated<Date>
  updated_at: Generated<Date>
}

export interface VehicleSourceMappingsTable {
  source_record_id: string
  vehicle_model_id: string
  mapping_method: VehicleMappingMethod
  created_at: Generated<Date>
  updated_at: Generated<Date>
}

export interface ListingTypesTable {
  id: Generated<string>
  code: string
  created_at: Generated<Date>
}

export interface ListingsTable {
  id: Generated<string>
  owner_user_id: string
  listing_type_id: string
  status: Generated<string>
  title: ColumnType<string | null, string | null | undefined, string | null | undefined>
  description: ColumnType<string | null, string | null | undefined, string | null | undefined>
  price_amount: ColumnType<string | null, string | number | null | undefined, string | number | null | undefined>
  currency: ColumnType<string | null, string | null | undefined, string | null | undefined>
  province_id: ColumnType<string | null, string | null | undefined, string | null | undefined>
  district_id: ColumnType<string | null, string | null | undefined, string | null | undefined>
  neighborhood_id: ColumnType<string | null, string | null | undefined, string | null | undefined>
  contact_phone_e164: ColumnType<string | null, string | null | undefined, string | null | undefined>
  show_phone: Generated<boolean>
  published_at: ColumnType<Date | null, Date | string | null | undefined, Date | string | null | undefined>
  created_at: Generated<Date>
  updated_at: Generated<Date>
}

export interface CarDetailsTable {
  listing_id: string
  vehicle_model_id: string
  model_year: ColumnType<number | null, number | null | undefined, number | null | undefined>
  mileage_km: ColumnType<number | null, number | null | undefined, number | null | undefined>
  fuel_type: ColumnType<string | null, string | null | undefined, string | null | undefined>
  transmission: ColumnType<string | null, string | null | undefined, string | null | undefined>
  body_type: ColumnType<string | null, string | null | undefined, string | null | undefined>
  vehicle_condition: ColumnType<string | null, string | null | undefined, string | null | undefined>
  engine_power_hp: ColumnType<number | null, number | null | undefined, number | null | undefined>
  engine_displacement_cc: ColumnType<number | null, number | null | undefined, number | null | undefined>
  drivetrain: ColumnType<string | null, string | null | undefined, string | null | undefined>
  color: ColumnType<string | null, string | null | undefined, string | null | undefined>
  under_warranty: ColumnType<boolean | null, boolean | null | undefined, boolean | null | undefined>
  heavy_damage_recorded: ColumnType<boolean | null, boolean | null | undefined, boolean | null | undefined>
  plate_nationality: ColumnType<string | null, string | null | undefined, string | null | undefined>
  swap_available: ColumnType<boolean | null, boolean | null | undefined, boolean | null | undefined>
  paint_status: ColumnType<string | null, string | null | undefined, string | null | undefined>
  replacement_status: ColumnType<string | null, string | null | undefined, string | null | undefined>
}

export interface ApartmentDetailsTable {
  listing_id: string
  transaction_type: string
  room_count: string
  gross_m2: number
  net_m2: ColumnType<number | null, number | null | undefined, number | null | undefined>
  building_age: ColumnType<number | null, number | null | undefined, number | null | undefined>
  floor: ColumnType<number | null, number | null | undefined, number | null | undefined>
  floor_label: ColumnType<string | null, string | null | undefined, string | null | undefined>
  total_floors: ColumnType<number | null, number | null | undefined, number | null | undefined>
  heating: string
  bathroom_count: number
  kitchen: string
  balcony: boolean
  elevator: boolean
  parking: string
  furnished: boolean
  occupancy: string
  in_site: boolean
  deed_status: string
  credit_eligible: ColumnType<boolean | null, boolean | null | undefined, boolean | null | undefined>
  swap_available: ColumnType<boolean | null, boolean | null | undefined, boolean | null | undefined>
  deposit_amount: ColumnType<string | null, string | number | null | undefined, string | number | null | undefined>
}

export interface ListingImagesTable {
  id: Generated<string>
  listing_id: string
  storage_key: string
  card_storage_key: string
  sort_order: Generated<number>
  mime_type: Generated<string>
  size_bytes: number
  width: number
  height: number
  created_at: Generated<Date>
}

export interface VerificationChecksTable {
  id: Generated<string>
  listing_id: string
  type: string
  provider: string
  status: string
  provider_reference: ColumnType<string | null, string | null | undefined, string | null | undefined>
  failure_code: ColumnType<string | null, string | null | undefined, string | null | undefined>
  verified_at: ColumnType<Date | null, Date | string | null | undefined, Date | string | null | undefined>
  created_at: Generated<Date>
}

export interface ReportsTable {
  id: Generated<string>
  listing_id: string
  reporter_user_id: ColumnType<string | null, string | null | undefined, string | null | undefined>
  reporter_ip_hash: ColumnType<string | null, string | null | undefined, string | null | undefined>
  reason: string
  note: ColumnType<string | null, string | null | undefined, string | null | undefined>
  status: Generated<string>
  reviewed_by_user_id: ColumnType<string | null, string | null | undefined, string | null | undefined>
  reviewed_at: ColumnType<Date | null, Date | string | null | undefined, Date | string | null | undefined>
  resolution_note: ColumnType<string | null, string | null | undefined, string | null | undefined>
  created_at: Generated<Date>
  updated_at: Generated<Date>
}

export interface ListingAppealsTable {
  id: Generated<string>
  listing_id: string
  appellant_user_id: string
  note: string
  status: Generated<string>
  reviewed_by_user_id: ColumnType<string | null, string | null | undefined, string | null | undefined>
  reviewed_at: ColumnType<Date | null, Date | string | null | undefined, Date | string | null | undefined>
  resolution_note: ColumnType<string | null, string | null | undefined, string | null | undefined>
  created_at: Generated<Date>
  updated_at: Generated<Date>
}

export interface AccountEnforcementsTable {
  id: Generated<string>
  target_user_id: string
  actor_user_id: ColumnType<string | null, string | null | undefined, string | null | undefined>
  action: string
  reason: string
  listing_id: ColumnType<string | null, string | null | undefined, string | null | undefined>
  ends_at: ColumnType<Date | null, Date | string | null | undefined, Date | string | null | undefined>
  created_at: Generated<Date>
}

export interface ListingContactRevealsTable {
  id: Generated<string>
  listing_id: string
  actor_user_id: ColumnType<string | null, string | null | undefined, string | null | undefined>
  actor_ip_hash: ColumnType<string | null, string | null | undefined, string | null | undefined>
  created_at: Generated<Date>
}

export interface Database {
  profiles: ProfilesTable
  reference_data_providers: ReferenceDataProvidersTable
  reference_data_imports: ReferenceDataImportsTable
  provinces: ProvincesTable
  districts: DistrictsTable
  neighborhoods: NeighborhoodsTable
  vehicle_brands: VehicleBrandsTable
  vehicle_series: VehicleSeriesTable
  vehicle_models: VehicleModelsTable
  vehicle_source_providers: VehicleSourceProvidersTable
  vehicle_source_imports: VehicleSourceImportsTable
  vehicle_source_records: VehicleSourceRecordsTable
  vehicle_source_mappings: VehicleSourceMappingsTable
  listing_types: ListingTypesTable
  listings: ListingsTable
  car_details: CarDetailsTable
  apartment_details: ApartmentDetailsTable
  listing_images: ListingImagesTable
  verification_checks: VerificationChecksTable
  reports: ReportsTable
  listing_appeals: ListingAppealsTable
  account_enforcements: AccountEnforcementsTable
  listing_contact_reveals: ListingContactRevealsTable
}

export function createDatabase(connectionString: string): Kysely<Database> {
  return new Kysely<Database>({
    dialect: new PostgresDialect({
      pool: new Pool({
        connectionString,
        max: 10,
        connectionTimeoutMillis: 2000,
        idleTimeoutMillis: 30000,
      }),
    }),
  })
}
