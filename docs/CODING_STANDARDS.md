# StockPilot — Coding Standards

## 1. General principles

- Prefer simple, explicit, maintainable code.
- Implement the documented product scope before optional enhancements.
- Keep domain boundaries clear.
- Avoid duplicated business logic.
- Do not hide errors or silently recover from invalid business states.
- Write tests alongside behavior.
- Keep frontend and backend contracts synchronized with OpenAPI.
- New portal, payment and inventory features follow the same layering, validation and tenant-isolation rules as the core modules.
- Do not introduce third-party SDKs into controllers; wrap them behind adapter interfaces.

## 2. Frontend standards (React + TypeScript)

### Organization

- Organize by domain feature.
- Keep shared UI components generic and reusable.
- Keep portal-specific composition in portal folders (/owner, /manager, /inventory, /pos, /supplier).
- Keep API access in service/client modules, not directly scattered through components.
- Separate UI state from server state.
- Portal route guards must check both auth and role scope; supplier portal uses its own principal type and route guards.

### TypeScript

- Avoid any; use explicit types and discriminated unions where useful.
- Type API request/response DTOs.
- Narrow nullable/optional values safely.
- Avoid non-null assertions unless justified.
- Keep component props explicit.
- Use consistent naming: components PascalCase, hooks useCamelCase, utilities camelCase.
- Money values are typed as strings from the API (e.g. "25.00") and never coerced to number for arithmetic in the browser.

### React

- Use function components and hooks.
- Keep components focused.
- Extract repeated logic into hooks.
- Avoid unnecessary effects and derived state duplication.
- Provide loading, error, empty and success states.
- Forms must show field-level validation and submission errors.
- Do not treat client-side validation as security.
- Online payment UI must never mark a payment as confirmed from a client response; it renders state from server-confirmed payment records only.

### UI

- Use design tokens from UI_UX_GUIDELINES.md.
- Use shared components for controls.
- Support light/dark themes and responsive breakpoints.
- Ensure keyboard and screen-reader usability.
- Display on-hand, reserved and available stock distinctly.
- Supplier portal must use the same design tokens but its own navigation layout.

## 3. Backend standards (Java + Spring Boot)

### Layering

- Controllers handle HTTP only.
- Application services orchestrate use cases and transactions.
- Domain layer owns business rules/state transitions.
- Repositories own persistence.
- DTOs are separate from JPA entities.
- Mappers handle entity/DTO conversion.
- Use constructor injection.
- External integrations are isolated behind adapter interfaces: PaymentGatewayAdapter, EmailProvider. Controllers and domain services depend only on the interfaces.

### Naming

- Classes/interfaces: PascalCase.
- Methods/variables: camelCase.
- Constants: UPPER_SNAKE_CASE.
- Packages: lowercase.
- DTOs should communicate intent (CreateProductRequest, ProductResponse).
- Adapters use provider-suffixed names (RazorpayPaymentGatewayAdapter, StripePaymentGatewayAdapter).

### Service and transaction rules

- Put transaction boundaries on application service methods.
- Keep transactions as short as practical.
- Purchase and Sales call Inventory's public application service.
- Never update inventory tables directly from Purchase or Sales modules.
- Validate state transitions explicitly.
- Do not mutate historical stock movements.
- Use idempotency and concurrency controls for retryable stock operations.
- Payment webhook handling is its own transactional boundary and is idempotent on (provider, provider_event_id).
- Portal principals (supplier) are resolved by a dedicated authentication filter and never treated as business members.

### Persistence

- Use repositories for data access.
- Avoid N+1 queries; use projections/fetch plans where justified.
- Avoid exposing JPA entities in API responses.
- Use database constraints for critical invariants.
- Use BigDecimal for money and decimal quantities.
- Use Instant/offset-aware time types consistently with UTC database timestamps.
- Flyway migrations are the schema source of truth.
- Credentials for payment gateways are stored in a secrets store; the database stores only a reference.

### Error handling

- Use centralized exception mapping.
- Return consistent error envelope and HTTP status.
- Distinguish validation errors, authorization errors, not found, conflicts and invalid business operations.
- Do not return stack traces or database internals to clients.
- Webhook handlers return 2xx only after successful processing; otherwise they return a retryable error so the provider retries.
- Portal errors must not leak tenant data, other tenants' identifiers, or raw provider payloads.

## 4. API standards

- Use REST resource naming and consistent plural resource paths.
- Use correct HTTP methods/status codes.
- Validate DTOs.
- Paginate list endpoints.
- Provide stable sorting.
- Document filters and date boundaries.
- Use idempotency keys where duplicate submission is harmful (sales, payments, webhook processing, purchase receiving, purchase returns).
- Keep OpenAPI contract synchronized with implementation.
- Mark provider-callback and webhook endpoints clearly and verify provider signatures.
- Supplier portal endpoints live under /api/v1/supplier-portal/* and use their own auth filter.

## 5. Database standards

- UUID primary keys as baseline.
- Tenant-scoped unique constraints.
- Foreign keys and check constraints.
- NUMERIC for money and decimal quantities.
- TIMESTAMPTZ stored in UTC.
- Index according to measured query patterns.
- Soft-delete/archive important business records where appropriate.
- Never edit applied Flyway migrations.
- Payment and portal tables are tenant-scoped and audit-logged.
- Business-scoped composite constraints apply to portal users (supplier), payment transactions and invoices.

## 6. Git and review

- Use short-lived feature branches.
- Make focused commits with meaningful messages.
- Pull requests must include purpose, affected modules, migration/API changes, tests and screenshots for UI changes.
- Require at least one review for shared contracts/security/transaction changes.
- Do not commit .env, secrets, build outputs or local database dumps.
- Resolve conflicts deliberately; do not force-push shared branches without agreement.
- Changes touching payments, portal auth or inventory transactions require a second reviewer.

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
14. For portal features: supplier principal isolation is tested against cross-tenant and cross-scope access attempts.

## 8. Module-specific standards

### Payments (online gateway)

- All gateway calls go through PaymentGatewayAdapter; never call provider SDKs directly from controllers or domain services.
- Client-side "payment success" is ignored; only a signed webhook event marks a payment as paid.
- Webhook handling is idempotent on (provider, provider_event_id) and stores the raw payload in payment_webhook_events.
- Payment status transitions are explicit and validated (CREATED → PENDING → PAID | FAILED | REFUNDED).
- Refunds and partial refunds create new payment transactions; existing rows are never mutated.
- Provider credentials are read from the secrets store via a reference; never logged.

### Supplier portal

- Supplier principals are authenticated by a dedicated filter and scoped to (business_id, supplier_id).
- Supplier APIs may only read/modify POs, receipts and invoices that belong to that supplier and business.
- Supplier cannot see other suppliers, customer data, employees, inventory costs, or any business analytics.
- File uploads (invoices) are stored in object storage; database stores only references.
- Supplier actions are audit-logged.

### Notifications and email

- Email sending is queued, not performed inline with business transactions.
- Templates are versioned; delivery failures are tracked and retried with backoff.
- Notifications are tenant-scoped and respect role visibility rules.

## 9. Testing conventions by area

- Payment webhook: valid signature, invalid signature, duplicate event, out-of-order event.
- Supplier portal: cross-scope access attempts must fail with 403.
- Inventory: stock movements immutable, negative stock prevention, concurrent updates.
- Purchase: partial/full receipt, duplicate receipt prevention.
- Sales: atomic sale + payment + stock deduction, idempotency, concurrent cashiers.
