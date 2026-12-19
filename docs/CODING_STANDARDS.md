# StockPilot — Coding Standards

## 1. General principles

- Prefer simple, explicit, maintainable code.
- Implement the documented product scope before optional enhancements.
- Keep domain boundaries clear.
- Avoid duplicated business logic.
- Do not hide errors or silently recover from invalid business states.
- Write tests alongside behavior.
- Keep frontend and backend contracts synchronized with OpenAPI.
- New financial, portal, integration and AI features follow the same layering, validation and tenant-isolation rules as the core modules.
- Do not introduce third-party SDKs into controllers; wrap them behind adapter interfaces.

## 2. Frontend standards (React + TypeScript)

### Organization

- Organize by domain feature.
- Keep shared UI components generic and reusable.
- Keep portal-specific composition in portal folders (`/owner`, `/manager`, `/inventory`, `/pos`, `/supplier`, `/customer`, `/platform-admin`).
- Keep API access in service/client modules, not directly scattered through components.
- Separate UI state from server state.
- Portal route guards must check both auth and role scope; supplier/customer portals use their own principal type and route guards.

### TypeScript

- Avoid `any`; use explicit types and discriminated unions where useful.
- Type API request/response DTOs, including money-with-currency and FX-rate-bearing DTOs.
- Narrow nullable/optional values safely.
- Avoid non-null assertions unless justified.
- Keep component props explicit.
- Use consistent naming: components `PascalCase`, hooks `useCamelCase`, utilities `camelCase`.
- Money values are typed as strings from the API (e.g. `"25.00"`) and never coerced to `number` for arithmetic in the browser.

### React

- Use function components and hooks.
- Keep components focused.
- Extract repeated logic into hooks.
- Avoid unnecessary effects and derived state duplication.
- Provide loading, error, empty and success states.
- Forms must show field-level validation and submission errors.
- Do not treat client-side validation as security.
- Online payment UI must never mark a payment as confirmed from a client response; it renders state from server-confirmed payment records only.
- AI chat UI must render tool-call results from the server, not fabricate business data client-side.

### UI

- Use design tokens from `UI_UX_GUIDELINES.md`.
- Use shared components for controls.
- Support light/dark themes and responsive breakpoints.
- Ensure keyboard and screen-reader usability.
- Display on-hand, reserved and available stock distinctly.
- Show currency code and FX rate wherever a money value is displayed for a foreign-currency transaction.
- Supplier and customer portals must use the same design tokens but their own navigation layouts.

## 3. Backend standards (Java + Spring Boot)

### Layering

- Controllers handle HTTP only.
- Application services orchestrate use cases and transactions.
- Domain layer owns business rules/state transitions.
- Repositories own persistence.
- DTOs are separate from JPA entities.
- Mappers handle entity/DTO conversion.
- Use constructor injection.
- External integrations are isolated behind adapter interfaces: `PaymentGatewayAdapter`, `AccountingProviderAdapter`, `GstEInvoiceAdapter`, `AiChatProvider`, `FxRateProvider`. Controllers and domain services depend only on the interfaces.

### Naming

- Classes/interfaces: `PascalCase`.
- Methods/variables: `camelCase`.
- Constants: `UPPER_SNAKE_CASE`.
- Packages: lowercase.
- DTOs should communicate intent (`CreateProductRequest`, `ProductResponse`).
- Adapters use provider-suffixed names (`RazorpayPaymentGatewayAdapter`, `StripePaymentGatewayAdapter`).

### Service and transaction rules

- Put transaction boundaries on application service methods.
- Keep transactions as short as practical.
- Purchase and Sales call Inventory's public application service.
- Never update inventory tables directly from Purchase or Sales modules.
- Validate state transitions explicitly.
- Do not mutate historical stock movements.
- Use idempotency and concurrency controls for retryable stock operations.
- Payment webhook handling is its own transactional boundary and is idempotent on `(provider, provider_event_id)`.
- Subscription billing runs in a scheduled job that produces invoices idempotently per `(business_id, period)`.
- Loyalty accrual/redemption runs inside the sales transaction; reversals run inside the sales-return transaction.
- GST e-invoice generation runs after the sale commits, idempotently per `sale_id`.
- Accounting export runs in its own job and is idempotent on `(business_id, entity_type, entity_id)`.
- Portal principals (supplier/customer) are resolved by a dedicated authentication filter and never treated as business members.

