# StockPilot — AI Coding Agent Instructions

> This file is mandatory context for any AI coding agent working in this repository. It records the approved product scope and the security and architecture rules that must not be weakened.

## 1. Product and architecture context

StockPilot is a multi-tenant inventory and business management SaaS web application for small/medium retailers.

- Frontend: React + TypeScript.
- Backend: Java + Spring Boot.
- Database: PostgreSQL.
- ORM: Hibernate / Spring Data JPA.
- Migrations: Flyway.
- Architecture: layered modular monolith.
- API: REST + OpenAPI/Swagger.
- Deployment: Docker.
- Roles: Owner, Store Manager, Inventory Staff, Cashier, Super Admin, Supplier (portal principal), Customer (portal principal).

Read these files before implementation:

1. `README.md`
2. `PROJECT_REQUIREMENTS.md`
3. `PRD.md`
4. `SCOPE_AND_MILESTONES.md`
5. `SYSTEM_ARCHITECTURE.md`
6. `DATABASE_SCHEMA.md`
7. `API_SPECIFICATION.md`
8. `UI_UX_GUIDELINES.md`
9. `SECURITY_GUIDELINES.md`
10. `CODING_STANDARDS.md`
11. `TESTING_STRATEGY.md`

## 2. Non-negotiable rules

1. Do not change the approved stack or architecture without asking.
2. Do not introduce microservices; preserve the modular monolith.
3. Do not create separate frontend applications for each role; one React app with role-aware portals.
4. Never trust a browser-supplied `business_id`. Resolve tenant context server-side from the authenticated principal.
5. Every protected backend operation must enforce authentication, role/permission, active membership and resource tenant scope.
6. Hiding a button is not authorization.
7. Purchase and Sales must call the Inventory module's public application service.
8. Never update inventory tables directly from Purchase or Sales.
9. Stock movements are immutable; correct errors with reversing/adjustment movements.
10. Purchase receiving and sales must be transactional.
11. Prevent negative stock unless an explicitly approved policy says otherwise.
12. Use row locks or conditional updates for concurrent stock changes.
13. Use idempotency for retryable sale/payment operations and prevent duplicate receipt posting.
14. Use `BigDecimal` for money; do not use floating-point types for currency.
15. Every money-bearing row stores `currency_code` and `fx_rate`; conversions use the stored rate.
16. Use Flyway for schema changes; never edit an applied migration.
17. Keep DTOs separate from JPA entities.
18. Do not invent endpoints or database fields without documenting and confirming the decision.
19. Do not hardcode secrets or commit `.env` files.
20. Follow the 60–30–10 palette and theme rules in `UI_UX_GUIDELINES.md`.
21. Payment confirmation comes only from a verified provider webhook. Client-side "success" is ignored.
22. Webhook handlers are idempotent on `(provider, provider_event_id)` and store the raw payload.
23. Provider credentials (payment gateway, accounting, AI) live in a secrets store; the database stores only references.
24. Supplier and customer portal principals are separate from business membership and are scoped to their supplier/customer.
25. GST invoice numbers are sequential, immutable and unique per business per financial year.
26. E-invoice generation is idempotent per `sale_id`; a sale cannot have two IRNs.
27. Loyalty accrual/redemption runs inside the sales transaction; reversals run inside the return transaction.
28. Subscription billing and accounting export are idempotent jobs.
29. AI assistant is tenant-scoped; no PII beyond the documented minimum is sent to the model provider; tool calls are allow-listed.
30. Do not downgrade or bypass any of the above to make a test pass.

## 3. Working protocol

Before editing:

1. Inspect the existing repository and current branch.
2. Read the relevant documentation and source files.
3. Identify the exact requirement IDs and user story being implemented.
4. Identify affected frontend, backend, database, API and tests.
5. Report assumptions and unresolved decisions.
6. Propose a small implementation plan.

During implementation:

1. Make the smallest coherent change.
2. Reuse existing patterns and components.
3. Keep domain boundaries intact.
4. Add/modify migrations when persistence changes.
5. Update OpenAPI/API docs and frontend types together.
6. Add tests for normal, invalid, unauthorized and failure paths.
7. Do not silently swallow exceptions or return fake success data.
8. Do not use mock data as a substitute for backend integration unless the task explicitly asks for a prototype.
9. Wrap third-party SDKs behind adapter interfaces; controllers and domain services depend only on the interface.

