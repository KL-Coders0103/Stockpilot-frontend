# StockPilot — System Architecture

## 1. Architecture decision

Use a **layered modular monolith**. All backend modules run in one Spring Boot deployment while retaining clear business responsibilities and package boundaries. Do not split modules into microservices.

## 2. High-level system architecture

```mermaid
flowchart TB
  subgraph Clients
    O[Business Owner]
    M[Store Manager]
    I[Inventory Staff]
    C[Cashier]
    A[Super Admin]
    S[Supplier]
    CU[Customer]
  end
  subgraph Web["React + TypeScript SPA (role-aware portals)"]
    WEB[One Application]
  end
  subgraph API["Spring Boot REST API (modular monolith)"]
    SEC[JWT / RBAC / Tenant and Portal Context]
    DOM[Domain Modules]
    ADAPT[Provider Adapters]
  end
  subgraph Data["Data and Infrastructure"]
    DB[(PostgreSQL)]
    REDIS[(Redis optional)]
    OBJ[S3-compatible storage]
    JOBS[Scheduler / Worker]
  end
  subgraph External["External Providers"]
    PGW[Payment Gateway]
    GST[GST / IRP]
    ACC[Accounting Provider]
    AI[AI Model Provider]
    FX[FX Rate Provider]
    MAIL[Email Provider]
  end
  O --> WEB
  M --> WEB
  I --> WEB
  C --> WEB
  A --> WEB
  S --> WEB
  CU --> WEB
  WEB --> API
  API --> SEC
  SEC --> DOM
  DOM --> DB
  DOM --> REDIS
  DOM --> OBJ
  DOM --> ADAPT
  ADAPT --> PGW
  ADAPT --> GST
  ADAPT --> ACC
  ADAPT --> AI
  ADAPT --> FX
  ADAPT --> MAIL
  JOBS --> DOM
  PGW -. webhooks .-> API
  GST -. webhooks .-> API
  ACC -. webhooks .-> API
```

## 3. Module architecture

```mermaid
flowchart LR
  subgraph Common["Common Infrastructure"]
    COMMON[Security, Validation, Errors, Pagination, Audit]
  end
  subgraph Core["Core Modules"]
    AUTH[Auth]
    USER[User]
    BIZ[Business]
    BR[Branch]
    EMP[Employee]
    PROD[Product]
    CAT[Category]
    SUP[Supplier]
    INV[Inventory]
    BAT[Batch]
    PUR[Purchase]
    SALES[Sales]
    EXP[Expense]
    NOTIF[Notification]
    AN[Analytics]
    AUD[Audit]
    SUB[Subscription]
  end
  subgraph Financial["Financial Modules"]
    PAY[Payment]
    BILL[Billing]
    TAX[Tax / GST]
    CUR[Currency]
    ACC[Accounting]
  end
  subgraph Portals["Portal Modules"]
    SUPP[Supplier Portal]
    CUSTP[Customer Portal]
    CUST[Customer]
    LOY[Loyalty]
  end
  subgraph Intelligence["Intelligence"]
    AI[AI Assistant]
  end
  COMMON --- AUTH
  AUTH --- USER
  USER --- BIZ
  BIZ --- BR
  BR --- EMP
  BIZ --- PROD
  PROD --- CAT
  BIZ --- SUP
  PROD --- INV
  INV --- BAT
  SUP --- PUR
  INV --- PUR
  INV --- SALES
  PUR --- INV
  SALES --- PAY
  PAY --- BILL
  SALES --- TAX
  SALES --- LOY
  BIZ --- CUR
  BIZ --- ACC
  BIZ --- SUPP
  BIZ --- CUSTP
  CUST --- CUSTP
  CUST --- LOY
  BIZ --- AI
  BIZ --- AN
  BIZ --- AUD
  BIZ --- SUB
  BIZ --- EXP
  BIZ --- NOTIF
```

## 4. Backend modules

1. Authentication
2. User management
3. Business management
4. Branch management
5. Employee management
6. Product management
7. Category and unit management
8. Inventory management
9. Batch management
10. Supplier management
11. Purchase management
12. Sales management
13. Payment management
14. Customer management
15. Loyalty management
16. Expense management
17. Tax and GST management
18. Currency management
19. Notification management
20. Analytics management
21. Audit management
22. Subscription management
23. Billing management (recurring invoices, dunning)
24. Accounting integration management
25. AI assistant
26. Supplier portal
27. Customer portal
28. Common infrastructure (security, validation, exception handling, response and pagination)

