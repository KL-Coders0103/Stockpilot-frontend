# StockPilot — REST API Specification

## 1. API conventions

Base URL: `http://localhost:8080/api/v1`
Authentication (business members): `Authorization: Bearer <access-token>`
Authentication (supplier portal): `Authorization: Bearer <supplier-access-token>`
Content type: application/json

All business-owned requests derive tenant context from the authenticated user's active membership. Do not treat a business_id in the request as authorization. Supplier portal requests derive scope from their portal principal (business_id + supplier_id).

### Response convention

Adopt one consistent envelope for all endpoints. Example success envelope:

{
  "success": true,
  "message": "Product created successfully",
  "data": {
    "id": "uuid",
    "name": "Tata Salt",
    "sku": "SALT-001",
    "sellingPrice": "25.00",
    "status": "ACTIVE"
  }
}

List responses include pagination metadata:

{
  "success": true,
  "message": "Products retrieved successfully",
  "data": [],
  "meta": {
    "page": 0,
    "size": 20,
    "totalElements": 0,
    "totalPages": 0
  }
}

### Idempotency header

Retryable operations accept Idempotency-Key: `<uuid>` on the request. Required on: POST /sales, POST /sales/{id}/payments, POST /payments/gateway/initiate, POST /purchase-orders/{id}/receive, POST /purchase-returns.

### Webhook endpoints

Provider callback endpoints (POST /payments/webhooks/{provider}) do not use the standard envelope; they verify provider signatures and return 200 OK on successful processing, otherwise a retryable error.

## 2. HTTP status codes

| Code | Meaning |
| --- | --- |
| 200 | Successful request |
| 201 | Resource created |
| 204 | Successful request without body |
| 400 | Validation error |
| 401 | Unauthorized |
| 402 | Payment required |
| 403 | Forbidden |
| 404 | Resource not found |
| 409 | Business conflict |
| 422 | Invalid business operation |
| 429 | Rate limit exceeded |
| 500 | Internal server error |

Errors include a stable machine-readable code, safe message, field errors where applicable and a correlation/request ID. Never return stack traces or secrets. Webhook errors are returned to the provider only as retryable status codes (5xx) or success (2xx).

## 3. Endpoint catalogue

### Authentication (business members)

| Method | Endpoint | Purpose |
| --- | --- | --- |
| POST | /auth/register | Register business owner |
| POST | /auth/login | Login |
| POST | /auth/refresh | Refresh access token |
| POST | /auth/logout | Logout/revoke refresh credential |
| POST | /auth/forgot-password | Request password recovery |
| POST | /auth/reset-password | Reset password |
| GET | /auth/me | Current user profile |
| PATCH | /auth/me | Update current user profile |

### Business, branches and employees

| Method | Endpoint | Purpose |
| --- | --- | --- |
| POST | /businesses | Create business |
| GET | /businesses/current | Current authorized business |
| PATCH | /businesses/{id} | Update business (including default currency) |
| GET | /businesses/{id}/branches | List branches of a business |
| POST | /branches | Create branch |
| GET | /branches | List branches (tenant-scoped) |
| GET | /branches/{id} | Branch details |
| PATCH | /branches/{id} | Update branch |
| PATCH | /branches/{id}/status | Activate/deactivate branch |
| POST | /employees | Add employee |
| GET | /employees | List employees |
| GET | /employees/{id} | Employee details |
| PATCH | /employees/{id} | Update employee profile |
| PATCH | /employees/{id}/role | Change employee role |
| PATCH | /employees/{id}/status | Change employee status |
| PATCH | /employees/{id}/branches | Assign employee to branches |
| GET | /employees/{id}/sales | Employee-specific sales history |
| GET | /employees/{id}/activity | Employee-specific activity history |

### Products, categories and units

| Method | Endpoint | Purpose |
| --- | --- | --- |
| POST | /products | Create product |
| GET | /products | List products |
| GET | /products/{id} | Product details |
| PATCH | /products/{id} | Update product |
| DELETE | /products/{id} | Archive product (soft delete) |
| GET | /products/search | Search products |
| GET | /products/barcode/{code} | Barcode lookup |
| GET | /products/{id}/inventory | Product-wise inventory visibility |
| GET | /products/{id}/sales | Product-wise sales history |
| GET | /products/{id}/movements | Product-wise stock movement history |
| POST | /categories | Create category |
| GET | /categories | List categories |
| GET | /categories/{id} | Category details |
| PATCH | /categories/{id} | Update category |
| GET | /categories/{id}/products | Category-wise product listing |
| POST | /units | Create unit |
| GET | /units | List units |
| PATCH | /units/{id} | Update unit |

### Inventory

