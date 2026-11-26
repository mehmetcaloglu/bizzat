import { sql, type Kysely } from 'kysely'
import type { Database } from '../client.js'

export async function up(db: Kysely<Database>): Promise<void> {
  await sql`
    create extension if not exists pg_trgm;

    create index if not exists listings_published_title_trgm_idx
      on listings using gin (title gin_trgm_ops)
      where status = 'published';

    create index if not exists listings_published_description_trgm_idx
      on listings using gin (description gin_trgm_ops)
      where status = 'published';
  `.execute(db)
}

export async function down(db: Kysely<Database>): Promise<void> {
  await sql`
    drop index if exists listings_published_description_trgm_idx;
    drop index if exists listings_published_title_trgm_idx;
  `.execute(db)
}
