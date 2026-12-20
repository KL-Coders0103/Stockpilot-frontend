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

As a supplier, I want to authenticate into my portal so that I can view my own data.

- Supplier tokens are issued with their own audience and are rejected on business-member endpoints.
- Business-member tokens are rejected on portal endpoints.
- Revoking portal access immediately invalidates active sessions.
- Password recovery and reset flows exist for the supplier portal.

### US-BIZ-01 — Create business

As an owner, I want to create a business so that my operations are tenant-scoped.

- A valid business is created and the owner receives active membership.
- The business records default currency.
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
- Report is tenant-scoped.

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

- Draft order contains supplier and product lines.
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
- Customer can be associated with the sale (optional).

### US-SALE-03 — Review sales and payments

As an authorized user, I want sales history, sale details and payment details.

- Results are tenant- and role-scoped.
- Payment details for a sale are visible to authorized roles.
- Cashier-specific sales history is available to that cashier and their managers.

### US-SALE-04 — Gateway payment

As a cashier, I want to accept online payment for a sale.

- Initiating a gateway payment returns a payment intent to the client, not a confirmation.
- The sale transitions to paid only after a verified provider webhook.
- Duplicate webhooks are ignored via idempotency on (provider, provider_event_id).
- Refunds create new payment transactions; existing rows are not mutated.

### US-RET-01 — Sales return

As an authorized user, I want to record a return against an original sale.

- Return references original sale and items.
- Returned quantities cannot exceed the eligible sold quantity, subject to approved prior-return rules.
- Stock disposition is explicit (restock, damaged/quarantine, etc.) before inventory is changed.
- Sales returns can be listed, viewed and submitted.

## F. Customers

### US-CUST-01 — Maintain customers

As an authorized user, I want to manage customer records.

- Customer data is business-scoped.
- Customer records support search by name or phone.
- Customer-wise purchase history is visible to authorized roles.
- Customer records are created/updated via the business portal; there is no customer portal or customer login.

## G. Expenses, alerts and analytics

### US-EXP-01 — Manage expenses

As an owner/manager, I want to create, view, update and archive expenses.

- Amount and category are validated.
- Expense list is business-scoped and permission-controlled.

### US-NOTIF-01 — Receive alerts

As an authorized user, I want to see low-stock, expiry and purchase alerts.

- Alert is generated from committed/valid business data.
- User can list, view detail and mark notification as read.
- Alert visibility follows business/branch permissions.

### US-NOTIF-02 — Configure notification preferences

As a user, I want to configure my notification preferences.

- Preferences are stored per (business_id, user_id).
- Preferences control which alert types reach the user.

### US-AN-01 — Review dashboard

As an owner, I want a dashboard that reflects committed sales and receiving operations.

- Totals use defined date/time and branch filters.
- Figures reconcile with underlying sales, payments, expenses and inventory records.

### US-AN-02 — Review product performance

As an owner/manager, I want top-selling and slow-moving product reports.

- Metric definitions and date windows are documented.
- Report results respect tenant and branch scope.

### US-AN-03 — Review risk and reorder detail

As an owner/manager, I want to view reorder recommendations and inventory risk details per product.

- Detail views explain the underlying inputs (velocity, lead time, safety stock, expiry proximity).
- Recommendations are labelled as estimates.

### US-AN-04 — Review branch, expense and product analytics

As an owner/manager, I want branch-wise analytics, expense analysis and product performance reports.

- Each report is tenant-scoped and permission-controlled.

## H. Audit

### US-AUD-01 — Review audit history

As an owner, I want to trace important actions.

- Audit entry records actor, timestamp, entity type and action details.
- Users can see only permitted audit records.
- Audit log detail for a specific record is available to authorized roles.
- Payment and portal actions are audit-logged.

## I. Supplier portal

### US-SUPP-01 — View assigned purchase orders

As a supplier, I want to view purchase orders assigned to me.

- Supplier sees only POs for their (business_id, supplier_id).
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

## J. Cross-cutting stories

### US-SEC-01 — Prevent cross-tenant access

As a business user, I expect all records to be isolated.

- Requests using another tenant's record ID return a safe forbidden/not-found response according to the API policy.
- Tests cover list, detail, update, delete/archive, exports and nested resources.

### US-SEC-02 — Prevent portal cross-scope access

As a supplier portal user, I expect my access to be limited to my own supplier scope.

- Portal requests cannot access other suppliers' records.
- Portal requests cannot access business-member endpoints.
- Revoked portal access fails immediately.

### US-UI-01 — Change appearance theme

As a user, I want to switch light/dark appearance.

- Theme switch updates all supported screens consistently.
- Theme preference persists according to the approved client preference policy.
- Contrast and status meaning remain accessible in both themes.

### US-UI-02 — Display payment state

As a user, I want payment state to reflect server-confirmed status only.

- Online payment UI shows only server-confirmed state.
- Client-side "success" is never treated as payment confirmation.
