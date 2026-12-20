# StockPilot — UI/UX Guidelines and Design System

## 1. Design intent

StockPilot is an operational business application for retail owners, managers, inventory staff, cashiers and suppliers. The interface must prioritize clarity, speed, data readability, low-error workflows and responsive use. Avoid decorative complexity on transaction screens.

## 2. Brand palette

| Token | Hex | Intended role |
| --- | --- | --- |
| espresso-950 | #2A0E00 | Deep structure, dark theme surfaces, primary text in light theme |
| brown-900 | #5A1F00 | Secondary dark surfaces, headings, borders |
| rust-700 | #A63A00 | Hover/active emphasis, selected navigation accents |
| orange-500 | #FF6A00 | Primary CTA, key interactive accent |
| peach-300 | #FFB36B | Secondary accent, focus/illustration highlights |
| cream-100 | #FFE2C2 | Dominant light canvas/surface |

## 3. 60–30–10 color distribution

The intended visual balance is:

- 60% dominant: #FFE2C2 — page canvas and broad light surfaces.
- 30% secondary: #2A0E00 — navigation, structural panels, strong typography and dark surfaces.
- 10% accent: #FF6A00 — primary actions, key selected states and limited emphasis.

This is a visual distribution guideline, not a requirement that every screen contain exact pixel percentages. Keep large data tables and forms readable; use white/neutral derived surfaces only if separately approved, and do not introduce unrelated brand hues.

Supporting colors #5A1F00, #A63A00, #FFB36B provide tonal hierarchy. Do not use all six colors at equal intensity.

## 4. Theme tokens

### Light theme

| Semantic token | Value | Usage |
| --- | --- | --- |
| --color-bg | #FFE2C2 | App background |
| --color-surface | #FFF1E3 | Cards, forms and panels (derived tint; validate contrast) |
| --color-surface-strong | #FFB36B | Secondary highlighted surface |
| --color-text | #2A0E00 | Main text |
| --color-text-muted | #5A1F00 | Secondary text |
| --color-border | #A63A00 | Dividers/borders, used sparingly |
| --color-primary | #FF6A00 | Primary action |
| --color-primary-hover | #A63A00 | Hover/pressed state |
| --color-on-primary | #2A0E00 | Text/icon on orange; verify contrast before use |

### Dark theme

| Semantic token | Value | Usage |
| --- | --- | --- |
| --color-bg | #2A0E00 | App background |
| --color-surface | #5A1F00 | Cards and panels |
| --color-surface-strong | #A63A00 | Raised/selected surfaces |
| --color-text | #FFE2C2 | Main text |
| --color-text-muted | #FFB36B | Secondary text |
| --color-border | #A63A00 | Borders/dividers |
| --color-primary | #FFB36B | Primary action accent in dark mode |
| --color-primary-hover | #FFE2C2 | Hover/pressed accent |
| --color-on-primary | #2A0E00 | Text/icon on light accent |

Accessibility note: Do not assume color combinations pass contrast merely because they are in the brand palette. Test actual foreground/background pairs against WCAG 2.2 AA (normally 4.5:1 for normal text, 3:1 for large text and meaningful UI graphics). In particular, orange/peach on cream may need dark text or a darker surface. Never encode status using color alone.

### Status colors

Add semantic status colors as derived tokens (not new brand hues):

- --color-success (paid, completed, active)
- --color-warning (pending, expiring, low stock)
- --color-danger (failed, expired, cancelled)
- --color-info (informational notices)

Each status token must also carry a text label and icon; color is supplementary.

## 5. Theme toggle behavior

- Provide a visible theme toggle in the global application shell/profile menu.
- Support light, dark and optionally system preference.
- First visit may follow OS preference; the user's explicit selection takes precedence.
- Persist the preference locally (e.g. local storage) as a UI preference only; it is not a security setting.
- Apply theme tokens at the root so every portal, modal, chart, table, tooltip and form updates consistently.
- Avoid flash of the wrong theme on load where practical.
- Ensure charts and status indicators remain legible in both themes.
- Test toggle keyboard operation and accessible name/state.
- Theme must not alter data, permissions or business behavior.

## 6. Typography

- Use a highly legible sans-serif family selected by the team.
- Establish a consistent type scale: page title, section heading, body, label, helper text and compact table text.
- Use tabular numerals for quantities, currency, invoice numbers and dashboard metrics.
- Avoid excessively small text in dense inventory tables.
- Use consistent weight and line height; do not communicate hierarchy by color alone.
- Currency values show currency code (e.g. INR 1,250.00).

## 7. Layout and spacing

