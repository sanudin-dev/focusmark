import { useEffect, useState } from 'react'
import { getBookmarks, deleteBookmark } from '../api'
import type { Bookmark } from '../api'
import { PAGE_LIMIT_DEFAULT } from '@focusmark/constants'

interface Props {
  accessToken: string
  onUnauthorized: () => void
}

export default function BookmarkList({ accessToken, onUnauthorized }: Props) {
  const [bookmarks, setBookmarks] = useState<Bookmark[]>([])
  const [page, setPage] = useState(1)
  const [total, setTotal] = useState(0)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    async function load() {
      setLoading(true)
      setError(null)
      try {
        const result = await getBookmarks(accessToken, page)
        setBookmarks(result.data)
        setTotal(result.meta.total)
      } catch (e) {
        if (e instanceof Error && e.message === 'Unauthorized') {
          onUnauthorized()
        } else {
          setError('Failed to load bookmarks')
        }
      } finally {
        setLoading(false)
      }
    }
    void load()
  }, [accessToken, page, onUnauthorized])

  async function handleDelete(id: string) {
    try {
      await deleteBookmark(accessToken, id)
      setBookmarks((prev) => prev.filter((b) => b.id !== id))
      setTotal((t) => t - 1)
    } catch (e) {
      if (e instanceof Error && e.message === 'Unauthorized') onUnauthorized()
    }
  }

  const totalPages = Math.ceil(total / PAGE_LIMIT_DEFAULT)

  if (loading) {
    return (
      <div className="flex items-center justify-center h-32 text-gray-400 text-sm">Loading...</div>
    )
  }

  if (error) {
    return <div className="p-4 text-red-500 text-sm">{error}</div>
  }

  return (
    <div className="flex flex-col h-full">
      <ul className="flex-1 overflow-y-auto divide-y divide-gray-100">
        {bookmarks.map((b) => (
          <li key={b.id} className="flex items-start gap-2 px-4 py-2.5">
            {b.favicon && (
              <img src={b.favicon} alt={b.url} className="w-4 h-4 mt-0.5 flex-shrink-0" />
            )}
            <div className="flex-1 min-w-0">
              <a
                href={b.url}
                target="_blank"
                rel="noopener noreferrer"
                className="text-xs font-medium text-blue-600 hover:underline truncate block"
              >
                {b.title ?? b.url}
              </a>
              <p className="text-xs text-gray-400 truncate">{b.url}</p>
              {b.tags.length > 0 && (
                <div className="flex gap-1 flex-wrap mt-0.5">
                  {b.tags.map((t) => (
                    <span
                      key={t}
                      className="bg-gray-100 text-gray-500 text-xs rounded px-1 py-0.5 leading-none"
                    >
                      {t}
                    </span>
                  ))}
                </div>
              )}
            </div>
            <button
              onClick={() => handleDelete(b.id)}
              className="text-gray-300 hover:text-red-400 text-base leading-none flex-shrink-0 mt-0.5"
            >
              ×
            </button>
          </li>
        ))}
        {bookmarks.length === 0 && (
          <li className="flex items-center justify-center h-32 text-gray-400 text-sm">
            No bookmarks yet
          </li>
        )}
      </ul>

      {totalPages > 1 && (
        <div className="flex items-center justify-between px-4 py-2 border-t border-gray-100">
          <button
            onClick={() => setPage((p) => p - 1)}
            disabled={page === 1}
            className="text-xs text-gray-500 disabled:opacity-40"
          >
            ← Prev
          </button>
          <span className="text-xs text-gray-400">
            {page} / {totalPages}
          </span>
          <button
            onClick={() => setPage((p) => p + 1)}
            disabled={page >= totalPages}
            className="text-xs text-gray-500 disabled:opacity-40"
          >
            Next →
          </button>
        </div>
      )}
    </div>
  )
}
