import './globals.css'
import Link from 'next/link'
import { Suspense, type ReactNode } from 'react'
import { currentUser } from '@/lib/auth'
import { Logout, Notification } from '@/components/navigation'
export const dynamic = 'force-dynamic'
export const metadata = { title: 'Blog Library', description: 'A reading library for the Next.js course' }
export default async function Layout({ children }: { children: ReactNode }) {
  const user = await currentUser()
  return <html lang="en"><body>
    <nav className="border-b border-slate-200 bg-white"><div className="mx-auto flex max-w-4xl flex-wrap items-center gap-5 px-5 py-4">
      <Link href="/" className="font-bold">home</Link><Link href="/blogs">blogs</Link><Link href="/users">users</Link>
      {user ? <><Link href="/blogs/new">create</Link><Link href="/me">me</Link><Logout /></> :
        <><Link href="/login">login</Link><Link href="/register">register</Link></>}
    </div></nav>
    <Suspense fallback={null}><Notification /></Suspense>
    <main>{children}</main>
  </body></html>
}
