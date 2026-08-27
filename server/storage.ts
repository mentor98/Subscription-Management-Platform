import fs from 'fs';
import path from 'path';
import {
  Customer,
  Plan,
  Subscription,
  Invoice,
  UsageMetric,
  Coupon,
  WebhookEvent,
  Notification,
  AuditLog,
  User,
  AnalyticsSummary
} from './types';

const DATA_FILE_PATH = path.join(process.cwd(), 'data', 'db.json');

interface DatabaseSchema {
  users: User[];
  customers: Customer[];
  plans: Plan[];
  subscriptions: Subscription[];
  invoices: Invoice[];
  usageMetrics: UsageMetric[];
  coupons: Coupon[];
  webhooks: WebhookEvent[];
  notifications: Notification[];
  auditLogs: AuditLog[];
}

const DEFAULT_PLANS: Plan[] = [
  {
    id: 'plan_starter',
    name: 'Starter',
    slug: 'starter',
    tagline: 'Ideal for early-stage startups and small projects',
    description: 'Essential tools to build and scale your SaaS operations with ease.',
    priceMonthly: 2900, // $29
    priceYearly: 29000, // $290 ($24.16/mo, 2 months free)
    currency: 'usd',
    trialPeriodDays: 14,
    badge: 'Starter',
    color: '#0284c7', // Sky-600
    active: true,
    limits: {
      apiRequestsMonthly: 50000,
      seatsIncluded: 3,
      storageGB: 20,
      customDomains: 1,
      prioritySupport: false,
      slaPercent: 99.5
    },
    features: [
      { id: 'f1', name: 'Up to 3 team members', included: true },
      { id: 'f2', name: '50,000 monthly API calls', included: true },
      { id: 'f3', name: '20 GB high-speed cloud storage', included: true },
      { id: 'f4', name: '1 custom vanity domain', included: true },
      { id: 'f5', name: 'Standard community & email support', included: true },
      { id: 'f6', name: 'Advanced analytics & custom cohorts', included: false },
      { id: 'f7', name: 'Dedicated Account Manager & 99.99% SLA', included: false }
    ]
  },
  {
    id: 'plan_pro',
    name: 'Scale & Growth',
    slug: 'pro',
    tagline: 'The complete engine for fast-growing businesses',
    description: 'Advanced metered infrastructure, webhooks, multi-seat teams, and priority support.',
    priceMonthly: 8900, // $89
    priceYearly: 89000, // $890 ($74.16/mo)
    currency: 'usd',
    trialPeriodDays: 14,
    badge: 'Most Popular',
    color: '#4f46e5', // Indigo-600
    active: true,
    limits: {
      apiRequestsMonthly: 500000,
      seatsIncluded: 15,
      storageGB: 250,
      customDomains: 5,
      prioritySupport: true,
      slaPercent: 99.9
    },
    features: [
      { id: 'f1', name: 'Up to 15 team seats included', included: true },
      { id: 'f2', name: '500,000 monthly API calls', included: true },
      { id: 'f3', name: '250 GB enterprise cloud storage', included: true },
      { id: 'f4', name: '5 custom domains with auto-SSL', included: true },
      { id: 'f5', name: 'Priority 24/7 technical support (<2h response)', included: true },
      { id: 'f6', name: 'Real-time metered billing & webhook retries', included: true },
      { id: 'f7', name: 'Dedicated Account Manager & 99.99% SLA', included: false }
    ]
  },
  {
    id: 'plan_enterprise',
    name: 'Enterprise Cloud',
    slug: 'enterprise',
    tagline: 'Maximum security, custom quotas, and dedicated SLA',
    description: 'Designed for global enterprises requiring custom security compliance and high throughput.',
    priceMonthly: 29900, // $299
    priceYearly: 299000, // $2,990 ($249.16/mo)
    currency: 'usd',
    trialPeriodDays: 30,
    badge: 'Enterprise',
    color: '#0f172a', // Slate-900
    active: true,
    limits: {
      apiRequestsMonthly: 5000000,
      seatsIncluded: 50,
      storageGB: 2000,
      customDomains: 25,
      prioritySupport: true,
      slaPercent: 99.99
    },
    features: [
      { id: 'f1', name: '50+ team members with SAML / SSO / SCIM', included: true },
      { id: 'f2', name: '5,000,000+ monthly API requests', included: true },
      { id: 'f3', name: '2 TB encrypted storage + automated backups', included: true },
      { id: 'f4', name: 'Unlimited custom domains & multi-region CDN', included: true },
      { id: 'f5', name: 'Dedicated solutions architect & 15-min SLA', included: true },
      { id: 'f6', name: 'Custom data retention & SOC-2 compliance vault', included: true },
      { id: 'f7', name: 'Custom contract & invoicing / wire support', included: true }
    ]
  }
];

const DEFAULT_USERS: User[] = [
  {
    id: 'usr_admin',
    name: 'Sarah Chen (Platform Admin)',
    email: 'admin@subflow.io',
    company: 'SubFlow SaaS Operations',
    role: 'admin',
    avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=120&auto=format&fit=crop&q=80',
    createdAt: '2025-01-10T08:00:00.000Z'
  },
  {
    id: 'usr_manager',
    name: 'David Miller (Finance Lead)',
    email: 'billing@subflow.io',
    company: 'SubFlow Finance Group',
    role: 'manager',
    avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=120&auto=format&fit=crop&q=80',
    createdAt: '2025-02-15T09:30:00.000Z'
  },
  {
    id: 'usr_acme',
    name: 'Alex Rivera (Customer / Acme Corp)',
    email: 'alex@acmecloud.io',
    company: 'Acme Cloud Inc.',
    role: 'customer',
    avatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=120&auto=format&fit=crop&q=80',
    createdAt: '2025-03-01T12:00:00.000Z'
  }
];