| Method | Endpoint | Purpose |
| --- | --- | --- |
| GET | /inventory | Current stock |
| GET | /inventory/{productId} | Product stock details |
| POST | /inventory/stock-in | Receive stock |
| POST | /inventory/stock-out | Remove stock |
| POST | /inventory/adjustments | Adjust stock |
| GET | /inventory/movements | Stock history |
| GET | /inventory/movements/{id} | Stock movement details |
| GET | /inventory/low-stock | Low-stock products |
| GET | /inventory/summary | Inventory overview |
| GET | /inventory/valuation | Inventory valuation report |
| POST | /inventory/stock-counts | Create stock count |
| GET | /inventory/stock-counts | List stock counts |
| GET | /inventory/stock-counts/{id} | Stock count details |
| POST | /inventory/stock-counts/{id}/submit | Submit stock count |
| GET | /inventory/stock-counts/{id}/discrepancies | Discrepancies for a stock count |
| POST | /inventory/stock-counts/{id}/reconcile | Reconcile stock count discrepancies |
| POST | /inventory/damaged-stock | Record damaged stock |
| GET | /inventory/damaged-stock | List damaged stock records |
| POST | /inventory/transfers | Transfer stock between branches |
| GET | /inventory/transfers | List stock transfers |
| GET | /inventory/transfers/{id} | Stock transfer details |

### Batches

| Method | Endpoint | Purpose |
| --- | --- | --- |
| POST | /batches | Create batch |
| GET | /batches | List batches |
| GET | /batches/{id} | Batch details |
| GET | /batches/expiring | Expiring batches |
| GET | /batches/expired | Expired batches |
| PATCH | /batches/{id} | Update batch |
| POST | /batches/{id}/quarantine | Quarantine batch |
| GET | /batches/{id}/stock | Batch-wise stock quantities |

### Suppliers and purchases

| Method | Endpoint | Purpose |
| --- | --- | --- |
| POST | /suppliers | Create supplier |
| GET | /suppliers | List suppliers |
| GET | /suppliers/{id} | Supplier details |
| PATCH | /suppliers/{id} | Update supplier |
| GET | /suppliers/{id}/purchases | Supplier-wise purchase history |
| GET | /suppliers/{id}/payments | Supplier payment tracking |
| GET | /suppliers/{id}/products | Supplier-product association |
| GET | /suppliers/{id}/lead-time | Supplier lead-time information |
| GET | /suppliers/{id}/performance | Supplier performance information |
| GET | /suppliers/compare | Supplier comparison |
| POST | /suppliers/{id}/invite-to-portal | Invite supplier to self-service portal |
| POST | /suppliers/{id}/revoke-portal | Revoke supplier portal access |
| POST | /purchase-orders | Create purchase order |
| GET | /purchase-orders | List orders |
| GET | /purchase-orders/{id} | Order details |
| PATCH | /purchase-orders/{id} | Update draft |
| POST | /purchase-orders/{id}/submit | Submit order |
| POST | /purchase-orders/{id}/receive | Receive goods |
| POST | /purchase-orders/{id}/close | Close completed purchase order |
| POST | /purchase-orders/{id}/cancel | Cancel order |
| GET | /purchase-orders/{id}/receipts | Purchase receiving history |
| GET | /purchase-orders/{id}/receipts/{receiptId} | Goods receipt details |
| GET | /purchase-orders/{id}/supplier-invoices | List supplier invoices for PO |
| POST | /purchase-orders/{id}/supplier-invoices | Attach supplier invoice |
| POST | /purchase-returns | Create purchase return |
| GET | /purchase-returns | List purchase returns |
| GET | /purchase-returns/{id} | Purchase return details |
| POST | /purchase-returns/{id}/submit | Submit purchase return |

### Sales and payments

| Method | Endpoint | Purpose |
| --- | --- | --- |
| POST | /sales | Create sale |
| GET | /sales | Sales history |
| GET | /sales/{id} | Sale details |
| GET | /sales/{id}/payments | List payments for a sale |
| POST | /sales/{id}/payments | Record manual payment |
| POST | /sales/{id}/returns | Return products |
| GET | /sales/{id}/invoice | Invoice details |
| GET | /sales/summary | Sales summary |

### Payments (online gateway)

| Method | Endpoint | Purpose |
| --- | --- | --- |
| POST | /payments/gateway/initiate | Create gateway payment intent for a sale |
| GET | /payments/gateway/{id} | Get payment attempt status |
| POST | /payments/gateway/{id}/refund | Initiate refund |
| POST | /payments/webhooks/{provider} | Provider webhook (signature verified) |
| GET | /payments | List payment transactions |
| GET | /payments/{id} | Payment transaction details |
| POST | /payment-gateway-configs | Configure provider credentials |
| GET | /payment-gateway-configs | List configured providers |
| PATCH | /payment-gateway-configs/{id} | Update configuration |
| DELETE | /payment-gateway-configs/{id} | Remove configuration |

