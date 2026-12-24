import { AxiosError, type AxiosAdapter } from 'axios'
import { businessApiClient } from '../src/services/api/businessApiClient'
import { supplierApiClient } from '../src/services/supplier-portal/supplierApiClient'

const networkFailure: AxiosAdapter = async (config) => {
  throw new AxiosError('Network Error', 'ERR_NETWORK', config)
}

describe('API client error normalization', () => {
  it.each([
    ['business', businessApiClient],
    ['supplier', supplierApiClient],
  ])('normalizes network failures for the %s client', async (_name, client) => {
    await expect(
      client.get('/test', { adapter: networkFailure }),
    ).rejects.toMatchObject({
      name: 'ApiError',
      kind: 'network',
    })
  })
})
