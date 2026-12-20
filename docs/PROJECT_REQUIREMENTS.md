# StockPilot — Project Requirements

## 1. Purpose and scope

This document translates the StockPilot product blueprint into testable requirements. The product is a multi-tenant inventory and business-management web application for small and medium-sized retailers, including a supplier self-service portal, embedded online payments, customer records for sales association and purchase history, and business analytics.

## 2. Actors

| Actor | Responsibilities |
| --- | --- |
| Business Owner | Full business operations, branches, employees, products, purchasing, sales, payments, customers, expenses and reports |
| Store Manager | Branch operations, products, inventory, adjustments, purchases, suppliers, sales, employees, reports and alerts |
| Inventory Staff | Product lookup, stock receiving/removal, counts, batches, damaged stock and movements |
| Cashier / Sales Staff | Product search, cart, invoices, permitted discounts, payments (cash and gateway) and returns |
| Supplier | External partner with scoped access to assigned purchase orders, delivery updates and invoice uploads via the supplier portal |

**Customer** is a business-scoped record (name, phone, email, address) — not an actor. Customer records are used for sales association and purchase history. There is no customer portal and no customer login.

## 3. Functional requirements

Requirement IDs are stable references for stories, APIs and tests.

### Identity and access

- FR-AUTH-001: The system shall allow a business owner to register an account.
- FR-AUTH-002: The system shall authenticate users and issue JWT access credentials.
- FR-AUTH-003: The system shall support refresh, logout/revocation, forgot-password and reset-password flows.
- FR-AUTH-004: The system shall expose the authenticated user's profile.
- FR-AUTH-005: Every protected API shall enforce authentication, authorization and tenant membership server-side.
- FR-AUTH-006: Passwords shall be stored using BCrypt or Argon2 hashing.
- FR-AUTH-007: The system shall provide separate authentication for supplier portal principals, isolated from business membership.
- FR-AUTH-008: The system shall allow the authenticated user to update their own profile.

### Business, branches and employees

- FR-BIZ-001: An authenticated owner shall create and update a business, including default currency.
- FR-BIZ-002: The system shall return the current authorized business without trusting a client-supplied tenant ID.
- FR-BR-001: An authorized user shall create, list, view and update branches.
- FR-BR-002: Authorized users shall activate and deactivate branches.
- FR-EMP-001: An owner/authorized manager shall add, list and view employees.
- FR-EMP-002: Authorized users shall change employee roles and status.
- FR-EMP-003: Employee permissions shall be enforced by backend RBAC, not merely hidden UI controls.
- FR-EMP-004: Authorized users shall assign employees to branches.
- FR-EMP-005: Authorized users shall view an employee's activity history.
- FR-EMP-006: Authorized users shall view an employee's sales history.

### Product catalogue

- FR-PROD-001: Authorized users shall create, list, view, update and archive products.
- FR-PROD-002: Products shall support name, SKU, optional barcode, category, unit, purchase price, selling price, reorder level and status.
- FR-PROD-003: SKU and barcode uniqueness shall be scoped to the business.
- FR-CAT-001: Authorized users shall create, list, view and update categories.
- FR-CAT-002: Authorized users shall view category-wise product listings.
- FR-UNIT-001: Product units shall support discrete and decimal quantities where appropriate.
- FR-PROD-004: The system shall support product search and barcode lookup.
- FR-PROD-005: Authorized users shall view product-wise inventory visibility.
- FR-PROD-006: Authorized users shall view product-wise sales history.
- FR-PROD-007: Authorized users shall view product-wise stock movement history.

### Inventory and batches

- FR-INV-001: Authorized users shall view inventory overall and by product/branch.
- FR-INV-002: The system shall support stock-in, stock-out and adjustment operations.
- FR-INV-003: Every stock change shall create an immutable stock movement record.
- FR-INV-004: The system shall provide stock movement history and inventory summary.
- FR-INV-005: The system shall calculate available stock as on-hand less reserved quantity.
- FR-INV-006: The system shall support stock counts, submission, discrepancy review and reconciliation.
- FR-INV-007: The system shall prevent negative stock unless an approved business policy explicitly permits it.
- FR-INV-008: Inventory updates shall be safe under concurrent requests.
- FR-INV-009: The system shall support multi-branch stock transfers as a Release 2 capability.
- FR-INV-010: The system shall track damaged stock and its disposition.
- FR-INV-011: Authorized users shall view stock movement details.
- FR-INV-012: The system shall support inventory valuation reporting.
- FR-BATCH-001: The system shall support batch number, manufacturing date, expiry date and costing information.
- FR-BATCH-002: The system shall list expiring and expired batches and support quarantine.
- FR-BATCH-003: Expiry-sensitive allocation shall follow FEFO.
- FR-BATCH-004: Authorized users shall view batch details and batch-wise stock quantities.
- FR-BATCH-005: Expired stock shall be excluded from normal sale workflows.

