# StockPilot — Testing Strategy

## 1. Goals

Verify business correctness, tenant isolation, portal isolation, transaction safety, role enforcement, provider integrations, usability and deployment reliability. Tests must focus on real business workflows, not only controller status codes.

## 2. Test stack

| Level | Tools | Focus |
| --- | --- | --- |
| Backend unit | JUnit 5, Mockito | Business rules, calculations, validation |
| Backend integration | Spring Boot Test, Testcontainers, WireMock | Database constraints, transactional stock updates, provider adapters |
| Frontend | Vitest, React Testing Library | Forms, routes, role-aware UI, loading/error states, portal layouts |
| E2E | Playwright | Login, receiving, POS sale, payments, portals, stock counts, transfers, reports |
| Security | Automated + manual | Tenant isolation, RBAC, IDOR, portal scope, unauthorized updates |
| Contract | OpenAPI schema validation + consumer tests | API contract parity between frontend and backend |

## 3. Unit tests

### Backend

- Reorder point calculation.
- Available stock calculation.
- Weighted average cost calculation and rounding.
- FEFO batch selection.
- Purchase order state transitions.
- Partial versus complete receiving calculations.
- Sale totals, discount and tax calculations.
- Payment state machine transitions and webhook idempotency keys.
- Subscription billing idempotency per `(business_id, billing_period)` and proration calculations.
- Loyalty accrual, redemption, reversal and expiry.
- GST invoice numbering and IRN idempotency.
- Currency conversion with `BigDecimal` and rounding policy.
- Accounting export idempotency keys.
- AI tool-call allow-list evaluation and tenant scoping.
- Permission evaluation (business member, supplier portal, customer portal).
- Notification trigger rules and preference filtering.
- Stock count discrepancy calculation and reconciliation adjustment generation.
- Stock transfer paired-movement validation.
- Damaged stock disposition rules.
- Purchase return quantity and supplier-credit rules.
- Employee branch-assignment scope.
- Currency conversion preview.

### Frontend

- Form validation and error rendering.
- Cart quantity/total updates.
- Theme toggle and preference behavior.
- Protected navigation and role-aware navigation for all portals.
- Table filtering, pagination and empty states.
- Responsive menu behavior.
- Currency and FX display for foreign-currency amounts.
- Payment status rendering that never marks paid from client state.
- AI chat rendering of server tool-call results.
- Stock count reconciliation UI and transfer form validation.

## 4. Integration tests

Use a real PostgreSQL-compatible test environment (Testcontainers recommended) and provider stubs (WireMock or equivalent) for:

- Flyway migrations from clean database.
- Tenant-scoped uniqueness constraints.
- Foreign keys and branch/business ownership.
- Inventory updates and movement ledger writes.
- Purchase receiving transaction rollback.
- Sale transaction rollback.
- Row locking/conditional updates under concurrency.
- Idempotency key uniqueness/replay behavior.
- Audit records for sensitive operations.
- Payment webhook processing: valid signature, invalid signature, duplicate event, out-of-order event, raw payload storage.
- Subscription billing job: on-schedule invoice, proration, failed charge dunning, retry.
- Loyalty: earn, redeem, reverse on return, expire.
- GST: IRN uniqueness, invoice-number sequencing, regeneration rejection, GSTR data consistency, filing status.
- Currency: FX applied at transaction time, reporting conversion, mismatch rejection, conversion preview.
- Accounting export: idempotent retry, partial failure recovery, manual retry.
- Portal principal resolution: supplier/customer scoping and cross-scope 403.
- AI: tenant scoping, tool-call authorization, no cross-tenant data in responses.
- Stock count lifecycle: create, submit, discrepancy review, reconciliation posting.
- Stock transfer: atomic paired movements, source and destination validation.
- Damaged stock: record, disposition, inventory effect.
- Purchase return: reference to PO, stock effect, supplier credit record.
- Employee branch assignment scope in queries and reports.
- Notification preferences filtering per user.

## 5. End-to-end scenarios

### E2E-01 — Owner onboarding

1. Register owner.
2. Login.
3. Create business (name, type, default and reporting currency, tax profile).
4. Create branches and activate/deactivate one.
5. Add employee and assign role and branches.
6. Create category, unit, product and supplier.
7. Invite supplier and customer to their portals.
8. Verify data visible only in that tenant.

### E2E-02 — Purchase receiving and returns

