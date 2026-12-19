# StockPilot — Technology Stack

## 1. Approved baseline

| Layer | Technology | Role |
| --- | --- | --- |
| Frontend | React | Web UI |
| Frontend language | TypeScript | Typed application code |
| Backend | Java + Spring Boot | Modular REST API |
| Security | Spring Security + JWT | Authentication and authorization |
| Persistence | Hibernate / Spring Data JPA | ORM and repository access |
| Database | PostgreSQL | Relational source of truth |
| Migrations | Flyway | Versioned schema changes |
| API documentation | OpenAPI / Swagger | Contract documentation |
| Containers | Docker | Reproducible deployment |
| Cache | Redis (optional) | Only justified high-value cache use cases |
| File storage | S3-compatible object storage | Product images, supplier invoices, report exports |
| Secrets | Secrets store (Vault, AWS Secrets Manager or equivalent) | Provider credentials for payment, accounting, GST, AI |
| Payment gateway | Razorpay + Stripe adapters behind a provider-agnostic interface | Online payments for sales and subscriptions |
| Accounting integration | Provider-agnostic adapter interface | Ledger export and journal mapping |
| GST / E-invoicing | GSTN / IRP integration behind adapter | IRN generation, GSTR-1/GSTR-3B |
| FX rates | Provider-agnostic adapter | Currency rate history |
| AI model | Provider-agnostic adapter (LLM) | Tenant-scoped assistant |
| Email delivery | Provider-agnostic adapter (e.g. SMTP or transactional email service) | Notifications, dunning, password reset |
| Scheduling | Spring `@Scheduled` or a durable job runner | Billing, expiry, dunning, exports |
| Backend tests | JUnit 5, Mockito, Spring Boot Test, Testcontainers | Unit and integration tests |
| Frontend tests | Vitest, React Testing Library | Component and behavior tests |
| E2E | Playwright | Browser workflows |
| CI/CD | GitHub Actions | Automated checks and deployment |

All third-party providers are accessed through adapter interfaces defined in the backend. Provider SDKs are isolated in adapter packages and never referenced from controllers or domain services.

## 2. Version policy

Select compatible stable versions at project initialization.

- Pin Java toolchain, Spring Boot, Node.js, package manager and all direct dependencies.
- Commit lockfiles and dependency management files.
- Record exact versions below after selection.
- Upgrade through reviewed pull requests with tests; do not auto-upgrade production dependencies.

| Tool | Selected version | Owner / decision date |
| --- | --- | --- |
| Java | TBD | Backend lead |
| Spring Boot | TBD | Backend lead |
| Maven or Gradle | TBD | Backend lead |
| Node.js | TBD | Frontend lead |
| React | TBD | Frontend lead |
| TypeScript | TBD | Frontend lead |
| PostgreSQL | TBD | Database owner |
| Flyway | TBD | Backend lead |
| Docker | TBD | DevOps owner |
| Payment gateway SDKs | TBD | Backend lead |
| Accounting provider SDKs | TBD | Backend lead |
| GST integration | TBD | Backend lead |
| AI model provider | TBD | Backend lead |
| FX rate provider | TBD | Backend lead |

## 3. Selection rationale

- **React + TypeScript:** shared component architecture and typed role-aware web portals (Owner, Manager, Inventory Staff, Cashier, Supplier, Customer, Super Admin).
- **Spring Boot:** Java REST backend with security, validation, dependency injection, scheduling and transaction support.
- **PostgreSQL:** relational integrity, transactions, constraints and concurrency control required for inventory, payments, billing and tax.
- **JPA:** repository abstraction while preserving explicit transaction and query review.
- **Flyway:** ordered, reviewable schema evolution.
- **JWT:** stateless access token approach with protected refresh/revocation handling; separate audiences for business-member, supplier-portal and customer-portal sessions.
- **Docker:** consistent local and deployment environments.
- **Redis:** optional, not a default dependency.
- **S3-compatible storage:** decoupled file storage for product images and supplier-uploaded invoices.
- **Secrets store:** central custody for provider credentials; the database stores only references.
- **Provider adapters:** allow swapping or adding providers without domain changes; supports Razorpay + Stripe out of the box.
- **Playwright:** validates real end-to-end business workflows including portals and payments.

