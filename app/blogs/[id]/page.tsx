import { db } from '@/db'
import { blogs, readingList } from '@/db/schema'
import { eq, and } from 'drizzle-orm'
import { currentUser } from '@/lib/auth'
import { likeBlog, addReading } from '@/app/actions'
import { notFound } from 'next/navigation'
export default async function Blog({ params }: { params: Promise<{id:string}> }) {
  const id = Number((await params).id)
  if (!Number.isSafeInteger(id)) notFound()
  const [blog, user] = await Promise.all([db.query.blogs.findFirst({ where: eq(blogs.id,id) }), currentUser()])
  if (!blog) notFound()
  const saved = user && await db.query.readingList.findFirst({ where: and(eq(readingList.userId,user.id),eq(readingList.blogId,id)) })
  return <article data-testid="blog-detail" className="card">
    <h1 data-testid="blog-title">{blog.title}</h1><p data-testid="blog-author">{blog.author}</p>
    <p><a href={blog.url} rel="noreferrer">{blog.url}</a></p><p>{blog.likes} likes</p>
    {user && <div className="mt-4 flex gap-3"><form action={likeBlog}><input type="hidden" name="id" value={id} /><button>Like</button></form>
      {user.id !== blog.userId && !saved && <form action={addReading}><input type="hidden" name="id" value={id} />
        <button data-testid="add-to-reading-list-button">Add to reading list</button></form>}</div>}
  </article>
}