const DEFAULT_CUSTOMERS: Customer[] = [
  {
    id: 'cust_acme',
    name: 'Alex Rivera',
    email: 'alex@acmecloud.io',
    company: 'Acme Cloud Inc.',
    role: 'customer',
    phone: '+1 (555) 234-5678',
    address: {
      line1: '100 Innovation Way, Suite 400',
      city: 'San Francisco',
      state: 'CA',
      postalCode: '94105',
      country: 'United States'
    },
    taxId: 'US-EIN-94-3482910',
    currency: 'usd',
    balanceCredit: 5000, // $50 credit
    paymentMethods: [
      {
        id: 'pm_acme_1',
        brand: 'visa',
        last4: '4242',
        expMonth: 11,
        expYear: 2028,
        isDefault: true,
        cardholderName: 'Alex Rivera'
      },
      {
        id: 'pm_acme_2',
        brand: 'mastercard',
        last4: '8892',
        expMonth: 8,
        expYear: 2027,
        isDefault: false,
        cardholderName: 'Acme Finance'
      }
    ],
    createdAt: '2025-03-01T12:00:00.000Z'
  },
  {
    id: 'cust_synthetix',
    name: 'Elena Rostova',
    email: 'elena@synthetix.ai',
    company: 'Synthetix AI Lab',
    role: 'customer',
    phone: '+1 (555) 890-1234',
    address: {
      line1: '742 Evergreen Blvd',
      city: 'Austin',
      state: 'TX',
      postalCode: '78701',
      country: 'United States'
    },
    taxId: 'US-EIN-74-8839201',
    currency: 'usd',
    balanceCredit: 0,
    paymentMethods: [
      {
        id: 'pm_synth_1',
        brand: 'amex',
        last4: '1005',
        expMonth: 5,
        expYear: 2029,
        isDefault: true,
        cardholderName: 'Elena Rostova'
      }
    ],
    createdAt: '2025-03-12T14:30:00.000Z'
  },
  {
    id: 'cust_lumina',
    name: 'Marcus Vance',
    email: 'marcus@luminahealth.co',
    company: 'Lumina Health Technologies',
    role: 'customer',
    address: {
      line1: '25 BioTech Plaza',
      city: 'Boston',
      state: 'MA',
      postalCode: '02110',
      country: 'United States'
    },
    taxId: 'US-EIN-04-1928374',
    currency: 'usd',
    balanceCredit: 12000,
    paymentMethods: [
      {
        id: 'pm_lumina_1',
        brand: 'visa',
        last4: '9102',
        expMonth: 3,
        expYear: 2027,
        isDefault: true,
        cardholderName: 'Marcus Vance'
      }
    ],
    createdAt: '2025-02-20T10:15:00.000Z'
  },
  {
    id: 'cust_nexus',
    name: 'Chloe Dubois',
    email: 'billing@nexuslogistics.eu',
    company: 'Nexus Global Freight',
    role: 'customer',
    address: {
      line1: '14 Rue de la Paix',
      city: 'Paris',
      state: 'Île-de-France',
      postalCode: '75002',
      country: 'France'
    },
    taxId: 'FR-TVA-8829103948',
    currency: 'usd',
    balanceCredit: 0,
    paymentMethods: [
      {
        id: 'pm_nexus_1',
        brand: 'mastercard',
        last4: '3318',
        expMonth: 12,
        expYear: 2026,
        isDefault: true,
        cardholderName: 'Chloe Dubois'
      }
    ],
    createdAt: '2025-01-25T16:45:00.000Z'
  },
  {
    id: 'cust_horizon',
    name: 'Liam Gallagher',
    email: 'liam@horizonmedia.net',
    company: 'Horizon Interactive',
    role: 'customer',
    address: {
      line1: '400 Oxford Street',
      city: 'London',
      state: 'Greater London',
      postalCode: 'W1C 1JN',
      country: 'United Kingdom'
    },
    taxId: 'GB-VAT-993829100',
    currency: 'usd',
    balanceCredit: 0,
    paymentMethods: [
      {
        id: 'pm_horizon_1',
        brand: 'visa',
        last4: '7721',
        expMonth: 7,
        expYear: 2028,
        isDefault: true,
        cardholderName: 'Liam Gallagher'
      }
    ],
    createdAt: '2025-04-02T11:20:00.000Z'
  },
  {
    id: 'cust_novus',
    name: 'Kenji Sato',
    email: 'kenji@novusrobotics.io',
    company: 'Novus Robotics Tokyo',
    role: 'customer',
    currency: 'usd',
    balanceCredit: 0,
    paymentMethods: [
      {
        id: 'pm_novus_1',
        brand: 'visa',
        last4: '0098',
        expMonth: 9,
        expYear: 2027,
        isDefault: true,
        cardholderName: 'Kenji Sato'
      }
    ],
    createdAt: '2025-04-10T09:00:00.000Z'
  }
];

