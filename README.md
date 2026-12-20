# StockPilot

## Smart Inventory & Business Management Platform

Documentation baseline: StockPilot Project Technical Documentation & Development Blueprint
Product type: Multi-tenant SaaS web application
Architecture: Layered modular monolith
Frontend: React + TypeScript
Backend: Java + Spring Boot
Database: PostgreSQL

---

## 1. Product overview

StockPilot centralizes the operational workflows of small and medium-sized retailers: product catalogues, inventory, batches and expiry, suppliers, purchasing, sales/POS billing, online payments, expenses, alerts, customer records, business analytics and audit history. Multiple independent businesses use one application while their records remain isolated through server-enforced tenant ownership and authorization. Suppliers collaborate through a dedicated self-service portal; customers are maintained as business-scoped records for sales association and purchase history.

### Target customers

- Grocery and kirana stores
- Small supermarkets and general retailers
- Pharmacies and electronics shops
- Clothing stores
- Wholesale distributors and small warehouses

### Problems addressed

- Inaccurate stock records caused by registers and spreadsheets
- Stock-outs and overstocking
- Expiry-related losses
- Fragmented supplier and purchase information
- Poor visibility into sales, profit and inventory performance
- Difficult coordination across branches
- Manual payment reconciliation
- Disconnected supplier communication

## 2. Product outcomes

StockPilot should enable a business to:

1. Register and configure its business, branches and default currency.
2. Invite/manage employees with role-based permissions.
3. Maintain a product catalogue.
4. Record stock movements through purchases, sales and adjustments.
5. Track batches and expiry dates.
6. Manage suppliers and purchase orders, with supplier portal collaboration.
7. Complete POS sales and record cash or online gateway payments.
8. See low-stock/expiry alerts and business reports.
9. Maintain a traceable audit history.
10. Keep each tenant's data isolated.
11. Maintain customer records for sales association and purchase history.

Do not represent the product as complete merely because CRUD screens exist. The purchase-to-stock, cart-to-sale-to-stock and payment-to-webhook workflows must be transactionally correct.

## 3. Release overview

### Release 1 — Core

Authentication, business registration, tenant isolation, RBAC, employees, products, categories, suppliers, customers, stock-in/out, purchase orders, POS billing, cash payments, automatic stock deduction, low-stock alerts, basic analytics and audit logs.

### Release 2 — Advanced

Barcode scanning, batch and expiry tracking, multi-branch stock, transfers, stock counts, damaged stock, sales/purchase returns, inventory valuation, profit reports, PDF/CSV export, email alerts, notification preferences, online payment gateway, supplier self-service portal.

### Release 3 — Intelligent

Demand forecasting, automatic reorder recommendations, slow-moving detection, inventory risk scoring, seasonal analysis, supplier comparison, dead-stock identification.

## 4. Technology baseline

| Area | Selected technology |
| --- | --- |
| Frontend | React + TypeScript |
| Backend | Java + Spring Boot |
| Persistence | Hibernate / Spring Data JPA |
| Database | PostgreSQL |
| Authentication | Spring Security + JWT |
| Schema migrations | Flyway |
| API | REST + OpenAPI / Swagger |
| Containers | Docker |
| Cache | Redis, optional and justified by measured need |
| File storage | S3-compatible object storage |
| Secrets | Secrets store (Vault, AWS Secrets Manager or equivalent) |
| Payments | Razorpay + Stripe adapters behind a provider-agnostic interface |
| Email | Provider-agnostic adapter |
| Testing | JUnit 5, Mockito, Spring Boot Test, Testcontainers, WireMock, Vitest, React Testing Library, Playwright |

Exact dependency versions must be pinned in the build files and recorded in TECH_STACK.md; do not guess versions in documentation or use floating versions in production.

## 5. User roles

- Business Owner: business, branches, employees, products, purchases, sales, payments, customers, expenses and reports.
- Store Manager: branch operations, products, inventory, purchase requests and alerts.
- Inventory Staff: receive stock, record movements, count stock, manage batches and damaged goods.
- Cashier / Sales Staff: search products, create invoices, apply permitted discounts, record payments (cash and gateway), handle returns and associate customers.
- Supplier (portal principal): assigned purchase orders, delivery updates and invoice uploads via the supplier portal.

Customer is a business-scoped record (name, phone, email, address) — not an actor. Customer records are used for sales association and purchase history. There is no customer portal and no customer login.

All portals are served by one React application with role-aware layouts and route guards. Supplier principals are isolated from business membership.

## 6. Local development

The repository contains independently buildable frontend/ and backend/ applications plus database/, docs/, deployment/ and a root docker-compose.yml.

