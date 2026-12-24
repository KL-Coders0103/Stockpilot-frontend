import axios, { type AxiosInstance, type AxiosRequestConfig } from 'axios'
import { environment } from '../../constants/environment'
import { normalizeApiError } from './apiError'

export function createHttpClient(baseURL: string): AxiosInstance {
  const client = axios.create({
    baseURL,
    timeout: 15_000,
    headers: {
      Accept: 'application/json',
    },
  })

  client.interceptors.response.use(
    (response) => response,
    (error: unknown) => Promise.reject(normalizeApiError(error)),
  )

  return client
}

export const httpClient = createHttpClient(environment.apiBaseUrl)

export type ApiRequestConfig = AxiosRequestConfig
