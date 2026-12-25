import { env } from '@/shared/config/env'
import { ApiError, type ErrorEnvelope } from './errors'

type Envelope<T> = {
  code: number
  message: string
  data: T
}

export type ApiResult<T> = {
  data: T
  message: string
}

export const mapResult = <T, U>({ data, message }: ApiResult<T>, fn: (data: T) => U): ApiResult<U> => ({
  data: fn(data),
  message,
})

let refreshing: Promise<unknown> | null = null

async function send(path: string, init: RequestInit) {
  try {
    return await fetch(env.API_URL + path, {
      ...init,
      credentials: 'include',
      headers: init.body instanceof FormData ? init.headers : { 'Content-Type': 'application/json', ...init.headers },
    })
  } catch {
    throw new ApiError(0, null)
  }
}

async function request<T>(path: string, init: RequestInit = {}, retry = true): Promise<ApiResult<T>> {
  const res = await send(path, init)

  if (res.ok) {
    if (res.status === 204) return { data: undefined as T, message: '' }
    const body = (await res.json()) as Envelope<T>
    return { data: body.data, message: body.message }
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
  body: body === undefined || body instanceof FormData ? body : JSON.stringify(body),
})

export const api = {
  get: async <T>(path: string) => (await request<T>(path)).data,
  post: <T>(path: string, body?: unknown) => request<T>(path, withBody('POST', body)),
  put: <T>(path: string, body?: unknown) => request<T>(path, withBody('PUT', body)),
  patch: <T>(path: string, body?: unknown) => request<T>(path, withBody('PATCH', body)),
  delete: <T>(path: string) => request<T>(path, { method: 'DELETE' }),
}