1. Install the pinned Node.js and Java versions selected by the team.
2. Start PostgreSQL (Dockerized or local).
3. Copy environment templates; never commit real secrets.
4. Configure database connection, JWT secrets and provider sandbox credentials locally via .env (not committed).
5. Run Flyway migrations through the backend startup/build workflow.
6. Start the Spring Boot backend.
7. Start the React frontend.
8. Open Swagger UI at the configured backend documentation path.
9. Point provider adapters at sandbox/test modes (payment, email).

API base URL is `http://localhost:8080/api/v1`. Actual ports and commands are documented in the repository after they are finalized.

## 7. Core business rules

- A browser-supplied business_id is never proof of tenant access.
- Every protected operation validates JWT, active business membership, role/permission and resource tenant scope.
- Supplier portal principals are scoped to (business_id, supplier_id) and cannot access business-member endpoints.
- Available stock = quantity on hand − reserved quantity.
- Reorder point = (average daily sales × supplier lead time) + safety stock.
- Weighted average cost = total inventory cost ÷ total inventory quantity.
- Use FEFO (First Expiry, First Out) for expiry-sensitive batch allocation.
- Stock movements are immutable; correct errors with reversing/adjustment movements.
- Purchase receiving and sales must use database transactions.
- Prevent negative stock unless an explicitly approved policy permits it.
- Retryable sale/payment requests require idempotency protection.
- Payment confirmation comes only from a verified provider webhook; client-side success is ignored.
- Webhook processing is idempotent on (provider, provider_event_id).
- Customer records are business-scoped; customer-wise purchase history is derived from sales.
- Provider credentials live in a secrets store; the database stores only references.

## 8. Design system

Use the exact requested palette and the 60–30–10 distribution documented in UI_UX_GUIDELINES.md:

- 60% dominant light surface: #FFE2C2
- 30% secondary dark surface/structure: #2A0E00
- 10% accent/action color: #FF6A00

Supporting palette: #5A1F00, #A63A00, #FFB36B. Provide light and dark themes. Theme selection must not change business meaning, status semantics or accessibility.

## 9. Documentation index

| File | Purpose |
| --- | --- |
| PROJECT_REQUIREMENTS.md | Functional and non-functional requirements |
| PRD.md | Product goals, journeys, use cases and acceptance criteria |
| SCOPE_AND_MILESTONES.md | Release scope, priorities and milestones |
| USER_STORIES.md | Actor-based stories and acceptance criteria |
| SYSTEM_ARCHITECTURE.md | System boundaries, layers and transaction flows |
| TECH_STACK.md | Technology choices, version policy and rationale |
| DATABASE_SCHEMA.md | Logical entities, relationships, constraints and indexes |
| API_SPECIFICATION.md | REST contracts, request/response conventions and endpoint catalogue |
| PROJECT_STRUCTURE.md | Repository and package structure |
| UI_UX_GUIDELINES.md | Palette, 60–30–10 rule, theme toggle and responsive patterns |
| SECURITY_GUIDELINES.md | Authentication, authorization, tenant isolation and secure operations |
| CODING_STANDARDS.md | Frontend/backend conventions and implementation rules |
| TESTING_STRATEGY.md | Test levels, critical scenarios and release gates |
| AI_AGENT_INSTRUCTIONS.md | Rules for AI coding agents and completion protocol |

## 10. Portals

| Portal | Base route | Primary roles |
| --- | --- | --- |
| Owner | /owner | Business Owner |
| Manager | /manager | Store Manager |
| Inventory Staff | /inventory | Inventory Staff |
| Cashier / POS | /pos | Cashier |
| Supplier | /supplier | Supplier portal principal |

One React application serves all portals with role-aware layouts and route guards. Supplier portal uses a dedicated auth filter and token audience.

## 11. Provider integrations

| Integration | Adapter interface | Default provider(s) |
| --- | --- | --- |
| Payments | PaymentGatewayAdapter | Razorpay, Stripe |
| Email | EmailProvider | TBD |

Provider SDKs are isolated in adapter packages and never referenced from controllers or domain services. Provider credentials live in a secrets store; the database stores only references.

## 12. Source-of-truth and change control

The original StockPilot blueprint is the source for the product scope and baseline technology. The approved scope (core inventory/purchasing/sales, customer records, payment gateway, supplier portal, inventory operations, analytics) is recorded in PROJECT_REQUIREMENTS.md, PRD.md, SCOPE_AND_MILESTONES.md, USER_STORIES.md, DATABASE_SCHEMA.md, API_SPECIFICATION.md, SECURITY_GUIDELINES.md, TESTING_STRATEGY.md and this README. Update all affected documents together when a decision changes, and record the decision in SCOPE_AND_MILESTONES.md before implementation.
