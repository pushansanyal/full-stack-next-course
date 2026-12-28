import { db } from '@/db'
import { users } from '@/db/schema'
import Link from 'next/link'
export default async function Users() {
  const list = await db.select({ username: users.username, name: users.name }).from(users)
  return <><h1>Users</h1><div className="grid gap-3">{list.map(u => <article className="card" key={u.username}>
    <Link href={'/users/' + encodeURIComponent(u.username)}>{u.name}</Link></article>)}</div></>
}