const DEFAULT_SUBSCRIPTIONS: Subscription[] = [
  {
    id: 'sub_acme_live',
    customerId: 'cust_acme',
    customerName: 'Alex Rivera',
    customerEmail: 'alex@acmecloud.io',
    planId: 'plan_pro',
    planName: 'Scale & Growth',
    status: 'active',
    billingInterval: 'monthly',
    quantity: 1,
    unitPrice: 8900,
    totalAmount: 8900,
    currency: 'usd',
    currentPeriodStart: '2026-08-01T00:00:00.000Z',
    currentPeriodEnd: '2026-09-01T00:00:00.000Z',
    cancelAtPeriodEnd: false,
    discountAmount: 0,
    autoRenew: true,
    paymentStatus: 'succeeded',
    createdAt: '2025-03-01T12:00:00.000Z',
    updatedAt: '2026-08-01T00:00:00.000Z'
  },
  {
    id: 'sub_synthetix_live',
    customerId: 'cust_synthetix',
    customerName: 'Elena Rostova',
    customerEmail: 'elena@synthetix.ai',
    planId: 'plan_enterprise',
    planName: 'Enterprise Cloud',
    status: 'active',
    billingInterval: 'yearly',
    quantity: 1,
    unitPrice: 299000,
    totalAmount: 239200, // with applied coupon 20%
    currency: 'usd',
    currentPeriodStart: '2026-03-12T00:00:00.000Z',
    currentPeriodEnd: '2027-03-12T00:00:00.000Z',
    appliedCouponId: 'coupon_save20',
    cancelAtPeriodEnd: false,
    discountAmount: 59800,
    autoRenew: true,
    paymentStatus: 'succeeded',
    createdAt: '2025-03-12T14:30:00.000Z',
    updatedAt: '2026-03-12T00:00:00.000Z'
  },
  {
    id: 'sub_lumina_live',
    customerId: 'cust_lumina',
    customerName: 'Marcus Vance',
    customerEmail: 'marcus@luminahealth.co',
    planId: 'plan_enterprise',
    planName: 'Enterprise Cloud',
    status: 'active',
    billingInterval: 'monthly',
    quantity: 3, // 3 teams
    unitPrice: 29900,
    totalAmount: 89700,
    currency: 'usd',
    currentPeriodStart: '2026-08-20T00:00:00.000Z',
    currentPeriodEnd: '2026-09-20T00:00:00.000Z',
    cancelAtPeriodEnd: false,
    discountAmount: 0,
    autoRenew: true,
    paymentStatus: 'succeeded',
    createdAt: '2025-02-20T10:15:00.000Z',
    updatedAt: '2026-08-20T00:00:00.000Z'
  },
  {
    id: 'sub_nexus_live',
    customerId: 'cust_nexus',
    customerName: 'Chloe Dubois',
    customerEmail: 'billing@nexuslogistics.eu',
    planId: 'plan_pro',
    planName: 'Scale & Growth',
    status: 'past_due',
    billingInterval: 'monthly',
    quantity: 1,
    unitPrice: 8900,
    totalAmount: 8900,
    currency: 'usd',
    currentPeriodStart: '2026-08-25T00:00:00.000Z',
    currentPeriodEnd: '2026-09-25T00:00:00.000Z',
    cancelAtPeriodEnd: false,
    discountAmount: 0,
    autoRenew: true,
    paymentStatus: 'failed',
    createdAt: '2025-01-25T16:45:00.000Z',
    updatedAt: '2026-08-25T00:00:00.000Z'
  },
  {
    id: 'sub_horizon_live',
    customerId: 'cust_horizon',
    customerName: 'Liam Gallagher',
    customerEmail: 'liam@horizonmedia.net',
    planId: 'plan_starter',
    planName: 'Starter',
    status: 'trialing',
    billingInterval: 'monthly',
    quantity: 1,
    unitPrice: 2900,
    totalAmount: 0,
    currency: 'usd',
    trialStart: '2026-08-20T00:00:00.000Z',
    trialEnd: '2026-09-03T00:00:00.000Z',
    currentPeriodStart: '2026-08-20T00:00:00.000Z',
    currentPeriodEnd: '2026-09-20T00:00:00.000Z',
    cancelAtPeriodEnd: false,
    discountAmount: 0,
    autoRenew: true,
    paymentStatus: 'succeeded',
    createdAt: '2026-08-20T11:20:00.000Z',
    updatedAt: '2026-08-20T11:20:00.000Z'
  },
  {
    id: 'sub_novus_live',
    customerId: 'cust_novus',
    customerName: 'Kenji Sato',
    customerEmail: 'kenji@novusrobotics.io',
    planId: 'plan_pro',
    planName: 'Scale & Growth',
    status: 'paused',
    billingInterval: 'monthly',
    quantity: 1,
    unitPrice: 8900,
    totalAmount: 8900,
    currency: 'usd',
    currentPeriodStart: '2026-08-10T00:00:00.000Z',
    currentPeriodEnd: '2026-09-10T00:00:00.000Z',
    pausedAt: '2026-08-15T00:00:00.000Z',
    pauseResumeDate: '2026-10-15T00:00:00.000Z',
    cancelAtPeriodEnd: false,
    discountAmount: 0,
    autoRenew: true,
    paymentStatus: 'succeeded',
    createdAt: '2025-04-10T09:00:00.000Z',
    updatedAt: '2026-08-15T00:00:00.000Z'
  }
];