### Layer responsibilities

| Layer | Responsibility |
| --- | --- |
| Controller | HTTP concerns and request/response mapping |
| Security | Authentication, authorization, tenant and portal context |
| Validation | Request and business input validation |
| Application service | Use-case orchestration and transaction boundaries |
| Domain | Business rules and state transitions |
| Adapter | Provider integration behind interfaces |
| Repository | Database access |
| Database | Persistent relational records and constraints |

Controllers remain thin. Services own business logic and transactions. Repositories encapsulate persistence. DTOs are separate from JPA entities. Adapters isolate provider SDKs.

## 5. Module dependency rules

- Purchase and Sales call the Inventory module's public application service interface.
- Purchase/Sales must not independently update inventory tables.
- Sales calls Loyalty and Tax through their public application services within the same transaction.
- Sales and Billing call Payment through its public application service; Payment never calls Sales or Billing.
- Payment, Tax, Accounting and AI integrations depend on adapter interfaces, not on provider code.
- Shared security, audit and error handling belong in common infrastructure.
- Avoid cross-module repository access.
- Keep module interfaces explicit to prevent circular dependencies.
- Portal modules (`supplierportal`, `customerportal`) call the owning business modules' public services, not their repositories.

## 6. Critical transaction: purchase receiving

```mermaid
sequenceDiagram
  actor Staff
  participant API
  participant Purchase as Purchase Service
  participant Inventory as Inventory Service
  participant DB as PostgreSQL
  Staff->>API: Submit goods receipt
  API->>Purchase: Validate role, tenant and order state
  Purchase->>DB: Begin transaction
  Purchase->>Inventory: Post received quantities/batches
  Inventory->>DB: Lock/update inventory and append movements
  Purchase->>DB: Save receipt and order status
  DB-->>Purchase: Commit
  Purchase-->>API: Receipt result
  API-->>Staff: Updated order and stock result
```

If any critical step fails, the transaction rolls back. Duplicate receipt posting is prevented via idempotency and unique source references.

## 7. Critical transaction: sale with payment

```mermaid
sequenceDiagram
  actor Cashier
  participant API
  participant Sales as Sales Service
  participant Payment as Payment Service
  participant Loyalty as Loyalty Service
  participant Tax as GST Service
  participant Inventory as Inventory Service
  participant DB as PostgreSQL
  Cashier->>API: Submit cart with idempotency key
  API->>Sales: Authenticate, authorize and validate tenant
  Sales->>DB: Begin transaction
  Sales->>Tax: Validate tax and e-invoice eligibility
  Sales->>Inventory: Validate/consume stock
  Inventory->>DB: Lock/conditional stock update + movement
  Sales->>Loyalty: Accrue/redeem points
  Sales->>Payment: Record payment intent (cash or gateway reference)
  Sales->>DB: Save sale, items, tax, payment records, invoice data
  DB-->>Sales: Commit
  Sales-->>API: Sale result
  API-->>Cashier: Invoice/confirmation
  Note over Payment,DB: For online gateway, final payment confirmation arrives via signed webhook and updates the payment transaction in its own idempotent transaction
```

## 8. Webhook processing

```mermaid
sequenceDiagram
  participant Provider as Payment Provider
  participant API as Webhook Controller
  participant Pay as Payment Service
  participant DB as PostgreSQL
  Provider->>API: POST webhook payload + signature
  API->>API: Verify provider signature
  API->>Pay: Handle event (provider, provider_event_id)
  Pay->>DB: Check idempotency and store raw payload
  alt Duplicate event
    Pay-->>API: Already processed
  else New event
    Pay->>DB: Update payment transaction state
    Pay->>DB: Commit
  end
  API-->>Provider: 200 OK (or retryable 5xx)
```

## 9. Subscription billing job

