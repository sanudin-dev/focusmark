export interface TokenPair {
  accessToken: string
  refreshToken: string
}

export interface Focus {
  id: string
  title: string
  done: boolean
  date: string
}

export interface Folder {
  id: string
  name: string
}

export interface Bookmark {
  id: string
  url: string
  title: string | null
  description: string | null
  favicon: string | null
  tags: string[]
  folderId: string | null
  createdAt: string
}

export interface PaginatedResponse<T> {
  data: T[]
  meta: {
    total: number
    page: number
    limit: number
  }
}

export type BookmarkList = PaginatedResponse<Bookmark>

export interface CreateBookmarkData {
  url: string
  title?: string
  description?: string
  folderId?: string
  tags?: string[]
}
