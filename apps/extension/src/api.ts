export type { Folder, Bookmark, CreateBookmarkData, TokenPair, Focus } from '@focusmark/types'

import type { TokenPair, Folder, Bookmark, CreateBookmarkData, Focus } from '@focusmark/types'

const API_URL = (import.meta.env.VITE_API_URL as string | undefined) ?? 'http://localhost:3001'

export async function login(email: string, password: string): Promise<TokenPair> {
  const res = await fetch(`${API_URL}/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, password }),
  })
  if (!res.ok) throw new Error('Invalid credentials')
  return res.json()
}

export async function refreshTokens(refreshToken: string): Promise<TokenPair> {
  const res = await fetch(`${API_URL}/auth/refresh`, {
    method: 'POST',
    headers: { 'x-refresh-token': refreshToken },
  })
  if (!res.ok) throw new Error('Session expired')
  return res.json()
}

export async function getFolders(accessToken: string): Promise<Folder[]> {
  const res = await fetch(`${API_URL}/folders`, {
    headers: { Authorization: `Bearer ${accessToken}` },
  })
  if (res.status === 401) throw new Error('Unauthorized')
  return res.json()
}

export async function createBookmark(accessToken: string, data: CreateBookmarkData): Promise<void> {
  const res = await fetch(`${API_URL}/bookmarks`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${accessToken}`,
    },
    body: JSON.stringify(data),
  })
  if (res.status === 401) throw new Error('Unauthorized')
  if (!res.ok) throw new Error('Failed to save bookmark')
}

export async function getBookmarks(
  accessToken: string,
  page = 1
): Promise<{ data: Bookmark[]; meta: { total: number } }> {
  const res = await fetch(`${API_URL}/bookmarks?page=${page}&limit=20`, {
    headers: { Authorization: `Bearer ${accessToken}` },
  })
  if (res.status === 401) throw new Error('Unauthorized')
  return res.json()
}

export async function deleteBookmark(accessToken: string, id: string): Promise<void> {
  const res = await fetch(`${API_URL}/bookmarks/${id}`, {
    method: 'DELETE',
    headers: { Authorization: `Bearer ${accessToken}` },
  })
  if (res.status === 401) throw new Error('Unauthorized')
}

export async function getFocuses(accessToken: string): Promise<Focus[]> {
  const res = await fetch(`${API_URL}/focus`, {
    headers: { Authorization: `Bearer ${accessToken}` },
  })
  if (res.status === 401) throw new Error('Unauthorized')
  return res.json()
}

export async function createFocus(accessToken: string, title: string): Promise<Focus> {
  const res = await fetch(`${API_URL}/focus`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${accessToken}`,
    },
    body: JSON.stringify({ title }),
  })
  if (res.status === 401) throw new Error('Unauthorized')
  if (!res.ok) throw new Error('Failed to add focus')
  return res.json()
}

export async function updateFocus(accessToken: string, id: string, done: boolean): Promise<Focus> {
  const res = await fetch(`${API_URL}/focus/${id}`, {
    method: 'PATCH',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${accessToken}`,
    },
    body: JSON.stringify({ done }),
  })
  if (res.status === 401) throw new Error('Unauthorized')
  if (!res.ok) throw new Error('Failed to update focus')
  return res.json()
}

export async function deleteFocus(accessToken: string, id: string): Promise<void> {
  const res = await fetch(`${API_URL}/focus/${id}`, {
    method: 'DELETE',
    headers: { Authorization: `Bearer ${accessToken}` },
  })
  if (res.status === 401) throw new Error('Unauthorized')
}
