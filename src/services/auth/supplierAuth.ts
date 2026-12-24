import type { SupplierAuthPrincipal } from '../../types/auth'

export interface SupplierAuthContext {
  principal: SupplierAuthPrincipal | null
}
