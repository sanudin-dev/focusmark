'use client'

import { useEffect, useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { getFocuses, createFocus, updateFocus, deleteFocus } from '@/lib/api'
import type { Focus } from '@/lib/api'
import { useAuthStore } from '@/lib/auth-store'
import { MAX_FOCUSES } from '@focusmark/constants'
import { formatResetCountdown } from '@focusmark/utils'

function useCountdown() {
  const [label, setLabel] = useState('')

  useEffect(() => {
    function update() {
      setLabel(formatResetCountdown(new Date()))
    }
    update()
    const id = setInterval(update, 60_000)
    return () => clearInterval(id)
  }, [])

  return label
}

export default function DashboardPage() {
  const token = useAuthStore((s) => s.accessToken)!
  const [newTitle, setNewTitle] = useState('')
  const countdown = useCountdown()
  const queryClient = useQueryClient()

  const { data: focuses = [], error: loadError } = useQuery({
    queryKey: ['focuses', token],
    queryFn: () => getFocuses(token),
    enabled: !!token,
  })

  const addMutation = useMutation({
    mutationFn: (title: string) => createFocus(token, title),
    onSuccess: (focus) => {
      queryClient.setQueryData<Focus[]>(['focuses', token], (prev = []) => [...prev, focus])
      setNewTitle('')
    },
  })

  const toggleMutation = useMutation({
    mutationFn: ({ id, done }: { id: string; done: boolean }) => updateFocus(token, id, done),
    onSuccess: (updated) => {
      queryClient.setQueryData<Focus[]>(['focuses', token], (prev = []) =>
        prev.map((f) => (f.id === updated.id ? updated : f))
      )
    },
  })

  const deleteMutation = useMutation({
    mutationFn: (id: string) => deleteFocus(token, id),
    onSuccess: (_, id) => {
      queryClient.setQueryData<Focus[]>(['focuses', token], (prev = []) =>
        prev.filter((f) => f.id !== id)
      )
    },
  })

  async function handleAdd(e: { preventDefault(): void }) {
    e.preventDefault()
    if (!newTitle.trim()) return
    await addMutation.mutateAsync(newTitle.trim())
  }

  const canAdd = focuses.length < MAX_FOCUSES
  const displayError =
    (loadError instanceof Error ? loadError.message : null) ??
    (addMutation.error instanceof Error ? addMutation.error.message : null)

  return (
    <div>
      <div className="flex items-baseline justify-between mb-6">
        <h1 className="text-2xl font-bold">Today&apos;s Focus</h1>
        <span className="text-sm text-gray-400">{countdown}</span>
      </div>

      <ul className="flex flex-col gap-3 mb-6">
        {focuses.map((f) => (
          <li
            key={f.id}
            className="flex items-center gap-3 bg-white rounded-xl border border-gray-200 px-4 py-3"
          >
            <input
              type="checkbox"
              checked={f.done}
              onChange={() => toggleMutation.mutate({ id: f.id, done: !f.done })}
              className="w-5 h-5 accent-blue-600 cursor-pointer"
            />
            <span
              className={`flex-1 text-sm ${f.done ? 'line-through text-gray-400' : 'text-gray-900'}`}
            >
              {f.title}
            </span>
            <button
              onClick={() => deleteMutation.mutate(f.id)}
              className="text-gray-300 hover:text-red-400 text-lg leading-none"
            >
              ×
            </button>
          </li>
        ))}
        {focuses.length === 0 && (
          <li className="text-sm text-gray-400 text-center py-8">
            No focuses yet — add up to {MAX_FOCUSES} for today
          </li>
        )}
      </ul>

      {canAdd && (
        <form onSubmit={handleAdd} className="flex gap-2">
          <input
            type="text"
            value={newTitle}
            onChange={(e) => setNewTitle(e.target.value)}
            placeholder="Add a focus…"
            className="flex-1 border border-gray-300 rounded-lg px-4 py-2 text-sm outline-none focus:ring-2 focus:ring-blue-500"
          />
          <button
            type="submit"
            disabled={addMutation.isPending || !newTitle.trim()}
            className="bg-blue-600 text-white rounded-lg px-4 py-2 text-sm font-medium hover:bg-blue-700 disabled:opacity-50"
          >
            Add
          </button>
        </form>
      )}
      {!canAdd && (
        <p className="text-sm text-gray-400 text-center">Max {MAX_FOCUSES} focuses per day</p>
      )}
      {displayError && <p className="text-red-500 text-sm mt-2">{displayError}</p>}
    </div>
  )
}