### Persistence

- Use repositories for data access.
- Avoid N+1 queries; use projections/fetch plans where justified.
- Avoid exposing JPA entities in API responses.
- Use database constraints for critical invariants.
- Use `BigDecimal` for money and decimal quantities.
- Every money-bearing row stores `currency_code` and `fx_rate` alongside the amount.
- Use `Instant`/offset-aware time types consistently with UTC database timestamps.
- Flyway migrations are the schema source of truth.
- Credentials for payment gateways, accounting integrations and AI providers are stored in a secrets store; the database stores only a reference.

### Error handling

- Use centralized exception mapping.
- Return consistent error envelope and HTTP status.
- Distinguish validation errors, authorization errors, not found, conflicts and invalid business operations.
- Do not return stack traces or database internals to clients.
- Webhook handlers return 2xx only after successful processing; otherwise they return a retryable error so the provider retries.
- Portal and AI errors must not leak tenant data, other tenants' identifiers, or raw provider payloads.

## 4. API standards

- Use REST resource naming and consistent plural resource paths.
- Use correct HTTP methods/status codes.
- Validate DTOs.
- Paginate list endpoints.
- Provide stable sorting.
- Document filters and date boundaries.
- Use idempotency keys where duplicate submission is harmful (sales, payments, webhook processing, accounting exports, subscription billing).
- Keep OpenAPI contract synchronized with implementation.
- Mark provider-callback and webhook endpoints clearly and verify provider signatures.
- Document currency and FX fields on every money-bearing DTO.
- Supplier and customer portal endpoints live under `/api/v1/supplier-portal/*` and `/api/v1/customer-portal/*` and use their own auth filter.

## 5. Database standards

- UUID primary keys as baseline.
- Tenant-scoped unique constraints.
- Foreign keys and check constraints.
- NUMERIC for money and decimal quantities.
- TIMESTAMPTZ stored in UTC.
- Index according to measured query patterns.
- Soft-delete/archive important business records where appropriate.
- Never edit applied Flyway migrations.
- Financial, payment, billing, loyalty, tax, integration and AI tables are tenant-scoped and audit-logged.
- Business-scoped composite constraints apply to portal users (supplier/customer), payment transactions, invoices, loyalty accounts and accounting exports.
- FX rate history is append-only; never overwrite a historical rate.
- GST IRN values are immutable once stored.

## 6. Git and review

- Use short-lived feature branches.
- Make focused commits with meaningful messages.
- Pull requests must include purpose, affected modules, migration/API changes, tests and screenshots for UI changes.
- Require at least one review for shared contracts/security/transaction changes.
- Do not commit `.env`, secrets, build outputs or local database dumps.
- Resolve conflicts deliberately; do not force-push shared branches without agreement.
- Changes touching payments, billing, tax, accounting, multi-currency, portal auth or AI require a second reviewer.

## 7. Definition of done

A feature is done only when:

1. Requirement and role permissions are understood.
2. UI and API contract are implemented.
3. Validation and business rules exist on the backend.
4. Tenant scope is enforced.
5. Database migration/constraints are included if needed.
6. Loading, empty, error and success states exist.
7. Unit/integration tests cover normal and failure paths.
8. Relevant E2E/security tests pass.
9. Swagger and documentation are updated.
10. Build, lint/typecheck and tests pass.
11. No secrets or debug code remain.
12. The reviewer can reproduce the behavior.
13. For financial features: idempotency and webhook signature verification are implemented and tested.
14. For portal features: supplier/customer principal isolation is tested against cross-tenant and cross-scope access attempts.
15. For AI features: tenant scoping and tool-call authorization are verified, and no PII is sent to the model beyond the documented minimum.

## 8. Module-specific standards

### Payments (online gateway)

- All gateway calls go through `PaymentGatewayAdapter`; never call provider SDKs directly from controllers or domain services.
- Client-side "payment success" is ignored; only a signed webhook event marks a payment as paid.
- Webhook handling is idempotent on `(provider, provider_event_id)` and stores the raw payload in `payment_webhook_events`.
- Payment status transitions are explicit and validated (`CREATED → PENDING → PAID | FAILED | REFUNDED`).
- Refunds and partial refunds create new payment transactions; existing rows are never mutated.
- Amounts are compared in the transaction's currency; currency mismatch is a hard error.
- Provider credentials are read from the secrets store via a reference; never logged.

