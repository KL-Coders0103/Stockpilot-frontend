# StockPilot — Security Guidelines

## 1. Security principles

- Deny by default.
- Enforce authorization on the backend for every protected endpoint.
- Resolve active tenant membership server-side.
- Treat all browser input as untrusted.
- Minimize sensitive data exposure.
- Make sensitive operations auditable.
- Test tenant isolation and IDOR explicitly.
- Isolate supplier and customer portal principals from business membership.
- Verify provider signatures for every payment, tax and integration webhook.
- Keep provider credentials in a secrets store, never in code, database rows or logs.
- Apply the same tenant-isolation, idempotency and audit rules to every new financial, portal, integration and AI feature.

## 2. Authentication

- Hash passwords using BCrypt or Argon2.
- Never store plaintext passwords or reversible password encryption.
- Use JWT access tokens with appropriate expiry and validated issuer/audience/signature.
- Protect refresh tokens; support rotation/revocation and logout.
- Do not place secrets or sensitive personal data in token claims unnecessarily.
- Rate-limit login, registration, password recovery and token endpoints.
- Use generic authentication failure messages to reduce account enumeration.
- Password reset tokens must be random, time-limited, single-use and stored safely (e.g. hashed).
- Supplier and customer portals use separate authentication flows and separate token audiences.
- Portal tokens cannot be used on business-member endpoints and vice versa.
- Portal magic-link tokens, if enabled, are single-use, time-limited and bound to the principal.
- Users may update their own profile fields but cannot change their own role or tenant membership.

## 3. Authorization and RBAC

- Implement backend permission checks for every protected operation.
- Role matrix is a baseline; add branch/resource scope where required.
- Never rely on React button visibility as authorization.
- Verify active membership and business status.
- Verify the target resource belongs to the resolved business and authorized branch.
- Prevent users from elevating their own roles.
- Re-check permissions for nested resources and exports.
- Portal principals are authorized by scope (`business_id` + `supplier_id`/`customer_id`), not by membership.
- Portal principals never gain business-member permissions regardless of endpoint.

### Role baseline

| Module | Owner | Manager | Inventory Staff | Cashier | Super Admin | Supplier | Customer |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Business settings | Full | View | No | No | Platform | No | No |
| Branches | Full | View | No | No | Platform | No | No |
| Employees | Full | Limited | No | No | Platform | No | No |
| Employee activity/sales | Full | Branch | Own | Own | Platform | No | No |
| Products | Full | Full | View/edit stock | View | Platform | No | No |
| Categories | Full | Full | View | View | Platform | No | No |
| Units | Full | Full | View | View | Platform | No | No |
| Inventory | Full | Full | Full | View | Platform | No | No |
| Stock counts | Full | Full | Full | No | Platform | No | No |
| Damaged stock | Full | Full | Full | No | Platform | No | No |
| Stock transfers | Full | Full | No | No | Platform | No | No |
| Batches | Full | Full | Full | View | Platform | No | No |
| Suppliers | Full | Full | View | No | Platform | Own profile | No |
| Supplier payments | Full | Full | No | No | Platform | No | No |
| Purchases | Full | Full | Receive stock | No | Platform | Own PO | No |
| Purchase returns | Full | Full | No | No | Platform | No | No |
| Sales | Full | Full | View | Create | Platform | No | Own orders |
| Sales returns | Full | Full | No | Create | Platform | No | No |
| Payments | Full | Full | View | Create | Platform | No | No |
| Payment gateway config | Full | No | No | No | Platform | No | No |
| Customers | Full | Full | No | View | Platform | No | Own profile |
| Customer portal access | Full | Full | No | No | Platform | No | No |
| Loyalty program | Full | View | No | No | Platform | No | No |
| Loyalty redeem | Full | Full | No | Redeem | Platform | No | Own balance |
| Expenses | Full | Full | No | No | Platform | No | No |
| Tax/GST | Full | View | No | No | Platform | No | No |
| E-invoice | Full | View | No | No | Platform | No | No |
| GST returns | Full | No | No | No | Platform | No | No |
| Currency | Full | No | No | No | Platform | No | No |
| Subscriptions | Full | No | No | No | Platform | No | No |
| Billing/dunning | Full | No | No | No | Platform | No | No |
| Integrations (accounting) | Full | No | No | No | Platform | No | No |
| AI assistant | Use | Use | Use | Use | Use | Use (scoped) | Use (scoped) |
| Notifications | Full | Branch | Own | Own | Platform | Own | Own |
| Notification preferences | Own | Own | Own | Own | Own | Own | Own |
| Reports | Full | Branch | Stock reports | Own sales | Platform | No | No |
| Audit logs | Full | Limited | Own activity | Own activity | Platform | Own activity | Own activity |

