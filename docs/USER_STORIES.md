# StockPilot — User Stories and Acceptance Criteria

Stories are grouped by domain. Given/When/Then criteria become automated tests where practical. Roles and permissions are checked on the backend.

## A. Identity and business onboarding

### US-AUTH-01 — Register as business owner

As a prospective owner, I want to register so that I can create my business workspace.

- Given valid registration data, when I submit, then an account is created with a securely hashed password.
- Given an email already in use, when I register, then the request is rejected with a safe validation response.

### US-AUTH-02 — Sign in and maintain session

As a user, I want to sign in and refresh my session securely.

- Valid credentials return the documented authentication response.
- Invalid credentials do not disclose whether an account exists.
- Logout/revocation prevents the revoked refresh credential from being reused.

### US-AUTH-03 — Update own profile

As a user, I want to update my own profile.

- I can change permitted fields (name, phone) on my profile.
- I cannot change my role or tenant membership through the profile endpoint.

### US-AUTH-04 — Portal principal authentication

As a supplier or customer, I want to authenticate into my portal so that I can view my own data.

- Supplier and customer tokens are issued with their own audience and are rejected on business-member endpoints.
- Business-member tokens are rejected on portal endpoints.
- Revoking portal access immediately invalidates active sessions.
- Password recovery and reset flows exist for both portal principal types.

### US-BIZ-01 — Create business

As an owner, I want to create a business so that my operations are tenant-scoped.

- A valid business is created and the owner receives active membership.
- The business records default currency and reporting currency.
- A user cannot access the business by supplying an arbitrary business ID.

### US-BR-01 — Manage branches

As an owner/authorized manager, I want to create, view and update branches.

- Only authorized roles can create, view and update branches.
- Branch records belong to the authenticated business.
- Branches can be activated and deactivated.

### US-EMP-01 — Manage employees and roles

As an owner, I want to add, view and manage employees.

- Employee list is restricted to the current business.
- Employee detail view is available to authorized roles.
- Role/status changes require permission.
- A cashier cannot grant themselves owner permissions.
- Employees can be assigned to branches.
- Employee activity and sales history are visible to authorized roles.

## B. Catalogue

### US-PROD-01 — Maintain products

As an authorized user, I want to create, view, update and archive products.

- Required product fields are validated.
- SKU is unique within a business.
- Barcode, when provided, is unique within a business.
- HSN code is validated when GST is enabled.
- Archived products cannot be selected for new sales unless a documented policy allows it.

### US-PROD-02 — View product context

As an authorized user, I want to view product-wise inventory, sales and movement history.

- Product-wise inventory shows on-hand, reserved and available per branch.
- Product-wise sales history is tenant-scoped.
- Product-wise movement history is immutable and traceable.

### US-CAT-01 — Organize products

As an authorized user, I want to manage categories and units.

- Categories are business-scoped.
- Category detail view is available.
- Category-wise product listing is available.
- Product quantity supports suitable decimal precision for weighed goods.

### US-PROD-03 — Find products

As a cashier/inventory user, I want to search by product details or barcode.

- Search results are tenant-scoped and paginated.
- Barcode lookup returns only an authorized business product.

## C. Inventory

### US-INV-01 — Receive stock

As inventory staff, I want to record stock-in so that available inventory increases.

- A valid receipt creates a stock movement and updates inventory in one transaction.
- Duplicate submission does not add stock twice.

### US-INV-02 — Record stock-out

As authorized staff, I want to record stock-out so that stock reduction is traceable.

- Quantity must be positive.
- Stock cannot become negative unless an approved policy allows it.
- Movement actor, reference and timestamp are recorded.

### US-INV-03 — Adjust stock

As a manager, I want to reconcile physical stock with system stock.

- Adjustment requires a reason/reference according to the approved UI/API contract.
- Historical movement is not edited; a new adjustment movement is recorded.

### US-INV-04 — Perform stock count

As inventory staff, I want to count stock, submit results, review discrepancies and reconcile.

- A count can be created, listed, viewed and submitted.
- Discrepancies are visible per count.
- Reconciliation posts controlled adjustment movements only.

### US-INV-05 — Track damaged stock

As inventory staff, I want to record damaged stock with disposition.

- Damaged stock records are tenant-scoped.
- Disposition (scrap, quarantine, return-to-supplier) is recorded.
- Inventory effects follow controlled movements.

