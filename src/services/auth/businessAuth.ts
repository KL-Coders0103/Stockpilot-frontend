import type { BusinessAuthPrincipal } from '../../types/auth'

export interface BusinessAuthContext {
  principal: BusinessAuthPrincipal | null
}
