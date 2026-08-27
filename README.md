# SubFlow — Full-Stack SaaS Subscription Management Platform

SubFlow is an enterprise-grade subscription management and recurring billing platform built for SaaS businesses. It provides high-precision proration calculations, customer lifecycle orchestration, metered usage tracking, automated dunning, promotional campaigns, role-based access control (RBAC), and simulated payment gateway webhooks.

---

## 🌟 Key Features

### 1. Subscription Lifecycle & Proration Engine
* **Plan Upgrades & Downgrades**: Real-time second-by-second mathematical proration calculating unused time credits and next-cycle billing dates.
* **Cadence Switches**: Seamless transition between Monthly and Annual billing with automatic 20% discount calculations.
* **Trial Period Management**: Configurable 14-day zero-risk trial windows with automatic transition alerts.
* **Retention & Cancellation Flow**: Multi-step cancellation survey, 20% retention promo offers, 60-day pause functionality, or immediate/period-end cancellation.
* **Seat-based Scaling**: Real-time license seat modifications with dynamic subtotal recalculations.

### 2. Pricing Tiers & Plan Matrix
* **Configurable Tiers**: Starter ($29/mo), Pro ($99/mo), and Enterprise ($299/mo) with full quota controls (API requests, team seats, storage GB, SLAs).
* **Capability Matrix**: Side-by-side comparison of features, rate limits, audit logs, and compliance capabilities.
* **Custom Plan Creation**: Admin tier editor to add new pricing models on the fly.

### 3. Customer 360 & Billing Portal
* **Customer Dashboard**: Self-serve subscriber portal with real-time metered usage gauges (API requests, storage, seats).
* **Usage Simulator**: Interactive buttons to simulate live traffic spikes (+5k API calls, +25k spikes) and observe quota consumption.
* **Payment Instruments**: Multiple saved credit cards with default card toggles.
* **Account Credit Wallet**: Store credits automatically deducted from future renewals and upgrades.

### 4. Invoicing, Receipts & Dunning
* **Printable Invoices**: Itemized PDF receipts with tax ID, VAT calculations (8.5%), line items, discounts, and payment status badges.
* **Past Due Collection**: One-click settlement for open/past-due invoices.
* **Refund Engine**: Full refund processing with automated invoice status updates and audit trails.

### 5. Promo Codes & Coupons
* **Flexible Discounts**: Percentage-based (`SAVE20` = 20% off) or fixed amount discounts (`WELCOME50` = $50 off, `STARTUP100` = $100 off).
* **Durations**: Support for `once`, `repeating` (12 months), and `forever` campaigns.
* **Redemption Tracking**: Usage limits and expiration dates.

### 6. Revenue Analytics & Operations
* **Executive Metrics**: Real-time Monthly Recurring Revenue (MRR), Annual Recurring Revenue (ARR), ARPU, LTV, and churn rates.
* **Visual Telemetry**: Interactive area charts for trailing revenue trends and plan distribution charts.

### 7. Webhook Station & Developer Bus
* **Signed Webhooks**: Cryptographically signed payloads (`X-SubFlow-Signature` via HMAC-SHA256).
* **Event Dispatcher**: Simulate and broadcast events like `invoice.payment_succeeded`, `customer.subscription.updated`, and `customer.subscription.deleted`.
* **Payload Inspector**: Full JSON payload and response code inspection.

### 8. Role-Based Access Control (RBAC)
* **Persona Switcher**: Seamlessly switch between:
  * **Admin (`usr_admin`)**: Full platform control, pricing configuration, refund management.
  * **Manager (`usr_mgr`)**: Subscription management, customer credits, and analytics.
  * **Customer (`usr_cust_1`, `usr_cust_2`)**: Subscriber portal, usage monitoring, payment card management.
* **Dark Mode**: System and manual dark/light theme switching.

### 9. Automated Test Suite
* Built-in 7-suite test runner executing deterministic unit and integration assertions directly inside the platform:
  1. Plan Proration Engine & Mid-cycle Math
  2. Dynamic Promo Code & Coupon Rules
  3. Subscription Lifecycle & Pause/Resume State Machine
  4. Dunning, Retry Schedules & Past-due Invoicing
  5. Webhook HMAC-SHA256 Payload Signature Verification
  6. RBAC Role-based Permissions & Access Control
  7. Real-time Metered Usage Limits & Quota Enforcement

---

## 🏗️ Architecture & Technology Stack

```
├── client (SPA)              ├── server (Node / Express)
│   ├── React 18              │   ├── Express.js REST API
│   ├── Tailwind CSS          │   ├── In-Memory & JSON StorageEngine
│   ├── Lucide Icons          │   ├── PaymentGatewayService (Proration Math)
│   ├── Recharts Visualization│   ├── Webhook HMAC-SHA256 Signing
│   └── AppContext (State)    │   └── AutomatedTestSuite Runner
```

### Payment Gateway Architecture
The platform utilizes an adapter pattern (`server/payment-gateway.ts`) ready for drop-in replacement with Stripe, Adyen, Braintree, or Paddle:
* All card tokens and operations use simulated test credentials (`sk_test_simulated_...`).
* No live secrets are ever exposed in client code.
* Proration math handles leap years, cycle duration math, and negative balance carryover.

---

## 🚀 Setup & Running Locally

### Prerequisites
* Node.js 18+
* npm or yarn

### Installation
```bash
# Install dependencies
npm install

# Start development server (Express backend + Vite frontend on Port 3000)
npm run dev
```

The application runs on `http://localhost:3000`.

---

## 📡 REST API Reference

| Method | Endpoint | Description |
|---|---|---|
| `GET` | `/api/health` | Healthcheck endpoint |
| `GET` | `/api/plans` | Retrieve all active subscription plans |
| `POST` | `/api/plans` | Create a new pricing tier (Admin) |
| `GET` | `/api/subscriptions` | Retrieve all subscriptions |
| `POST` | `/api/subscriptions/quote-proration` | Calculate mid-cycle plan upgrade quote |
| `POST` | `/api/subscriptions/:id/change-plan` | Upgrade/downgrade subscription |
| `POST` | `/api/subscriptions/:id/pause` | Pause subscription billing |
| `POST` | `/api/subscriptions/:id/resume` | Resume subscription billing |
| `POST` | `/api/subscriptions/:id/cancel` | Cancel subscription |
| `GET` | `/api/invoices` | List invoices and billing records |
| `POST` | `/api/invoices/:id/pay` | Settle an open invoice |
| `POST` | `/api/invoices/:id/refund` | Refund a paid invoice |
| `GET` | `/api/coupons/validate/:code` | Validate promo code rules |
| `POST` | `/api/usage/:customerId` | Record metered API consumption |
| `POST` | `/api/webhooks/simulate` | Simulate webhook event dispatch |
| `POST` | `/api/tests/run` | Execute automated test suites |
| `GET` | `/api/analytics` | Retrieve revenue metrics, MRR, churn |

---

## 🛡️ Security & Privacy
* **Zero Real Secrets Exposed**: All simulated gateway credentials are explicitly namespaced for testing.
* **Audit Logging**: Every sensitive billing event (cancellations, refunds, coupon creation) is recorded in immutable audit logs.
* **RBAC Enforcement**: Endpoints strictly validate actor role before performing mutating billing operations.

---

## 📄 License
Apache-2.0 License.