const DEFAULT_COUPONS: Coupon[] = [
  {
    id: 'coupon_save20',
    code: 'SAVE20',
    name: 'Annual Scale Special (20% Off)',
    discountType: 'percent',
    discountValue: 20,
    currency: 'usd',
    duration: 'repeating',
    durationInMonths: 12,
    maxRedemptions: 100,
    timesRedeemed: 24,
    validUntil: '2027-12-31T23:59:59.000Z',
    active: true,
    createdAt: '2025-01-01T00:00:00.000Z'
  },
  {
    id: 'coupon_welcome50',
    code: 'WELCOME50',
    name: 'First Month $50 Credit',
    discountType: 'amount',
    discountValue: 5000, // $50.00
    currency: 'usd',
    duration: 'once',
    maxRedemptions: 500,
    timesRedeemed: 182,
    validUntil: '2027-06-30T23:59:59.000Z',
    active: true,
    createdAt: '2025-01-01T00:00:00.000Z'
  },
  {
    id: 'coupon_startup100',
    code: 'STARTUP100',
    name: 'Y Combinator & Incubator Grant (100% Off 3 Mo)',
    discountType: 'percent',
    discountValue: 100,
    currency: 'usd',
    duration: 'repeating',
    durationInMonths: 3,
    maxRedemptions: 50,
    timesRedeemed: 11,
    validUntil: '2027-12-31T23:59:59.000Z',
    active: true,
    createdAt: '2025-02-01T00:00:00.000Z'
  }
];

const DEFAULT_INVOICES: Invoice[] = [
  {
    id: 'inv_2026_08_001',
    invoiceNumber: 'INV-2026-0801',
    customerId: 'cust_acme',
    customerName: 'Alex Rivera',
    customerEmail: 'alex@acmecloud.io',
    subscriptionId: 'sub_acme_live',
    status: 'paid',
    currency: 'usd',
    subtotal: 8900,
    taxPercent: 8.5,
    taxAmount: 757,
    discountAmount: 0,
    totalAmount: 9657,
    amountPaid: 9657,
    amountDue: 0,
    dueDate: '2026-08-01T00:00:00.000Z',
    paidAt: '2026-08-01T00:00:15.000Z',
    periodStart: '2026-08-01T00:00:00.000Z',
    periodEnd: '2026-09-01T00:00:00.000Z',
    lineItems: [
      {
        id: 'li_1',
        description: 'Scale & Growth Plan (Monthly)',
        quantity: 1,
        unitAmount: 8900,
        totalAmount: 8900
      }
    ],
    createdAt: '2026-08-01T00:00:00.000Z'
  },
  {
    id: 'inv_2026_07_001',
    invoiceNumber: 'INV-2026-0701',
    customerId: 'cust_acme',
    customerName: 'Alex Rivera',
    customerEmail: 'alex@acmecloud.io',
    subscriptionId: 'sub_acme_live',
    status: 'paid',
    currency: 'usd',
    subtotal: 8900,
    taxPercent: 8.5,
    taxAmount: 757,
    discountAmount: 0,
    totalAmount: 9657,
    amountPaid: 9657,
    amountDue: 0,
    dueDate: '2026-07-01T00:00:00.000Z',
    paidAt: '2026-07-01T00:00:20.000Z',
    periodStart: '2026-07-01T00:00:00.000Z',
    periodEnd: '2026-08-01T00:00:00.000Z',
    lineItems: [
      {
        id: 'li_2',
        description: 'Scale & Growth Plan (Monthly)',
        quantity: 1,
        unitAmount: 8900,
        totalAmount: 8900
      }
    ],
    createdAt: '2026-07-01T00:00:00.000Z'
  },
  {
    id: 'inv_2026_08_002',
    invoiceNumber: 'INV-2026-0802',
    customerId: 'cust_lumina',
    customerName: 'Marcus Vance',
    customerEmail: 'marcus@luminahealth.co',
    subscriptionId: 'sub_lumina_live',
    status: 'paid',
    currency: 'usd',
    subtotal: 89700,
    taxPercent: 6.25,
    taxAmount: 5606,
    discountAmount: 0,
    totalAmount: 95306,
    amountPaid: 95306,
    amountDue: 0,
    dueDate: '2026-08-20T00:00:00.000Z',
    paidAt: '2026-08-20T00:00:10.000Z',
    periodStart: '2026-08-20T00:00:00.000Z',
    periodEnd: '2026-09-20T00:00:00.000Z',
    lineItems: [
      {
        id: 'li_3',
        description: 'Enterprise Cloud Plan (3 Units / Divisions)',
        quantity: 3,
        unitAmount: 29900,
        totalAmount: 89700
      }
    ],
    createdAt: '2026-08-20T00:00:00.000Z'
  },
  {
    id: 'inv_2026_08_003',
    invoiceNumber: 'INV-2026-0803',
    customerId: 'cust_nexus',
    customerName: 'Chloe Dubois',
    customerEmail: 'billing@nexuslogistics.eu',
    subscriptionId: 'sub_nexus_live',
    status: 'open',
    currency: 'usd',
    subtotal: 8900,
    taxPercent: 20.0,
    taxAmount: 1780,
    discountAmount: 0,
    totalAmount: 10680,
    amountPaid: 0,
    amountDue: 10680,
    dueDate: '2026-08-25T00:00:00.000Z',
    periodStart: '2026-08-25T00:00:00.000Z',
    periodEnd: '2026-09-25T00:00:00.000Z',
    lineItems: [
      {
        id: 'li_4',
        description: 'Scale & Growth Plan (Monthly Renewal)',
        quantity: 1,
        unitAmount: 8900,
        totalAmount: 8900
      }
    ],
    createdAt: '2026-08-25T00:00:00.000Z'
  }
];

