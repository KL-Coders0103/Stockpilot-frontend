# StockPilot — Database Schema and Data Model

## 1. Database conventions

- Engine: PostgreSQL
- Database name in source blueprint: stockpilot_db
- Primary keys: UUID
- ORM: Hibernate / Spring Data JPA
- Migrations: Flyway
- Money: NUMERIC(12,2) (currency module removed — INR default)
- Quantity: NUMERIC(14,3) suitable for weighed goods
- Timestamps: TIMESTAMPTZ, stored in UTC
- Important business records: soft delete/archive where appropriate
- Every business-owned record must be tenant-scoped.
- Use composite foreign keys or equivalent constraints to guarantee business/branch ownership consistency.
- External portal principal (supplier) is stored in a separate identity table (supplier_portal_users) and is NOT a member of business_members.
- All financial, payment, inventory, customer and audit records are tenant-scoped and audit-logged.

## 2. Logical table catalogue

| Domain | Tables | Key information |
| --- | --- | --- |
| Identity/business | users, businesses, business_members, branches, employee_branches, supplier_portal_users | User identity, tenant, membership role/status, branch assignments, external supplier portal principals |
| Product | categories, units, products, product_prices, product_images | Catalogue, SKU, barcode, unit, prices |
| Inventory | inventories, stock_movements, batches, stock_adjustments, stock_adjustment_items, stock_counts, stock_count_items, damaged_stocks, stock_transfers, stock_transfer_items | Branch stock, immutable ledger, batches, adjustments, counts, damaged stock, transfers |
| Purchase | suppliers, supplier_payments, purchase_orders, purchase_order_items, goods_receipts, goods_receipt_items, supplier_invoices, purchase_returns, purchase_return_items | Supplier orders, receiving, invoices, returns |
| Sales | customers, sales, sale_items, payments, sales_returns, sales_return_items | Customers, invoices, line items, payments and returns |
| Payments | payment_transactions, payment_gateway_configs, payment_webhook_events | Online gateway payments, provider credentials, idempotent webhook log |
| Operations | expenses, notifications, notification_preferences, audit_logs | Business costs, alerts, preferences and activity history |

## 3. Entity responsibilities and relationships

### Identity and tenant

- users: global login identity; unique email, password hash and account status.
- businesses: tenant root; name, slug, business type, status, default_currency.
- business_members: maps users to businesses with role/status; unique (business_id, user_id).
- branches: belongs to one business.
- employee_branches: maps employees to branches; unique (business_id, employee_id, branch_id).
- supplier_portal_users: external supplier principals scoped to (business_id, supplier_id); unique (business_id, supplier_id, email); separate auth.

### Product

- categories: business-scoped product categories.
- units: units of measurement.
- products: belongs to a business; optional category; name, SKU, barcode, unit, purchase/selling price, reorder level and status.
- product_prices: price history.
- product_images: metadata/reference to object storage.

### Inventory

- inventories: unique (branch_id, product_id); quantity on hand and reserved quantity.
- stock_movements: append-only record of movement type, quantity, reference type/id, actor and timestamp.
- batches: product/branch batch number, manufacturing/expiry dates and costing fields.
- stock_adjustments and stock_adjustment_items: adjustment header and lines.
- stock_counts and stock_count_items: count session header and lines, discrepancy status.
- damaged_stocks: damaged stock records with disposition.
- stock_transfers and stock_transfer_items: branch-to-branch transfer header and lines.

### Purchasing

- suppliers: business-scoped supplier and contact data; portal_enabled flag.
- supplier_payments: payments made to suppliers; amount, method and date.
- purchase_orders: supplier, order number, status and dates.
- purchase_order_items: product, ordered and received quantities, price.
- goods_receipts: receipt header and source purchase order.
- goods_receipt_items: actual received quantities and batch references.
- supplier_invoices: supplier-uploaded invoices tied to PO/receipt; document reference in object storage.
- purchase_returns and purchase_return_items: return header and lines with supplier-credit reference.

### Sales

- customers: business-scoped customer (name, phone, email, address, status); no portal.
- sales: branch, invoice number, customer_id (optional), customer_name (snapshot), customer_phone (snapshot), subtotal, discount, tax, total, status, actor and timestamp.
- sale_items: sale line, product, quantity and price snapshot.
- payments: one or more payments per sale; method (cash/gateway), status, amount, gateway reference.
- sales_returns and sales_return_items: return header and lines.

### Payments (online gateway)

- payment_transactions: one row per gateway attempt; sale_id; provider, provider_txn_id, amount, status, idempotency_key (unique).
- payment_gateway_configs: per-business provider config; encrypted credential reference.
- payment_webhook_events: immutable log of received webhook payloads; provider_event_id unique.

### Operations

