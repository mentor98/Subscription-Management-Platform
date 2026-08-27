import {
  User,
  Customer,
  Plan,
  Subscription,
  Invoice,
  UsageMetric,
  Coupon,
  WebhookEvent,
  Notification,
  AuditLog,
  AnalyticsSummary,
  TestResultItem,
  BillingInterval
} from '../types';

class ApiClient {
  private getHeaders(userId?: string) {
    const headers: Record<string, string> = {
      'Content-Type': 'application/json'
    };
    if (userId) {
      headers['x-user-id'] = userId;
    }
    return headers;
  }

  // Users
  async getUsers(): Promise<User[]> {
    const res = await fetch('/api/users');
    if (!res.ok) throw new Error('Failed to fetch users');
    return res.json();
  }

  // Plans
  async getPlans(): Promise<Plan[]> {
    const res = await fetch('/api/plans');
    if (!res.ok) throw new Error('Failed to fetch plans');
    return res.json();
  }

  async createPlan(planData: Partial<Plan>, userId?: string): Promise<Plan> {
    const res = await fetch('/api/plans', {
      method: 'POST',
      headers: this.getHeaders(userId),
      body: JSON.stringify(planData)
    });
    if (!res.ok) {
      const err = await res.json().catch(() => ({}));
      throw new Error(err.error || 'Failed to create plan');
    }
    return res.json();
  }

  async updatePlan(id: string, updates: Partial<Plan>, userId?: string): Promise<Plan> {
    const res = await fetch(`/api/plans/${id}`, {
      method: 'PUT',
      headers: this.getHeaders(userId),
      body: JSON.stringify(updates)
    });
    if (!res.ok) {
      const err = await res.json().catch(() => ({}));
      throw new Error(err.error || 'Failed to update plan');
    }
    return res.json();
  }

  // Customers
  async getCustomers(): Promise<Customer[]> {
    const res = await fetch('/api/customers');
    if (!res.ok) throw new Error('Failed to fetch customers');
    return res.json();
  }

  async getCustomerDetails(id: string): Promise<{
    customer: Customer;
    subscription?: Subscription;
    invoices: Invoice[];
    usage: UsageMetric[];
  }> {
    const res = await fetch(`/api/customers/${id}`);
    if (!res.ok) throw new Error('Failed to fetch customer details');
    return res.json();
  }

  async addPaymentMethod(
    customerId: string,
    cardData: {
      brand: string;
      last4: string;
      expMonth: number;
      expYear: number;
      cardholderName: string;
      isDefault: boolean;
    },
    userId?: string
  ): Promise<{ customer: Customer; paymentMethod: any }> {
    const res = await fetch(`/api/customers/${customerId}/payment-methods`, {
      method: 'POST',
      headers: this.getHeaders(userId),
      body: JSON.stringify(cardData)
    });
    if (!res.ok) {
      const err = await res.json().catch(() => ({}));
      throw new Error(err.error || 'Failed to add payment method');
    }
    return res.json();
  }

  // Subscriptions
  async getSubscriptions(): Promise<Subscription[]> {
    const res = await fetch('/api/subscriptions');
    if (!res.ok) throw new Error('Failed to fetch subscriptions');
    return res.json();
  }

  async quoteProration(data: {
    subscriptionId: string;
    newPlanId: string;
    newBillingInterval?: BillingInterval;
    couponCode?: string;
  }) {
    const res = await fetch('/api/subscriptions/quote-proration', {
      method: 'POST',
      headers: this.getHeaders(),
      body: JSON.stringify(data)
    });
    if (!res.ok) {
      const err = await res.json().catch(() => ({}));
      throw new Error(err.error || 'Failed to calculate proration quote');
    }
    return res.json();
  }

  async changePlan(
    subscriptionId: string,
    data: {
      newPlanId: string;
      newBillingInterval: BillingInterval;
      couponCode?: string;
    },
    userId?: string
  ): Promise<{ subscription: Subscription; invoice: Invoice; prorationQuote: any }> {
    const res = await fetch(`/api/subscriptions/${subscriptionId}/change-plan`, {
      method: 'POST',
      headers: this.getHeaders(userId),
      body: JSON.stringify(data)
    });
    if (!res.ok) {
      const err = await res.json().catch(() => ({}));
      throw new Error(err.error || 'Failed to change plan');
    }
    return res.json();
  }

  async cancelSubscription(
    subscriptionId: string,
    data: { cancelImmediately: boolean; reason?: string },
    userId?: string
  ): Promise<Subscription> {
    const res = await fetch(`/api/subscriptions/${subscriptionId}/cancel`, {
      method: 'POST',
      headers: this.getHeaders(userId),
      body: JSON.stringify(data)
    });
    if (!res.ok) {
      const err = await res.json().catch(() => ({}));
      throw new Error(err.error || 'Failed to cancel subscription');
    }
    return res.json();
  }

  async pauseSubscription(
    subscriptionId: string,
    data: { resumeDate?: string },
    userId?: string
  ): Promise<Subscription> {
    const res = await fetch(`/api/subscriptions/${subscriptionId}/pause`, {
      method: 'POST',
      headers: this.getHeaders(userId),
      body: JSON.stringify(data)
    });
    if (!res.ok) {
      const err = await res.json().catch(() => ({}));
      throw new Error(err.error || 'Failed to pause subscription');
    }
    return res.json();
  }

