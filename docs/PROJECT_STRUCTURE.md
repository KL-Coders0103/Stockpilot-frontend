# StockPilot — Project Structure

## 1. Repository layout

Use a monorepo with independently buildable frontend and backend applications.

```text
StockPilot/
├── frontend/
├── backend/
├── database/
├── docs/
├── deployment/
├── docker-compose.yml
├── .gitignore
└── README.md
```

## 2. Frontend structure

```text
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
│   │   ├── loyalty/
│   │   ├── expenses/
│   │   ├── tax/
│   │   ├── currency/
│   │   ├── subscriptions/
│   │   ├── integrations/
│   │   ├── ai-assistant/
│   │   ├── reports/
│   │   └── notifications/
│   ├── portals/
│   │   ├── super-admin/
│   │   ├── owner/
│   │   ├── manager/
│   │   ├── inventory-staff/
│   │   ├── cashier/
│   │   ├── supplier/
│   │   └── customer/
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
```

### Frontend responsibilities

- `app/`: route definitions, app providers and bootstrap.
- `components/`: reusable presentational components.
- `features/`: domain workflows and feature-specific components/hooks.
- `portals/`: role-aware page composition and navigation for each portal (Owner, Manager, Inventory Staff, Cashier, Supplier, Customer, Super Admin).
- `services/`: typed API clients; no business authorization logic. Supplier and customer portal clients use their own auth token stores.
- `store/`: client state only; server data should have a deliberate cache strategy.
- `validations/`: client-side feedback schemas; backend remains authoritative.
- `styles/`: tokens, themes, global styles and component styles.

## 3. Backend structure

```text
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
    │   │   ├── supplier/
    │   │   ├── inventory/
    │   │   ├── batch/
    │   │   ├── purchase/
    │   │   ├── sales/
    │   │   ├── payment/
    │   │   ├── customer/
    │   │   ├── loyalty/
    │   │   ├── expense/
    │   │   ├── tax/
    │   │   ├── currency/
    │   │   ├── notification/
    │   │   ├── analytics/
    │   │   ├── audit/
    │   │   ├── subscription/
    │   │   ├── billing/
    │   │   ├── accounting/
    │   │   ├── ai/
    │   │   ├── supplierportal/
    │   │   └── customerportal/
    │   └── resources/
    │       ├── application.yml
    │       ├── application-dev.yml
    │       ├── application-prod.yml
    │       └── db/migration/
    └── test/
```

## 4. Standard backend feature structure

```text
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
```

- Controllers handle HTTP concerns only.
- Services contain business logic and transaction boundaries.
- Repositories encapsulate database access.
- DTOs are separate from JPA entities.
- Use constructor injection.
- Avoid cross-module repository access; call public application services instead.
- Flyway is the schema-change source of truth.
- External providers are isolated in adapter packages (e.g. `payment/adapter/razorpay`, `payment/adapter/stripe`, `accounting/adapter/*`, `ai/adapter/*`) behind interfaces.

## 5. Database and deployment folders

```text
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
```

Flyway migrations should live in `backend/src/main/resources/db/migration/` as specified by the backend structure. Do not maintain a second competing migration history in `database/`.

## 6. Naming conventions

- React components: `PascalCase.tsx`.
- Hooks: `useSomething.ts`.
- Utilities: `camelCase.ts`.
- Java classes: `PascalCase`.
- Java packages: lowercase domain names.
- Flyway migrations: sequential `V<version>__<description>.sql`.
- Tests: mirror source feature/package and use descriptive behavior names.
- Payment/accounting/AI adapters: `ProviderNameAdapter` under the module's `adapter` package.

## 7. Structural rules

- Keep domain features isolated.
- Shared components must not import feature internals.
- Avoid giant `utils` or `common` packages containing business rules.
- Do not duplicate portal applications. One React app serves all portals via role-aware layouts and route guards.
- Supplier and customer portals are distinct portal folders with their own layout and route guards, but reuse shared components and design tokens.
- Keep environment files and secrets out of Git.
- Document new top-level modules and their ownership.
- Financial, portal, integration and AI features follow the same layering rules as core modules.
- Webhook controllers live inside their provider module (e.g. `payment/controller/PaymentWebhookController`) and are exempt from the standard envelope; they verify provider signatures and return provider-friendly status codes.
- New backend modules added under the approved scope: `payment`, `customer`, `loyalty`, `tax`, `currency`, `billing`, `accounting`, `ai`, `supplierportal`, `customerportal`.
- New frontend feature folders under the approved scope: `payments`, `customers`, `loyalty`, `tax`, `currency`, `subscriptions`, `integrations`, `ai-assistant`.
- New frontend portal folders under the approved scope: `supplier`, `customer`.

## 8. Environment and secrets

- `.env` files are never committed.
- Provider credentials (payment gateway, accounting, AI, GST) are stored in a secrets store (Vault, AWS Secrets Manager, or equivalent) and referenced from configuration by key name.
- Local development uses a `.env.example` with placeholder values and a documented setup step in `README.md`.
- CI injects secrets through the CI platform's secret store, not through repository files.

## 9. New modules summary

| Module | Backend package | Frontend feature | Portal |
| --- | --- | --- | --- |
| Online payments | `payment/` | `payments/` | Owner, Cashier |
| Customers | `customer/` | `customers/` | Owner, Manager |
| Loyalty | `loyalty/` | `loyalty/` | Owner, Cashier, Customer portal |
| Tax/GST | `tax/` | `tax/` | Owner |
| Currency | `currency/` | `currency/` | Owner, Super Admin |
| Billing | `billing/` + `subscription/` | `subscriptions/` | Owner, Super Admin |
| Accounting | `accounting/` | `integrations/` | Owner, Super Admin |
| AI assistant | `ai/` | `ai-assistant/` | All portals |
| Supplier portal | `supplierportal/` | `portals/supplier/` | Supplier |
| Customer portal | `customerportal/` | `portals/customer/` | Customer |