- Use a consistent spacing scale based on 4px increments.
- Desktop: persistent sidebar + top bar + content area.
- Tablet: collapsible navigation and responsive table behavior.
- Mobile browser: compact navigation, stacked cards and carefully designed transaction flows.
- Use consistent content widths, page gutters and card radii.
- Keep POS product search/cart/payment actions prominent.
- Avoid horizontal overflow; for unavoidable dense tables, provide a clear responsive alternative.

### Portal-specific layouts

- Owner: full business operations with cross-branch views.
- Manager: branch-scoped operations with purchasing and reporting.
- Inventory Staff: receive, count, move and batch-focused screens.
- Cashier: POS-first layout with minimal navigation depth.
- Supplier: assigned purchase orders, delivery updates, invoice upload, profile.

Portal layouts share design tokens and components but use distinct navigation and route guards.

## 8. Shared components

Build reusable, accessible components for:

- Buttons (primary, secondary, destructive, ghost)
- Text fields, selects, date fields and numeric quantity inputs
- Money input
- Dialogs, drawers, popovers and confirmation prompts
- Data tables with pagination, sorting, filters and empty states
- Status badges with text labels
- Toasts/inline alerts
- Cards and KPI summaries
- Charts with accessible labels/legends
- Breadcrumbs, tabs and navigation
- Loading skeletons, error states and empty states
- Theme toggle
- Payment status indicator (pending, paid, failed, refunded)
- Customer selector (for sales association)

## 9. Domain-specific UX

### Inventory

- Show on-hand, reserved and available quantities distinctly.
- Show branch and unit context.
- Make stock movements traceable.
- Require confirmation/reason for high-impact adjustments.
- Show expiry date and batch context where applicable.
- Show inventory valuation and cost basis in the owner view, not in cashier views.

### Purchase receiving

- Clearly separate ordered, previously received and currently received quantities.
- Support partial receiving without confusing order status.
- Show the inventory impact before final posting.
- Prevent accidental duplicate submission.
- Show supplier portal acknowledgements and uploaded invoices inline.

### POS

- Optimize for rapid product lookup and cart editing.
- Make quantity, price, discount and total explicit.
- Clearly indicate insufficient stock.
- Show customer selector (optional) and customer-wise purchase history where a customer is attached.
- Show online gateway option alongside cash.
- Confirm payment status before displaying sale success; online gateway state transitions come from the server.
- Prevent duplicate checkout submissions.

### Payments and checkout

- Cash checkout: confirm immediately on server response.
- Online gateway checkout: show pending state until the server confirms via webhook.
- Never display "Paid" based on a client redirect; render server-confirmed status only.
- Show refund status and history for completed sales.

### Customers

- Show customer's order history and invoices.
- Customer records are created/updated via the business portal; there is no customer portal or customer login.
- Never show other customers' data.

### Supplier portal

- Show only the supplier's own assigned purchase orders.
- Show delivery update history and invoice upload status.
- Show contact/profile settings scoped to the supplier.
- Do not show any other supplier's data, business analytics or inventory costs.

### Analytics

- Display date range and branch scope.
- Define metric labels and units.
- Provide empty/loading/error states.
- Do not imply forecast certainty; label recommendations as estimates.

## 10. Interaction and accessibility

- All controls must work by keyboard.
- Focus indicators must be visible in both themes.
- Inputs require labels and clear validation messages.
- Destructive actions require clear confirmation.
- Use text plus icon for important actions where helpful.
- Respect reduced-motion preferences.
- Do not rely on hover-only information.
- Provide accessible names for icon-only buttons.
- Payment and customer-selection widgets must be keyboard-navigable end-to-end.
- Portal navigation must announce the current portal context to screen readers.
- Status indicators use text plus icon plus color.

## 11. Responsive acceptance checklist

- No clipped page titles or actions at narrow widths.
- Navigation remains usable on touch screens.
- Forms stack logically.
- Tables have responsive strategy.
- POS remains usable without precision mouse interactions.
- Dialogs fit viewport and scroll internally when necessary.
- Light/dark theme is consistent on every breakpoint.
- Supplier portal remains usable on mobile browsers.
- Payment flows do not require hover.

## 12. Content and copy guidelines

- Use plain language; avoid jargon where a plain word exists.
- Error messages state what happened and what the user can do.
- Confirmation dialogs name the exact action and its impact.
- Numbers are formatted with locale-aware separators and currency codes.
- Dates show timezone context where the action is time-sensitive.
- Do not use marketing language in operational screens.

## 13. Design tokens ownership

- Brand palette and semantic tokens are owned by the design system team.
- New tokens require a documented need and a contrast check.
- Provider-specific UI elements (payment status) reuse existing tokens rather than introducing new colors.
- Portal layouts may compose existing tokens but not fork them.
