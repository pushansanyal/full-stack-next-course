import { db } from '@/db'
import { users, blogs, readingList } from '@/db/schema'
import { NextResponse } from 'next/server'
export async function DELETE() {
  if (process.env.NODE_ENV === 'production') return NextResponse.json({ error: 'Unavailable' }, { status: 403 })
  await db.transaction(async tx => { await tx.delete(readingList); await tx.delete(blogs); await tx.delete(users) })
  return NextResponse.json({ ok: true })
}
