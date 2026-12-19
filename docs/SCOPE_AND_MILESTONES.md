# StockPilot — Scope and Milestones

## 1. Delivery constraints

Prioritize a reliable end-to-end core product over broad but incomplete modules. Delivery is organized in three releases; each release must be demoable, tested and deployable on its own before the next begins.

## 2. Scope principles

- Build a modular monolith, not microservices.
- Build one React application with role-aware portals (Owner, Manager, Inventory Staff, Cashier, Supplier, Customer, Super Admin).
- Protect tenant isolation before adding business features.
- Inventory is updated through a single application service and immutable ledger.
- Sales and purchase receiving must be atomic.
- Each new financial, portal, integration or AI capability must respect the same tenant-isolation, idempotency and audit rules as the core.
- Release 2/3 capabilities must not delay the core release's critical workflows.

## 3. Release boundaries

### Release 1 — Core (must-have)

- Authentication and password recovery (including profile update)
- Business registration and tenant isolation
- RBAC and employee management (including employee details, branch assignment, activity and sales history)
- Branches (create, list, view, update, activate/deactivate)
- Products, categories, units and suppliers (including detail views and product-wise inventory/sales/movements)
- Inventory stock-in/out, adjustments and movement history (including movement detail)
- Purchase orders and goods receiving (including receiving history and receipt detail)
- POS billing, cash payments and invoice details (including sale payments list)
- Automatic stock deduction
- Low-stock alerts
- Basic dashboard/analytics
- Audit logs (including audit log detail)
- Essential tests, Docker deployment and Swagger

### Release 2 — Advanced

- Barcode scanning
- Batch and expiry tracking (including batch details and batch-wise stock)
- Multi-branch stock and transfers
- Stock counts (list, detail, discrepancies, reconciliation)
- Damaged stock tracking
- Sales and purchase returns (list, detail, submit)
- Inventory valuation and profit reports
- PDF/CSV export
- Email alerts and notification preferences
- Online payment gateway (provider-agnostic adapters; Razorpay + Stripe)
- Supplier self-service portal (including profile and notifications)
- Customer self-service portal (including profile and notifications)
- Loyalty and reward points (including transaction history)

### Release 3 — Intelligent and Financial

- Demand forecasting
- Automatic reorder recommendations (including per-product detail)
- Slow-moving detection
- Inventory risk scoring (including per-product detail)
- Seasonal analysis
- Supplier comparison
- Dead-stock identification
- Automated subscription billing (recurring invoices, dunning, proration)
- Accounting integrations (including manual export retry)
- GST filing and e-invoicing (including filing status)
- Multi-currency (transaction currency, FX rate, reporting currency, conversion preview)
- AI chatbot assistant (LLM-backed, tenant-scoped, tool-calling into existing APIs)

## 4. Milestone plan

Sequencing plan for each release. Milestones are ordered so that each release's exit gate can be demonstrated independently.

### Release 1 milestones

| Stage | Milestone | Deliverables / exit gate |
| --- | --- | --- |
| 1.1 | Foundation and decisions | Repo, build, environment templates, domain boundaries, approved core decisions |
| 1.2 | Identity and tenant foundation | Registration/login, JWT, membership context, tenant-scoped test |
| 1.3 | Business operations | Business, branches, employee roles, branch assignment, employee activity/sales |
| 1.4 | Catalogue | Categories, units, products, SKU/barcode uniqueness, search, product detail views |
| 1.5 | Inventory core | Inventory service, ledger, stock-in/out/adjustments, movement detail |
| 1.6 | Purchasing | Supplier, draft/submit order, receiving, partial receipt, receiving history, atomic stock posting |
| 1.7 | POS and sales | Product search/cart, server validation, cash payments, invoice, sale payments list, atomic deduction |
| 1.8 | Alerts and reporting | Low-stock alerts, dashboard, basic sales/inventory analytics, audit history with detail |
| 1.9 | Integration and security | Cross-tenant tests, RBAC tests, concurrency and rollback tests |
| 1.10 | Release hardening | E2E tests, bug fixes, deployment, backups/configuration |
| 1.11 | Demo and handover | Smoke test, demo dataset, Swagger, README and known limitations |

### Release 2 milestones

| Stage | Milestone | Deliverables / exit gate |
| --- | --- | --- |
| 2.1 | Barcode and batches | Scanner support, batch/expiry tracking, FEFO, quarantine, batch detail |
| 2.2 | Multi-branch and transfers | Stock transfers between branches with atomic ledger entries |
| 2.3 | Stock counts and damaged stock | Count sessions, discrepancy review, reconciliation, damaged stock records |
| 2.4 | Returns | Sales and purchase returns with stock and accounting treatment, list/detail/submit |
| 2.5 | Valuation and profit | Inventory valuation, profit reports |
| 2.6 | Exports and notifications | PDF/CSV export, email notification delivery, notification preferences |
| 2.7 | Online payment gateway | Payment adapter interface, Razorpay + Stripe, webhook verification, idempotent processing |
| 2.8 | Supplier portal | Supplier principal auth, assigned POs, delivery updates, invoice upload, profile, notifications |
| 2.9 | Customer portal | Customer principal auth, own orders, invoices, loyalty balance, profile, notifications |
| 2.10 | Loyalty | Loyalty program config, accrual, redemption, reversal on return, expiry, transaction history |
| 2.11 | Release 2 hardening | E2E tests for portals, counts, transfers and payments; security review |

### Release 3 milestones

