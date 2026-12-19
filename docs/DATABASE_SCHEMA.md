# StockPilot — Database Schema and Data Model

## 1. Database conventions

- Engine: PostgreSQL
- Database name in source blueprint: `stockpilot_db`
- Primary keys: UUID
- ORM: Hibernate / Spring Data JPA
- Migrations: Flyway
- Money: `NUMERIC(12,2)` per currency; every money row also stores `currency_code CHAR(3)` and `fx_rate NUMERIC(18,8)` (rate used at transaction time relative to the business's reporting currency)
- Quantity: `NUMERIC(14,3)` suitable for weighed goods
- Timestamps: `TIMESTAMPTZ`, stored in UTC
- Important business records: soft delete/archive where appropriate
- Every business-owned record must be tenant-scoped.
- Use composite foreign keys or equivalent constraints to guarantee business/branch ownership consistency.
- External portal principals (supplier, customer) are stored in separate identity tables (`supplier_portal_users`, `customer_portal_users`) and are NOT members of `business_members`.
- All financial, tax, payment, billing, loyalty, integration and AI-chat records are tenant-scoped and audit-logged.

## 2. Logical table catalogue

| Domain | Tables | Key information |
| --- | --- | --- |
| Identity/business | `users`, `businesses`, `business_members`, `branches`, `employee_branches`, `supplier_portal_users`, `customer_portal_users` | User identity, tenant, membership role/status, branch assignments, external portal principals |
| Product | `categories`, `units`, `products`, `product_prices`, `product_images` | Catalogue, SKU, barcode, unit, HSN, prices |
| Inventory | `inventories`, `stock_movements`, `batches`, `stock_adjustments`, `stock_adjustment_items`, `stock_counts`, `stock_count_items`, `damaged_stocks`, `stock_transfers`, `stock_transfer_items` | Branch stock, immutable ledger, batches, adjustments, counts, damaged stock, transfers |
| Purchase | `suppliers`, `supplier_payments`, `purchase_orders`, `purchase_order_items`, `goods_receipts`, `goods_receipt_items`, `supplier_invoices`, `purchase_returns`, `purchase_return_items` | Supplier orders, receiving, invoices, returns |
| Sales | `customers`, `sales`, `sale_items`, `payments`, `sales_returns`, `sales_return_items` | Invoices, line items, payments and returns |
| Payments | `payment_transactions`, `payment_gateway_configs`, `payment_webhook_events` | Online gateway payments, provider credentials, idempotent webhook log |
| Subscription/billing | `subscription_plans`, `subscriptions`, `subscription_invoices`, `subscription_invoice_lines`, `dunning_attempts` | Plans, tenant subscriptions, recurring invoices, dunning |
| Loyalty | `loyalty_programs`, `loyalty_accounts`, `loyalty_transactions` | Earn/redeem rules, customer balances, immutable point ledger |
| Tax/GST | `tax_rates`, `gst_registrations`, `e_invoices`, `gst_returns` | Tax config, GSTIN, IRN e-invoices, return filings |
| Currency | `currencies`, `currency_rates` | Currency catalogue and FX rate history |
| Integrations | `integration_configs`, `accounting_exports` | Accounting/GST integration configs and idempotent export log |
| AI | `chat_sessions`, `chat_messages` | Tenant-scoped AI assistant sessions and messages |
| Operations | `expenses`, `notifications`, `notification_preferences`, `audit_logs` | Business costs, alerts, preferences and activity history |

## 3. Entity responsibilities and relationships

### Identity and tenant

- `users`: global login identity; unique email, password hash and account status.
- `businesses`: tenant root; name, slug, business type, status, `default_currency`, `reporting_currency`, `tax_profile`.
- `business_members`: maps users to businesses with role/status; unique `(business_id, user_id)`.
- `branches`: belongs to one business.
- `employee_branches`: maps employees to branches; unique `(business_id, employee_id, branch_id)`.
- `supplier_portal_users`: external supplier principals scoped to `(business_id, supplier_id)`; unique `(business_id, supplier_id, email)`; separate auth.
- `customer_portal_users`: external customer principals scoped to `(business_id, customer_id)`; unique `(business_id, customer_id, email)`; separate auth.

### Product

- `categories`: business-scoped product categories.
- `units`: units of measurement.
- `products`: belongs to a business; optional category; name, SKU, barcode, unit, purchase/selling price (with currency), reorder level, HSN code and status.
- `product_prices`: price history.
- `product_images`: metadata/reference to object storage.

### Inventory

- `inventories`: unique `(branch_id, product_id)`; quantity on hand and reserved quantity.
- `stock_movements`: append-only record of movement type, quantity, reference type/id, actor and timestamp.
- `batches`: product/branch batch number, manufacturing/expiry dates and costing fields.
- `stock_adjustments` and `stock_adjustment_items`: adjustment header and lines.
- `stock_counts` and `stock_count_items`: count session header and lines, discrepancy status.
- `damaged_stocks`: damaged stock records with disposition.
- `stock_transfers` and `stock_transfer_items`: branch-to-branch transfer header and lines.

### Purchasing

- `suppliers`: business-scoped supplier and contact data; `portal_enabled` flag.
- `supplier_payments`: payments made to suppliers; amount, currency, fx rate, method and date.
- `purchase_orders`: supplier, order number, status, currency, fx rate and dates.
- `purchase_order_items`: product, ordered and received quantities, price.
- `goods_receipts`: receipt header and source purchase order.
- `goods_receipt_items`: actual received quantities and batch references.
- `supplier_invoices`: supplier-uploaded invoices tied to PO/receipt; document reference in object storage.
- `purchase_returns` and `purchase_return_items`: return header and lines with supplier-credit reference.

### Sales

- `customers`: business-scoped customer; `portal_enabled` flag.
- `sales`: branch, invoice number, customer, subtotal, discount, tax, total, `currency_code`, `fx_rate`, status, actor and timestamp.
- `sale_items`: sale line, product, quantity and price snapshot (incl. currency/fx and HSN).
- `payments`: one or more payments per sale; method (cash/gateway), status, amount, currency, gateway reference.
- `sales_returns` and `sales_return_items`: return header and lines.

### Payments (online gateway)

- `payment_transactions`: one row per gateway attempt; `sale_id` or `subscription_invoice_id`; provider, provider_txn_id, amount, currency, status, idempotency_key (unique).
- `payment_gateway_configs`: per-business provider config; encrypted credential reference.
- `payment_webhook_events`: immutable log of received webhook payloads; `provider_event_id` unique.

### Subscription and automated billing

- `subscription_plans`: platform plan definitions.
- `subscriptions`: business, plan, status, current period, billing cycle, payment method reference.
- `subscription_invoices`: recurring invoices; unique `(business_id, invoice_number)`.
- `subscription_invoice_lines`: invoice lines.
- `dunning_attempts`: retry attempts on failed charges.

### Loyalty

- `loyalty_programs`: per-business config.
- `loyalty_accounts`: per-customer balance; unique `(business_id, customer_id)`.
- `loyalty_transactions`: immutable ledger.

### Tax/GST

- `tax_rates`: per-business tax config.
- `gst_registrations`: GSTIN(s) per business/branch.
- `e_invoices`: IRN, ack number, signed QR; `sale_id` unique.
- `gst_returns`: return filings.

### Currency

- `currencies`: ISO 4217 catalogue.
- `currency_rates`: append-only FX rate history per `(base, quote, rate_date)`.

### Integrations

- `integration_configs`: per-business accounting provider config; encrypted credentials reference.
- `accounting_exports`: idempotent export log; `(business_id, entity_type, entity_id)` unique.

### AI assistant

- `chat_sessions`: tenant/user-scoped session metadata.
- `chat_messages`: ordered messages with role, content, tool_calls JSON, token counts.

### Operations

- `expenses`: amount, currency, category and actor.
- `notifications`: message, type, read state and recipient/scope.
- `notification_preferences`: per-user notification preferences.
- `audit_logs`: actor, entity type/id, action, timestamp and before/after metadata.

## 4. Entity relationship diagram

```mermaid
erDiagram
  USERS ||--o{ BUSINESS_MEMBERS : joins
  BUSINESSES ||--o{ BUSINESS_MEMBERS : has
  BUSINESSES ||--o{ BRANCHES : owns
  BUSINESSES ||--o{ EMPLOYEE_BRANCHES : assigns
  BRANCHES ||--o{ EMPLOYEE_BRANCHES : hosts
  BUSINESSES ||--o{ PRODUCTS : owns
  BUSINESSES ||--o{ CATEGORIES : owns
  BUSINESSES ||--o{ SUPPLIERS : has
  BUSINESSES ||--o{ CUSTOMERS : has
  BUSINESSES ||--o{ SUPPLIER_PORTAL_USERS : invites
  BUSINESSES ||--o{ CUSTOMER_PORTAL_USERS : invites
  SUPPLIERS ||--o{ SUPPLIER_PORTAL_USERS : accesses
  SUPPLIERS ||--o{ SUPPLIER_PAYMENTS : paid_by
  CUSTOMERS ||--o{ CUSTOMER_PORTAL_USERS : accesses
  BRANCHES ||--o{ INVENTORIES : holds
  PRODUCTS ||--o{ INVENTORIES : stocked_as
  PRODUCTS ||--o{ BATCHES : has
  BRANCHES ||--o{ STOCK_COUNTS : counted
  STOCK_COUNTS ||--o{ STOCK_COUNT_ITEMS : contains
  BRANCHES ||--o{ DAMAGED_STOCKS : records
  BRANCHES ||--o{ STOCK_TRANSFERS : from
  BRANCHES ||--o{ STOCK_TRANSFERS : destination
  STOCK_TRANSFERS ||--o{ STOCK_TRANSFER_ITEMS : contains
  SUPPLIERS ||--o{ PURCHASE_ORDERS : receives
  PURCHASE_ORDERS ||--o{ PURCHASE_ORDER_ITEMS : contains
  PURCHASE_ORDERS ||--o{ GOODS_RECEIPTS : fulfilled_by
  GOODS_RECEIPTS ||--o{ GOODS_RECEIPT_ITEMS : contains
  PURCHASE_ORDERS ||--o{ SUPPLIER_INVOICES : invoiced_by
  PURCHASE_ORDERS ||--o{ PURCHASE_RETURNS : returned_by
  PURCHASE_RETURNS ||--o{ PURCHASE_RETURN_ITEMS : contains
  PRODUCTS ||--o{ STOCK_MOVEMENTS : moved
  SALES ||--o{ SALE_ITEMS : contains
  SALES ||--o{ PAYMENTS : paid_by
  SALES ||--o{ PAYMENT_TRANSACTIONS : gateway_paid_by
  SALES ||--o{ SALES_RETURNS : returned_by
  SALES_RETURNS ||--o{ SALES_RETURN_ITEMS : contains
  PRODUCTS ||--o{ SALE_ITEMS : sold_as
  CUSTOMERS ||--o{ SALES : associated_with
  SALES ||--o{ E_INVOICES : generates
  CUSTOMERS ||--o{ LOYALTY_ACCOUNTS : earns
  LOYALTY_ACCOUNTS ||--o{ LOYALTY_TRANSACTIONS : records
  SUBSCRIPTION_PLANS ||--o{ SUBSCRIPTIONS : defines
  SUBSCRIPTIONS ||--o{ SUBSCRIPTION_INVOICES : billed_by
  SUBSCRIPTION_INVOICES ||--o{ SUBSCRIPTION_INVOICE_LINES : contains
  SUBSCRIPTION_INVOICES ||--o{ PAYMENT_TRANSACTIONS : charged_by
  SUBSCRIPTION_INVOICES ||--o{ DUNNING_ATTEMPTS : retried_by
  BUSINESSES ||--o{ INTEGRATION_CONFIGS : configures
  BUSINESSES ||--o{ ACCOUNTING_EXPORTS : exports
  BUSINESSES ||--o{ CURRENCY_RATES : uses
  BUSINESSES ||--o{ CHAT_SESSIONS : owns
  CHAT_SESSIONS ||--o{ CHAT_MESSAGES : contains
  BUSINESSES ||--o{ NOTIFICATIONS : sends
  BUSINESSES ||--o{ NOTIFICATION_PREFERENCES : configures
  BUSINESSES ||--o{ GST_REGISTRATIONS : has
  GST_REGISTRATIONS ||--o{ E_INVOICES : issues
  BUSINESSES ||--o{ GST_RETURNS : files
  BUSINESSES ||--o{ TAX_RATES : configures
```

## 5. Required constraints and indexes

### Constraints

- `users.email` unique.
- `businesses.slug` unique.
- `business_members (business_id, user_id)` unique.
- `employee_branches (business_id, employee_id, branch_id)` unique.
- `products (business_id, sku)` unique.
- `products (business_id, barcode)` unique when barcode is non-null.
- `inventories (branch_id, product_id)` unique.
- `quantity_on_hand >= 0` unless approved policy changes this.
- `reserved_quantity >= 0`.
- `reserved_quantity <= quantity_on_hand`.
- `stock_movements.quantity > 0`; movement direction is represented by movement type.
- `stock_counts (business_id, branch_id, count_number)` unique.
- `damaged_stocks (business_id, branch_id, reference_number)` unique.
- `stock_transfers (business_id, transfer_number)` unique.
- `sales (business_id, invoice_number)` unique.
- `sales.currency_code` references `currencies.code`; `fx_rate > 0`.
- `payments.amount > 0`; payment currency must equal sale currency.
- `payment_transactions.idempotency_key` unique; `payment_transactions (provider, provider_txn_id)` unique when non-null.
- `payment_webhook_events (provider, provider_event_id)` unique.
- `purchase_orders (business_id, order_number)` unique.
- `purchase_returns (business_id, return_number)` unique.
- `supplier_invoices (business_id, supplier_invoice_number)` unique.
- `supplier_payments.amount > 0`.
- `subscription_invoices (business_id, invoice_number)` unique.
- `subscriptions (business_id)` unique while status not CANCELLED.
- `loyalty_accounts (business_id, customer_id)` unique; `loyalty_accounts.balance >= 0`.
- `e_invoices (sale_id)` unique; `e_invoices.irn` unique.
- `currency_rates (base_currency, quote_currency, rate_date)` unique.
- `accounting_exports (business_id, entity_type, entity_id)` unique.
- `supplier_portal_users (business_id, supplier_id, email)` unique; `customer_portal_users (business_id, customer_id, email)` unique.
- `notification_preferences (business_id, user_id)` unique.
- `chat_messages.session_id` FK; content scoped by `chat_sessions.business_id`.
- Foreign keys and composite ownership constraints must prevent cross-business branch/product/supplier/customer references.

### Indexes

- Tenant/business ID on all business-owned tables.
- `(business_id, status)` for filtered lists.
- `(business_id, created_at)` for histories.
- `(branch_id, product_id)` for inventory lookup.
- `(product_id, expiry_date)` for batch expiry.
- `(business_id, barcode)` and `(business_id, sku)`.
- `(business_id, currency_code, created_at)` for multi-currency reporting.
- `(business_id, reference_type, reference_id)` on `payment_transactions`.
- `(business_id, period)` on `gst_returns` and `subscription_invoices`.
- `(business_id, customer_id, created_at)` on `loyalty_transactions`.
- `(business_id, entity_type, entity_id)` on `accounting_exports`.
- `(business_id, supplier_id, created_at)` on `supplier_payments`.
- `(business_id, branch_id, status, created_at)` on `stock_counts`, `stock_transfers`, `damaged_stocks`.
- `(business_id, user_id)` on `notification_preferences`.
- Foreign-key columns used in joins.
- Avoid redundant indexes; validate with query plans.

## 6. Inventory data integrity

- Stock movements are immutable.
- Corrections are new reversing/adjustment movements.
- Purchase receiving, sales, stock counts, transfers and damaged stock handling update inventory within database transactions.
- Use row locks or conditional updates to prevent overselling.
- Use idempotency/unique source references to prevent duplicate receipt/sale/count/transfer posting.
- Never accept browser-supplied `business_id` as proof of ownership.
- Available stock = `quantity_on_hand - reserved_quantity`.
- Gateway payments: sale posts stock only after the sale's payment(s) reach a committed paid status per business policy. Payment confirmation comes from a signed, idempotent webhook event, never from the client.

## 7. Costing, currency and quantity rules

- Store money in `NUMERIC(12,2)` or an approved currency-appropriate precision; every money-bearing table also stores `currency_code` and `fx_rate`.
- Store weighted quantity in a suitable decimal type, such as `NUMERIC(14,3)` where that precision is adequate.
- Weighted average cost = total inventory cost / total inventory quantity.
- FEFO batch allocation applies to expiry-sensitive goods.
- Foreign-currency transactions store both original-currency amount and the FX rate; reporting-currency values are computed, not overwritten, to preserve auditability.
- Define rounding policy, tax precision, unit conversions and cost treatment before production.
- GST: invoice numbers are sequential per business per financial year; IRN is stored once and never mutated.

## 8. Migration policy

- Flyway is the schema-change source of truth.
- Never edit an already-applied migration; add a forward migration.
- Test migrations from an empty database and from the previous release.
- Include indexes, constraints, foreign keys and tenant-scope checks in migrations.
- Production migration must be reviewed and backed up before deployment.
- New tables for payments, billing, loyalty, GST, currency, integrations, AI and the additional inventory operations (counts, damaged stock, transfers) are added via forward migrations after the core schema.

## 9. Schema decisions

Confirm before finalizing migrations:

- Whether `product_prices` is needed in MVP or sale/purchase snapshots suffice.
- Whether inventory reservations are used in MVP.
- Exact branch ownership and employee-to-branch cardinality (resolved via `employee_branches`).
- Batch allocation and batch quantity ledger design.
- Purchase-return and sales-return stock disposition (defined: `purchase_returns` and `sales_returns` with item-level disposition).
- Tax model, currency and rounding (India GST model with GSTIN, HSN, IRN assumed).
- Audit metadata retention and sensitive-data redaction.
- Subscription entitlement/limits model.
- Payment gateway providers at launch (Razorpay + Stripe adapters assumed).
- Supplier and customer portal auth model (invite-only vs. self-registration) and token lifetime.
- Loyalty earn/redeem mechanics (rate, expiry, reversal on return).
- AI chat model provider and data-retention policy.
- Accounting integration providers and chart-of-accounts mapping.
- Multi-currency reporting-currency policy (fixed reporting currency vs. per-report choice).
- Stock count reconciliation policy (auto vs. review) and damaged stock accounting treatment.