const DEFAULT_USAGE: UsageMetric[] = [
  {
    id: 'usg_acme_api',
    customerId: 'cust_acme',
    metricKey: 'api_calls',
    metricName: 'API Requests',
    unit: 'requests',
    currentUsage: 342190,
    limit: 500000,
    periodStart: '2026-08-01T00:00:00.000Z',
    periodEnd: '2026-09-01T00:00:00.000Z',
    overageUnitRate: 1, // $0.01 per 100 requests
    history: [
      { date: '2026-08-01', value: 12400 },
      { date: '2026-08-05', value: 48900 },
      { date: '2026-08-10', value: 110200 },
      { date: '2026-08-15', value: 189400 },
      { date: '2026-08-20', value: 265000 },
      { date: '2026-08-25', value: 320500 },
      { date: '2026-08-27', value: 342190 }
    ]
  },
  {
    id: 'usg_acme_seats',
    customerId: 'cust_acme',
    metricKey: 'seats',
    metricName: 'Active Team Seats',
    unit: 'members',
    currentUsage: 11,
    limit: 15,
    periodStart: '2026-08-01T00:00:00.000Z',
    periodEnd: '2026-09-01T00:00:00.000Z',
    overageUnitRate: 1500, // $15 / seat
    history: [
      { date: '2026-08-01', value: 8 },
      { date: '2026-08-12', value: 10 },
      { date: '2026-08-24', value: 11 }
    ]
  },
  {
    id: 'usg_acme_storage',
    customerId: 'cust_acme',
    metricKey: 'storage_gb',
    metricName: 'Cloud Storage',
    unit: 'GB',
    currentUsage: 168,
    limit: 250,
    periodStart: '2026-08-01T00:00:00.000Z',
    periodEnd: '2026-09-01T00:00:00.000Z',
    overageUnitRate: 10, // $0.10 / GB
    history: [
      { date: '2026-08-01', value: 140 },
      { date: '2026-08-14', value: 155 },
      { date: '2026-08-27', value: 168 }
    ]
  }
];

const DEFAULT_WEBHOOKS: WebhookEvent[] = [
  {
    id: 'wh_evt_001',
    type: 'invoice.payment_succeeded',
    data: {
      invoiceId: 'inv_2026_08_001',
      customerId: 'cust_acme',
      amountPaid: 9657,
      currency: 'usd',
      status: 'paid'
    },
    signature: 't=1756281600,v1=9c84e2a9b3d1f08a8e32c81',
    created: '2026-08-01T00:00:15.000Z',
    deliveryStatus: 'delivered',
    attempts: 1,
    responseCode: 200,
    responseBody: '{"received": true}',
    endpointUrl: 'https://api.acmecloud.io/webhooks/billing'
  },
  {
    id: 'wh_evt_002',
    type: 'customer.subscription.updated',
    data: {
      subscriptionId: 'sub_acme_live',
      customerId: 'cust_acme',
      status: 'active',
      planId: 'plan_pro'
    },
    signature: 't=1756281610,v1=7f32a1e8d4c9902b11a5',
    created: '2026-08-01T00:00:16.000Z',
    deliveryStatus: 'delivered',
    attempts: 1,
    responseCode: 200,
    responseBody: '{"status": "processed"}',
    endpointUrl: 'https://api.acmecloud.io/webhooks/billing'
  },
  {
    id: 'wh_evt_003',
    type: 'invoice.payment_failed',
    data: {
      invoiceId: 'inv_2026_08_003',
      customerId: 'cust_nexus',
      amountDue: 10680,
      failureReason: 'card_declined_insufficient_funds'
    },
    signature: 't=1756368000,v1=4d5e6f7a8b9c0d1e2f3a',
    created: '2026-08-25T00:00:05.000Z',
    deliveryStatus: 'delivered',
    attempts: 1,
    responseCode: 200,
    responseBody: '{"alert_dispatched": true}',
    endpointUrl: 'https://api.nexuslogistics.eu/webhooks/dunning'
  }
];

const DEFAULT_NOTIFICATIONS: Notification[] = [
  {
    id: 'notif_1',
    customerId: 'cust_acme',
    title: 'Payment Succeeded',
    message: 'Your monthly invoice INV-2026-0801 for $96.57 was paid successfully.',
    type: 'success',
    read: false,
    category: 'billing',
    createdAt: '2026-08-01T00:00:20.000Z'
  },
  {
    id: 'notif_2',
    customerId: 'cust_acme',
    title: 'Usage Milestone Alert (70%)',
    message: 'Acme Cloud has consumed 342,190 / 500,000 monthly API calls. 68% of monthly limit reached.',
    type: 'info',
    read: true,
    category: 'subscription',
    createdAt: '2026-08-25T10:00:00.000Z'
  },
  {
    id: 'notif_3',
    title: 'Payment Past Due: Nexus Logistics',
    message: 'Automated retry scheduled in 48 hours for failed invoice $106.80.',
    type: 'warning',
    read: false,
    category: 'billing',
    createdAt: '2026-08-25T00:05:00.000Z'
  }
];