### US-INV-06 — Transfer stock between branches

As a manager, I want to transfer stock between branches.

- Transfer creates paired stock movements (out and in) atomically.
- Source stock cannot go negative.
- Destination inventory updates in the same transaction.
- Transfers can be listed and viewed in detail.

### US-INV-07 — View movement details

As an authorized user, I want to view a specific stock movement.

- Movement detail includes type, quantity, reference, actor and timestamp.
- Historical movements are never editable.

### US-INV-08 — Inventory valuation

As an owner/manager, I want an inventory valuation report.

- Valuation uses the documented cost method (weighted average).
- Report is tenant-scoped and respects reporting currency.

### US-BATCH-01 — Track expiry

As inventory staff, I want to track batches and expiry dates.

- Batch number, manufacturing date and expiry are recorded.
- Expiring/expired lists are available.
- Quarantine prevents quarantined stock from normal allocation.
- FEFO is applied to expiry-sensitive allocation.
- Batch detail and batch-wise stock quantities are visible.
- Expired stock is excluded from normal sale workflows.

## D. Suppliers and purchasing

### US-SUP-01 — Maintain suppliers

As a manager, I want to manage supplier profiles and contacts.

- Supplier data is business-scoped.
- Supplier details and purchase history are viewable to authorized roles.
- Suppliers can be invited to the supplier portal and portal access can be revoked.
- Supplier-wise purchase history, payment tracking, product association, lead-time, performance and comparison views are available.

### US-PO-01 — Create and submit purchase order

As a manager, I want to order products from a supplier.

- Draft order contains supplier and product lines with currency.
- Draft can be edited.
- Only valid draft can be submitted.

### US-PO-02 — Receive purchase order

As inventory staff, I want to record actual received quantities.

- Receipt records actual quantities and batch details when applicable.
- Partial receipt leaves order partially received.
- Complete receipt closes the order according to state rules.
- Stock is posted exactly once in the same transaction as receipt posting.
- Receiving history and individual receipt details are viewable.

### US-PO-03 — Close and cancel purchase order

As an authorized user, I want to close completed orders or cancel eligible ones.

- Only allowed states can be closed or cancelled.
- A received/posted quantity is not silently removed by cancellation.

### US-PUR-RET-01 — Purchase return

As an authorized user, I want to record a purchase return against a purchase order.

- Return references the original PO and items.
- Stock and supplier-credit treatment are explicit.
- Return can be listed, viewed and submitted.

## E. POS, sales and payments

### US-SALE-01 — Build a cart

As a cashier, I want to search/scan products and build a cart.

- Only active, sale-eligible products appear.
- Quantity and price are validated by the server at checkout.

### US-SALE-02 — Complete a sale

As a cashier, I want to record payment and issue an invoice.

- Server validates stock, price, tax and permitted discount.
- Sale, payment (cash or pending gateway) and stock deduction commit atomically.
- A failure rolls back all related records.
- Repeated idempotency key does not create a duplicate sale.
- Two concurrent cashiers cannot sell the same final unit.
- Currency and FX rate are recorded on the sale and its items.

### US-SALE-03 — Review sales and payments

As an authorized user, I want sales history, sale details and payment details.

- Results are tenant- and role-scoped.
- Payment details for a sale are visible to authorized roles.
- Cashier-specific sales history is available to that cashier and their managers.

### US-SALE-04 — Gateway payment

As a cashier, I want to accept online payment for a sale.

- Initiating a gateway payment returns a payment intent to the client, not a confirmation.
- The sale transitions to paid only after a verified provider webhook.
- Duplicate webhooks are ignored via idempotency on `(provider, provider_event_id)`.
- Refunds create new payment transactions; existing rows are not mutated.

### US-RET-01 — Sales return

As an authorized user, I want to record a return against an original sale.

- Return references original sale and items.
- Returned quantities cannot exceed the eligible sold quantity, subject to approved prior-return rules.
- Stock disposition is explicit (restock, damaged/quarantine, etc.) before inventory is changed.
- Loyalty accrual for the returned items is reversed in the same transaction.
- Sales returns can be listed, viewed and submitted.

## F. Customers and loyalty

### US-CUST-01 — Maintain customers

As an authorized user, I want to manage customer records.

- Customer data is business-scoped.
- Customers can be invited to the customer portal and access can be revoked.
- Customer-wise purchase history is visible to authorized roles.

