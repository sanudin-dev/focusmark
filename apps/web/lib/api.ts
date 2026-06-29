export type {
  TokenPair,
  Focus,
  Folder,
  Bookmark,
  BookmarkList,
  CreateBookmarkData,
  PaginatedResponse,
} from '@focusmark/types'

import type { TokenPair, Focus, Folder, Bookmark, BookmarkList } from '@focusmark/types'

const BASE = process.env.NEXT_PUBLIC_API_URL!

async function req<T>(path: string, init?: RequestInit): Promise<T> {
  const res = await fetch(`${BASE}${path}`, {
    ...init,
    credentials: 'include',
    headers: { 'Content-Type': 'application/json', ...init?.headers },
  })
  if (!res.ok) {
    const body = (await res.json().catch(() => ({}))) as { message?: string }
    throw new Error(body.message ?? res.statusText)
  }
  if (res.status === 204) return undefined as T
  return res.json() as Promise<T>
}

function authHeader(token: string): Record<string, string> {
  return { Authorization: `Bearer ${token}` }
}

// ─── Auth ────────────────────────────────────────────────────────────────────

export function register(email: string, password: string): Promise<TokenPair> {
  return req('/auth/register', { method: 'POST', body: JSON.stringify({ email, password }) })
}

export function login(email: string, password: string): Promise<TokenPair> {
  return req('/auth/login', { method: 'POST', body: JSON.stringify({ email, password }) })
}

export function refreshTokens(): Promise<TokenPair> {
  return req('/auth/refresh', { method: 'POST' })
}

export function logout(token: string): Promise<void> {
  return req('/auth/logout', { method: 'POST', headers: authHeader(token) })
}

// ─── Focus ───────────────────────────────────────────────────────────────────

export function getFocuses(token: string): Promise<Focus[]> {
  return req('/focus', { headers: authHeader(token) })
}

export function createFocus(token: string, title: string): Promise<Focus> {
  return req('/focus', {
    method: 'POST',
    body: JSON.stringify({ title }),
    headers: authHeader(token),
  })
}

export function updateFocus(token: string, id: string, done: boolean): Promise<Focus> {
  return req(`/focus/${id}`, {
    method: 'PATCH',
    body: JSON.stringify({ done }),
    headers: authHeader(token),
  })
}

export function deleteFocus(token: string, id: string): Promise<void> {
  return req(`/focus/${id}`, { method: 'DELETE', headers: authHeader(token) })
}

// ─── Folders ─────────────────────────────────────────────────────────────────

export function getFolders(token: string): Promise<Folder[]> {
  return req('/folders', { headers: authHeader(token) })
}

export function createFolder(token: string, name: string): Promise<Folder> {
  return req('/folders', {
    method: 'POST',
    body: JSON.stringify({ name }),
    headers: authHeader(token),
  })
}

// ─── Bookmarks ───────────────────────────────────────────────────────────────

export function getBookmarks(
  token: string,
  page = 1,
  folderId?: string,
  search?: string
): Promise<BookmarkList> {
  const params = new URLSearchParams({ page: String(page), limit: '20' })
  if (folderId) params.set('folderId', folderId)
  if (search) params.set('q', search)
  return req(`/bookmarks?${params}`, { headers: authHeader(token) })
}

export function createBookmark(
  token: string,
  data: { url: string; title?: string; folderId?: string; tags?: string[] }
): Promise<Bookmark> {
  return req('/bookmarks', {
    method: 'POST',
    body: JSON.stringify(data),
    headers: authHeader(token),
  })
}

export function deleteBookmark(token: string, id: string): Promise<void> {
  return req(`/bookmarks/${id}`, { method: 'DELETE', headers: authHeader(token) })
}
