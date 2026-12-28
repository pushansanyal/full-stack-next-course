import { db } from '@/db'
import { users } from '@/db/schema'
import { eq } from 'drizzle-orm'
import { notFound } from 'next/navigation'
import Link from 'next/link'
export default async function User({ params }: { params: Promise<{username:string}> }) {
  const username = (await params).username
  const user = await db.query.users.findFirst({ where: eq(users.username,username), with: { blogs: true } })
  if (!user) notFound()
  return <><h1>{user.name}</h1><h2>Blogs</h2><ul>{user.blogs.map(b => <li key={b.id}><Link href={'/blogs/' + b.id}>{b.title}</Link></li>)}</ul></>
}
