import { env } from '@/shared/config/env'
import { ApiError, type ErrorEnvelope } from './errors'

type Envelope<T> = {
  code: number
  message: string
  data: T
}

let refreshing: Promise<void> | null = null

async function send(path: string, init: RequestInit) {
  try {
    return await fetch(env.API_URL + path, {
      ...init,
      credentials: 'include',
      headers: { 'Content-Type': 'application/json', ...init.headers },
    })
  } catch {
    throw new ApiError(0, null)
  }
}

async function request<T>(path: string, init: RequestInit = {}, retry = true): Promise<T> {
  const res = await send(path, init)

  if (res.ok) {
    if (res.status === 204) return undefined as T
    const body = (await res.json()) as Envelope<T>
    return body.data
  }

  const body = (await res.json().catch(() => null)) as ErrorEnvelope | null

  if (body?.status === 'TOKEN_EXPIRED' && retry) {
    refreshing ??= request<void>('/auth/refresh', { method: 'POST' }, false).finally(() => {
      refreshing = null
    })
    await refreshing
    return request<T>(path, init, false)
  }

  throw new ApiError(res.status, body)
}

const withBody = (method: string, body: unknown): RequestInit => ({
  method,
  body: body === undefined ? undefined : JSON.stringify(body),
})

export const api = {
  get: <T>(path: string) => request<T>(path),
  post: <T>(path: string, body?: unknown) => request<T>(path, withBody('POST', body)),
  put: <T>(path: string, body?: unknown) => request<T>(path, withBody('PUT', body)),
  patch: <T>(path: string, body?: unknown) => request<T>(path, withBody('PATCH', body)),
  delete: <T>(path: string) => request<T>(path, { method: 'DELETE' }),
}
