import { useCallback, useEffect, useState } from 'react'
import { getTokens, setTokens, clearTokens } from './storage'
import { login, getFolders, createBookmark, refreshTokens } from './api'
import type { Folder, CreateBookmarkData } from './api'
import LoginForm from './components/LoginForm'
import BookmarkForm from './components/BookmarkForm'
import BookmarkList from './components/BookmarkList'
import FocusList from './components/FocusList'

type AuthState = 'loading' | 'login' | 'ready' | 'saved'
type Tab = 'save' | 'list' | 'focus'

async function getCurrentTab(): Promise<{ url: string; title: string }> {
  const [t] = await chrome.tabs.query({ active: true, currentWindow: true })
  return { url: t?.url ?? '', title: t?.title ?? '' }
}

export default function App() {
  const [state, setState] = useState<AuthState>('loading')
  const [tab, setTab] = useState<Tab>('save')
  const [accessToken, setAccessToken] = useState<string | null>(null)
  const [folders, setFolders] = useState<Folder[]>([])
  const [tabUrl, setTabUrl] = useState('')
  const [tabTitle, setTabTitle] = useState('')
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    async function init() {
      const { accessToken: stored, refreshToken } = await getTokens()

      if (!stored) {
        setState('login')
        return
      }

      try {
        const [fetchedFolders, currentTab] = await Promise.all([
          getFolders(stored),
          getCurrentTab(),
        ])
        setAccessToken(stored)
        setFolders(fetchedFolders)
        setTabUrl(currentTab.url)
        setTabTitle(currentTab.title)
        setState('ready')
      } catch {
        if (!refreshToken) {
          await clearTokens()
          setState('login')
          return
        }
        try {
          const refreshed = await refreshTokens(refreshToken)
          await setTokens(refreshed.accessToken, refreshed.refreshToken)
          setAccessToken(refreshed.accessToken)
          const [fetchedFolders, currentTab] = await Promise.all([
            getFolders(refreshed.accessToken),
            getCurrentTab(),
          ])
          setFolders(fetchedFolders)
          setTabUrl(currentTab.url)
          setTabTitle(currentTab.title)
          setState('ready')
        } catch {
          await clearTokens()
          setState('login')
        }
      }
    }

    void init()
  }, [])

  async function handleLogin(email: string, password: string) {
    setError(null)
    try {
      const { accessToken: at, refreshToken: rt } = await login(email, password)
      await setTokens(at, rt)
      setAccessToken(at)
      const [fetchedFolders, currentTab] = await Promise.all([getFolders(at), getCurrentTab()])
      setFolders(fetchedFolders)
      setTabUrl(currentTab.url)
      setTabTitle(currentTab.title)
      setState('ready')
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Login failed')
    }
  }

  async function handleSave(data: CreateBookmarkData) {
    if (!accessToken) return
    setError(null)
    try {
      await createBookmark(accessToken, data)
      setState('saved')
    } catch (e) {
      if (e instanceof Error && e.message === 'Unauthorized') {
        await clearTokens()
        setState('login')
      } else {
        setError(e instanceof Error ? e.message : 'Failed to save')
      }
    }
  }

  async function handleLogout() {
    await clearTokens()
    setState('login')
  }

  const handleUnauthorized = useCallback(() => {
    clearTokens().then(() => setState('login'))
  }, [])

  if (state === 'loading') {
    return (
      <div className="flex items-center justify-center h-40">
        <p className="text-gray-400 text-sm">Loading...</p>
      </div>
    )
  }

  if (state === 'login') {
    return <LoginForm onLogin={handleLogin} error={error} />
  }

  if (state === 'saved') {
    return (
      <div className="flex flex-col items-center justify-center gap-3 p-10">
        <p className="text-green-600 font-medium">Bookmark saved!</p>
        <div className="flex gap-4">
          <button onClick={() => setState('ready')} className="text-sm text-blue-600 underline">
            Save another
          </button>
          <button
            onClick={() => {
              setState('ready')
              setTab('list')
            }}
            className="text-sm text-blue-600 underline"
          >
            View all
          </button>
        </div>
      </div>
    )
  }

  return (
    <div className="flex flex-col" style={{ minHeight: 400 }}>
      <div className="flex items-center justify-between px-4 pt-4 pb-2">
        <span className="font-bold text-blue-600 text-sm">Focusmark</span>
        <button onClick={handleLogout} className="text-xs text-gray-400 hover:text-gray-600">
          Sign out
        </button>
      </div>

      <div className="flex border-b border-gray-200 px-4">
        <button
          onClick={() => setTab('save')}
          className={`pb-2 text-sm font-medium border-b-2 mr-4 ${tab === 'save' ? 'border-blue-600 text-blue-600' : 'border-transparent text-gray-500 hover:text-gray-700'}`}
        >
          Save
        </button>
        <button
          onClick={() => setTab('focus')}
          className={`pb-2 text-sm font-medium border-b-2 mr-4 ${tab === 'focus' ? 'border-blue-600 text-blue-600' : 'border-transparent text-gray-500 hover:text-gray-700'}`}
        >
          Focus
        </button>
        <button
          onClick={() => setTab('list')}
          className={`pb-2 text-sm font-medium border-b-2 ${tab === 'list' ? 'border-blue-600 text-blue-600' : 'border-transparent text-gray-500 hover:text-gray-700'}`}
        >
          Bookmarks
        </button>
      </div>

      {tab === 'save' && (
        <BookmarkForm
          url={tabUrl}
          title={tabTitle}
          folders={folders}
          onSave={handleSave}
          onLogout={handleLogout}
          error={error}
          hideHeader
        />
      )}
      {tab === 'focus' && (
        <FocusList accessToken={accessToken!} onUnauthorized={handleUnauthorized} />
      )}
      {tab === 'list' && (
        <BookmarkList accessToken={accessToken!} onUnauthorized={handleUnauthorized} />
      )}
    </div>
  )
}