### Suppliers and purchasing

- FR-SUP-001: Authorized users shall create, list, view and update suppliers and contact details.
- FR-SUP-002: Authorized users shall invite a supplier to the supplier portal and revoke portal access.
- FR-SUP-003: Authorized users shall view supplier-wise purchase history.
- FR-SUP-004: Authorized users shall track supplier payments.
- FR-SUP-005: Authorized users shall associate products with suppliers.
- FR-SUP-006: Authorized users shall view supplier lead-time information.
- FR-SUP-007: Authorized users shall view supplier performance information.
- FR-SUP-008: Authorized users shall compare suppliers.
- FR-PO-001: Authorized users shall create and edit draft purchase orders.
- FR-PO-002: A purchase order shall contain a supplier and one or more product lines with ordered quantities.
- FR-PO-003: Users shall submit, receive and cancel purchase orders according to valid state transitions.
- FR-PO-004: Receiving shall record actual quantities and batch details where applicable.
- FR-PO-005: The system shall support partial and complete receiving.
- FR-PO-006: Posting a receipt shall update inventory and stock ledger exactly once in a database transaction.
- FR-PO-007: Supplier invoice information shall be recordable, including invoices uploaded via the supplier portal.
- FR-PO-008: The purchase order shall close or remain partially received according to quantities received.
- FR-PO-009: Authorized users shall close completed purchase orders.
- FR-PO-010: Authorized users shall view purchase receiving history.
- FR-PO-011: Authorized users shall view individual goods receipt details.
- FR-PUR-RET-001: Authorized users shall create and submit purchase returns with stock and supplier-credit treatment.
- FR-PUR-RET-002: Authorized users shall view purchase return details.

### Sales, payments and returns

- FR-SALE-001: Cashiers shall search/scan products and build a cart.
- FR-SALE-002: The server shall validate current prices, permissions and available stock before committing a sale.
- FR-SALE-003: A sale shall calculate subtotal, permitted discount, tax and total.
- FR-SALE-004: The system shall record one or more payment records and payment status (cash or online gateway).
- FR-SALE-005: A completed sale shall create invoice details and a unique business-scoped invoice number.
- FR-SALE-006: Sale, payment and stock deduction shall commit atomically.
- FR-SALE-007: Failed sale operations shall roll back all related changes.
- FR-SALE-008: Retryable sale/payment operations shall be idempotent.
- FR-SALE-009: The system shall provide sales history, sale details and sales summary.
- FR-SALE-010: The system shall associate a customer with a sale when provided.
- FR-SALE-012: Authorized users shall view payments for a specific sale.
- FR-SALE-013: Cashier-specific sales history shall be available.
- FR-SALE-014: The system shall expose a sales returns catalogue with list, view and submit operations.
- FR-SALE-015: Returned quantities shall not exceed the eligible sold quantity, subject to approved prior-return rules.
- FR-SALE-016: Return stock disposition (restock, damaged/quarantine) shall be explicit before inventory changes.

### Online payment gateway

- FR-PAY-001: The system shall provide a provider-agnostic payment gateway adapter with Razorpay and Stripe implementations.
- FR-PAY-002: Cashiers shall initiate a gateway payment for a sale; the client receives a payment intent, not a confirmation.
- FR-PAY-003: Payment confirmation shall be accepted only from a signature-verified provider webhook.
- FR-PAY-004: Webhook processing shall be idempotent on `(provider, provider_event_id)` and store the raw payload.
- FR-PAY-005: The system shall support refunds and partial refunds as new payment transactions.
- FR-PAY-007: Provider credentials shall be stored in a secrets store; the database stores only a reference.
- FR-PAY-008: The system shall expose payment transaction history and status.

### Customers

- FR-CUST-001: Authorized users shall create, list, view and update customers.
- FR-CUST-003: Authorized users shall view customer-wise purchase history.
- FR-CUST-004: Customer records shall be business-scoped (name, phone, email, address, status).
- FR-CUST-005: Customer records shall support search by name or phone.

### Expenses, alerts and analytics

