import { sql, type Kysely } from 'kysely'
import type { Database } from '../client.js'

export async function up(db: Kysely<Database>): Promise<void> {
  await sql`
    create table listing_contact_reveals (
      id uuid primary key default uuidv7(),
      listing_id uuid not null references listings(id) on delete cascade,
      actor_user_id uuid references auth."user"(id) on delete set null,
      actor_ip_hash text,
      created_at timestamptz not null default now(),
      constraint listing_contact_reveals_actor_check check (
        actor_user_id is not null or actor_ip_hash is not null
      ),
      constraint listing_contact_reveals_ip_hash_check check (
        actor_ip_hash is null or char_length(actor_ip_hash) = 64
      )
    );

    create index listing_contact_reveals_user_created_idx
      on listing_contact_reveals (actor_user_id, created_at desc)
      where actor_user_id is not null;

    create index listing_contact_reveals_ip_created_idx
      on listing_contact_reveals (actor_ip_hash, created_at desc)
      where actor_ip_hash is not null;
  `.execute(db)
}

export async function down(db: Kysely<Database>): Promise<void> {
  await sql`
    drop table if exists listing_contact_reveals;
  `.execute(db)
}