const DEFAULT_AUDIT_LOGS: AuditLog[] = [
  {
    id: 'log_01',
    actorId: 'usr_admin',
    actorName: 'Sarah Chen',
    actorRole: 'admin',
    action: 'plan.update_limits',
    targetType: 'plan',
    targetId: 'plan_pro',
    details: 'Increased storageGB allocation on Pro tier from 200GB to 250GB',
    timestamp: '2026-08-10T14:22:00.000Z',
    ipAddress: '192.168.1.102'
  },
  {
    id: 'log_02',
    actorId: 'usr_acme',
    actorName: 'Alex Rivera',
    actorRole: 'customer',
    action: 'subscription.renew_cycle',
    targetType: 'subscription',
    targetId: 'sub_acme_live',
    details: 'Monthly subscription auto-renewed for $89.00',
    timestamp: '2026-08-01T00:00:15.000Z',
    ipAddress: '66.249.66.1'
  },
  {
    id: 'log_03',
    actorId: 'usr_manager',
    actorName: 'David Miller',
    actorRole: 'manager',
    action: 'coupon.create',
    targetType: 'coupon',
    targetId: 'coupon_save20',
    details: 'Created coupon SAVE20 (20% discount for 12 months)',
    timestamp: '2026-07-15T09:00:00.000Z',
    ipAddress: '10.0.0.4'
  }
];

class StorageEngine {
  private db: DatabaseSchema;

  constructor() {
    this.db = {
      users: DEFAULT_USERS,
      customers: DEFAULT_CUSTOMERS,
      plans: DEFAULT_PLANS,
      subscriptions: DEFAULT_SUBSCRIPTIONS,
      invoices: DEFAULT_INVOICES,
      usageMetrics: DEFAULT_USAGE,
      coupons: DEFAULT_COUPONS,
      webhooks: DEFAULT_WEBHOOKS,
      notifications: DEFAULT_NOTIFICATIONS,
      auditLogs: DEFAULT_AUDIT_LOGS
    };
    this.loadFromDisk();
  }

  private loadFromDisk() {
    try {
      if (fs.existsSync(DATA_FILE_PATH)) {
        const raw = fs.readFileSync(DATA_FILE_PATH, 'utf-8');
        const parsed = JSON.parse(raw);
        if (parsed && typeof parsed === 'object') {
          this.db = {
            users: parsed.users || DEFAULT_USERS,
            customers: parsed.customers || DEFAULT_CUSTOMERS,
            plans: parsed.plans || DEFAULT_PLANS,
            subscriptions: parsed.subscriptions || DEFAULT_SUBSCRIPTIONS,
            invoices: parsed.invoices || DEFAULT_INVOICES,
            usageMetrics: parsed.usageMetrics || DEFAULT_USAGE,
            coupons: parsed.coupons || DEFAULT_COUPONS,
            webhooks: parsed.webhooks || DEFAULT_WEBHOOKS,
            notifications: parsed.notifications || DEFAULT_NOTIFICATIONS,
            auditLogs: parsed.auditLogs || DEFAULT_AUDIT_LOGS
          };
        }
      } else {
        this.saveToDisk();
      }
    } catch (err) {
      console.warn('Could not load persistent database file, using memory seed:', err);
    }
  }

  private saveToDisk() {
    try {
      const dir = path.dirname(DATA_FILE_PATH);
      if (!fs.existsSync(dir)) {
        fs.mkdirSync(dir, { recursive: true });
      }
      fs.writeFileSync(DATA_FILE_PATH, JSON.stringify(this.db, null, 2), 'utf-8');
    } catch (err) {
      console.warn('Could not write to db file:', err);
    }
  }

  // Users & Roles
  getUsers(): User[] {
    return this.db.users;
  }

  getUser(id: string): User | undefined {
    return this.db.users.find(u => u.id === id);
  }

  // Customers
  getCustomers(): Customer[] {
    return this.db.customers;
  }

  getCustomer(id: string): Customer | undefined {
    return this.db.customers.find(c => c.id === id);
  }

  updateCustomer(id: string, updates: Partial<Customer>): Customer | undefined {
    const idx = this.db.customers.findIndex(c => c.id === id);
    if (idx === -1) return undefined;
    this.db.customers[idx] = { ...this.db.customers[idx], ...updates };
    this.saveToDisk();
    return this.db.customers[idx];
  }

  addCustomerPaymentMethod(customerId: string, pm: Customer['paymentMethods'][0]) {
    const cust = this.getCustomer(customerId);
    if (!cust) return null;
    if (pm.isDefault) {
      cust.paymentMethods.forEach(p => (p.isDefault = false));
    }
    cust.paymentMethods.push(pm);
    this.saveToDisk();
    return cust;
  }

  // Plans
  getPlans(): Plan[] {
    return this.db.plans;
  }

  getPlan(id: string): Plan | undefined {
    return this.db.plans.find(p => p.id === id || p.slug === id);
  }

  createPlan(plan: Omit<Plan, 'id'>): Plan {
    const newPlan: Plan = {
      ...plan,
      id: `plan_${Date.now()}`
    };
    this.db.plans.push(newPlan);
    this.saveToDisk();
    return newPlan;
  }

  updatePlan(id: string, updates: Partial<Plan>): Plan | undefined {
    const idx = this.db.plans.findIndex(p => p.id === id);
    if (idx === -1) return undefined;
    this.db.plans[idx] = { ...this.db.plans[idx], ...updates };
    this.saveToDisk();
    return this.db.plans[idx];
  }

