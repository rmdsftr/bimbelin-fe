import { env } from '@/shared/config/env'
import { ApiError, type ErrorEnvelope } from './errors'

type Envelope<T> = {
  code: number
  message: string
  data: T
}

export type ApiFile = {
  blob: Blob
  filename: string | null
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
  } catch (err) {
    if (init.signal?.aborted) throw err
    throw new ApiError(0, null)
  }
}

const refreshSession = () => {
  refreshing ??= request<void>('/auth/refresh', { method: 'POST' }, false).finally(() => {
    refreshing = null
  })
  return refreshing
}

const toRetryAfter = (value: string | null) => {
  const detik = Number(value)
  return value && Number.isFinite(detik) ? detik : undefined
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
    await refreshSession()
    return request<T>(path, init, false)
  }

  throw new ApiError(res.status, body, toRetryAfter(res.headers.get('Retry-After')))
}

const withBody = (method: string, body: unknown): RequestInit => ({
  method,
  body: body === undefined || body instanceof FormData ? body : JSON.stringify(body),
})

async function stream(path: string, body: unknown, signal: AbortSignal, retry = true): Promise<Response> {
  const res = await send(path, { ...withBody('POST', body), signal })

  if (res.ok && res.headers.get('Content-Type')?.includes('text/event-stream')) return res

  const error = (await res.json().catch(() => null)) as ErrorEnvelope | null

  if (error?.status === 'TOKEN_EXPIRED' && retry) {
    await refreshSession()
    return stream(path, body, signal, false)
  }

  throw new ApiError(res.status, error)
}

const toFilename = (disposition: string | null) => disposition?.match(/filename="?([^";]+)"?/i)?.[1] ?? null

async function download(path: string, retry = true): Promise<ApiFile> {
  const res = await send(path, {})

  if (res.ok) {
    const blob = await res.blob().catch(() => {
      throw new ApiError(0, null)
    })
    return { blob, filename: toFilename(res.headers.get('Content-Disposition')) }
  }

  const error = (await res.json().catch(() => null)) as ErrorEnvelope | null

  if (error?.status === 'TOKEN_EXPIRED' && retry) {
    await refreshSession()
    return download(path, false)
  }

  throw new ApiError(res.status, error)
}

export const api = {
  get: async <T>(path: string) => (await request<T>(path)).data,
  post: <T>(path: string, body?: unknown) => request<T>(path, withBody('POST', body)),
  put: <T>(path: string, body?: unknown) => request<T>(path, withBody('PUT', body)),
  patch: <T>(path: string, body?: unknown) => request<T>(path, withBody('PATCH', body)),
  delete: <T>(path: string) => request<T>(path, { method: 'DELETE' }),
  stream,
  download,
}
