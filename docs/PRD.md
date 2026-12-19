# StockPilot — Product Requirements Document (PRD)

## 1. Product summary

StockPilot is a multi-tenant SaaS web platform that gives small and medium-sized retailers one place to manage inventory, purchasing, suppliers, sales, expenses, payments, subscriptions and business performance. It is delivered as one React application with role-aware portals — including supplier and customer self-service portals — backed by a Java/Spring Boot modular monolith and PostgreSQL.

## 2. Vision

Simplify inventory and business management through an affordable, centralized, intelligent and extensible platform for small and medium-sized businesses.

## 3. Target users and needs

| Persona | Need | Product value |
| --- | --- | --- |
| Business Owner | Know business health, stock, sales, profit, subscriptions and tax | Consolidated dashboard, reports, controls and billing visibility |
| Store Manager | Run a branch and coordinate purchasing/stock | Branch-aware inventory, purchase, alert and portal coordination |
| Inventory Staff | Receive, count and move stock accurately | Stock-in/out, batches, counts, damaged stock, transfers and movement history |
| Cashier | Complete a sale quickly without overselling | Search/scan, cart, payment (incl. online gateway), invoice and returns |
| Supplier (external) | Receive orders, share delivery/invoice details | Supplier self-service portal (orders, invoices, delivery updates, profile) |
| Customer (external) | View purchases, download invoices, redeem loyalty | Customer self-service portal (orders, invoices, loyalty, profile) |
| Super Admin | Operate the SaaS platform | Business, plan, billing, support, integration and platform analytics |

## 4. Problem and opportunity

Manual registers, spreadsheets and disconnected applications create outdated stock data, stock-outs, overstocking, expiry losses, fragmented supplier records and poor visibility. A centralized transaction-ledger approach, combined with direct supplier/customer collaboration, embedded payments, tax compliance and cross-border currency support, improves accuracy and makes operational and financial reports trustworthy.

## 5. Product goals

- Digitize inventory workflows and reduce manual work.
- Prevent avoidable stock-outs.
- Minimize expiry-related losses.
- Improve purchase decisions using sales history.
- Provide real-time inventory visibility.
- Support multiple branches and employees.
- Provide reliable sales, business, tax and profit reports.
- Enforce secure tenant isolation.
- Enable end-to-end financial workflows: online payments, automated subscription billing, GST/e-invoicing, accounting sync and multi-currency transactions.
- Extend collaboration to external suppliers and customers through dedicated self-service portals.
- Reward and retain customers through a loyalty and rewards program.
- Provide an in-product AI assistant for operational guidance.

## 6. Success measures

The pilot should measure, rather than assume improvements in:

- Stock record accuracy
- Time spent on stock checks
- Frequency of stock-outs
- Expiry-related losses
- Time required to prepare reports
- Staff adoption and workflow completion
- Online payment success rate and reconciliation time
- Subscription billing accuracy and involuntary churn
- GST filing/return preparation time and e-invoice compliance rate
- Supplier portal adoption (orders acknowledged, invoices uploaded)
- Customer portal adoption and loyalty redemption rate
- AI assistant resolution rate and containment (no escalation)
- Multi-currency transaction accuracy (FX applied correctly)
- Stock count discrepancy resolution time and transfer accuracy

Capture baseline values before pilot use and compare after a defined observation period. Do not claim percentage improvements without pilot evidence.

## 7. Product scope

### Release 1 — Core

- Authentication and business onboarding
- Tenant isolation and RBAC
- Employees and branch basics (including branch assignment and employee activity/sales)
- Product/category catalogue (including product-wise views)
- Supplier records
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
- Customer self-service portal (including profile and notifications)
- Loyalty and reward points program (including transaction history)

### Release 3 — Intelligent and Financial

- Demand forecasting
- Automatic reorder recommendations (including per-product detail)
- Slow-moving detection
- Risk scoring (including per-product detail)
- Seasonal analysis
- Supplier comparison
- Dead-stock identification
- Automated subscription billing (recurring invoices, dunning, plan changes)
- Accounting integrations (ledger export, journal mapping, provider sync, manual retry)
- GST filing and e-invoicing (GSTIN, HSN, IRN generation, returns, filing status)
- Multi-currency support (transaction currency, FX rate, reporting currency, conversion preview)
- AI chatbot assistant (LLM-backed, tenant-scoped, tool-calling into existing APIs)

## 8. Core user journeys

### Journey A — First business setup

