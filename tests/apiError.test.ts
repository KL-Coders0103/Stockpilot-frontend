import { normalizeApiError } from '../src/services/api/apiError'

describe('normalizeApiError', () => {
  it('normalizes HTTP errors and preserves documented status, code, and message', () => {
    const error = normalizeApiError({
      isAxiosError: true,
      response: {
        status: 422,
        data: {
          code: 'INVALID_OPERATION',
          message: 'The operation is invalid.',
          internalDetails: 'must not be exposed',
        },
      },
    })

    expect(error.kind).toBe('http')
    expect(error.status).toBe(422)
    expect(error.code).toBe('INVALID_OPERATION')
    expect(error.message).toBe('The operation is invalid.')
    expect(error.message).not.toContain('must not be exposed')
  })

  it('normalizes request timeouts separately from network failures', () => {
    const timeout = normalizeApiError({
      isAxiosError: true,
      code: 'ECONNABORTED',
      message: 'timeout of 15000ms exceeded',
    })
    const network = normalizeApiError({
      isAxiosError: true,
      code: 'ERR_NETWORK',
      message: 'Network Error',
    })

    expect(timeout.kind).toBe('timeout')
    expect(network.kind).toBe('network')
  })

  it('does not expose arbitrary non-Axios error details', () => {
    const error = normalizeApiError(new Error('sensitive internal detail'))

    expect(error.kind).toBe('unknown')
    expect(error.message).not.toContain('sensitive internal detail')
  })
})