```mermaid
sequenceDiagram
  participant Scheduler
  participant Billing as Billing Service
  participant Payment as Payment Service
  participant DB as PostgreSQL
  Scheduler->>Billing: Run billing cycle
  Billing->>DB: Find due subscriptions
  Billing->>DB: Create invoice (idempotent per business and period)
  Billing->>Payment: Charge saved payment method
  Payment-->>Billing: Charge result (or pending webhook)
  alt Charge succeeded
    Billing->>DB: Mark invoice paid
  else Charge failed
    Billing->>DB: Record dunning attempt
    Billing->>DB: Schedule retry
  end
```

## 10. Stock count and transfer flows

```mermaid
sequenceDiagram
  actor Staff
  participant API
  participant Inv as Inventory Service
  participant DB as PostgreSQL
  Staff->>API: Create stock count
  API->>Inv: Start count session
  Inv->>DB: Create stock_count and items (snapshot)
  Staff->>API: Submit counts
  API->>Inv: Compute discrepancies
  Inv->>DB: Save discrepancies
  Staff->>API: Reconcile
  API->>Inv: Post adjustments for differences
  Inv->>DB: Append adjustment movements
  DB-->>Inv: Commit
```

```mermaid
sequenceDiagram
  actor Manager
  participant API
  participant Inv as Inventory Service
  participant DB as PostgreSQL
  Manager->>API: Create transfer (source, destination, items)
  API->>Inv: Validate both branches under business
  Inv->>DB: Begin transaction
  Inv->>DB: Lock source inventory and append OUT movement
  Inv->>DB: Lock destination inventory and append IN movement
  Inv->>DB: Save transfer header and items
  DB-->>Inv: Commit
  Inv-->>API: Transfer result
```

## 11. E-invoice and accounting export flows

```mermaid
sequenceDiagram
  participant Sales as Sales Service
  participant GST as GST Service
  participant Adapter as GST Adapter
  participant DB as PostgreSQL
  Sales->>GST: Sale committed - request e-invoice
  GST->>DB: Mark e_invoice PENDING (idempotent per sale)
  GST->>Adapter: Generate IRN
  Adapter-->>GST: IRN + ack + signed QR
  GST->>DB: Store immutable e_invoice
```

```mermaid
sequenceDiagram
  participant Scheduler
  participant ACC as Accounting Service
  participant Adapter as Accounting Adapter
  participant DB as PostgreSQL
  Scheduler->>ACC: Run export
  ACC->>DB: Find unexported entities
  ACC->>Adapter: Post journal
  alt Success
    ACC->>DB: Mark accounting_export DONE
  else Failure
    ACC->>DB: Mark FAILED with retry metadata
  end
```

## 12. Deployment architecture

```mermaid
flowchart LR
  subgraph Edge["Edge"]
    DNS[DNS / TLS]
  end
  subgraph App["Application Tier"]
    FE[Static SPA via CDN]
    BE[Spring Boot Container]
    JOB[Scheduler/Worker Container]
  end
  subgraph DataTier["Data Tier"]
    PG[(Managed PostgreSQL)]
    S3[(Object Storage)]
    REDIS[(Redis optional)]
    SM[Secrets Manager]
  end
  subgraph Providers["External"]
    PGW[Payment Gateway]
    GST[GST/IRP]
    ACC[Accounting]
    AI[AI Model]
    FX[FX Rates]
    MAIL[Email]
  end
  DNS --> FE
  FE --> BE
  BE --> PG
  BE --> S3
  BE --> REDIS
  BE --> SM
  JOB --> PG
  JOB --> SM
  JOB --> PGW
  JOB --> ACC
  BE --> PGW
  BE --> GST
  BE --> ACC
  BE --> AI
  BE --> FX
  BE --> MAIL
  PGW -. webhooks .-> BE
  GST -. webhooks .-> BE
  ACC -. webhooks .-> BE
```

## 13. Use case diagram