1. Owner registers.
2. Owner creates business (name, type, default currency, reporting currency, tax profile).
3. Owner creates branches.
4. Owner adds employees, assigns roles and branches.
5. Owner creates categories, units, products and suppliers.
6. Owner configures payment gateway, tax/GST settings, accounting integration and subscription plan.
7. Owner invites suppliers and customers to their portals.
8. Authorized staff can begin purchase and inventory workflows.

**Outcome:** An authorized business workspace is ready, with tenant isolation enforced from the first request and financial integrations configured.

### Journey B — Purchase and receive stock

1. Manager creates a draft order and selects supplier/products.
2. Manager submits the order; supplier can view/acknowledge it in the supplier portal.
3. Staff records actual received quantities and batches.
4. The system posts a receipt and stock movement transactionally.
5. Inventory quantities and purchase order status update; receiving history records the receipt.
6. Supplier uploads invoice/delivery details via portal.
7. Accounting integration posts the purchase journal (if configured).
8. Manager closes the completed purchase order or creates a purchase return if needed.

**Outcome:** Received goods appear in stock exactly once, are traceable to their receipt, and financial records are synchronized.

### Journey C — POS sale

1. Cashier searches/scans products.
2. Cashier builds a cart and enters permitted discounts; loyalty points can be redeemed.
3. Server validates current price (in transaction currency), available stock and tax.
4. Cashier records payment — cash or online gateway (card/UPI/wallet).
5. Gateway webhook confirms payment; sale, payment, invoice, loyalty accrual and stock movements commit transactionally.
6. GST e-invoice (IRN) is generated if applicable.
7. Accounting integration posts the sales journal (if configured).
8. Authorized dashboards and alerts refresh.

**Outcome:** No sale can be committed without its corresponding stock deduction, payment confirmation and (where required) e-invoice generation.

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
5. AI assistant explains risks and drafts reorder suggestions on request.
6. Authorized users review alerts/recommendations.

**Outcome:** Decisions are explainable and based on transparent rules in the risk engine, optionally narrated by the AI assistant.

### Journey F — Subscription billing

1. Business subscribes to a plan (trial or paid).
2. System generates recurring invoices on the billing cycle.
3. Payment gateway charges saved payment method (or generates hosted invoice link).
4. Failed payments trigger dunning workflow and email notifications.
5. Business can view invoices and update payment method in settings.
6. Super Admin can view billing health, retry charges and adjust plans.

**Outcome:** Recurring billing is automated, auditable and reconciled with gateway transactions.

### Journey G — Supplier collaboration

1. Business invites supplier via email.
2. Supplier registers into supplier portal (scoped principal, not a business member).
3. Supplier views assigned purchase orders, acknowledges delivery dates, provides delivery updates and uploads invoices.
4. Supplier manages own profile and notifications.
5. Business sees supplier updates in the purchase workflow.

**Outcome:** Supplier communication is centralized and traceable.

### Journey H — Customer self-service

1. Business invites customer or customer self-registers.
2. Customer views purchase history, downloads invoices and checks loyalty balance.
3. Customer redeems loyalty points at POS or online.
4. Customer manages own profile and notifications.

**Outcome:** Customers have visibility and engagement without exposing tenant data.

### Journey I — GST and e-invoicing

1. Owner configures GSTIN, HSN codes and tax rates.
2. Eligible sales generate e-invoices (IRN) idempotently.
3. Owner reviews GSTR-1 and GSTR-3B data for a period.
4. Owner files returns through the configured integration and views filing status.

**Outcome:** Tax compliance is automated and traceable from immutable invoice records.

### Journey J — Multi-currency

1. Owner configures default and reporting currency.
2. Foreign-currency sales store transaction currency and FX rate.
3. Reporting values are computed from stored rates.
4. Conversion preview is available; FX rate history is append-only.

**Outcome:** Multi-currency transactions are accurate and auditable.

### Journey K — Accounting export

1. Owner or Super Admin configures accounting integration.
2. Export job posts journals idempotently per entity.
3. Failures are retried with backoff; failed exports can be retried manually.
4. Export history is auditable.

**Outcome:** Financial records reconcile with the accounting provider without duplication.

## 9. Product areas and navigation