- FR-EXP-001: Authorized users shall create, list, view and update expenses with amount and category.
- FR-EXP-002: Authorized users shall delete or archive expenses.
- FR-NOTIF-001: The system shall generate low-stock, expiry and purchase-related alerts.
- FR-NOTIF-002: Users shall list notifications, view details and mark them as read.
- FR-NOTIF-003: Users shall configure notification preferences.
- FR-AN-001: The dashboard shall show authorized business/branch performance data.
- FR-AN-002: The system shall provide sales, profit and inventory analytics.
- FR-AN-003: The system shall identify top-selling and slow-moving products.
- FR-AN-004: The system shall support inventory valuation, profit reports and PDF/CSV exports.
- FR-AN-005: The system shall support demand forecasting, seasonal analysis, risk scoring, supplier comparison and dead-stock identification.
- FR-AN-006: Reorder recommendations shall use documented stock coverage, sales velocity, supplier lead time and safety stock logic.
- FR-AN-008: Authorized users shall view reorder recommendation detail per product.
- FR-AN-009: Authorized users shall view inventory risk detail per product.
- FR-AN-010: Authorized users shall view branch-wise analytics.
- FR-AN-011: Authorized users shall view expense analysis.
- FR-AN-012: Authorized users shall view product performance reports.

### Audit

- FR-AUD-001: Important actions shall record actor, timestamp, entity type and relevant change history.
- FR-AUD-002: Audit log visibility shall follow role permissions.
- FR-AUD-003: Authorized users shall view audit log details for a specific record.

### Platform and interface

- FR-UI-001: One React application shall serve role-aware layouts and protected routes.
- FR-UI-002: The application shall provide portals for Owner, Manager, Inventory Staff, Cashier and Supplier (business portal base paths: `/owner`, `/manager`, `/inventory`, `/pos`; supplier portal: `/supplier`).
- FR-UI-003: The interface shall provide light/dark theme switching using the palette and rules in `UI_UX_GUIDELINES.md`.
- FR-UI-004: The interface shall support desktop, tablet and mobile browser layouts.
- FR-UI-006: Online payment state in the UI shall reflect server-confirmed status only.

## 4. Non-functional requirements

- NFR-SEC-001: Enforce tenant scope on every business-owned read and write.
- NFR-SEC-002: Validate request data and use parameterized database access.
- NFR-SEC-003: Protect refresh tokens and support revocation/logout.
- NFR-SEC-004: Apply rate limiting, secure CORS and HTTPS in production.
- NFR-SEC-005: Test cross-tenant access and insecure direct object reference (IDOR) scenarios.
- NFR-SEC-006: Supplier portal principals shall be isolated from business membership; cross-scope access attempts return 403.
- NFR-SEC-007: Webhook endpoints shall verify provider signatures before any state change.
- NFR-SEC-008: Provider credentials shall be stored in a secrets store, never in the database or logs.
- NFR-DATA-001: Use database transactions for purchases and sales.
- NFR-DATA-002: Keep stock movement records immutable.
- NFR-DATA-003: Use foreign keys, unique constraints and business/branch ownership constraints.
- NFR-DATA-004: Use NUMERIC for money and suitable decimal quantities for weighed goods.
- NFR-DATA-005: Store timestamps in UTC using TIMESTAMPTZ.
- NFR-DATA-006: Use row locking or conditional updates for concurrent stock changes.
- NFR-PERF-001: Index business, branch, product, status and date fields based on query patterns.
- NFR-PERF-002: Paginate large lists and avoid N+1 ORM queries.
- NFR-PERF-003: Use connection pooling and cache only where beneficial.
- NFR-OBS-001: Monitor API latency, database errors and resource use.
- NFR-REL-001: Critical transaction failure shall not leave partial sale/stock or receipt/stock state.
- NFR-REL-002: Payment webhook processing shall be idempotent and replay-safe.
- NFR-MAINT-001: Use a modular monolith with clear domain boundaries and Flyway migrations.
- NFR-MAINT-002: Third-party providers shall be isolated behind adapter interfaces.

## 5. Business rules

1. Available stock = quantity on hand − reserved quantity.
2. Reorder point = (average daily sales × supplier lead time) + safety stock.
3. Weighted average cost = total inventory cost ÷ total inventory quantity.
4. FEFO is the initial batch allocation policy for expiry-sensitive goods.
5. Purchase and sales modules call the Inventory module's public application service; they do not independently update inventory tables.
6. Stock corrections use reversing/adjustment movements, not edits to historical movements.
7. The backend derives tenant context from authenticated membership.
8. Sale/payment retries use idempotency keys.
9. Payment confirmation comes only from a verified provider webhook.
10. Supplier portal principals are isolated from business membership.
11. Customer records are business-scoped; customer-wise purchase history is derived from sales.

## 6. Requirement traceability

Every FR/NFR must map to at least one user story, API operation or UI action, database constraint where applicable, and test case. Any requirement without a testable outcome is not ready for implementation.
