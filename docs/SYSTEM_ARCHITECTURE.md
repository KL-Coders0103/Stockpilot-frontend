# StockPilot — System Architecture

## 1. Architecture decision

Use a layered modular monolith. All backend modules run in one Spring Boot deployment while retaining clear business responsibilities and package boundaries. Do not split modules into microservices.

## 2. High-level system architecture

flowchart TB
  subgraph Clients
    O[Business Owner]
    M[Store Manager]
    I[Inventory Staff]
    C[Cashier]
    S[Supplier]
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
    MAIL[Email Provider]
  end
  O --> WEB
  M --> WEB
  I --> WEB
  C --> WEB
  S --> WEB
  WEB --> API
  API --> SEC
  SEC --> DOM
  DOM --> DB
  DOM --> REDIS
  DOM --> OBJ
  DOM --> ADAPT
  ADAPT --> PGW
  ADAPT --> MAIL
  JOBS --> DOM
  PGW -. webhooks .-> API

## 3. Module architecture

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
    CUST[Customer]
    INV[Inventory]
    BAT[Batch]
    PUR[Purchase]
    SALES[Sales]
    EXP[Expense]
    NOTIF[Notification]
    AN[Analytics]
    AUD[Audit]
  end
  subgraph Financial["Payment Module"]
    PAY[Payment]
  end
  subgraph Portals["Portal Modules"]
    SUPP[Supplier Portal]
  end
  COMMON --- AUTH
  AUTH --- USER
  USER --- BIZ
  BIZ --- BR
  BR --- EMP
  BIZ --- PROD
  PROD --- CAT
  BIZ --- SUP
  BIZ --- CUST
  PROD --- INV
  INV --- BAT
  SUP --- PUR
  INV --- PUR
  INV --- SALES
  PUR --- INV
  SALES --- PAY
  BIZ --- SUPP
  BIZ --- AN
  BIZ --- AUD
  BIZ --- EXP
  BIZ --- NOTIF

## 4. Backend modules

1. Authentication
2. User management
3. Business management
4. Branch management
5. Employee management
6. Product management
7. Category and unit management
8. Customer management
9. Inventory management
10. Batch management
11. Supplier management
12. Purchase management
13. Sales management
14. Payment management
15. Expense management
16. Notification management
17. Analytics management
18. Audit management
19. Supplier portal
20. Common infrastructure (security, validation, exception handling, response and pagination)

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
- Sales calls Payment through its public application service.
- Payment integrations depend on adapter interfaces, not on provider code.
- Shared security, audit and error handling belong in common infrastructure.
- Avoid cross-module repository access.
- Keep module interfaces explicit to prevent circular dependencies.
- Portal module (supplierportal) calls the owning business modules' public services, not their repositories.

## 6. Critical transaction: purchase receiving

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

If any critical step fails, the transaction rolls back. Duplicate receipt posting is prevented via idempotency and unique source references.

## 7. Critical transaction: sale with payment

sequenceDiagram
  actor Cashier
  participant API
  participant Sales as Sales Service
  participant Payment as Payment Service
  participant Inventory as Inventory Service
  participant DB as PostgreSQL
  Cashier->>API: Submit cart with idempotency key
  API->>Sales: Authenticate, authorize and validate tenant
  Sales->>DB: Begin transaction
  Sales->>Inventory: Validate/consume stock
  Inventory->>DB: Lock/conditional stock update + movement
  Sales->>Payment: Record payment intent (cash or gateway reference)
  Sales->>DB: Save sale, items, payment records, invoice data
  DB-->>Sales: Commit
  Sales-->>API: Sale result
  API-->>Cashier: Invoice/confirmation
  Note over Payment,DB: For online gateway, final payment confirmation arrives via signed webhook and updates the payment transaction in its own idempotent transaction

## 8. Webhook processing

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

## 9. Stock count and transfer flows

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

## 10. Deployment architecture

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
  BE --> PGW
  BE --> MAIL
  PGW -. webhooks .-> BE

## 11. Use case diagram

flowchart TB
  subgraph Actors
    O[Owner]
    M[Manager]
    I[Inventory Staff]
    C[Cashier]
    S[Supplier]
  end
  subgraph UseCases
    U1[Register / Login]
    U2[Manage business and branches]
    U3[Manage employees and roles]
    U4[Manage products and categories]
    U5[Manage suppliers]
    U6[Manage customers]
    U7[Record stock movements]
    U8[Receive purchase order]
    U9[POS sale with payment]
    U10[View analytics]
    U11[Review audit logs]
    U12[View supplier POs]
    U13[Upload supplier invoice]
  end
  O --> U1
  O --> U2
  O --> U3
  O --> U4
  O --> U5
  O --> U6
  O --> U10
  O --> U11
  M --> U4
  M --> U5
  M --> U6
  M --> U8
  M --> U10
  I --> U7
  I --> U8
  C --> U9
  S --> U12
  S --> U13

## 12. Request lifecycle

1. Browser sends request with access token.
2. Security layer validates token and resolves principal type (business member, supplier portal).
3. Backend resolves active business membership or portal scope.
4. Authorization checks role, permission, branch, resource and portal scope.
5. DTO validation runs.
6. Application service executes domain rules.
7. Repository persists within transaction.
8. Audit entry is recorded for relevant actions.
9. Consistent response is returned.
10. Dashboard/alerts are refreshed or updated.
11. Side-effects (email) are dispatched as idempotent jobs.

## 13. Data and integration decisions

- PostgreSQL is the primary source of truth.
- Flyway owns schema migrations.
- Hibernate/Spring Data JPA provides persistence.
- Redis is optional; add only after a concrete use case and measurement.
- S3-compatible storage is used for product images and supplier-uploaded invoices.
- REST is the default communication mechanism.
- WebSocket is optional for live updates; polling/refetch is acceptable for initial delivery.
- OpenAPI/Swagger documents API contracts, including portal APIs under their own tags.
- Secrets (payment provider credentials) live in a secrets store; the database stores only references.
- Background jobs: scheduler for expiry and notifications; durable outbox or equivalent for reliable dispatch.

## 14. Reliability and observability

- Database transactions for purchase receiving and sales.
- Row locks or conditional updates for concurrent stock.
- Idempotency for retryable sale/payment operations, webhook processing, stock count/transfer posting.
- Health checks and structured logs.
- Monitor API latency, database errors and resource use.
- Monitor webhook signature failures, duplicate events, portal auth failures.
- Keep secrets out of source control.
- Use environment-specific configuration and database backups.

## 15. Architecture decisions

- WebSocket versus polling for dashboard updates: polling/refetch is the initial default; WebSocket is optional and only added when justified by measurement.
- Redis is used only for a concrete, measured use case; cache invalidation is documented before it is introduced.
- Object storage provider (S3-compatible) with signed URLs for uploads and downloads.
- Background jobs use a scheduler plus a durable outbox for reliable dispatch; audit writes share the business transaction or use the outbox when external delivery is involved.
- Provider adapters (payment) are resolved by configuration; adding a new provider is a configuration plus adapter change, not a domain change.
- Stock counts and transfers follow the sequence diagrams in sections 9; discrepancies reconcile through controlled adjustment movements only.
- Use case diagram in section 11 is the authoritative view of which actors can invoke which use cases; the RBAC matrix in SECURITY_GUIDELINES.md gives the per-endpoint detail.

## 16. Security architecture summary

- Tenant context resolved server-side from authenticated principal.
- Portal principals resolved separately from business membership.
- Provider credentials in secrets store.
- Webhook signatures verified before any state change.
- Stock movements are immutable.
- Audit records are written for sensitive operations across all modules.
