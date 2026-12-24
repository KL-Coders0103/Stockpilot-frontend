import { environment } from '../../constants/environment'
import { createHttpClient } from '../api/httpClient'

export const supplierApiClient = createHttpClient(
  `${environment.apiBaseUrl}/supplier-portal`,
)
