const ACCESS_TOKEN = 'accessToken'
const REFRESH_TOKEN = 'refreshToken'

export async function getTokens(): Promise<{
  accessToken: string | null
  refreshToken: string | null
}> {
  const result = await chrome.storage.local.get([ACCESS_TOKEN, REFRESH_TOKEN])
  return {
    accessToken: result[ACCESS_TOKEN] ?? null,
    refreshToken: result[REFRESH_TOKEN] ?? null,
  }
}

export async function setTokens(accessToken: string, refreshToken: string): Promise<void> {
  await chrome.storage.local.set({ [ACCESS_TOKEN]: accessToken, [REFRESH_TOKEN]: refreshToken })
}

export async function clearTokens(): Promise<void> {
  await chrome.storage.local.remove([ACCESS_TOKEN, REFRESH_TOKEN])
}
