# StockPilot — Security Guidelines

## 1. Security principles

- Deny by default.
- Enforce authorization on the backend for every protected endpoint.
- Resolve active tenant membership server-side.
- Treat all browser input as untrusted.
- Minimize sensitive data exposure.
- Make sensitive operations auditable.
- Test tenant isolation and IDOR explicitly.
- Isolate supplier portal principals from business membership.
- Verify provider signatures for every payment webhook.
- Keep provider credentials in a secrets store, never in code, database rows or logs.
- Apply the same tenant-isolation, idempotency and audit rules to every financial, inventory and portal feature.

## 2. Authentication

- Hash passwords using BCrypt or Argon2.
- Never store plaintext passwords or reversible password encryption.
- Use JWT access tokens with appropriate expiry and validated issuer/audience/signature.
- Protect refresh tokens; support rotation/revocation and logout.
- Do not place secrets or sensitive personal data in token claims unnecessarily.
- Rate-limit login, registration, password recovery and token endpoints.
- Use generic authentication failure messages to reduce account enumeration.
- Password reset tokens must be random, time-limited, single-use and stored safely (e.g. hashed).
- Supplier portal uses a separate authentication flow and separate token audience.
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
- Portal principals are authorized by scope (business_id + supplier_id), not by membership.
- Portal principals never gain business-member permissions regardless of endpoint.

### Role baseline

| Module | Owner | Manager | Inventory Staff | Cashier | Supplier |
| --- | --- | --- | --- | --- | --- |
| Business settings | Full | View | No | No | No |
| Branches | Full | View | No | No | No |
| Employees | Full | Limited | No | No | No |
| Employee activity/sales | Full | Branch | Own | Own | No |
| Products | Full | Full | View/edit stock | View | No |
| Categories | Full | Full | View | View | No |
| Units | Full | Full | View | View | No |
| Customers | Full | Full | No | View | No |
| Inventory | Full | Full | Full | View | No |
| Stock counts | Full | Full | Full | No | No |
| Damaged stock | Full | Full | Full | No | No |
| Stock transfers | Full | Full | No | No | No |
| Batches | Full | Full | Full | View | No |
| Suppliers | Full | Full | View | No | Own profile |
| Supplier payments | Full | Full | No | No | No |
| Purchases | Full | Full | Receive stock | No | Own PO |
| Purchase returns | Full | Full | No | No | No |
| Sales | Full | Full | View | Create | No |
| Sales returns | Full | Full | No | Create | No |
| Payments | Full | Full | View | Create | No |
| Payment gateway config | Full | No | No | No | No |
| Expenses | Full | Full | No | No | No |
| Notifications | Full | Branch | Own | Own | Own |
| Notification preferences | Own | Own | Own | Own | Own |
| Reports | Full | Branch | Stock reports | Own sales | No |
| Audit logs | Full | Limited | Own activity | Own activity | Own activity |

"Full", "Limited", "Own" must be translated into explicit permissions before coding.

## 4. Tenant and portal isolation

- Derive tenant context from authenticated user membership.
- Never trust business_id supplied by browser as proof of access.
- Scope all business-owned reads and writes.
- Use composite foreign keys or equivalent database constraints for branch/business consistency.
- Ensure search, counts, pagination, exports, reports, notifications, stock counts, transfers, damaged stock, supplier payments and audit queries are tenant-scoped.
- Test cross-tenant access using known IDs and guessed IDs.
- Use safe 403/404 behavior consistently to avoid resource enumeration.
- Supplier principals are scoped to (business_id, supplier_id); access to other suppliers or any business-member endpoint returns 403.
- Portal tokens never grant access to analytics, inventory quantities, cost data, employee data or other tenants.

## 5. Input and database security

