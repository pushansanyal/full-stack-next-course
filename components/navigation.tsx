'use client'
import { signOut } from 'next-auth/react'
import { usePathname } from 'next/navigation'
import { createContext, useContext, useEffect, useRef, useState, type ReactNode } from 'react'

type NoticeType = 'success' | 'error'
type NoticeContext = { showNotification: (message: string, type?: NoticeType) => void }
const NotificationContext = createContext<NoticeContext>({ showNotification: () => {} })
export const useNotification = () => useContext(NotificationContext)

export function NotificationProvider({ children }: { children: ReactNode }) {
  const [notice, setNotice] = useState<{ message: string; type: NoticeType } | null>(null)
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null)
  const pathname = usePathname()
  function showNotification(message: string, type: NoticeType = 'success') {
    if (timer.current) clearTimeout(timer.current)
    setNotice({ message, type })
    timer.current = setTimeout(() => setNotice(null), 8000)
  }
  useEffect(() => {
    const cookie = document.cookie.split('; ').find(c => c.startsWith('notice='))
    if (!cookie) return
    showNotification(decodeURIComponent(cookie.slice(7)))
    document.cookie = 'notice=; Max-Age=0; path=/; SameSite=Lax'
  }, [pathname])
  useEffect(() => () => { if (timer.current) clearTimeout(timer.current) }, [])
  return <NotificationContext.Provider value={{ showNotification }}>{children}
    {notice && <div role="status" data-testid="notification" className={'mx-auto mt-4 max-w-4xl rounded p-3 ' + (notice.type === 'success' ? 'bg-teal-100 text-teal-900' : 'bg-red-100 text-red-900')}>{notice.message}</div>}
  </NotificationContext.Provider>
}
export function Logout() {
  return <button type="button" onClick={() => signOut({ callbackUrl: '/' })}>Logout</button>
}