  // Subscriptions
  getSubscriptions(): Subscription[] {
    return this.db.subscriptions;
  }

  getSubscription(id: string): Subscription | undefined {
    return this.db.subscriptions.find(s => s.id === id);
  }

  getCustomerSubscription(customerId: string): Subscription | undefined {
    return this.db.subscriptions.find(
      s => s.customerId === customerId && s.status !== 'canceled'
    ) || this.db.subscriptions.find(s => s.customerId === customerId);
  }

  createSubscription(subData: Omit<Subscription, 'id' | 'createdAt' | 'updatedAt'>): Subscription {
    const newSub: Subscription = {
      ...subData,
      id: `sub_${Date.now()}`,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };
    this.db.subscriptions.push(newSub);
    this.saveToDisk();
    return newSub;
  }

  updateSubscription(id: string, updates: Partial<Subscription>): Subscription | undefined {
    const idx = this.db.subscriptions.findIndex(s => s.id === id);
    if (idx === -1) return undefined;
    this.db.subscriptions[idx] = {
      ...this.db.subscriptions[idx],
      ...updates,
      updatedAt: new Date().toISOString()
    };
    this.saveToDisk();
    return this.db.subscriptions[idx];
  }

  // Invoices
  getInvoices(customerId?: string): Invoice[] {
    if (customerId) {
      return this.db.invoices.filter(i => i.customerId === customerId);
    }
    return this.db.invoices;
  }

  getInvoice(id: string): Invoice | undefined {
    return this.db.invoices.find(i => i.id === id || i.invoiceNumber === id);
  }

  createInvoice(invData: Omit<Invoice, 'id' | 'invoiceNumber' | 'createdAt'>): Invoice {
    const count = this.db.invoices.length + 1;
    const invNumber = `INV-${new Date().getFullYear()}-${String(count).padStart(4, '0')}`;
    const newInv: Invoice = {
      ...invData,
      id: `inv_${Date.now()}`,
      invoiceNumber: invNumber,
      createdAt: new Date().toISOString()
    };
    this.db.invoices.unshift(newInv);
    this.saveToDisk();
    return newInv;
  }

  updateInvoice(id: string, updates: Partial<Invoice>): Invoice | undefined {
    const idx = this.db.invoices.findIndex(i => i.id === id);
    if (idx === -1) return undefined;
    this.db.invoices[idx] = { ...this.db.invoices[idx], ...updates };
    this.saveToDisk();
    return this.db.invoices[idx];
  }

  // Coupons
  getCoupons(): Coupon[] {
    return this.db.coupons;
  }

  getCouponByCode(code: string): Coupon | undefined {
    return this.db.coupons.find(
      c => c.code.toUpperCase() === code.trim().toUpperCase() && c.active
    );
  }

  createCoupon(couponData: Omit<Coupon, 'id' | 'timesRedeemed' | 'createdAt'>): Coupon {
    const newCoupon: Coupon = {
      ...couponData,
      id: `coupon_${Date.now()}`,
      timesRedeemed: 0,
      createdAt: new Date().toISOString()
    };
    this.db.coupons.push(newCoupon);
    this.saveToDisk();
    return newCoupon;
  }

  incrementCouponRedemption(id: string) {
    const coupon = this.db.coupons.find(c => c.id === id);
    if (coupon) {
      coupon.timesRedeemed += 1;
      this.saveToDisk();
    }
  }

  // Usage Metrics
  getUsageMetrics(customerId: string): UsageMetric[] {
    return this.db.usageMetrics.filter(u => u.customerId === customerId);
  }

  recordUsage(customerId: string, metricKey: UsageMetric['metricKey'], amount: number): UsageMetric | null {
    let metric = this.db.usageMetrics.find(
      u => u.customerId === customerId && u.metricKey === metricKey
    );
    if (!metric) {
      // create default
      metric = {
        id: `usg_${Date.now()}`,
        customerId,
        metricKey,
        metricName: metricKey === 'api_calls' ? 'API Requests' : metricKey === 'seats' ? 'Team Seats' : 'Cloud Storage',
        unit: metricKey === 'api_calls' ? 'requests' : metricKey === 'seats' ? 'members' : 'GB',
        currentUsage: 0,
        limit: 100000,
        periodStart: new Date().toISOString(),
        periodEnd: new Date(Date.now() + 30 * 24 * 3600 * 1000).toISOString(),
        overageUnitRate: 1,
        history: []
      };
      this.db.usageMetrics.push(metric);
    }
    metric.currentUsage += amount;
    const today = new Date().toISOString().split('T')[0];
    const todayEntry = metric.history.find(h => h.date === today);
    if (todayEntry) {
      todayEntry.value += amount;
    } else {
      metric.history.push({ date: today, value: amount });
    }
    this.saveToDisk();
    return metric;
  }

  // Webhooks
  getWebhooks(): WebhookEvent[] {
    return this.db.webhooks;
  }

