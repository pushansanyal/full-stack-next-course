import postgres from 'postgres'
import { drizzle } from 'drizzle-orm/postgres-js'
import * as schema from './schema'

const url = process.env.DATABASE_URL
if (!url) throw new Error('DATABASE_URL is required')
const globalDb = globalThis as unknown as { pg?: ReturnType<typeof postgres> }
const client = globalDb.pg ?? postgres(url, { max: 5, prepare: false })
if (process.env.NODE_ENV !== 'production') globalDb.pg = client
export const db = drizzle(client, { schema })
export { client }