| Stage | Milestone | Deliverables / exit gate |
| --- | --- | --- |
| 3.1 | Risk engine and recommendations | Forecasting, reorder recommendations (incl. detail), risk scoring (incl. detail), slow-moving and dead-stock detection, supplier comparison |
| 3.2 | Subscription billing | Plans (list/detail), recurring invoices, dunning, proration, gateway integration |
| 3.3 | GST and e-invoicing | GSTIN, HSN validation, invoice numbering, IRN generation, GSTR-1/GSTR-3B, filing status |
| 3.4 | Multi-currency | Currency catalogue, FX rate history, reporting-currency computation, conversion preview |
| 3.5 | Accounting integrations | Adapter interface, config, idempotent export, retry/backoff, manual retry |
| 3.6 | AI assistant | Tenant-scoped sessions, tool-call allow-list, PII controls, quotas |
| 3.7 | Release 3 hardening | End-to-end tests across new modules, security review, performance pass |

## 5. Workstream ownership

Suggested division by workstream. Adjust based on team composition. No one should own a shared contract in isolation; API, database and authorization changes require a second reviewer.

| Workstream | Primary responsibility | Shared integration |
| --- | --- | --- |
| A | Frontend shell, auth, owner/manager layouts, design system | API contracts and route permissions |
| B | Backend identity, business, branches, employees, security | Tenant context and RBAC |
| C | Product, supplier, inventory, purchase workflows | Inventory service and transaction boundaries |
| D | POS, sales, analytics, alerts, audit and integration tests | Sale/payment idempotency and dashboard data |
| E | Payments, billing, subscription | Gateway adapters, webhook idempotency |
| F | Tax, currency, accounting integrations | Adapter interfaces, IRN and invoice sequencing |
| G | Supplier and customer portals | Portal principal auth and cross-scope isolation |
| H | Loyalty and AI assistant | Transactional loyalty ledger, tool-call allow-list |
| I | Frontend portals and design-system extensions for new features | Shared component library and design tokens |
| J | Stock counts, transfers, damaged stock | Inventory transaction rules and reporting |

All reviewers cover shared API, database and authorization changes. No workstream may create a parallel inventory update path.

## 6. Milestone exit criteria

### Foundation

- Frontend/backend build reproducibly.
- Environment secrets are external.
- Flyway migration runs on a clean database.
- Health check and Swagger work.

### Tenant foundation

- Tenant membership resolved from authenticated identity.
- Cross-tenant read/write tests pass.
- No client-provided tenant ID is trusted.

### Inventory

- Every quantity change creates a movement.
- Movement history cannot be edited/deleted through normal APIs.
- Negative stock and concurrent update rules are enforced.

### Purchase

- Partial and full receipt supported.
- Repeated receipt request cannot post stock twice.
- Purchase order state changes are validated.
- Purchase returns do not duplicate stock or supplier credit.

### Stock counts and transfers

- Count reconciliation only affects the counted branch and is logged.
- Transfers atomically debit the source and credit the destination.

### Sales

- Server validates prices and stock.
- Sale/payment/stock changes are atomic.
- Idempotency and concurrency tests pass.

### Payments

- Payment confirmation only via verified webhook.
- Duplicate webhooks are ignored.
- Refunds create new transactions; existing rows are not mutated.
- Provider credentials are read from the secrets store, never logged.

### Supplier portal

- Supplier principal is scoped to `(business_id, supplier_id)`.
- Cross-scope access attempts return 403.
- Uploaded invoices are stored in object storage; database stores references.
- Supplier can manage own profile and notifications.

### Customer portal

- Customer principal is scoped to `(business_id, customer_id)`.
- Customer sees only their own orders, invoices and loyalty.
- Redemption is server-validated.
- Customer can manage own profile and notifications.

### Loyalty

- Accrual/redemption are inside the sales transaction.
- Reversals are linked to the original accrual.
- Expiry is processed as ledger entries, not deletion.
- Transaction history is visible to authorized roles and the customer.

### GST and e-invoicing

- Invoice numbering is sequential per business per financial year.
- IRN is immutable and unique per sale.
- GSTR data is derived from the same immutable invoice records.
- Filing status is visible.

### Multi-currency

- Every money-bearing row stores `currency_code` and `fx_rate`.
- FX rate history is append-only.
- Reporting-currency values are computed, never overwritten.
- Conversion preview is read-only.

### Subscription billing

- Billing job is idempotent per `(business_id, billing_period)`.
- Dunning and proration follow the documented policy.
- Failed charges transition state and schedule retries.

### Accounting integrations

- Export is idempotent per `(business_id, entity_type, entity_id)`.
- Failures are tracked and retried with backoff.
- Manual retry is permission-controlled and audit-logged.
- Configuration is data, not code.

### AI assistant

- Sessions are tenant-scoped.
- Tool calls are allow-listed.
- No cross-tenant data appears in responses.
- Usage quotas and rate limits are enforced.

### Release

- Critical automated tests pass.
- No known critical/high security issue remains.
- Deployment smoke test and backup/restore procedure are documented.
- Each new module has its own test coverage for normal, invalid, unauthorized and failure paths.

## 7. Release gating

- Release 1 must be feature-complete, tested and demoable before Release 2 work begins on shared foundations.
- Release 2 must include portal principal isolation, webhook idempotency, loyalty reversal, stock count reconciliation and transfer integrity tests before Release 3 starts.
- Release 3 must not begin until the core release's security and tenant-isolation tests remain green.

## 8. Change management

Any feature not in the approved release scope requires an explicit product-owner decision recorded in this document before implementation. The decision must name the feature, the target release and the acceptance criteria.