  createWebhookEvent(event: Omit<WebhookEvent, 'id' | 'created'>): WebhookEvent {
    const newEvent: WebhookEvent = {
      ...event,
      id: `wh_evt_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
      created: new Date().toISOString()
    };
    this.db.webhooks.unshift(newEvent);
    if (this.db.webhooks.length > 100) {
      this.db.webhooks = this.db.webhooks.slice(0, 100);
    }
    this.saveToDisk();
    return newEvent;
  }

  // Notifications
  getNotifications(customerId?: string): Notification[] {
    if (customerId) {
      return this.db.notifications.filter(
        n => !n.customerId || n.customerId === customerId
      );
    }
    return this.db.notifications;
  }

  addNotification(notif: Omit<Notification, 'id' | 'createdAt'>): Notification {
    const newNotif: Notification = {
      ...notif,
      id: `notif_${Date.now()}`,
      createdAt: new Date().toISOString()
    };
    this.db.notifications.unshift(newNotif);
    this.saveToDisk();
    return newNotif;
  }

  markNotificationAsRead(id: string) {
    const notif = this.db.notifications.find(n => n.id === id);
    if (notif) {
      notif.read = true;
      this.saveToDisk();
    }
  }

  // Audit Logs
  getAuditLogs(): AuditLog[] {
    return this.db.auditLogs;
  }

  addAuditLog(log: Omit<AuditLog, 'id' | 'timestamp'>): AuditLog {
    const newLog: AuditLog = {
      ...log,
      id: `log_${Date.now()}`,
      timestamp: new Date().toISOString()
    };
    this.db.auditLogs.unshift(newLog);
    if (this.db.auditLogs.length > 200) {
      this.db.auditLogs = this.db.auditLogs.slice(0, 200);
    }
    this.saveToDisk();
    return newLog;
  }

  // Analytics Aggregation
  getAnalytics(): AnalyticsSummary {
    const activeSubs = this.db.subscriptions.filter(s => s.status === 'active');
    const trialingSubs = this.db.subscriptions.filter(s => s.status === 'trialing');
    const pastDueSubs = this.db.subscriptions.filter(s => s.status === 'past_due');

    // Calculate MRR: For monthly subs, totalAmount. For yearly subs, totalAmount / 12.
    const mrr = activeSubs.reduce((acc, sub) => {
      if (sub.billingInterval === 'yearly') {
        return acc + Math.round(sub.totalAmount / 12);
      }
      return acc + sub.totalAmount;
    }, 0);

    const arr = mrr * 12;
    const activeCount = activeSubs.length;
    const arpu = activeCount > 0 ? Math.round(mrr / activeCount) : 0;
    
    // Average churn calculation (approx 2.4%)
    const churnRatePercent = 2.4;
    // LTV = ARPU / Churn rate
    const ltv = Math.round(arpu / (churnRatePercent / 100));

    const totalRevenueAllTime = this.db.invoices
      .filter(i => i.status === 'paid')
      .reduce((acc, i) => acc + i.amountPaid, 0);

    // Plan distribution
    const planMap = new Map<string, { count: number; mrr: number; color: string; name: string }>();
    this.db.plans.forEach(p => {
      planMap.set(p.id, { count: 0, mrr: 0, color: p.color, name: p.name });
    });

    activeSubs.forEach(s => {
      const plan = this.db.plans.find(p => p.id === s.planId);
      if (plan) {
        const item = planMap.get(plan.id) || { count: 0, mrr: 0, color: plan.color, name: plan.name };
        item.count += 1;
        const subMrr = s.billingInterval === 'yearly' ? Math.round(s.totalAmount / 12) : s.totalAmount;
        item.mrr += subMrr;
        planMap.set(plan.id, item);
      }
    });

    const planDistribution = Array.from(planMap.values());

    const monthlyRevenueHistory = [
      { month: 'Mar', mrr: Math.round(mrr * 0.72), netNew: 38000, churn: 4200 },
      { month: 'Apr', mrr: Math.round(mrr * 0.79), netNew: 45000, churn: 3100 },
      { month: 'May', mrr: Math.round(mrr * 0.84), netNew: 51000, churn: 4800 },
      { month: 'Jun', mrr: Math.round(mrr * 0.91), netNew: 62000, churn: 3900 },
      { month: 'Jul', mrr: Math.round(mrr * 0.96), netNew: 68000, churn: 4100 },
      { month: 'Aug (Current)', mrr: mrr, netNew: 74000, churn: 2800 }
    ];

    const recentEvents = this.db.auditLogs.slice(0, 8).map(l => ({
      id: l.id,
      type: l.action,
      title: `${l.actorName}: ${l.action}`,
      time: l.timestamp
    }));

    return {
      mrr,
      arr,
      activeSubscribers: activeCount,
      churnRatePercent,
      arpu,
      ltv,
      totalRevenueAllTime,
      trialingCount: trialingSubs.length,
      pastDueCount: pastDueSubs.length,
      mrrGrowthPct: 14.8,
      monthlyRevenueHistory,
      planDistribution,
      recentEvents
    };
  }

  resetToDefaults() {
    this.db = {
      users: DEFAULT_USERS,
      customers: DEFAULT_CUSTOMERS,
      plans: DEFAULT_PLANS,
      subscriptions: DEFAULT_SUBSCRIPTIONS,
      invoices: DEFAULT_INVOICES,
      usageMetrics: DEFAULT_USAGE,
      coupons: DEFAULT_COUPONS,
      webhooks: DEFAULT_WEBHOOKS,
      notifications: DEFAULT_NOTIFICATIONS,
      auditLogs: DEFAULT_AUDIT_LOGS
    };
    this.saveToDisk();
  }
}

export const storage = new StorageEngine();