### Subscription and automated billing

- Billing job is idempotent per `(business_id, billing_period)`; re-runs do not duplicate invoices.
- Dunning attempts are logged and scheduled with backoff; state transitions are explicit.
- Plan changes are prorated according to the documented policy; proration lines are stored as invoice lines.
- Billing events produce audit records.
- Failed charges never delete the subscription; they transition status and schedule retries.

### Supplier portal

- Supplier principals are authenticated by a dedicated filter and scoped to `(business_id, supplier_id)`.
- Supplier APIs may only read/modify POs, receipts and invoices that belong to that supplier and business.
- Supplier cannot see other suppliers, customer data, employees, inventory costs, or any business analytics.
- File uploads (invoices) are stored in object storage; database stores only references.
- Supplier actions are audit-logged.

### Customer portal

- Customer principals are authenticated by a dedicated filter and scoped to `(business_id, customer_id)`.
- Customer APIs may only read their own orders, invoices and loyalty balance.
- Customer cannot see other customers, cost data, inventory quantities, supplier data, or business analytics.
- Loyalty redemption from the portal creates a server-validated redemption record; client input is untrusted.

### Loyalty

- Accrual and redemption happen inside the sales transaction (or explicitly deferred with a documented policy).
- Reversals on sales returns are linked to the original loyalty transaction.
- Point arithmetic uses integers; no floating-point.
- Expiry runs in a scheduled job; expired points create negative ledger entries, never deletes.

### GST and e-invoicing

- Invoice numbering is sequential per business per financial year and enforced by a DB constraint or sequence.
- IRN generation is idempotent per `sale_id`; a sale cannot have two IRNs.
- GSTR-1/GSTR-3B export uses the same immutable invoice and tax data used for e-invoicing.
- Tax amounts are recomputed server-side; client-supplied tax is ignored.
- GST fields (GSTIN, HSN, place of supply) are validated against a controlled schema.

### Multi-currency

- Every money-bearing row stores `currency_code` and `fx_rate`; reporting-currency values are computed, never overwritten.
- FX rates are fetched and stored append-only; historical rates are never mutated.
- Conversions use `BigDecimal` with explicit rounding policy.
- Reporting endpoints accept an optional reporting-currency parameter; when omitted, the business's `reporting_currency` is used.
- Currency mismatch between payment and sale is a hard error.

### Accounting integrations

- All provider calls go through `AccountingProviderAdapter`.
- Export jobs are idempotent on `(business_id, entity_type, entity_id)`.
- Failures are logged with retry metadata and do not block sales.
- Mapping of StockPilot accounts to provider chart-of-accounts is configuration, not code.
- Exported payloads are auditable.

### AI assistant

- The assistant is tenant-scoped; sessions are bound to `(business_id, user_id)`.
- Tool calls are limited to read-only business queries and explicitly allow-listed write actions (e.g. draft reorder suggestions).
- No PII beyond the documented minimum is sent to the model provider; tenant data is never used to train shared models.
- Responses that include business numbers must cite the tool-call result; the assistant may not fabricate business values.
- Rate limits and per-tenant quotas are enforced at the controller boundary.
- Chat messages are stored tenant-scoped and redact sensitive fields.

### Notifications and email

- Email sending is queued, not performed inline with business transactions.
- Templates are versioned; delivery failures are tracked and retried with backoff.
- Notifications are tenant-scoped and respect role visibility rules.

## 9. Testing conventions by area

- Payment webhook: valid signature, invalid signature, duplicate event, out-of-order event.
- Subscription billing: on-schedule invoice, proration, failed charge dunning.
- Supplier/customer portal: cross-scope access attempts must fail with 403.
- Loyalty: earn, redeem, reverse on return, expire.
- GST: IRN uniqueness, invoice-number sequencing, e-invoice regeneration attempts.
- Multi-currency: FX applied at transaction time, reporting conversion, currency mismatch.
- Accounting export: idempotent retry, partial failure recovery.
- AI assistant: tenant scoping, tool-call authorization, no cross-tenant data in responses.