### US-LOY-01 — Configure loyalty program

As an owner, I want to configure the loyalty program.

- Earn rate, redeem rate, expiry and minimum redemption are configured per business.
- Configuration changes are audit-logged.

### US-LOY-02 — Accrue and redeem points

As a cashier or customer, I want to accrue and redeem loyalty points.

- Accrual happens inside the sale transaction.
- Redemption is validated server-side against the customer's balance and program rules.
- Redemption and accrual are idempotent per sale.
- Points are recorded in an immutable ledger.
- Loyalty transaction history is visible to authorized roles and the customer.

### US-LOY-03 — Expire points

As the system, I want to expire points per program rules.

- Expiry runs in a scheduled job.
- Expired points are recorded as negative ledger entries, never deleted.
- Customer sees the expiry event in their history.

## G. Expenses, alerts and analytics

### US-EXP-01 — Manage expenses

As an owner/manager, I want to create, view, update and archive expenses.

- Amount, currency and category are validated.
- Expense list is business-scoped and permission-controlled.

### US-NOTIF-01 — Receive alerts

As an authorized user, I want to see low-stock, expiry and purchase alerts.

- Alert is generated from committed/valid business data.
- User can list, view detail and mark notification as read.
- Alert visibility follows business/branch permissions.

### US-NOTIF-02 — Configure notification preferences

As a user, I want to configure my notification preferences.

- Preferences are stored per `(business_id, user_id)`.
- Preferences control which alert types reach the user.

### US-AN-01 — Review dashboard

As an owner, I want a dashboard that reflects committed sales and receiving operations.

- Totals use defined date/time and branch filters.
- Figures reconcile with underlying sales, payments, expenses and inventory records.
- Foreign-currency totals show both transaction and reporting currency.

### US-AN-02 — Review product performance

As an owner/manager, I want top-selling and slow-moving product reports.

- Metric definitions and date windows are documented.
- Report results respect tenant and branch scope.

### US-AN-03 — Review risk and reorder detail

As an owner/manager, I want to view reorder recommendations and inventory risk details per product.

- Detail views explain the underlying inputs (velocity, lead time, safety stock, expiry proximity).
- Recommendations are labelled as estimates.

### US-AN-04 — Review branch, expense and loyalty analytics

As an owner/manager, I want branch-wise analytics, expense analysis, product performance reports and loyalty performance.

- Each report is tenant-scoped and permission-controlled.
- Super Admin sees subscription billing health analytics at the platform scope.

## H. Audit

### US-AUD-01 — Review audit history

As an owner, I want to trace important actions.

- Audit entry records actor, timestamp, entity type and action details.
- Users can see only permitted audit records.
- Audit log detail for a specific record is available to authorized roles.
- Payment, billing, GST, portal and AI actions are audit-logged.

## I. Subscription and automated billing

### US-SUB-01 — Manage plans and subscriptions

As Super Admin, I want to create, view and manage subscription plans and subscriptions.

- Plan, business, status, billing cycle and current period are recorded.
- Plan details are viewable.
- Subscriptions can be cancelled with the documented policy.

### US-SUB-02 — Recurring billing

As the system, I want to generate recurring subscription invoices.

- Invoices are generated on the billing cycle, idempotent per `(business_id, billing_period)`.
- Plan changes are prorated per policy; proration lines are invoice lines.
- Subscription invoices are payable via the same gateway as sales.

### US-SUB-03 — Dunning

As the system, I want to retry failed charges and notify the business.

- Failed charges transition subscription state and schedule retries with backoff.
- Dunning attempts and outcomes are recorded.
- Notifications respect business contact preferences.

## J. GST and tax

### US-GST-01 — Configure GST

As an owner, I want to configure GSTIN, HSN codes and tax rates.

- GSTIN is validated against a controlled schema.
- HSN codes are validated on products used in GST-relevant sales.
- Tax rate changes do not retroactively alter posted sales.

### US-GST-02 — Generate e-invoice

As the system, I want to generate e-invoices for eligible sales.

- IRN generation is idempotent per `sale_id`.
- A sale cannot have two IRNs.
- The IRN and ack number are stored immutably.
- Regeneration attempts are rejected.

### US-GST-03 — Review GST returns

As an owner, I want to review GSTR-1 and GSTR-3B data for a period and file returns.