"Full", "Limited", "Own", "Use" and "Platform" must be translated into explicit permissions before coding.

## 4. Tenant and portal isolation

- Derive tenant context from authenticated user membership.
- Never trust `business_id` supplied by browser as proof of access.
- Scope all business-owned reads and writes.
- Use composite foreign keys or equivalent database constraints for branch/business consistency.
- Ensure search, counts, pagination, exports, reports, notifications, stock counts, transfers, damaged stock, supplier payments, loyalty transactions and audit queries are tenant-scoped.
- Test cross-tenant access using known IDs and guessed IDs.
- Use safe 403/404 behavior consistently to avoid resource enumeration.
- Supplier principals are scoped to `(business_id, supplier_id)`; access to other suppliers or any business-member endpoint returns 403.
- Customer principals are scoped to `(business_id, customer_id)`; access to other customers or any business-member endpoint returns 403.
- Portal tokens never grant access to analytics, inventory quantities, cost data, employee data or other tenants.

## 5. Input and database security

- Validate all DTOs at the API boundary.
- Validate business invariants in domain/application services.
- Use parameterized queries/JPA bindings; do not concatenate untrusted SQL.
- Enforce database constraints in addition to application validation.
- Validate file type, size and content for uploads (including supplier invoice uploads).
- Escape/sanitize user-controlled content at rendering boundaries.
- Avoid logging passwords, tokens, payment secrets, AI prompts containing PII, or sensitive personal data.
- Money values are validated as decimal strings; never parsed as floating-point.
- Currency codes and FX rates are validated against the currency catalogue.
- GST fields (GSTIN, HSN) are validated against a controlled schema.

## 6. Session, transport and browser security

- HTTPS in production.
- Secure CORS allowlist; never use permissive wildcard credentials.
- Configure appropriate cookie flags if refresh tokens are cookie-based (`HttpOnly`, `Secure`, appropriate `SameSite`).
- Apply CSRF protection where cookie-based authentication requires it.
- Set security headers and a considered Content Security Policy.
- Do not persist long-lived secrets in unsafe browser storage.
- Protect against XSS, CSRF, clickjacking and open redirects.
- Payment redirect returns are informational only; the UI never treats a redirect as payment confirmation.
- AI chat input is sanitized and rendered as text, not HTML.

## 7. Transaction and inventory security

- Purchase receiving, sales, stock counts, stock transfers, damaged stock handling and purchase returns run in database transactions.
- Use row locks or conditional updates for concurrent stock changes.
- Prevent negative stock unless an explicitly approved policy permits it.
- Stock movements are immutable.
- Correct errors with reversing/adjustment movements.
- Use idempotency keys for retryable sale/payment operations.
- Validate payment status server-side; never trust client-reported "paid".
- Prevent replay/duplicate receipt, count, transfer and return posting.
- Payment, billing, loyalty, GST and accounting operations are transactional and idempotent.

## 8. Payment security

- All gateway calls go through a `PaymentGatewayAdapter`; no provider SDK calls from controllers or domain services.
- Provider credentials are stored in a secrets store; the database stores only a reference.
- Webhook endpoints verify provider signatures before any state change.
- Webhook processing is idempotent on `(provider, provider_event_id)`; duplicate events are ignored.
- Webhook payloads are stored immutably for audit.
- Out-of-order webhooks are handled by state machine rules; late events do not regress state.
- Payment amounts and currencies are validated against the sale; mismatch is a hard error.
- Refunds and partial refunds create new payment transactions; existing rows are never mutated.
- Provider secrets are never logged, returned in API responses or included in error payloads.
- Client-side payment state is display-only; the server is authoritative.

## 9. Portal security

- Supplier and customer portals use dedicated auth filters and dedicated token audiences.
- Portal principals are stored in their own tables (`supplier_portal_users`, `customer_portal_users`), not `business_members`.
- Portal sessions cannot call business-member APIs, and business-member sessions cannot call portal APIs.
- File uploads from suppliers are scanned for type, size and content; stored in object storage; DB stores references only.
- Customer portal self-registration, if enabled, is rate-limited and gated by business configuration.
- Portal password recovery and reset flows use the same safe patterns as business-member recovery.
- Portal access can be revoked by the business at any time; revoked sessions fail immediately.

## 10. Subscription billing security

- Billing jobs run in a scheduled worker with least-privilege credentials.
- Billing operations are idempotent per `(business_id, billing_period)`.
- Plan changes and proration follow the documented policy; proration lines are auditable.
- Failed charges do not delete the subscription; they transition state and schedule retries.
- Dunning notifications do not include full payment credentials.
- Gateway webhooks for subscription charges use the same signature verification and idempotency as sales payments.