## 4. Required backend capabilities

- Spring Web / REST controllers
- Spring Security
- Bean Validation
- Spring Data JPA / Hibernate
- PostgreSQL JDBC driver
- Flyway migrations
- JWT implementation selected and reviewed by the team
- OpenAPI/Swagger integration
- Structured logging and health checks
- Scheduling (Spring `@Scheduled` or a durable job runner)
- Adapter interfaces for payment, accounting, GST, AI, FX and email
- Secrets store client
- HTTP client for provider calls (e.g. `WebClient` or `RestClient`)
- Signature verification library for provider webhooks
- Test dependencies: JUnit 5, Mockito, Spring Boot Test, Testcontainers, WireMock (or equivalent) for provider stubs

Exact artifact coordinates and versions must be recorded in the build files, not invented in this document.

## 5. Required frontend capabilities

- React + TypeScript
- Client-side routing with protected/role-aware route layouts for all portals
- Separate token stores for business-member, supplier-portal and customer-portal sessions
- Shared API client with consistent error handling
- Form validation
- Data tables with server pagination/sorting
- Chart components for analytics
- Theme provider and accessible theme toggle
- Responsive layout primitives
- Money display components that render currency code and FX rate for foreign-currency amounts
- Payment status components that render only server-confirmed state
- AI chat components that render tool-call results from the server
- Unit/component testing with Vitest and React Testing Library
- Browser E2E testing with Playwright

Specific libraries for routing, forms, state management, charts, UI primitives and rich text/chat rendering are to be decided. Avoid adding multiple libraries that solve the same problem.

## 6. Infrastructure

- PostgreSQL database with backups.
- Dockerized Spring Boot backend.
- Static frontend hosting/CDN.
- Redis only if justified.
- S3-compatible object storage for product images and supplier invoices.
- Secrets store for provider credentials.
- Scheduled job runner for billing, expiry, dunning and accounting exports.
- GitHub Actions CI/CD.
- Swagger UI for API documentation.
- Health checks and structured logs.
- Monitoring and alerting for webhook failures, billing failures, e-invoice failures, accounting export failures and AI quota breaches.

## 7. Environment separation

Maintain distinct local, test/staging and production configuration. Use environment variables or a secret manager for credentials. Never commit database passwords, JWT signing keys, cloud credentials, provider credentials or production URLs containing secrets.

Local development uses:

- Dockerized PostgreSQL.
- Local secrets via `.env` (not committed) or a local secrets tool.
- Provider adapters pointed at sandbox/test modes.
- WireMock or provider sandboxes for webhook and charge testing.

Production uses:

- Managed PostgreSQL with backups and point-in-time recovery.
- Managed secrets store with rotation.
- Provider accounts in live mode with appropriate rate limits.
- Monitoring and alerting as specified in the security guidelines.

## 8. Provider integration summary

| Integration | Adapter interface | Default provider(s) | Sandbox/test mode |
| --- | --- | --- | --- |
| Payments | `PaymentGatewayAdapter` | Razorpay, Stripe | Provider sandbox + WireMock |
| Accounting | `AccountingProviderAdapter` | TBD | Provider sandbox + WireMock |
| GST / E-invoice | `GstEInvoiceAdapter` | GSTN/IRP | Mock IRP |
| FX rates | `FxRateProvider` | TBD | Stub with recorded fixtures |
| AI model | `AiChatProvider` | TBD | Stub model in tests |
| Email | `EmailProvider` | TBD | Mailhog or provider sandbox |

Adding a new provider is a configuration change plus a new adapter implementation; no domain logic changes.

## 9. Dependency approval checklist

Before adding a dependency, document:

1. Which requirement it supports.
2. Why existing platform capabilities are insufficient.
3. Maintenance/security posture.
4. License compatibility.
5. Bundle/runtime impact.
6. Test and upgrade strategy.
7. Whether it belongs in a provider adapter rather than the domain layer.

Provider SDKs must be isolated in adapter modules. A new dependency that crosses the adapter boundary requires a second reviewer with backend lead approval.