- expenses: amount, category and actor.
- notifications: message, type, read state and recipient/scope.
- notification_preferences: per-user notification preferences.
- audit_logs: actor, entity type/id, action, timestamp and before/after metadata.

## 4. Entity relationship diagram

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
  SUPPLIERS ||--o{ SUPPLIER_PORTAL_USERS : accesses
  SUPPLIERS ||--o{ SUPPLIER_PAYMENTS : paid_by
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
  BUSINESSES ||--o{ NOTIFICATIONS : sends
  BUSINESSES ||--o{ NOTIFICATION_PREFERENCES : configures

## 5. Required constraints and indexes

### Constraints

- users.email unique.
- businesses.slug unique.
- business_members (business_id, user_id) unique.
- employee_branches (business_id, employee_id, branch_id) unique.
- products (business_id, sku) unique.
- products (business_id, barcode) unique when barcode is non-null.
- inventories (branch_id, product_id) unique.
- quantity_on_hand >= 0 unless approved policy changes this.
- reserved_quantity >= 0.
- reserved_quantity <= quantity_on_hand.
- stock_movements.quantity > 0; movement direction is represented by movement type.
- stock_counts (business_id, branch_id, count_number) unique.
- damaged_stocks (business_id, branch_id, reference_number) unique.
- stock_transfers (business_id, transfer_number) unique.
- sales (business_id, invoice_number) unique.
- payments.amount > 0.
- payment_transactions.idempotency_key unique; payment_transactions (provider, provider_txn_id) unique when non-null.
- payment_webhook_events (provider, provider_event_id) unique.
- purchase_orders (business_id, order_number) unique.
- purchase_returns (business_id, return_number) unique.
- supplier_invoices (business_id, supplier_invoice_number) unique.
- supplier_payments.amount > 0.
- supplier_portal_users (business_id, supplier_id, email) unique.
- notification_preferences (business_id, user_id) unique.
- Foreign keys and composite ownership constraints must prevent cross-business branch/product/supplier/customer references.

### Indexes

- Tenant/business ID on all business-owned tables.
- (business_id, status) for filtered lists.
- (business_id, created_at) for histories.
- (branch_id, product_id) for inventory lookup.
- (product_id, expiry_date) for batch expiry.
- (business_id, barcode) and (business_id, sku).
- (business_id, reference_type, reference_id) on payment_transactions.
- (business_id, supplier_id, created_at) on supplier_payments.
- (business_id, branch_id, status, created_at) on stock_counts, stock_transfers, damaged_stocks.
- (business_id, user_id) on notification_preferences.
- (business_id, name) and (business_id, phone) on customers for search.
- Foreign-key columns used in joins.
- Avoid redundant indexes; validate with query plans.

## 6. Inventory data integrity

- Stock movements are immutable.
- Corrections are new reversing/adjustment movements.
- Purchase receiving, sales, stock counts, transfers and damaged stock handling update inventory within database transactions.
- Use row locks or conditional updates to prevent overselling.
- Use idempotency/unique source references to prevent duplicate receipt/sale/count/transfer posting.
- Never accept browser-supplied business_id as proof of ownership.
- Available stock = quantity_on_hand - reserved_quantity.
- Gateway payments: sale posts stock only after the sale's payment(s) reach a committed paid status per business policy. Payment confirmation comes from a signed, idempotent webhook event, never from the client.

## 7. Costing and quantity rules

- Store money in NUMERIC(12,2) or an approved currency-appropriate precision.
- Store weighted quantity in a suitable decimal type, such as NUMERIC(14,3) where that precision is adequate.
- Weighted average cost = total inventory cost / total inventory quantity.
- FEFO batch allocation applies to expiry-sensitive goods.
- Define rounding policy, unit conversions and cost treatment before production.

## 8. Migration policy

- Flyway is the schema-change source of truth.
- Never edit an already-applied migration; add a forward migration.
- Test migrations from an empty database and from the previous release.
- Include indexes, constraints, foreign keys and tenant-scope checks in migrations.
- Production migration must be reviewed and backed up before deployment.
- New tables for payments, customers, and the additional inventory operations (counts, damaged stock, transfers) are added via forward migrations after the core schema.

## 9. Schema decisions

Confirm before finalizing migrations:

- Whether product_prices is needed in MVP or sale/purchase snapshots suffice.
- Whether inventory reservations are used in MVP.
- Exact branch ownership and employee-to-branch cardinality (resolved via employee_branches).
- Batch allocation and batch quantity ledger design.
- Purchase-return and sales-return stock disposition (defined: purchase_returns and sales_returns with item-level disposition).
- Payment gateway providers at launch (Razorpay + Stripe adapters assumed).
- Supplier portal auth model (invite-only vs. self-registration) and token lifetime.
- Customer records: search by name or phone; no portal.
- Stock count reconciliation policy (auto vs. review) and damaged stock accounting treatment.