- Validate all DTOs at the API boundary.
- Validate business invariants in domain/application services.
- Use parameterized queries/JPA bindings; do not concatenate untrusted SQL.
- Enforce database constraints in addition to application validation.
- Validate file type, size and content for uploads (including supplier invoice uploads).
- Escape/sanitize user-controlled content at rendering boundaries.
- Avoid logging passwords, tokens, payment secrets, or sensitive personal data.
- Money values are validated as decimal strings; never parsed as floating-point.

## 6. Session, transport and browser security

- HTTPS in production.
- Secure CORS allowlist; never use permissive wildcard credentials.
- Configure appropriate cookie flags if refresh tokens are cookie-based (HttpOnly, Secure, appropriate SameSite).
- Apply CSRF protection where cookie-based authentication requires it.
- Set security headers and a considered Content Security Policy.
- Do not persist long-lived secrets in unsafe browser storage.
- Protect against XSS, CSRF, clickjacking and open redirects.
- Payment redirect returns are informational only; the UI never treats a redirect as payment confirmation.

## 7. Transaction and inventory security

- Purchase receiving, sales, stock counts, stock transfers, damaged stock handling and purchase returns run in database transactions.
- Use row locks or conditional updates for concurrent stock changes.
- Prevent negative stock unless an explicitly approved policy permits it.
- Stock movements are immutable.
- Correct errors with reversing/adjustment movements.
- Use idempotency keys for retryable sale/payment operations.
- Validate payment status server-side; never trust client-reported "paid".
- Prevent replay/duplicate receipt, count, transfer and return posting.

## 8. Payment security

- All gateway calls go through a PaymentGatewayAdapter; no provider SDK calls from controllers or domain services.
- Provider credentials are stored in a secrets store; the database stores only a reference.
- Webhook endpoints verify provider signatures before any state change.
- Webhook processing is idempotent on (provider, provider_event_id); duplicate events are ignored.
- Webhook payloads are stored immutably for audit.
- Out-of-order webhooks are handled by state machine rules; late events do not regress state.
- Payment amounts are validated against the sale.
- Refunds and partial refunds create new payment transactions; existing rows are never mutated.
- Provider secrets are never logged, returned in API responses or included in error payloads.
- Client-side payment state is display-only; the server is authoritative.

## 9. Portal security

- Supplier portal uses a dedicated auth filter and dedicated token audience.
- Portal principals are stored in their own table (supplier_portal_users), not business_members.
- Portal sessions cannot call business-member APIs, and business-member sessions cannot call portal APIs.
- File uploads from suppliers are scanned for type, size and content; stored in object storage; DB stores references only.
- Portal password recovery and reset flows use the same safe patterns as business-member recovery.
- Portal access can be revoked by the business at any time; revoked sessions fail immediately.

## 10. Rate limiting and abuse prevention

Apply rate limits to authentication, password reset, search endpoints where abuse is possible, expensive exports/report operations and portal endpoints. Return 429 with retry guidance where appropriate. Add request-size limits and safe upload limits.

## 11. Audit and monitoring

Record important actions with actor and timestamp, including sensitive business operations. Avoid storing secrets in audit payloads. Use structured logs and correlation IDs. Monitor authentication failures, authorization denials, unusual export volume, database errors and API latency. Additionally monitor:

- Payment webhook signature failures and duplicate events.
- Portal authentication failures and cross-scope access attempts.
- Stock count reconciliation and transfer anomalies.

## 12. Security testing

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
- Revoked portal access fails immediately.
- Stock count reconciliation only affects the counted branch.
- Stock transfer respects source and destination branch scope.
- Purchase return posting does not duplicate stock or supplier credit.
- Notification preferences do not leak across users.

## 13. Production readiness

- Secrets stored in environment/secret manager.
- Database backups and restore procedure verified.
- HTTPS and CORS reviewed.
- Dependencies scanned and patched.
- Least-privilege database credentials.
- Error responses do not expose internals.
- Payment provider credentials rotated and documented.
- Portal principal revocation tested end-to-end.
- Security review completed before public pilot.