1. Login as manager.
2. Create purchase order with supplier and product lines.
3. Submit order.
4. Verify supplier sees assigned PO in supplier portal.
5. Supplier acknowledges and uploads invoice via portal.
6. Login as inventory staff.
7. Receive less than ordered quantity.
8. Verify order is partially received and receiving history records it.
9. Receive remaining quantity.
10. Close the completed purchase order.
11. Verify inventory and stock ledger reflect each receipt once.
12. Retry a receipt request and verify no duplicate stock.
13. Create a purchase return and submit; verify stock and supplier-credit records.

### E2E-03 — POS sale (cash and gateway)

1. Login as cashier.
2. Search/scan product.
3. Add quantity to cart.
4. Apply loyalty redemption.
5. Submit checkout with cash payment; verify invoice, payment, stock deduction and loyalty accrual.
6. Repeat for online gateway payment: verify payment intent, webhook confirmation, and sale transition to paid.
7. Verify duplicate webhook is ignored.
8. Retry same idempotency key and verify no duplicate sale.
9. Verify authorized dashboard refresh.
10. Verify sale payments list and cashier-specific history.

### E2E-04 — Tenant isolation

1. Create Business A and Business B.
2. Create distinct users/resources.
3. Authenticate as A.
4. Attempt list/detail/update/archive of B resources using IDs across products, stock counts, transfers, damaged stock, purchase returns, suppliers, customers and loyalty.
5. Verify no data disclosure or mutation.
6. Repeat for nested resources, exports, reports, notifications and AI sessions.

### E2E-05 — Supplier portal isolation

1. Create Business A with Supplier X and Supplier Y.
2. Invite both to the portal.
3. Login as Supplier X.
4. Attempt to access Supplier Y's POs, invoices and business-member endpoints.
5. Verify 403 responses and no data disclosure.
6. Revoke Supplier X's portal access and verify immediate failure.
7. Verify Supplier X can update own profile and view own notifications.

### E2E-06 — Customer portal isolation

1. Create Business A with Customer X and Customer Y.
2. Invite both to the portal.
3. Login as Customer X.
4. Attempt to access Customer Y's orders, invoices and loyalty balance.
5. Verify 403 responses and no data disclosure.
6. Verify Customer X sees only their own data.
7. Verify Customer X can update own profile and view own notifications.

### E2E-07 — Stock count and reconciliation

1. Create stock count for a branch.
2. Submit counts with discrepancies.
3. Verify discrepancy list per count.
4. Reconcile; verify adjustment movements and inventory reflect the reconciliation.
5. Verify other branches are unaffected.

### E2E-08 — Stock transfer

1. Create transfer from Branch A to Branch B.
2. Verify source stock debited and destination credited atomically.
3. Attempt to transfer more than source stock; verify rejection.
4. Verify transfer detail view.

### E2E-09 — Damaged stock

1. Record damaged stock with disposition.
2. Verify inventory effect follows controlled movements.
3. Verify damaged stock listing and detail.

### E2E-10 — Subscription billing

1. Create subscription plan; view plan detail.
2. Subscribe a business.
3. Verify recurring invoice generation on schedule.
4. Simulate failed charge; verify dunning attempt and notification.
5. Simulate successful retry; verify subscription remains active.
6. Verify proration on plan change.

### E2E-11 — GST and e-invoicing

1. Configure GSTIN and HSN codes.
2. Create an eligible sale.
3. Verify IRN generation and immutable storage.
4. Attempt IRN regeneration; verify rejection.
5. Generate GSTR-1 and GSTR-3B for the period and verify consistency.
6. Verify filing status is visible after filing.

### E2E-12 — Multi-currency

1. Create a foreign-currency sale.
2. Verify currency and FX rate are stored.
3. Verify reporting-currency conversion uses the stored rate.
4. Verify payment with mismatched currency is rejected.
5. Verify FX rate history is append-only.
6. Verify conversion preview endpoint behavior.

### E2E-13 — Accounting export

1. Configure accounting integration.
2. Run export for a date range.
3. Verify export history records the run.
4. Simulate failure; verify retry with backoff.
5. Manually retry a failed export; verify it is audit-logged.

### E2E-14 — AI assistant

1. Login as owner.
2. Ask for stock risk summary.
3. Verify response uses real business data via allow-listed tool calls.
4. Attempt a prompt that asks for another tenant's data; verify refusal.
5. Verify per-tenant quota and rate limit behavior.

### E2E-15 — Notification preferences

1. Configure notification preferences for a user.
2. Trigger an alert of a type that is disabled; verify it is not delivered to that user.
3. Trigger an alert of a type that is enabled; verify it is delivered.

## 6. Mandatory critical scenarios

