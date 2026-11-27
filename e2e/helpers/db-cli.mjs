import { createRequire } from 'node:module'

const requireFromApi = createRequire(new URL('../../apps/api/package.json', import.meta.url))
const { Pool } = requireFromApi('pg')

const databaseUrl = process.env.TEST_DATABASE_URL ?? process.env.DATABASE_URL
if (!databaseUrl) {
  console.error('TEST_DATABASE_URL or DATABASE_URL is required.')
  process.exit(1)
}

const [command, arg] = process.argv.slice(2)
const pool = new Pool({ connectionString: databaseUrl })

try {
  if (command === 'promote-moderator') {
    if (!arg) throw new Error('Email argument is required.')
    const userResult = await pool.query(
      'select id::text as id from auth."user" where lower(email) = lower($1)',
      [arg],
    )
    const userId = userResult.rows[0]?.id
    if (!userId) throw new Error(`Auth user not found for email: ${arg}`)

    await pool.query(
      `insert into profiles (user_id, role)
       values ($1::uuid, 'moderator')
       on conflict (user_id) do update set role = 'moderator', updated_at = now()`,
      [userId],
    )
    process.stdout.write(userId)
  } else if (command === 'cleanup-listings') {
    if (!arg) throw new Error('Title token argument is required.')
    await pool.query('delete from listings where title like $1', [`%${arg}%`])
  } else {
    throw new Error(`Unknown command: ${command ?? ''}`)
  }
} finally {
  await pool.end()
}