After implementation:

1. Run relevant backend tests.
2. Run frontend tests, typecheck and lint.
3. Run migration checks/integration tests where applicable.
4. Run relevant Playwright workflow if available.
5. Inspect diff for secrets, debug code, dead code and unrelated changes.
6. Update documentation and report exact commands/results.
7. List remaining risks or decisions; never claim a check passed if it was not run.

## 4. UI implementation rules

- Use shared components and design tokens.
- Implement both light and dark themes.
- Respect responsive layouts.
- Provide loading, empty, error and success states.
- Use accessible labels, keyboard focus and visible validation.
- Never encode status only by color.
- Keep POS fast and clear.
- Display on-hand, reserved and available stock distinctly.
- Show branch/unit context for inventory.
- Prevent duplicate form submissions for transaction actions.
- Show currency code and FX rate wherever a foreign-currency amount is displayed.
- Online payment UI shows only server-confirmed state; never mark paid from a client response.
- AI chat UI renders tool-call results from the server; it does not fabricate business data.
- Supplier and customer portals use the same design tokens but their own navigation layouts and route guards.

## 5. Backend implementation rules

- Thin controllers; business logic in services/domain.
- Constructor injection.
- Validate request DTOs and domain invariants.
- Scope repository queries by resolved tenant and branch.
- Use transactions for purchase receiving and sales.
- Handle concurrency explicitly.
- Use stable error codes and consistent response envelopes.
- Add audit records for sensitive operations.
- Paginate list endpoints and avoid N+1 queries.
- Webhook endpoints verify provider signatures before any state change.
- Payment, subscription, GST, accounting, currency and AI adapters are isolated behind interfaces.
- Credentials are read from the secrets store via a reference; never logged.
- Portal principals are resolved by a dedicated auth filter and cannot access business-member endpoints.

## 6. Approved product scope

The following features are approved in scope and must be built. Do not exclude them.

Release 1 — Core:

- Authentication and business onboarding
- Tenant isolation and RBAC
- Employees and branch basics
- Product/category catalogue
- Supplier records
- Inventory, stock-in/out and movement ledger
- Purchase orders and receiving
- POS sales, payments and invoices
- Automatic stock deduction
- Low-stock alerts
- Basic dashboard/analytics
- Audit logs

Release 2 — Advanced:

- Barcode scanning
- Batch and expiry tracking
- Multi-branch transfers
- Sales and purchase returns
- Inventory valuation
- Profit reports
- PDF/CSV exports
- Email alerts
- Online payment gateway (provider-agnostic adapters; Razorpay + Stripe)
- Supplier self-service portal
- Customer self-service portal
- Loyalty and reward points

Release 3 — Intelligent and Financial:

- Demand forecasting
- Automatic reorder recommendations
- Slow-moving detection
- Risk scoring
- Seasonal analysis
- Supplier comparison
- Dead-stock identification
- Automated subscription billing (recurring invoices, dunning, proration)
- Accounting integrations (ledger export, journal mapping, provider sync)
- GST filing and e-invoicing (GSTIN, HSN, IRN, GSTR-1/GSTR-3B)
- Multi-currency (transaction currency, FX rate, reporting currency)
- AI chatbot assistant (LLM-backed, tenant-scoped, tool-calling into existing APIs)

Anything not listed here requires an explicit product-owner decision recorded in `SCOPE_AND_MILESTONES.md`.

## 7. Completion report format

At the end of each task, provide:

- **Implemented:** exact screens, endpoints, services and data changes.
- **Requirement mapping:** FR/NFR and user story IDs.
- **Files changed:** paths and purpose.
- **Database:** migration name and schema impact.
- **Security:** roles, tenant scope, portal scope and validation.
- **Idempotency:** keys and scope for financial operations touched.
- **Tests run:** exact commands and real results.
- **Not implemented:** known gaps.
- **Risks/decisions:** anything requiring owner approval.

Do not mark a feature complete based solely on a successful build. Functional acceptance and tests are required.
