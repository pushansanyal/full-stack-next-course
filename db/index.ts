import postgres from 'postgres'
import { drizzle } from 'drizzle-orm/postgres-js'
import * as schema from './schema'

function createDatabase() {
  const url = process.env.DATABASE_URL
  if (!url) throw new Error('DATABASE_URL is required')
  return drizzle(postgres(url, { max: 5, prepare: false }), { schema })
}

type Database = ReturnType<typeof createDatabase>
const globalDb = globalThis as unknown as { courseDb?: Database }
let database: Database | undefined
function getDatabase() {
  database ??= globalDb.courseDb ?? createDatabase()
  if (process.env.NODE_ENV !== 'production') globalDb.courseDb = database
  return database
}

// Defer connecting until a request needs the database. This allows the initial
// Vercel import to build before its managed database is attached.
export const db = new Proxy({} as Database, {
  get(_target, property) { return Reflect.get(getDatabase(), property) },
})