- Data is derived from immutable invoice records.
- Period boundaries and inclusive/exclusive policies are documented.
- Filing via the configured integration is supported.
- Filing status for the period is visible.

## K. Currency and multi-currency

### US-CUR-01 — Transact in foreign currency

As a cashier, I want to record a foreign-currency sale.

- The transaction currency and FX rate are stored on the sale and its items.
- Reporting-currency values are computed from stored rates.
- Payment with a mismatched currency is rejected.

### US-CUR-02 — Review FX rates and convert

As an owner, I want to review FX rate history and preview conversions.

- FX rate history is append-only; historical rates are immutable.
- Rate lookups and reporting conversions use the stored rates.
- Conversion preview endpoint is available.
- FX rate writes are restricted to Super Admin.

## L. Accounting integrations

### US-ACC-01 — Configure accounting integration

As an owner or Super Admin, I want to configure and view an accounting integration.

- Provider credentials are stored in the secrets store; the database stores only a reference.
- Chart-of-accounts mapping is configuration data, not code.
- Connection test reports status without exposing credentials.
- Integration detail view is available.

### US-ACC-02 — Export accounting journals

As the system, I want to export sales, purchases, payments and expenses to the accounting provider.

- Export is idempotent per `(business_id, entity_type, entity_id)`.
- Failures are tracked and retried with backoff.
- Export history is auditable.
- Failed exports can be retried manually by authorized users.

## M. Supplier portal

### US-SUPP-01 — View assigned purchase orders

As a supplier, I want to view purchase orders assigned to me.

- Supplier sees only POs for their `(business_id, supplier_id)`.
- Supplier cannot see other suppliers' POs or any business analytics.
- Supplier can acknowledge a PO and provide delivery updates.

### US-SUPP-02 — Upload invoice

As a supplier, I want to upload an invoice for a purchase order.

- Uploaded file is validated (type, size, content) and stored in object storage.
- Database stores only a reference.
- The business can review the invoice in their purchase workflow.

### US-SUPP-03 — Manage own profile

As a supplier, I want to update my own contact profile.

- Supplier updates are scoped to their own profile.
- Sensitive fields (business scope) are not editable.

## N. Customer portal

### US-CUSTP-01 — View own orders

As a customer, I want to view my own orders and invoices.

- Customer sees only their own orders and invoices.
- Customer can download invoices.

### US-CUSTP-02 — View and redeem loyalty

As a customer, I want to view and redeem my loyalty balance.

- Balance and history are visible.
- Redemption is validated server-side against program rules.
- Customer cannot see other customers' data or business analytics.

### US-CUSTP-03 — Manage own profile and notifications

As a customer, I want to update my own profile and view notifications.

- Profile updates are scoped to the customer's own record.
- Notifications respect customer preferences.

## O. AI assistant

### US-AI-01 — Ask business questions

As an authorized user, I want to ask the assistant business questions.

- Assistant is tenant-scoped to the user's business.
- Responses with business numbers cite the tool-call result.
- Assistant cannot access another tenant's data.
- Assistant cannot invoke non-allow-listed tools.

### US-AI-02 — Enforce quotas and rate limits

As the system, I want to enforce AI usage limits.

- Per-tenant and per-user quotas are enforced.
- Quota exhaustion returns a clear message with reset timing.
- Prompt-injection attempts do not bypass tool-call allow-listing.

## P. Cross-cutting stories

### US-SEC-01 — Prevent cross-tenant access

As a business user, I expect all records to be isolated.

- Requests using another tenant's record ID return a safe forbidden/not-found response according to the API policy.
- Tests cover list, detail, update, delete/archive, exports and nested resources.

### US-SEC-02 — Prevent portal cross-scope access

As a portal user, I expect my access to be limited to my own supplier or customer scope.

- Portal requests cannot access other suppliers' or customers' records.
- Portal requests cannot access business-member endpoints.
- Revoked portal access fails immediately.

### US-UI-01 — Change appearance theme

As a user, I want to switch light/dark appearance.

- Theme switch updates all supported screens consistently.
- Theme preference persists according to the approved client preference policy.
- Contrast and status meaning remain accessible in both themes.

### US-UI-02 — Display currency context

As a user, I want to see currency context on money values.

- Foreign-currency amounts show currency code and FX rate.
- Reporting-currency conversions are shown where relevant.
- Payment state reflects server-confirmed status only.