## 11. GST and e-invoicing security

- GSTIN, HSN and place-of-supply values are validated against a controlled schema.
- Invoice numbers are sequential per business per financial year; the sequence is enforced by a database constraint or sequence.
- IRN values are immutable once stored; regeneration attempts are rejected.
- GSTR-1 and GSTR-3B exports use the same immutable invoice records used for e-invoicing.
- Tax amounts are recomputed server-side; client-supplied tax is ignored.
- GST integration credentials are stored in the secrets store and never logged.
- GST filing status is visible to authorized roles only.

## 12. Multi-currency security

- Every money-bearing row stores `currency_code` and `fx_rate`; conversions use the stored rate.
- FX rate history is append-only; historical rates are immutable.
- Reporting-currency conversions use `BigDecimal` with explicit rounding policy.
- Currency mismatch between payment and sale is a hard error.
- FX rate APIs are read-only and rate-limited; write access is restricted to Super Admin.
- Currency conversion preview is read-only and does not mutate state.

## 13. Accounting integration security

- All provider calls go through an `AccountingProviderAdapter`.
- Credentials are stored in the secrets store; the database stores only a reference.
- Export jobs are idempotent on `(business_id, entity_type, entity_id)`.
- Failures are tracked and retried with backoff; they do not block sales.
- Manual retry of a failed export requires permission and is audit-logged.
- Exported payloads are auditable but never contain credentials or unrelated PII.
- Chart-of-accounts mapping is configuration data, not code.

## 14. AI assistant security

- Sessions are tenant-scoped to `(business_id, user_id)`.
- Tool calls are allow-listed; the assistant cannot invoke arbitrary write operations.
- No PII beyond the documented minimum is sent to the model provider; tenant data is never used to train shared models.
- The assistant may not fabricate business values; responses with business numbers must cite the tool-call result.
- Rate limits and per-tenant quotas are enforced at the controller boundary.
- Chat messages are stored tenant-scoped and sensitive fields are redacted.
- Prompt-injection attempts are logged and do not bypass tool-call allow-listing.

## 15. Rate limiting and abuse prevention

Apply rate limits to authentication, password reset, search endpoints where abuse is possible, expensive exports/report operations, portal endpoints, currency conversion preview and AI chat endpoints. Return 429 with retry guidance where appropriate. Add request-size limits and safe upload limits. AI chat has per-tenant and per-user quotas.

## 16. Audit and monitoring

Record important actions with actor and timestamp, including sensitive business operations. Avoid storing secrets in audit payloads. Use structured logs and correlation IDs. Monitor authentication failures, authorization denials, unusual export volume, database errors and API latency. Additionally monitor:

- Payment webhook signature failures and duplicate events.
- Subscription billing failures and dunning state.
- GST IRN generation failures and duplicate attempts.
- Accounting export failures and retries.
- Portal authentication failures and cross-scope access attempts.
- Stock count reconciliation and transfer anomalies.
- AI assistant quota breaches and denied tool calls.

## 17. Security testing

Required tests:

- Business A cannot read/update/delete Business B records.
- Cashier cannot access owner-only employee administration or reports.
- Inventory staff cannot perform unauthorized business settings changes.
- User cannot change their own role through request tampering.
- IDOR attempts on nested records fail.
- Expired/revoked tokens fail.
- Rate limits activate.
- SQL injection/XSS payloads are safely handled.
- Concurrent sales cannot oversell the final unit.
- Duplicate idempotency keys do not duplicate operations.
- Payment webhook with invalid signature is rejected.
- Duplicate payment webhook is ignored.
- Out-of-order payment webhook does not regress state.
- Supplier principal cannot access another supplier's PO or any business-member endpoint.
- Customer principal cannot access another customer's orders or loyalty.
- Revoked portal access fails immediately.
- GST IRN regeneration attempts are rejected.
- Currency mismatch between payment and sale is rejected.
- Accounting export retry does not duplicate journals.
- AI assistant cannot access another tenant's data or invoke non-allow-listed tools.
- Stock count reconciliation only affects the counted branch.
- Stock transfer respects source and destination branch scope.
- Purchase return posting does not duplicate stock or supplier credit.
- Notification preferences do not leak across users.

## 18. Production readiness

- Secrets stored in environment/secret manager.
- Database backups and restore procedure verified.
- HTTPS and CORS reviewed.
- Dependencies scanned and patched.
- Least-privilege database credentials.
- Error responses do not expose internals.
- Payment, GST, accounting and AI provider credentials rotated and documented.
- Portal principal revocation tested end-to-end.
- AI provider data-retention settings reviewed and documented.
- Security review completed before public pilot.
