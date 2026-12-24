export type BusinessRole = 'OWNER' | 'MANAGER' | 'INVENTORY_STAFF' | 'CASHIER'

export interface BusinessAuthPrincipal {
  businessId: string
  principalId: string
  role: BusinessRole
}

export interface SupplierAuthPrincipal {
  businessId: string
  supplierId: string
  principalId: string
}
