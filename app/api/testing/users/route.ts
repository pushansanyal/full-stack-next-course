import { db } from '@/db'
import { users } from '@/db/schema'
import bcrypt from 'bcryptjs'
import { NextResponse } from 'next/server'
export async function POST(request: Request) {
  if (process.env.NODE_ENV === 'production') return NextResponse.json({ error: 'Unavailable' }, { status: 403 })
  const { username, name, password } = await request.json()
  if (![username,name,password].every(x => typeof x === 'string' && x.length)) return NextResponse.json({ error: 'Invalid input' }, { status: 400 })
  const [user] = await db.insert(users).values({ username, name, passwordHash: await bcrypt.hash(password,10) }).returning({ id: users.id, username: users.username, name: users.name })
  return NextResponse.json(user, { status: 201 })
}