### Customers

| Method | Endpoint | Purpose |
| --- | --- | --- |
| POST | /customers | Create customer |
| GET | /customers | List customers |
| GET | /customers/{id} | Customer details |
| PATCH | /customers/{id} | Update customer |
| GET | /customers/{id}/sales | Customer-wise purchase history |

### Sales returns

| Method | Endpoint | Purpose |
| --- | --- | --- |
| POST | /sales-returns | Create a sales return |
| GET | /sales-returns | List sales returns |
| GET | /sales-returns/{id} | Sales return details |
| POST | /sales-returns/{id}/submit | Submit sales return |

### Expenses, notifications, analytics and audit

| Method | Endpoint | Purpose |
| --- | --- | --- |
| POST | /expenses | Create expense |
| GET | /expenses | List expenses |
| GET | /expenses/{id} | Expense details |
| PATCH | /expenses/{id} | Update expense |
| DELETE | /expenses/{id} | Delete/archive expense |
| GET | /analytics/dashboard | Dashboard data |
| GET | /analytics/sales | Sales analytics |
| GET | /analytics/profit | Profit analytics |
| GET | /analytics/inventory | Inventory analytics |
| GET | /analytics/top-products | Best-selling products |
| GET | /analytics/slow-moving | Slow-moving products |
| GET | /analytics/reorder-recommendations | Reorder suggestions |
| GET | /analytics/reorder-recommendations/{productId} | Reorder recommendation details for a product |
| GET | /analytics/inventory-risk | Inventory risk engine results |
| GET | /analytics/inventory-risk/{productId} | Inventory risk details for a product |
| GET | /analytics/branch | Branch-wise analytics |
| GET | /analytics/expenses | Expense analysis |
| GET | /analytics/product-performance | Product performance report |
| GET | /notifications | List notifications |
| GET | /notifications/{id} | Notification details |
| PATCH | /notifications/{id}/read | Mark notification read |
| GET | /notifications/preferences | Notification preferences |
| PATCH | /notifications/preferences | Update notification preferences |
| GET | /audit-logs | Activity history |
| GET | /audit-logs/{id} | Audit log details |
| GET | /reports/export?format=csv | CSV export |
| GET | /reports/export?format=pdf | PDF export |

### Supplier portal (/supplier-portal/*)

| Method | Endpoint | Purpose |
| --- | --- | --- |
| POST | /supplier-portal/auth/login | Supplier login |
| POST | /supplier-portal/auth/forgot-password | Supplier password recovery |
| POST | /supplier-portal/auth/reset-password | Supplier password reset |
| GET | /supplier-portal/me | Supplier profile |
| PATCH | /supplier-portal/me | Update supplier profile |
| GET | /supplier-portal/purchase-orders | Assigned POs |
| GET | /supplier-portal/purchase-orders/{id} | PO details |
| POST | /supplier-portal/purchase-orders/{id}/acknowledge | Acknowledge PO |
| POST | /supplier-portal/purchase-orders/{id}/delivery-update | Provide delivery update |
| POST | /supplier-portal/purchase-orders/{id}/invoices | Upload invoice |
| GET | /supplier-portal/purchase-orders/{id}/invoices | List uploaded invoices |
| GET | /supplier-portal/notifications | Supplier notifications |

## 4. API contract requirements

Every endpoint must define:

- Authentication requirement.
- Required role/permission.
- Tenant and branch scope.
- Path/query/body parameters and types.
- Required/optional fields and validation.
- Success response schema.
- Error response schema and status codes.
- Pagination/sorting/filtering behavior for list endpoints.
- Idempotency behavior for retryable operations.
- Audit behavior for sensitive actions.
- Webhook endpoints document signature verification and retry semantics.

## 5. Transaction and idempotency requirements

- Sale creation must validate stock and current price on the server.
- Sale, payment and stock movement must commit atomically.
- Purchase receiving and stock movement must commit atomically.
- Use idempotency keys for sale/payment retries; define key scope, retention and response replay behavior.
- Repeated receipt posting must not add stock twice.
- Concurrent stock operations must use row locking or conditional updates.
- Payment confirmation comes only from a verified provider webhook; duplicate webhooks are ignored via provider_event_id uniqueness.

## 6. OpenAPI requirement

Swagger/OpenAPI is the API source of truth for frontend/backend integration. Keep DTO validation, OpenAPI schemas and actual endpoint behavior synchronized. Do not invent endpoints in frontend code without adding them to the contract. Portal APIs are documented under their own tags and security schemes.
