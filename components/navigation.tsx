'use client'
import { signOut } from 'next-auth/react'
import { useSearchParams } from 'next/navigation'
import { useEffect, useState } from 'react'
export function Logout() {
  return <button type="button" onClick={() => signOut({ callbackUrl: '/' })}>Logout</button>
}
export function Notification() {
  const [notice, setNotice] = useState('')
  const params = useSearchParams()
  useEffect(() => {
    const cookie = document.cookie.split('; ').find(c => c.startsWith('notice='))
    if (!cookie) return
    setNotice(decodeURIComponent(cookie.slice(7)))
    document.cookie = 'notice=; Max-Age=0; path=/; SameSite=Lax'
    const timer = setTimeout(() => setNotice(''), 8000)
    return () => clearTimeout(timer)
  }, [params])
  return notice ? <div role="status" data-testid="notification" className="mx-auto mt-4 max-w-4xl rounded bg-teal-100 p-3 text-teal-900">{notice}</div> : null
}
