import { useState } from 'react'
import type { Folder, CreateBookmarkData } from '../api'
import { parseTags } from '@focusmark/utils'

interface Props {
  url: string
  title: string
  folders: Folder[]
  onSave: (data: CreateBookmarkData) => Promise<void>
  onLogout: () => void
  error: string | null
  hideHeader?: boolean
}

export default function BookmarkForm({
  url,
  title: initialTitle,
  folders,
  onSave,
  onLogout,
  error,
  hideHeader,
}: Props) {
  const [bookmarkUrl, setBookmarkUrl] = useState(url)
  const [bookmarkTitle, setBookmarkTitle] = useState(initialTitle)
  const [folderId, setFolderId] = useState('')
  const [tags, setTags] = useState('')
  const [loading, setLoading] = useState(false)

  async function handleSubmit(e: { preventDefault(): void }) {
    e.preventDefault()
    setLoading(true)
    await onSave({
      url: bookmarkUrl,
      title: bookmarkTitle || undefined,
      folderId: folderId || undefined,
      tags: tags ? parseTags(tags) : undefined,
    })
    setLoading(false)
  }

  return (
    <div className="p-4">
      {!hideHeader && (
        <div className="flex items-center justify-between mb-4">
          <h1 className="text-base font-bold text-gray-900">Save Bookmark</h1>
          <button onClick={onLogout} className="text-xs text-gray-400 hover:text-gray-600">
            Sign out
          </button>
        </div>
      )}

      <form onSubmit={handleSubmit} className="flex flex-col gap-3">
        <input
          type="url"
          value={bookmarkUrl}
          onChange={(e) => setBookmarkUrl(e.target.value)}
          required
          placeholder="URL"
          className="border border-gray-300 rounded px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-blue-500"
        />
        <input
          type="text"
          value={bookmarkTitle}
          onChange={(e) => setBookmarkTitle(e.target.value)}
          placeholder="Title (optional)"
          className="border border-gray-300 rounded px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-blue-500"
        />
        <select
          value={folderId}
          onChange={(e) => setFolderId(e.target.value)}
          className="border border-gray-300 rounded px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-blue-500 text-gray-700"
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
          value={tags}
          onChange={(e) => setTags(e.target.value)}
          placeholder="Tags (comma separated)"
          className="border border-gray-300 rounded px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-blue-500"
        />
        {error && <p className="text-red-500 text-xs">{error}</p>}
        <button
          type="submit"
          disabled={loading}
          className="bg-blue-600 text-white rounded py-2 text-sm font-medium hover:bg-blue-700 disabled:opacity-50"
        >
          {loading ? 'Saving...' : 'Save Bookmark'}
        </button>
      </form>
    </div>
  )
}
