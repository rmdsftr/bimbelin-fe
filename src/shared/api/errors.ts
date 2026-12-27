export type ErrStatus =
  | 'NOT_FOUND'
  | 'BAD_REQUEST'
  | 'UNAUTHORIZED'
  | 'TOKEN_EXPIRED'
  | 'FORBIDDEN'
  | 'CONFLICT'
  | 'INTERNAL_SERVER_ERROR'
  | 'NETWORK_ERROR'

export type ErrorEnvelope = {
  request_id: string
  status: ErrStatus
  message: string
  data?: unknown
}

const MESSAGE = {
  network: 'Tidak dapat terhubung ke server. Periksa koneksi internet kamu lalu coba lagi.',
  unavailable: 'Server sedang tidak dapat dihubungi. Coba lagi sebentar lagi.',
  server: 'Terjadi kesalahan pada server. Coba lagi sebentar lagi.',
  unknown: 'Terjadi kesalahan yang tidak terduga. Coba lagi.',
}

const fallbackMessage = (httpStatus: number) => {
  if (httpStatus === 0) return MESSAGE.network
  if (httpStatus === 502 || httpStatus === 503 || httpStatus === 504) return MESSAGE.unavailable
  return MESSAGE.server
}

const fallbackStatus = (httpStatus: number): ErrStatus =>
  httpStatus === 0 ? 'NETWORK_ERROR' : 'INTERNAL_SERVER_ERROR'

export class ApiError extends Error {
  readonly httpStatus: number
  readonly status: ErrStatus
  readonly requestId?: string
  readonly data?: unknown
  readonly retryAfter?: number

  constructor(httpStatus: number, body: ErrorEnvelope | null, retryAfter?: number) {
    super(body?.message ?? fallbackMessage(httpStatus))
    this.name = 'ApiError'
    this.httpStatus = httpStatus
    this.status = body?.status ?? fallbackStatus(httpStatus)
    this.requestId = body?.request_id
    this.data = body?.data
    this.retryAfter = retryAfter
  }
}

export const isApiError = (err: unknown): err is ApiError => err instanceof ApiError

export const isServerDown = (err: unknown) =>
  isApiError(err) && [0, 502, 503, 504].includes(err.httpStatus)

export const isUnauthenticated = (err: unknown) =>
  isApiError(err) && (err.status === 'UNAUTHORIZED' || err.status === 'TOKEN_EXPIRED')

export const toErrorMessage = (err: unknown) => (isApiError(err) ? err.message : MESSAGE.unknown)

export const notifyError = (onError: (message: string) => void, error: unknown) => {
  if (!isUnauthenticated(error)) onError(toErrorMessage(error))
}
