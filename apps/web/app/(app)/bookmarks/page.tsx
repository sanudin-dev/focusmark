'use client'

import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { getBookmarks, createBookmark, deleteBookmark, getFolders } from '@/lib/api'
import type { Bookmark, BookmarkList } from '@/lib/api'
import { useAuthStore } from '@/lib/auth-store'
import { PAGE_LIMIT_DEFAULT } from '@focusmark/constants'
import { parseTags } from '@focusmark/utils'

export default function BookmarksPage() {
  const token = useAuthStore((s) => s.accessToken)!
  const queryClient = useQueryClient()

  const [page, setPage] = useState(1)
  const [filterFolder, setFilterFolder] = useState('')
  const [search, setSearch] = useState('')
  const [showAdd, setShowAdd] = useState(false)

  const [newUrl, setNewUrl] = useState('')
  const [newTitle, setNewTitle] = useState('')
  const [newFolder, setNewFolder] = useState('')
  const [newTags, setNewTags] = useState('')

  const { data: bm, error: loadError } = useQuery({
    queryKey: ['bookmarks', token, page, filterFolder, search],
    queryFn: () => getBookmarks(token, page, filterFolder || undefined, search || undefined),
    enabled: !!token,
  })

  const { data: folders = [] } = useQuery({
    queryKey: ['folders', token],
    queryFn: () => getFolders(token),
    enabled: !!token,
  })

  const bookmarks = bm?.data ?? []
  const total = bm?.meta.total ?? 0
  const totalPages = Math.ceil(total / PAGE_LIMIT_DEFAULT)

  const addMutation = useMutation({
    mutationFn: () =>
      createBookmark(token, {
        url: newUrl,
        title: newTitle || undefined,
        folderId: newFolder || undefined,
        tags: newTags ? parseTags(newTags) : undefined,
      }),
    onSuccess: (bookmark) => {
      queryClient.setQueryData<BookmarkList>(
        ['bookmarks', token, page, filterFolder, search],
        (prev) =>
          prev
            ? { data: [bookmark, ...prev.data], meta: { ...prev.meta, total: prev.meta.total + 1 } }
            : { data: [bookmark], meta: { total: 1, page: 1, limit: PAGE_LIMIT_DEFAULT } }
      )
      setShowAdd(false)
      setNewUrl('')
      setNewTitle('')
      setNewFolder('')
      setNewTags('')
    },
  })

  const deleteMutation = useMutation({
    mutationFn: (id: string) => deleteBookmark(token, id),
    onSuccess: (_, id) => {
      queryClient.setQueryData<BookmarkList>(
        ['bookmarks', token, page, filterFolder, search],
        (prev) =>
          prev
            ? {
                data: prev.data.filter((b: Bookmark) => b.id !== id),
                meta: { ...prev.meta, total: prev.meta.total - 1 },
              }
            : prev
      )
    },
  })

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold">Bookmarks</h1>
        <button
          onClick={() => setShowAdd((v) => !v)}
          className="bg-blue-600 text-white rounded-lg px-4 py-2 text-sm font-medium hover:bg-blue-700"
        >
          {showAdd ? 'Cancel' : '+ Add'}
        </button>
      </div>

      {showAdd && (
        <form
          onSubmit={(e) => {
            e.preventDefault()
            addMutation.mutate()
          }}
          className="bg-white border border-gray-200 rounded-xl p-4 mb-6 flex flex-col gap-3"
        >
          <input
            type="url"
            value={newUrl}
            onChange={(e) => setNewUrl(e.target.value)}
            required
            placeholder="URL"
            className="border border-gray-300 rounded-lg px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-blue-500"
          />
          <input
            type="text"
            value={newTitle}
            onChange={(e) => setNewTitle(e.target.value)}
            placeholder="Title (optional)"
            className="border border-gray-300 rounded-lg px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-blue-500"
          />
          <select
            value={newFolder}
            onChange={(e) => setNewFolder(e.target.value)}
            className="border border-gray-300 rounded-lg px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-blue-500 text-gray-700"
          >
            <option value="">No folder</option>
            {folders.map((f) => (
              <option key={f.id} value={f.id}>
                {f.name}
              </option>
            ))}
          </select>
          <input
            type="text"
            value={newTags}
            onChange={(e) => setNewTags(e.target.value)}
            placeholder="Tags (comma separated)"
            className="border border-gray-300 rounded-lg px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-blue-500"
          />
          {addMutation.error instanceof Error && (
            <p className="text-red-500 text-sm">{addMutation.error.message}</p>
          )}
          <button
            type="submit"
            disabled={addMutation.isPending}
            className="bg-blue-600 text-white rounded-lg py-2 text-sm font-medium hover:bg-blue-700 disabled:opacity-50"
          >
            {addMutation.isPending ? 'Saving…' : 'Save Bookmark'}
          </button>
        </form>
      )}

      <div className="flex gap-2 mb-4">
        <input
          type="text"
          value={search}
          onChange={(e) => {
            setSearch(e.target.value)
            setPage(1)
          }}
          placeholder="Search bookmarks…"
          className="flex-1 border border-gray-300 rounded-lg px-4 py-2 text-sm outline-none focus:ring-2 focus:ring-blue-500"
        />
        <select
          value={filterFolder}
          onChange={(e) => {
            setFilterFolder(e.target.value)
            setPage(1)
          }}
          className="border border-gray-300 rounded-lg px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-blue-500 text-gray-700"
        >
          <option value="">All folders</option>
          {folders.map((f) => (
            <option key={f.id} value={f.id}>
              {f.name}
            </option>
          ))}
        </select>
      </div>

      {loadError instanceof Error && (
        <p className="text-red-500 text-sm mb-4">{loadError.message}</p>
      )}

      <ul className="flex flex-col gap-3">
        {bookmarks.map((b) => (
          <li
            key={b.id}
            className="bg-white border border-gray-200 rounded-xl px-4 py-3 flex gap-3 items-start"
          >
            {b.favicon && (
              /* eslint-disable-next-line @next/next/no-img-element */
              <img src={b.favicon} alt={b.url} className="w-4 h-4 mt-0.5 flex-shrink-0" />
            )}
            <div className="flex-1 min-w-0">
              <a
                href={b.url}
                target="_blank"
                rel="noopener noreferrer"
                className="text-sm font-medium text-blue-600 hover:underline truncate block"
              >
                {b.title ?? b.url}
              </a>
              <p className="text-xs text-gray-400 truncate">{b.url}</p>
              {b.tags.length > 0 && (
                <div className="flex gap-1 flex-wrap mt-1">
                  {b.tags.map((t) => (
                    <span
                      key={t}
                      className="bg-gray-100 text-gray-600 text-xs rounded px-1.5 py-0.5"
                    >
                      {t}
                    </span>
                  ))}
                </div>
              )}
            </div>
            <button
              onClick={() => deleteMutation.mutate(b.id)}
              className="text-gray-300 hover:text-red-400 text-lg leading-none flex-shrink-0"
            >
              ×
            </button>
          </li>
        ))}
        {bookmarks.length === 0 && (
          <li className="text-sm text-gray-400 text-center py-12">No bookmarks yet</li>
        )}
      </ul>

      {totalPages > 1 && (
        <div className="flex justify-center gap-2 mt-6">
          <button
            onClick={() => setPage((p) => p - 1)}
            disabled={page === 1}
            className="px-3 py-1.5 text-sm border border-gray-300 rounded-lg disabled:opacity-40 hover:bg-gray-50"
          >
            Prev
          </button>
          <span className="text-sm text-gray-500 self-center">
            {page} / {totalPages}
          </span>
          <button
            onClick={() => setPage((p) => p + 1)}
            disabled={page >= totalPages}
            className="px-3 py-1.5 text-sm border border-gray-300 rounded-lg disabled:opacity-40 hover:bg-gray-50"
          >
            Next
          </button>
        </div>
      )}
    </div>
  )
}