  async resumeSubscription(subscriptionId: string, userId?: string): Promise<Subscription> {
    const res = await fetch(`/api/subscriptions/${subscriptionId}/resume`, {
      method: 'POST',
      headers: this.getHeaders(userId)
    });
    if (!res.ok) {
      const err = await res.json().catch(() => ({}));
      throw new Error(err.error || 'Failed to resume subscription');
    }
    return res.json();
  }

  async updateQuantity(subscriptionId: string, quantity: number, userId?: string): Promise<Subscription> {
    const res = await fetch(`/api/subscriptions/${subscriptionId}/quantity`, {
      method: 'POST',
      headers: this.getHeaders(userId),
      body: JSON.stringify({ quantity })
    });
    if (!res.ok) {
      const err = await res.json().catch(() => ({}));
      throw new Error(err.error || 'Failed to update seats quantity');
    }
    return res.json();
  }

  // Invoices
  async getInvoices(customerId?: string): Promise<Invoice[]> {
    const url = customerId ? `/api/invoices?customerId=${customerId}` : '/api/invoices';
    const res = await fetch(url);
    if (!res.ok) throw new Error('Failed to fetch invoices');
    return res.json();
  }

  async payInvoice(invoiceId: string, userId?: string): Promise<Invoice> {
    const res = await fetch(`/api/invoices/${invoiceId}/pay`, {
      method: 'POST',
      headers: this.getHeaders(userId)
    });
    if (!res.ok) {
      const err = await res.json().catch(() => ({}));
      throw new Error(err.error || 'Payment failed');
    }
    return res.json();
  }

  async refundInvoice(invoiceId: string, userId?: string): Promise<Invoice> {
    const res = await fetch(`/api/invoices/${invoiceId}/refund`, {
      method: 'POST',
      headers: this.getHeaders(userId)
    });
    if (!res.ok) {
      const err = await res.json().catch(() => ({}));
      throw new Error(err.error || 'Failed to refund invoice');
    }
    return res.json();
  }

  // Coupons
  async getCoupons(): Promise<Coupon[]> {
    const res = await fetch('/api/coupons');
    if (!res.ok) throw new Error('Failed to fetch coupons');
    return res.json();
  }

  async createCoupon(data: Partial<Coupon>, userId?: string): Promise<Coupon> {
    const res = await fetch('/api/coupons', {
      method: 'POST',
      headers: this.getHeaders(userId),
      body: JSON.stringify(data)
    });
    if (!res.ok) {
      const err = await res.json().catch(() => ({}));
      throw new Error(err.error || 'Failed to create coupon');
    }
    return res.json();
  }

  async validateCoupon(code: string): Promise<{ valid: boolean; coupon?: Coupon; error?: string }> {
    const res = await fetch('/api/coupons/validate', {
      method: 'POST',
      headers: this.getHeaders(),
      body: JSON.stringify({ code })
    });
    return res.json();
  }

  // Usage
  async getUsage(customerId: string): Promise<UsageMetric[]> {
    const res = await fetch(`/api/usage/${customerId}`);
    if (!res.ok) throw new Error('Failed to fetch usage metrics');
    return res.json();
  }

  async recordUsage(customerId: string, metricKey: string, amount: number) {
    const res = await fetch('/api/usage/record', {
      method: 'POST',
      headers: this.getHeaders(),
      body: JSON.stringify({ customerId, metricKey, amount })
    });
    return res.json();
  }

  async simulateUsageSpike(customerId: string) {
    const res = await fetch('/api/usage/simulate-spike', {
      method: 'POST',
      headers: this.getHeaders(),
      body: JSON.stringify({ customerId })
    });
    return res.json();
  }

  // Webhooks
  async getWebhooks(): Promise<WebhookEvent[]> {
    const res = await fetch('/api/webhooks');
    if (!res.ok) throw new Error('Failed to fetch webhooks');
    return res.json();
  }

  async simulateWebhookEvent(type: string, payload?: any): Promise<WebhookEvent> {
    const res = await fetch('/api/webhooks/simulate-event', {
      method: 'POST',
      headers: this.getHeaders(),
      body: JSON.stringify({ type, payload })
    });
    if (!res.ok) throw new Error('Failed to simulate webhook event');
    return res.json();
  }

  // Notifications
  async getNotifications(customerId?: string): Promise<Notification[]> {
    const url = customerId ? `/api/notifications?customerId=${customerId}` : '/api/notifications';
    const res = await fetch(url);
    if (!res.ok) throw new Error('Failed to fetch notifications');
    return res.json();
  }

  async markNotificationRead(id: string) {
    await fetch(`/api/notifications/${id}/read`, { method: 'POST' });
  }

  // Analytics
  async getAnalytics(): Promise<AnalyticsSummary> {
    const res = await fetch('/api/analytics');
    if (!res.ok) throw new Error('Failed to fetch analytics');
    return res.json();
  }

  // Audit Logs
  async getAuditLogs(): Promise<AuditLog[]> {
    const res = await fetch('/api/audit-logs');
    if (!res.ok) throw new Error('Failed to fetch audit logs');
    return res.json();
  }

  // Automated Tests
  async runTests(): Promise<{ total: number; passed: number; failed: number; results: TestResultItem[] }> {
    const res = await fetch('/api/tests/run');
    if (!res.ok) throw new Error('Failed to execute automated test suite');
    return res.json();
  }

  // Reset Demo
  async resetDemo(): Promise<void> {
    const res = await fetch('/api/system/reset-demo', { method: 'POST' });
    if (!res.ok) throw new Error('Failed to reset demo data');
  }
}

export const api = new ApiClient();
