# StockPilot — Product Requirements Document (PRD)

## 1. Product summary

StockPilot is a multi-tenant SaaS web platform that gives small and medium-sized retailers one place to manage inventory, purchasing, suppliers, sales, expenses, payments and business performance. It is delivered as one React application with role-aware portals — including a supplier self-service portal — backed by a Java/Spring Boot modular monolith and PostgreSQL.

Portals use separate base routes: `/owner/*`, `/manager/*`, `/inventory/*`, `/pos/*` (business members) and `/supplier/*` (supplier portal). One React application serves all portals with role-aware layouts and route guards.

## 2. Vision

Simplify inventory and business management through an affordable, centralized, intelligent and extensible platform for small and medium-sized businesses.

## 3. Target users and needs

| Persona | Need | Product value |
| --- | --- | --- |
| Business Owner | Know business health, stock, sales, profit and expenses | Consolidated dashboard, reports, controls and visibility |
| Store Manager | Run a branch and coordinate purchasing/stock | Branch-aware inventory, purchase, alert and portal coordination |
| Inventory Staff | Receive, count and move stock accurately | Stock-in/out, batches, counts, damaged stock, transfers and movement history |
| Cashier | Complete a sale quickly without overselling | Search/scan, cart, payment (incl. online gateway), invoice and returns |
| Supplier (external) | Receive orders, share delivery/invoice details | Supplier self-service portal (orders, invoices, delivery updates, profile) |
| Customer (optional) | Be associated with a sale and have purchase history | Customer records for sales association and purchase history (no portal) |

## 4. Problem and opportunity

Manual registers, spreadsheets and disconnected applications create outdated stock data, stock-outs, overstocking, expiry losses, fragmented supplier records and poor visibility. A centralized transaction-ledger approach, combined with direct supplier collaboration and embedded payments, improves accuracy and makes operational reports trustworthy.

## 5. Product goals

- Digitize inventory workflows and reduce manual work.
- Prevent avoidable stock-outs.
- Minimize expiry-related losses.
- Improve purchase decisions using sales history.
- Provide real-time inventory visibility.
- Support multiple branches and employees.
- Provide reliable sales and profit reports.
- Enforce secure tenant isolation.
- Enable online payment workflows (cash + gateway) for POS sales.
- Extend collaboration to external suppliers through a dedicated self-service portal.
- Maintain customer records for sales association and purchase history.

## 6. Success measures

The pilot should measure, rather than assume improvements in:

- Stock record accuracy
- Time spent on stock checks
- Frequency of stock-outs
- Expiry-related losses
- Time required to prepare reports
- Staff adoption and workflow completion
- Online payment success rate and reconciliation time
- Supplier portal adoption (orders acknowledged, invoices uploaded)
- Customer purchase history completeness (customer name/phone on sale)
- Stock count discrepancy resolution time and transfer accuracy

Capture baseline values before pilot use and compare after a defined observation period. Do not claim percentage improvements without pilot evidence.

## 7. Product scope

### Release 1 — Core

- Authentication and business onboarding
- Tenant isolation and RBAC
- Employees and branch basics (including branch assignment and employee activity/sales)
- Product/category catalogue (including product-wise views)
- Supplier records
- Customer records (name, phone, email, address — sales association, purchase history)
- Stock-in/out and movement ledger (including movement detail)
- Purchase orders and receiving (including receiving history)
- POS sales, payments and invoices (including sale payments list)
- Automatic stock deduction
- Low-stock alerts
- Basic dashboard/analytics
- Audit logs (including audit detail)

### Release 2 — Advanced

- Barcode scanning
- Batch and expiry tracking (including batch details)
- Multi-branch transfers
- Stock counts and reconciliation
- Damaged stock tracking
- Sales and purchase returns
- Inventory valuation
- Profit reports
- PDF/CSV exports
- Email alerts and notification preferences
- Online payment gateway integration (card/UPI/wallet; provider-agnostic adapters)
- Supplier self-service portal (including profile and notifications)

### Release 3 — Intelligent

- Demand forecasting
- Automatic reorder recommendations (including per-product detail)
- Slow-moving detection
- Risk scoring (including per-product detail)
- Seasonal analysis
- Supplier comparison
- Dead-stock identification

## 8. Core user journeys

### Journey A — First business setup

1. Owner registers.
2. Owner creates business (name, type, default currency).
3. Owner creates branches.
4. Owner adds employees, assigns roles and branches.
5. Owner creates categories, units, products, suppliers and customers.
6. Owner configures payment gateway.
7. Owner invites suppliers to the supplier portal.
8. Authorized staff can begin purchase and inventory workflows.

**Outcome:** An authorized business workspace is ready, with tenant isolation enforced from the first request.

### Journey B — Purchase and receive stock

1. Manager creates a draft order and selects supplier/products.
2. Manager submits the order; supplier can view/acknowledge it in the supplier portal.
3. Staff records actual received quantities and batches.
4. The system posts a receipt and stock movement transactionally.
5. Inventory quantities and purchase order status update; receiving history records the receipt.
6. Supplier uploads invoice/delivery details via portal.
7. Manager closes the completed purchase order or creates a purchase return if needed.

**Outcome:** Received goods appear in stock exactly once, are traceable to their receipt, and financial records are synchronized.

### Journey C — POS sale

