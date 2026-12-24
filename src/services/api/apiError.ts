import axios from 'axios'

export type ApiErrorKind = 'http' | 'network' | 'timeout' | 'unknown'

export interface ApiErrorPayload {
  kind: ApiErrorKind
  message: string
  status?: number
  code?: string
}

export class ApiError extends Error {
  readonly kind: ApiErrorKind
  readonly status?: number
  readonly code?: string

  constructor(payload: ApiErrorPayload) {
    super(payload.message)
    this.name = 'ApiError'
    this.kind = payload.kind
    this.status = payload.status
    this.code = payload.code
  }
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

function getString(value: unknown): string | undefined {
  return typeof value === 'string' && value.trim() ? value : undefined
}

export function normalizeApiError(error: unknown): ApiError {
  if (!axios.isAxiosError(error)) {
    return new ApiError({
      kind: 'unknown',
      message: 'An unexpected error occurred while contacting StockPilot.',
    })
  }

  if (error.code === 'ECONNABORTED' || error.code === 'ETIMEDOUT') {
    return new ApiError({
      kind: 'timeout',
      message: 'The StockPilot request timed out. Please try again.',
    })
  }

  if (!error.response) {
    return new ApiError({
      kind: 'network',
      message:
        'Unable to reach the StockPilot service. Check your network connection.',
    })
  }

  const data = isRecord(error.response.data) ? error.response.data : undefined
  const message = getString(data?.message)
  const code = getString(data?.code)

  return new ApiError({
    kind: 'http',
    message: message ?? 'The StockPilot service returned an error.',
    status: error.response.status,
    ...(code ? { code } : {}),
  })
}
