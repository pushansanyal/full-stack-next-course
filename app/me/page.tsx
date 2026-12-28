import { currentUser } from '@/lib/auth'
import { db } from '@/db'
import { readingList } from '@/db/schema'
import { eq } from 'drizzle-orm'
import { redirect } from 'next/navigation'
import { generateToken, markRead } from '@/app/actions'
import Link from 'next/link'
export default async function Me() {
  const user = await currentUser()
  if (!user) redirect('/login')
  const list = await db.query.readingList.findMany({ where: eq(readingList.userId,user.id), with: { blog: true } })
  return <><section data-testid="user-profile" className="card"><h1>My profile</h1>
    <p data-testid="user-name">{user.name}</p><p data-testid="user-username">{user.username}</p></section>
    <section data-testid="api-token-section" className="card mt-5"><h2>API token</h2>
      {user.token ? <p data-testid="token-display"><code data-testid="api-token">{user.token}</code></p> : <p data-testid="no-token-message">No token generated yet.</p>}
      <form action={generateToken}><button data-testid="generate-token-button">Generate token</button></form></section>
    <section data-testid="reading-list-section" className="card mt-5"><h2>Reading list</h2>
      {!list.length && <p data-testid="empty-reading-list">Your reading list is empty.</p>}
      <div data-testid="unread-section"><h3>Unread</h3>
        {list.filter(x => !x.read).map(x => <div key={x.id} className="my-2"><Link href={'/blogs/' + x.blogId}>{x.blog.title}</Link>
          <form action={markRead}><input type="hidden" name="id" value={x.id} /><button data-testid={'mark-read-' + x.id}>Mark as read</button></form></div>)}
        {list.length > 0 && !list.some(x => !x.read) && <p data-testid="no-unread-blogs">No unread blogs.</p>}
      </div>
      <div data-testid="read-section"><h3>Read</h3>{list.filter(x => x.read).map(x => <p key={x.id}><Link href={'/blogs/' + x.blogId}>{x.blog.title}</Link></p>)}</div>
    </section></>
}
