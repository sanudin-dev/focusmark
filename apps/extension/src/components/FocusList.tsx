import { useEffect, useState } from 'react'
import { getFocuses, createFocus, updateFocus, deleteFocus } from '../api'
import type { Focus } from '../api'
import { MAX_FOCUSES } from '@focusmark/constants'
import { formatResetCountdown } from '@focusmark/utils'

interface Props {
  accessToken: string
  onUnauthorized: () => void
}

export default function FocusList({ accessToken, onUnauthorized }: Props) {
  const [focuses, setFocuses] = useState<Focus[]>([])
  const [newTitle, setNewTitle] = useState('')
  const [adding, setAdding] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [countdown, setCountdown] = useState('')

  useEffect(() => {
    getFocuses(accessToken)
      .then(setFocuses)
      .catch((e: Error) => {
        if (e.message === 'Unauthorized') onUnauthorized()
      })
  }, [accessToken, onUnauthorized])

  useEffect(() => {
    function update() {
      setCountdown(formatResetCountdown(new Date()))
    }
    update()
    const id = setInterval(update, 60_000)
    return () => clearInterval(id)
  }, [])

  async function handleAdd(e: React.FormEvent) {
    e.preventDefault()
    if (!newTitle.trim()) return
    setError(null)
    setAdding(true)
    try {
      const focus = await createFocus(accessToken, newTitle.trim())
      setFocuses((prev) => [...prev, focus])
      setNewTitle('')
    } catch (err) {
      if (err instanceof Error && err.message === 'Unauthorized') {
        onUnauthorized()
      } else {
        setError(err instanceof Error ? err.message : 'Failed to add focus')
      }
    } finally {
      setAdding(false)
    }
  }

  async function handleToggle(id: string, done: boolean) {
    try {
      const updated = await updateFocus(accessToken, id, !done)
      setFocuses((prev) => prev.map((f) => (f.id === updated.id ? updated : f)))
    } catch (err) {
      if (err instanceof Error && err.message === 'Unauthorized') onUnauthorized()
    }
  }

  async function handleDelete(id: string) {
    try {
      await deleteFocus(accessToken, id)
      setFocuses((prev) => prev.filter((f) => f.id !== id))
    } catch (err) {
      if (err instanceof Error && err.message === 'Unauthorized') onUnauthorized()
    }
  }

  const canAdd = focuses.length < MAX_FOCUSES

  return (
    <div className="flex flex-col gap-3 p-4">
      <div className="flex items-baseline justify-between">
        <span className="text-sm font-semibold text-gray-700">Today&apos;s Focus</span>
        <span className="text-xs text-gray-400">{countdown}</span>
      </div>

      <ul className="flex flex-col gap-2">
        {focuses.map((f) => (
          <li
            key={f.id}
            className="flex items-center gap-2 bg-white border border-gray-200 rounded-lg px-3 py-2"
          >
            <input
              type="checkbox"
              checked={f.done}
              onChange={() => handleToggle(f.id, f.done)}
              className="w-4 h-4 accent-blue-600 cursor-pointer flex-shrink-0"
            />
            <span
              className={`flex-1 text-xs ${f.done ? 'line-through text-gray-400' : 'text-gray-800'}`}
            >
              {f.title}
            </span>
            <button
              onClick={() => handleDelete(f.id)}
              className="text-gray-300 hover:text-red-400 text-base leading-none flex-shrink-0"
            >
              ×
            </button>
          </li>
        ))}
        {focuses.length === 0 && (
          <li className="text-xs text-gray-400 text-center py-6">
            No focuses yet — add up to {MAX_FOCUSES} for today
          </li>
        )}
      </ul>

      {canAdd ? (
        <form onSubmit={handleAdd} className="flex gap-2">
          <input
            type="text"
            value={newTitle}
            onChange={(e) => setNewTitle(e.target.value)}
            placeholder="Add a focus…"
            className="flex-1 border border-gray-300 rounded-lg px-3 py-1.5 text-xs outline-none focus:ring-2 focus:ring-blue-500"
          />
          <button
            type="submit"
            disabled={adding || !newTitle.trim()}
            className="bg-blue-600 text-white rounded-lg px-3 py-1.5 text-xs font-medium hover:bg-blue-700 disabled:opacity-50"
          >
            {adding ? '…' : 'Add'}
          </button>
        </form>
      ) : (
        <p className="text-xs text-gray-400 text-center">Max {MAX_FOCUSES} focuses per day</p>
      )}

      {error && <p className="text-red-500 text-xs">{error}</p>}
    </div>
  )
}
