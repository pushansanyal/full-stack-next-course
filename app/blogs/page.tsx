import Link from 'next/link'
import { db } from '@/db'
import { blogs } from '@/db/schema'
import { desc, ilike } from 'drizzle-orm'
export default async function Blogs({ searchParams }: { searchParams: Promise<{filter?: string}> }) {
  const filter = (await searchParams).filter?.trim() ?? ''
  const list = await db.select().from(blogs).where(filter ? ilike(blogs.title, '%' + filter + '%') : undefined).orderBy(desc(blogs.likes), blogs.id)
  return <><h1>Blogs</h1>
    <form action="/blogs" className="mb-6 flex gap-2"><input name="filter" data-testid="filter-input" defaultValue={filter} placeholder="Search titles" />
      <button data-testid="search-button">Search</button></form>
    <div data-testid="blogs-list" className="grid gap-3">{list.map(b => <article key={b.id} className="card">
      <h2><Link href={'/blogs/' + b.id}>{b.title}</Link></h2><p>{b.author} · {b.likes} likes</p>
    </article>)}</div>{!list.length && <p>No blogs found.</p>}</>
}
