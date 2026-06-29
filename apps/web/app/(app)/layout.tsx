'use client'

import { useEffect, useState } from 'react'
import { useRouter, usePathname } from 'next/navigation'
import Link from 'next/link'
import { refreshTokens, logout } from '@/lib/api'
import { useAuthStore } from '@/lib/auth-store'

export default function AppLayout({ children }: { children: React.ReactNode }) {
  const { accessToken, setAccessToken } = useAuthStore()
  const [ready, setReady] = useState(false)
  const router = useRouter()
  const pathname = usePathname()

  useEffect(() => {
    if (useAuthStore.getState().accessToken) {
      setReady(true)
      return
    }
    refreshTokens()
      .then(({ accessToken: at }) => {
        setAccessToken(at)
        setReady(true)
      })
      .catch(() => router.replace('/login'))
  }, [router, setAccessToken])

  async function handleLogout() {
    if (accessToken) await logout(accessToken).catch(() => null)
    setAccessToken(null)
    router.replace('/login')
  }

  if (!ready) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <p className="text-gray-400">Loading…</p>
      </div>
    )
  }

  return (
    <div className="min-h-screen flex flex-col">
      <header className="bg-white border-b border-gray-200 px-6 py-3 flex items-center justify-between">
        <div className="flex items-center gap-6">
          <span className="font-bold text-blue-600 text-lg">Focusmark</span>
          <nav className="flex gap-4 text-sm">
            <Link
              href="/dashboard"
              className={
                pathname === '/dashboard'
                  ? 'text-blue-600 font-medium'
                  : 'text-gray-500 hover:text-gray-900'
              }
            >
              Today
            </Link>
            <Link
              href="/bookmarks"
              className={
                pathname === '/bookmarks'
                  ? 'text-blue-600 font-medium'
                  : 'text-gray-500 hover:text-gray-900'
              }
            >
              Bookmarks
            </Link>
          </nav>
        </div>
        <button onClick={handleLogout} className="text-sm text-gray-400 hover:text-gray-700">
          Sign out
        </button>
      </header>
      <main className="flex-1 max-w-3xl mx-auto w-full px-4 py-8">{children}</main>
    </div>
  )
}