- `/platform-admin`: Dashboard, businesses, business details, users, subscriptions, billing, payment gateway config, tax/e-invoice settings, integrations, analytics, support, settings.
- `/owner`: Dashboard, branches, employees, products, categories, inventory, stock counts, transfers, damaged stock, batches, purchases, purchase returns, sales, sales returns, suppliers, supplier payments, customers, loyalty, expenses, reports, alerts, payments, tax, currency, integrations, settings.
- `/manager`: Dashboard, products, inventory, adjustments, stock counts, transfers, damaged stock, batches, purchases, purchase returns, suppliers, sales, sales returns, employees, reports, alerts, loyalty.
- `/inventory`: Dashboard, product lookup, stock-in, stock-out, stock count, transfers, damaged stock, batches, movement history.
- `/pos`: Dashboard, new sale, product search, barcode scanner, cart, checkout (cash + online gateway), sales history, returns, loyalty redemption.
- `/supplier`: Dashboard, assigned purchase orders, delivery updates, invoice upload, profile, notifications.
- `/customer`: Dashboard, order history, invoices, loyalty balance and redemption, profile, notifications.

One React application with shared components and role-aware layouts must serve these portals. Supplier and customer portals use a separate principal type and scoped RBAC.

## 10. Key product rules

- Inventory changes must be transaction-derived, not arbitrary independent edits.
- Purchase receiving, sales, stock counts, transfers, damaged stock handling and purchase returns are atomic.
- Tenant scope is derived server-side.
- Stock movements are immutable.
- FEFO applies to expiry-sensitive goods.
- Use weighted average cost initially if suitable for the target retailer.
- A failed critical transaction rolls back all related records.
- Online payment confirmation is authoritative only via signed gateway webhook; client-side "success" is never trusted.
- Every money row stores currency code and FX rate used at transaction time.
- GST invoice numbers are sequential, immutable and unique per business.
- Loyalty accrual/redemption is idempotent and tied to committed sales.
- Supplier and customer portal principals are isolated from business membership and cannot access tenant data beyond their scope.
- AI assistant responses are tenant-scoped, never leak cross-tenant data and use tool-calls into existing APIs rather than direct DB access.
- Accounting integration exports are idempotent (no duplicate journals on retry).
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
- Subscription billing generates invoices on schedule; failed charges trigger dunning.
- Supplier portal users see only their assigned orders and cannot access tenant data; they can manage their own profile and notifications.
- Customer portal users see only their own orders/invoices/loyalty; they can manage their own profile and notifications.
- Loyalty points accrue and redeem correctly and are reversed on returns; transaction history is visible.
- GST e-invoice generated for eligible sales with valid IRN and filed returns reconcile to sales; filing status is visible.
- Accounting integration exports reconcile to sales/purchases and are idempotent; manual retry is audit-logged.
- Multi-currency transactions store correct currency and FX rate and convert to reporting currency accurately; conversion preview works.
- AI assistant answers are tenant-scoped and grounded in real business data.
- Stock counts reconcile through controlled adjustments and do not affect uncounted branches.
- Stock transfers are atomic and respect source stock.
- Damaged stock is tracked with explicit disposition.
- Purchase returns do not duplicate stock or supplier credit.
- Employee branch assignments and activity/sales history are scoped correctly.
- Notification preferences filter per user.

## 12. Product decisions still required

Before implementation, confirm:

- Tax model and whether prices are tax-inclusive or tax-exclusive (India GST model assumed: GSTIN, HSN, IRN e-invoice).
- Currency and locale policy for the initial target market, and reporting-currency policy for multi-currency.
- Payment methods supported at launch (cash, card, UPI, wallet) and preferred gateway providers (provider-agnostic interface with Razorpay + Stripe adapters assumed).
- Whether customers are optional or required for a sale.
- Exact purchase order state machine, cancellation and close rules.
- Purchase-return behavior and supplier credit treatment.
- Stock count reconciliation policy (auto vs. review) and damaged stock accounting treatment.
- Branch assignment rules for employees.
- Whether stock reservation is used at launch and what creates reservations.
- Subscription plan limits, billing cycle options, dunning policy and whether billing is automated from launch.
- Email provider and notification delivery policy.
- Supplier portal access model (invite-only vs. open registration) and scope of supplier visibility.
- Customer portal access model (invite-only vs. self-registration) and scope of customer visibility.
- Loyalty program mechanics (earn rate, redemption ratio, expiry, reversal on return).
- AI chatbot model provider, data-retention policy and tool-call permissions.
- Accounting integration providers and chart-of-accounts mapping approach.
- GST filing cadence and e-invoice threshold rules.