- Product creation followed by stock receiving.
- Purchase order receiving updates inventory exactly once.
- Sale creation deducts correct product quantities.
- Failed transaction rolls back sale and stock changes.
- Two concurrent cashiers cannot sell the same final unit.
- A user from Business A cannot read or modify Business B records.
- A cashier cannot access owner-only reports or employee administration.
- Payment webhook with invalid signature is rejected; duplicate webhook is ignored; out-of-order webhook does not regress state.
- Supplier and customer portal principals cannot access other suppliers, other customers, or business-member endpoints.
- Revoked portal access fails immediately.
- Subscription billing is idempotent per `(business_id, billing_period)`.
- GST IRN regeneration attempts are rejected.
- Currency mismatch between payment and sale is rejected.
- Accounting export retry does not duplicate journals.
- AI assistant cannot access another tenant's data or invoke non-allow-listed tools.
- Stock count reconciliation only affects the counted branch.
- Stock transfer is atomic and respects source stock.
- Purchase return does not duplicate stock or supplier credit.
- Notification preferences filter per user without leakage.

## 7. Additional failure-path tests

- Invalid/expired/revoked token.
- Inactive business membership.
- Wrong branch scope.
- Duplicate SKU/barcode.
- Insufficient stock.
- Invalid purchase order state.
- Partial receipt edge cases.
- Expired/quarantined batch sale attempt.
- Payment failure during sale.
- Duplicate idempotency key with mismatched payload.
- Database unavailable during transaction.
- Validation failure on malformed decimal/date input.
- Rate limit exceeded.
- Empty and very large paginated result sets.
- Provider timeout, 5xx and 429 responses; adapter retry behavior.
- Secrets store unavailable at startup (graceful failure, no credential leakage in logs).
- Webhook replay with modified payload but same `provider_event_id`.
- Portal token used on business-member endpoint and vice versa.
- Stock transfer with mismatched business scope.
- Damaged stock disposition missing before inventory change.
- Purchase return exceeding eligible quantity.
- Currency conversion preview with unsupported currency pair.

## 8. Test data

Use deterministic fixtures with:

- Two businesses and separate users.
- Owner, manager, inventory staff and cashier roles.
- At least two branches with employee assignments.
- Products with different units and reorder levels.
- Supplier and purchase order.
- Customer with loyalty account.
- Batches with future, near and past expiry dates.
- Stock levels including zero and final-unit cases.
- Stock counts (with and without discrepancies) and stock transfers.
- Damaged stock records.
- Sales, payments (cash and gateway), returns, purchase returns, expenses and notifications.
- Notification preferences per user.
- Subscription plans and a subscribed business.
- GSTIN, HSN codes and tax rates.
- Currency pairs with recorded FX rates.
- Accounting integration config.
- Supplier portal and customer portal principals (invited and revoked).
- AI chat session fixtures with allow-listed tool calls.

Never use production personal/customer data in tests. Provider stubs (WireMock or equivalent) are used for payment, accounting, GST, AI, FX and email.

## 9. Provider stub conventions

- Payment: success, failure, timeout, duplicate webhook, out-of-order webhook.
- Accounting: success, auth failure, partial failure, retry.
- GST: success, IRN conflict, invalid GSTIN, service unavailable.
- AI: normal response, refused tool call, quota exceeded.
- FX: normal rate, stale rate, provider timeout.
- Email: delivery, bounce, provider outage.

Stubs are configured per test class and never shared across tests to avoid ordering dependencies.

## 10. Release gates

A release cannot proceed if:

- Any mandatory critical scenario fails.
- Cross-tenant access is possible.
- Portal principals can cross supplier/customer scope or call business-member endpoints.
- Sale/receipt can partially commit.
- Concurrent stock operations can oversell.
- A cashier can access owner-only functions.
- Payment webhook with invalid signature is accepted or a duplicate event is processed twice.
- Subscription billing produces duplicate invoices for the same period.
- GST IRN regeneration succeeds.
- FX rate history is mutated.
- Accounting export duplicates journals.
- AI assistant can access another tenant's data or invoke non-allow-listed tools.
- Stock count reconciliation affects an uncounted branch.
- Stock transfer can leave source negative or partially commit.
- Purchase return duplicates stock or supplier credit.
- Flyway migration fails from clean database.
- Build/typecheck/lint/test commands fail.
- A critical/high security defect is unresolved.

## 11. Reporting

Each test report includes build/commit, environment, test count, passed/failed/skipped, provider stub mode, reproducible failure steps and linked defect. Do not report "all tests pass" unless the relevant test suite actually ran, including the portal, payment, billing, GST, currency, accounting, AI, stock count, transfer, damaged stock and purchase return suites.
