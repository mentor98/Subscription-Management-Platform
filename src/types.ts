export type UserRole = 'admin' | 'manager' | 'customer';

export interface User {
  id: string;
  name: string;
  email: string;
  company: string;
  role: UserRole;
  avatar?: string;
  createdAt: string;
}

export interface PaymentMethod {
  id: string;
  brand: 'visa' | 'mastercard' | 'amex' | 'discover';
  last4: string;
  expMonth: number;
  expYear: number;
  isDefault: boolean;
  cardholderName: string;
}

export interface Customer {
  id: string;
  name: string;
  email: string;
  company: string;
  role: UserRole;
  phone?: string;
  address?: {
    line1: string;
    city: string;
    state: string;
    postalCode: string;
    country: string;
  };
  taxId?: string;
  currency: string;
  paymentMethods: PaymentMethod[];
  balanceCredit: number; // account credits in cents
  createdAt: string;
}

export interface PlanFeature {
  id: string;
  name: string;
  included: boolean;
  limitText?: string;
  tooltip?: string;
}

export interface PlanLimits {
  apiRequestsMonthly: number; // e.g. 50000
  seatsIncluded: number; // e.g. 5
  storageGB: number; // e.g. 50
  customDomains: number; // e.g. 3
  prioritySupport: boolean;
  slaPercent: number;
}

export interface Plan {
  id: string;
  name: string;
  slug: string;
  tagline: string;
  description: string;
  priceMonthly: number; // in USD cents (e.g. 2900 = $29.00)
  priceYearly: number;  // in USD cents (e.g. 29000 = $290.00)
  currency: string;
  trialPeriodDays: number; // e.g. 14
  badge?: string; // 'Starter' | 'Popular' | 'Enterprise'
  color: string;
  active: boolean;
  limits: PlanLimits;
  features: PlanFeature[];
}

export type SubscriptionStatus =
  | 'active'
  | 'trialing'
  | 'past_due'
  | 'canceled'
  | 'paused'
  | 'incomplete';

export type BillingInterval = 'monthly' | 'yearly';

export interface Subscription {
  id: string;
  customerId: string;
  customerName: string;
  customerEmail: string;
  planId: string;
  planName: string;
  status: SubscriptionStatus;
  billingInterval: BillingInterval;
  quantity: number; // seats
  unitPrice: number; // in cents
  totalAmount: number; // in cents
  currency: string;
  currentPeriodStart: string;
  currentPeriodEnd: string;
  trialStart?: string;
  trialEnd?: string;
  cancelAtPeriodEnd: boolean;
  canceledAt?: string;
  pausedAt?: string;
  pauseResumeDate?: string;
  appliedCouponId?: string;
  discountAmount: number; // in cents
  autoRenew: boolean;
  paymentStatus: 'succeeded' | 'failed' | 'processing';
  createdAt: string;
  updatedAt: string;
}

export type InvoiceStatus = 'paid' | 'open' | 'void' | 'uncollectible' | 'refunded';

export interface InvoiceLineItem {
  id: string;
  description: string;
  quantity: number;
  unitAmount: number; // in cents
  totalAmount: number; // in cents
}

export interface Invoice {
  id: string;
  invoiceNumber: string;
  customerId: string;
  customerName: string;
  customerEmail: string;
  subscriptionId?: string;
  status: InvoiceStatus;
  currency: string;
  subtotal: number;
  taxPercent: number;
  taxAmount: number;
  discountAmount: number;
  totalAmount: number;
  amountPaid: number;
  amountDue: number;
  dueDate: string;
  paidAt?: string;
  periodStart: string;
  periodEnd: string;
  lineItems: InvoiceLineItem[];
  pdfSimulatedUrl?: string;
  createdAt: string;
}

export interface UsageMetric {
  id: string;
  customerId: string;
  metricKey: 'api_calls' | 'seats' | 'storage_gb' | 'emails_sent';
  metricName: string;
  unit: string;
  currentUsage: number;
  limit: number;
  periodStart: string;
  periodEnd: string;
  overageUnitRate: number; // cents per unit over limit
  history: Array<{ date: string; value: number }>;
}

export interface Coupon {
  id: string;
  code: string;
  name: string;
  discountType: 'percent' | 'amount';
  discountValue: number; // percent (e.g. 20 for 20%) or cents (e.g. 1500 for $15)
  currency: string;
  duration: 'once' | 'repeating' | 'forever';
  durationInMonths?: number;
  maxRedemptions: number;
  timesRedeemed: number;
  validUntil: string;
  active: boolean;
  createdAt: string;
}

export interface WebhookEvent {
  id: string;
  type: string;
  data: Record<string, any>;
  signature: string;
  created: string;
  deliveryStatus: 'delivered' | 'failed' | 'pending';
  attempts: number;
  responseCode?: number;
  responseBody?: string;
  endpointUrl: string;
}

export interface Notification {
  id: string;
  userId?: string;
  customerId?: string;
  title: string;
  message: string;
  type: 'info' | 'success' | 'warning' | 'error';
  read: boolean;
  category: 'billing' | 'subscription' | 'system' | 'security';
  createdAt: string;
  actionUrl?: string;
}

export interface AuditLog {
  id: string;
  actorId: string;
  actorName: string;
  actorRole: UserRole;
  action: string;
  targetType: 'subscription' | 'customer' | 'plan' | 'invoice' | 'coupon' | 'webhook' | 'system';
  targetId: string;
  details: string;
  timestamp: string;
  ipAddress: string;
}

export interface AnalyticsSummary {
  mrr: number; // Monthly Recurring Revenue in cents
  arr: number; // Annual Recurring Revenue in cents
  activeSubscribers: number;
  churnRatePercent: number;
  arpu: number; // Average Revenue Per User in cents
  ltv: number;  // Lifetime Value in cents
  totalRevenueAllTime: number; // in cents
  trialingCount: number;
  pastDueCount: number;
  mrrGrowthPct: number;
  monthlyRevenueHistory: Array<{ month: string; mrr: number; netNew: number; churn: number }>;
  planDistribution: Array<{ name: string; count: number; mrr: number; color: string }>;
  recentEvents: Array<{ id: string; type: string; title: string; time: string; amount?: number }>;
}

export interface TestResultItem {
  id: string;
  name: string;
  category: 'Billing & Proration' | 'Subscriptions' | 'Coupons' | 'Invoices & Taxes' | 'Webhooks' | 'Security & RBAC';
  status: 'passed' | 'failed' | 'running';
  durationMs: number;
  message: string;
  details?: string;
}

export interface TestReport {
  total: number;
  passed: number;
  failed: number;
  results: TestResultItem[];
}