1. Cashier searches/scans products.
2. Cashier builds a cart and enters permitted discounts; customer can be attached (optional).
3. Server validates current price, available stock and tax.
4. Cashier records payment — cash or online gateway (card/UPI/wallet).
5. Gateway webhook confirms payment; sale, payment, invoice and stock movements commit transactionally.
6. Authorized dashboards and alerts refresh.

**Outcome:** No sale can be committed without its corresponding stock deduction and payment confirmation.

### Journey D — Inventory operations

1. Staff record stock-in/out, adjustments, counts, damaged stock and transfers.
2. Counts capture discrepancies; reconciliation posts controlled adjustment movements.
3. Transfers atomically debit source and credit destination.
4. Movement history and batch details remain immutable and traceable.

**Outcome:** Inventory reflects only recorded transactions, and corrections are traceable.

### Journey E — Inventory insight

1. System reads available stock and sales history.
2. It calculates sales velocity and stock coverage.
3. It considers supplier lead time, safety stock and expiry proximity.
4. It identifies risk and recommends reorder quantities; per-product detail explains inputs.
5. Authorized users review alerts/recommendations.

**Outcome:** Decisions are explainable and based on transparent rules in the risk engine.

### Journey F — Supplier collaboration

1. Business invites supplier via email.
2. Supplier registers into supplier portal (scoped principal, not a business member).
3. Supplier views assigned purchase orders, acknowledges delivery dates, provides delivery updates and uploads invoices.
4. Supplier manages own profile and notifications.
5. Business sees supplier updates in the purchase workflow.

**Outcome:** Supplier communication is centralized and traceable.

### Journey G — Customer association

1. Owner/Manager creates customer record (name, phone, email, address).
2. Cashier attaches customer to a sale (optional).
3. System shows customer-wise purchase history.
4. Customer records are business-scoped.

**Outcome:** Customer-wise purchase history is available without a customer portal.

## 9. Product areas and navigation

- `/owner`: Dashboard, branches, employees, products, categories, units, customers, inventory, stock counts, transfers, damaged stock, batches, purchases, purchase returns, sales, sales returns, suppliers, supplier payments, expenses, payments, reports, alerts, audit logs, settings.
- `/manager`: Dashboard, products, inventory, adjustments, stock counts, transfers, damaged stock, batches, purchases, purchase returns, suppliers, sales, sales returns, employees, reports, alerts.
- `/inventory`: Dashboard, product lookup, stock-in, stock-out, stock count, transfers, damaged stock, batches, movement history.
- `/pos`: Dashboard, new sale, product search, barcode scanner, cart, checkout (cash + online gateway), sales history, returns.
- `/supplier`: Dashboard, assigned purchase orders, delivery updates, invoice upload, profile, notifications.

One React application with shared components and role-aware layouts must serve these portals. Supplier portal uses a separate principal type and scoped RBAC.

## 10. Key product rules

- Inventory changes must be transaction-derived, not arbitrary independent edits.
- Purchase receiving, sales, stock counts, transfers, damaged stock handling and purchase returns are atomic.
- Tenant scope is derived server-side.
- Stock movements are immutable.
- FEFO applies to expiry-sensitive goods.
- Use weighted average cost initially if suitable for the target retailer.
- A failed critical transaction rolls back all related records.
- Online payment confirmation is authoritative only via signed gateway webhook; client-side "success" is never trusted.
- Supplier portal principals are isolated from business membership and cannot access tenant data beyond their scope.
- Customer records are business-scoped; customer-wise purchase history is derived from sales.
- Notification preferences filter alert delivery per user.

## 11. Acceptance criteria — product-level

The product is acceptable only when:

- A new owner can register and create a business.
- A tenant user cannot access another tenant's records, including by guessing IDs.
- Owner/manager/stock staff/cashier permissions are enforced server-side.
- A product can be created and stock can be received against a purchase.
- A purchase receipt posts stock once, including partial receiving; receiving history is visible.
- A cashier can create a sale with validated stock and payment.
- Sale and stock deduction succeed or fail together.
- Concurrent cashiers cannot sell the same final unit.
- Low-stock alerts and basic dashboard figures reflect committed transactions.
- Important actions are auditable, including audit detail.
- Online gateway payments reconcile to sales via signed webhook and idempotent payment records.
- Supplier portal users see only their assigned orders and cannot access tenant data; they can manage their own profile and notifications.
- Customer records are business-scoped; customer-wise purchase history is visible to authorized roles.
- Stock counts reconcile through controlled adjustments and do not affect uncounted branches.
- Stock transfers are atomic and respect source stock.
- Damaged stock is tracked with explicit disposition.
- Purchase returns do not duplicate stock or supplier credit.
- Employee branch assignments and activity/sales history are scoped correctly.
- Notification preferences filter per user.

## 12. Product decisions still required

Before implementation, confirm:

- Payment methods supported at launch (cash, card, UPI, wallet) and preferred gateway providers (provider-agnostic interface with Razorpay + Stripe adapters assumed).
- Whether customers are optional or required for a sale.
- Exact purchase order state machine, cancellation and close rules.
- Purchase-return behavior and supplier credit treatment.
- Stock count reconciliation policy (auto vs. review) and damaged stock accounting treatment.
- Branch assignment rules for employees.
- Whether stock reservation is used at launch and what creates reservations.
- Email provider and notification delivery policy.
- Supplier portal access model (invite-only vs. open registration) and scope of supplier visibility.
