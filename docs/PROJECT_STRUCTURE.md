# StockPilot — Project Structure

## 1. Repository layout

Use a monorepo with independently buildable frontend and backend applications.

StockPilot/
├── frontend/
├── backend/
├── database/
├── docs/
├── deployment/
├── docker-compose.yml
├── .gitignore
└── README.md

## 2. Frontend structure

frontend/
├── public/
├── src/
│   ├── app/                 # App bootstrap, router, providers
│   ├── assets/              # Images, icons, fonts
│   ├── components/
│   │   ├── ui/              # Buttons, inputs, dialogs
│   │   ├── forms/
│   │   ├── tables/
│   │   ├── charts/
│   │   └── layouts/
│   ├── features/
│   │   ├── auth/
│   │   ├── dashboard/
│   │   ├── businesses/
│   │   ├── branches/
│   │   ├── employees/
│   │   ├── products/
│   │   ├── categories/
│   │   ├── inventory/
│   │   ├── batches/
│   │   ├── suppliers/
│   │   ├── purchases/
│   │   ├── sales/
│   │   ├── payments/
│   │   ├── customers/
│   │   ├── expenses/
│   │   ├── reports/
│   │   └── notifications/
│   ├── portals/
│   │   ├── owner/
│   │   ├── manager/
│   │   ├── inventory-staff/
│   │   ├── cashier/
│   │   └── supplier/
│   ├── hooks/
│   ├── services/            # API clients
│   ├── store/
│   ├── types/
│   ├── utils/
│   ├── constants/
│   ├── validations/
│   └── styles/
├── tests/
├── package.json
└── tsconfig.json

### Frontend responsibilities

- app/: route definitions, app providers and bootstrap.
- components/: reusable presentational components.
- features/: domain workflows and feature-specific components/hooks.
- portals/: role-aware page composition and navigation for each portal (Owner, Manager, Inventory Staff, Cashier, Supplier).
- services/: typed API clients; no business authorization logic. Supplier portal clients use their own auth token store.
- store/: client state only; server data should have a deliberate cache strategy.
- validations/: client-side feedback schemas; backend remains authoritative.
- styles/: tokens, themes, global styles and component styles.

## 3. Backend structure

backend/
└── src/
    ├── main/
    │   ├── java/com/stockpilot/
    │   │   ├── StockPilotApplication.java
    │   │   ├── config/
    │   │   ├── common/
    │   │   │   ├── exception/
    │   │   │   ├── response/
    │   │   │   ├── pagination/
    │   │   │   └── security/
    │   │   ├── auth/
    │   │   ├── user/
    │   │   ├── business/
    │   │   ├── branch/
    │   │   ├── employee/
    │   │   ├── product/
    │   │   ├── category/
    │   │   ├── unit/
    │   │   ├── customer/
    │   │   ├── supplier/
    │   │   ├── inventory/
    │   │   ├── batch/
    │   │   ├── purchase/
    │   │   ├── sales/
    │   │   ├── payment/
    │   │   ├── expense/
    │   │   ├── notification/
    │   │   ├── analytics/
    │   │   ├── audit/
    │   │   ├── supplierportal/
    │   │   └── customerportal/ (removed)
    │   └── resources/
    │       ├── application.yml
    │       ├── application-dev.yml
    │       ├── application-prod.yml
    │       └── db/migration/
    └── test/

## 4. Standard backend feature structure

product/
├── controller/
├── service/
├── repository/
├── entity/
├── dto/
│   ├── request/
│   └── response/
├── mapper/
├── enums/
└── exception/

- Controllers handle HTTP concerns only.
- Services contain business logic and transaction boundaries.
- Repositories encapsulate database access.
- DTOs are separate from JPA entities.
- Use constructor injection.
- Avoid cross-module repository access; call public application services instead.
- Flyway is the schema-change source of truth.
- External providers are isolated in adapter packages (e.g. payment/adapter/razorpay, payment/adapter/stripe) behind interfaces.

## 5. Database and deployment folders

database/
├── docs/
│   ├── er-diagram/
│   └── data-dictionary/
└── seed/
    ├── development/
    └── demo/

deployment/
├── docker/
├── scripts/
├── monitoring/
└── ci/

Flyway migrations should live in backend/src/main/resources/db/migration/ as specified by the backend structure. Do not maintain a second competing migration history in database/.

## 6. Naming conventions

- React components: PascalCase.tsx.
- Hooks: useSomething.ts.
- Utilities: camelCase.ts.
- Java classes: PascalCase.
- Java packages: lowercase domain names.
- Flyway migrations: sequential V`<version>__<description>`.sql.
- Tests: mirror source feature/package and use descriptive behavior names.
- Payment adapters: ProviderNameAdapter under the module's adapter package.

## 7. Structural rules

- Keep domain features isolated.
- Shared components must not import feature internals.
- Avoid giant utils or common packages containing business rules.
- Do not duplicate portal applications. One React app serves all portals via role-aware layouts and route guards.
- Supplier portal is a distinct portal folder with its own layout and route guards, but reuses shared components and design tokens.
- Keep environment files and secrets out of Git.
- Document new top-level modules and their ownership.
- Payment, portal and inventory features follow the same layering rules as core modules.
- Webhook controllers live inside their provider module (e.g. payment/controller/PaymentWebhookController) and are exempt from the standard envelope; they verify provider signatures and return provider-friendly status codes.
- New backend modules added under the approved scope: payment, customer, supplierportal.
- New frontend feature folders under the approved scope: payments, customers.
- New frontend portal folders under the approved scope: supplier.
- Customer is a business-scoped record (name, phone, email, address); there is no customer portal or customer login.

## 8. Environment and secrets

- .env files are never committed.
- Provider credentials (payment gateway) are stored in a secrets store (Vault, AWS Secrets Manager, or equivalent) and referenced from configuration by key name.
- Local development uses a .env.example with placeholder values and a documented setup step in README.md.
- CI injects secrets through the CI platform's secret store, not through repository files.

## 9. New modules summary

| Module | Backend package | Frontend feature | Portal |
| --- | --- | --- | --- |
| Online payments | payment/ | payments/ | Owner, Cashier |
| Customers | customer/ | customers/ | Owner, Manager |
| Supplier portal | supplierportal/ | portals/supplier/ | Supplier |