```mermaid
flowchart TB
  subgraph Actors
    O[Owner]
    M[Manager]
    I[Inventory Staff]
    C[Cashier]
    A[Super Admin]
    S[Supplier]
    CU[Customer]
  end
  subgraph UseCases
    U1[Register / Login]
    U2[Manage business and branches]
    U3[Manage employees and roles]
    U4[Manage products and categories]
    U5[Manage suppliers]
    U6[Record stock movements]
    U7[Receive purchase order]
    U8[POS sale with payment]
    U9[View analytics]
    U10[Manage subscription]
    U11[Manage tax / GST]
    U12[Manage currency]
    U13[View supplier POs]
    U14[Upload supplier invoice]
    U15[View own orders]
    U16[Redeem loyalty]
    U17[Ask AI assistant]
    U18[Configure accounting integration]
    U19[Review audit logs]
    U20[Manage loyalty program]
  end
  O --> U1
  O --> U2
  O --> U3
  O --> U4
  O --> U5
  O --> U9
  O --> U11
  O --> U12
  O --> U18
  O --> U19
  O --> U20
  M --> U4
  M --> U5
  M --> U7
  M --> U9
  I --> U6
  I --> U7
  C --> U8
  A --> U1
  A --> U10
  A --> U18
  A --> U19
  S --> U13
  S --> U14
  CU --> U15
  CU --> U16
  O --> U17
  M --> U17
  C --> U17
```

## 14. Request lifecycle

1. Browser sends request with access token.
2. Security layer validates token and resolves principal type (business member, supplier portal, customer portal).
3. Backend resolves active business membership or portal scope.
4. Authorization checks role, permission, branch, resource and portal scope.
5. DTO validation runs.
6. Application service executes domain rules.
7. Repository persists within transaction.
8. Audit entry is recorded for relevant actions.
9. Consistent response is returned.
10. Dashboard/alerts are refreshed or updated.
11. Side-effects (email, accounting export, e-invoice generation) are dispatched as idempotent jobs.

## 15. Data and integration decisions

- PostgreSQL is the primary source of truth.
- Flyway owns schema migrations.
- Hibernate/Spring Data JPA provides persistence.
- Redis is optional; add only after a concrete use case and measurement.
- S3-compatible storage is used for product images and supplier-uploaded invoices.
- REST is the default communication mechanism.
- WebSocket is optional for live updates; polling/refetch is acceptable for initial delivery.
- OpenAPI/Swagger documents API contracts, including portal APIs under their own tags.
- Secrets (payment, accounting, GST, AI provider credentials) live in a secrets store; the database stores only references.
- Background jobs: scheduler for billing, expiry, dunning and accounting exports; durable outbox or equivalent for reliable dispatch.

## 16. Reliability and observability

- Database transactions for purchase receiving and sales.
- Row locks or conditional updates for concurrent stock.
- Idempotency for retryable sale/payment operations, webhook processing, subscription billing, e-invoice generation, accounting exports and loyalty redemption.
- Health checks and structured logs.
- Monitor API latency, database errors and resource use.
- Monitor webhook signature failures, duplicate events, billing failures, e-invoice failures, accounting export failures, portal auth failures and AI quota breaches.
- Keep secrets out of source control.
- Use environment-specific configuration and database backups.

## 17. Architecture decisions

- WebSocket versus polling for dashboard updates: polling/refetch is the initial default; WebSocket is optional and only added when justified by measurement.
- Redis is used only for a concrete, measured use case (e.g. FX rate cache or session cache); cache invalidation is documented before it is introduced.
- Object storage provider (S3-compatible) with signed URLs for uploads and downloads.
- Background jobs use a scheduler plus a durable outbox for reliable dispatch; audit writes share the business transaction or use the outbox when external delivery is involved.
- Provider adapters (payment, accounting, GST, AI, FX) are resolved by configuration; adding a new provider is a configuration plus adapter change, not a domain change.
- Stock counts and transfers follow the sequence diagrams in sections 10 and 11; discrepancies reconcile through controlled adjustment movements only.
- Use case diagram in section 13 is the authoritative view of which actors can invoke which use cases; the RBAC matrix in `SECURITY_GUIDELINES.md` gives the per-endpoint detail.

## 18. Security architecture summary

- Tenant context resolved server-side from authenticated principal.
- Portal principals resolved separately from business membership.
- Provider credentials in secrets store.
- Webhook signatures verified before any state change.
- All money-bearing rows store currency and FX rate.
- GST IRN and invoice numbers are immutable.
- AI sessions are tenant-scoped and tool calls are allow-listed.
- Audit records are written for sensitive operations across all modules.
