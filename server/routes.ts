import { Router, Request, Response } from 'express';
import { storage } from './storage';
import { paymentGateway } from './payment-gateway';
import { AutomatedTestSuite } from './test-runner';
import { BillingInterval } from './types';

const router = Router();

// Middleware helper for simple authentication / role context
const getActorContext = (req: Request) => {
  const actorId = (req.headers['x-user-id'] as string) || 'usr_admin';
  const user = storage.getUser(actorId) || storage.getUsers()[0];
  const ipAddress = (req.headers['x-forwarded-for'] as string) || req.socket.remoteAddress || '127.0.0.1';
  return { actor: user, ipAddress };
};

// Users / Auth Emulation
router.get('/users', (req: Request, res: Response) => {
  res.json(storage.getUsers());
});

// Plans
router.get('/plans', (req: Request, res: Response) => {
  res.json(storage.getPlans());
});

router.post('/plans', (req: Request, res: Response) => {
  const { actor, ipAddress } = getActorContext(req);
  if (actor.role !== 'admin') {
    return res.status(403).json({ error: 'Unauthorized: Admin privileges required to create plans' });
  }

  const { name, tagline, description, priceMonthly, priceYearly, trialPeriodDays, limits, features, color, badge } = req.body;
  if (!name || priceMonthly === undefined || priceYearly === undefined) {
    return res.status(400).json({ error: 'Missing required plan fields' });
  }

  const newPlan = storage.createPlan({
    name,
    slug: name.toLowerCase().replace(/[^a-z0-9]+/g, '-'),
    tagline: tagline || '',
    description: description || '',
    priceMonthly: Number(priceMonthly),
    priceYearly: Number(priceYearly),
    currency: 'usd',
    trialPeriodDays: Number(trialPeriodDays) || 14,
    badge: badge || '',
    color: color || '#4f46e5',
    active: true,
    limits: limits || {
      apiRequestsMonthly: 100000,
      seatsIncluded: 5,
      storageGB: 50,
      customDomains: 2,
      prioritySupport: false,
      slaPercent: 99.9
    },
    features: features || []
  });

  storage.addAuditLog({
    actorId: actor.id,
    actorName: actor.name,
    actorRole: actor.role,
    action: 'plan.create',
    targetType: 'plan',
    targetId: newPlan.id,
    details: `Created new pricing tier "${newPlan.name}" ($${(newPlan.priceMonthly / 100).toFixed(2)}/mo)`,
    ipAddress
  });

  res.status(201).json(newPlan);
});

router.put('/plans/:id', (req: Request, res: Response) => {
  const { actor, ipAddress } = getActorContext(req);
  if (actor.role !== 'admin') {
    return res.status(403).json({ error: 'Unauthorized: Admin privileges required to modify plans' });
  }

  const updated = storage.updatePlan(req.params.id, req.body);
  if (!updated) return res.status(404).json({ error: 'Plan not found' });

  storage.addAuditLog({
    actorId: actor.id,
    actorName: actor.name,
    actorRole: actor.role,
    action: 'plan.update',
    targetType: 'plan',
    targetId: updated.id,
    details: `Updated plan "${updated.name}" configurations and quotas`,
    ipAddress
  });

  res.json(updated);
});

// Customers
router.get('/customers', (req: Request, res: Response) => {
  res.json(storage.getCustomers());
});

router.get('/customers/:id', (req: Request, res: Response) => {
  const cust = storage.getCustomer(req.params.id);
  if (!cust) return res.status(404).json({ error: 'Customer not found' });
  
  const subscription = storage.getCustomerSubscription(cust.id);
  const invoices = storage.getInvoices(cust.id);
  const usage = storage.getUsageMetrics(cust.id);

  res.json({
    customer: cust,
    subscription,
    invoices,
    usage
  });
});

router.put('/customers/:id', (req: Request, res: Response) => {
  const updated = storage.updateCustomer(req.params.id, req.body);
  if (!updated) return res.status(404).json({ error: 'Customer not found' });
  res.json(updated);
});

router.post('/customers/:id/payment-methods', (req: Request, res: Response) => {
  const { brand, last4, expMonth, expYear, cardholderName, isDefault } = req.body;
  if (!last4 || !expMonth || !expYear) {
    return res.status(400).json({ error: 'Invalid card details' });
  }

  const pm = {
    id: `pm_${Date.now()}`,
    brand: brand || 'visa',
    last4,
    expMonth: Number(expMonth),
    expYear: Number(expYear),
    cardholderName: cardholderName || 'Account Cardholder',
    isDefault: !!isDefault
  };

  const updatedCustomer = storage.addCustomerPaymentMethod(req.params.id, pm);
  if (!updatedCustomer) return res.status(404).json({ error: 'Customer not found' });

  storage.addNotification({
    customerId: req.params.id,
    title: 'Payment Method Added',
    message: `A new ${pm.brand.toUpperCase()} ending in ${pm.last4} was added to your account.`,
    type: 'success',
    read: false,
    category: 'billing'
  });

  res.status(201).json({ customer: updatedCustomer, paymentMethod: pm });
});

// Subscriptions
router.get('/subscriptions', (req: Request, res: Response) => {
  res.json(storage.getSubscriptions());
});

router.get('/subscriptions/:id', (req: Request, res: Response) => {
  const sub = storage.getSubscription(req.params.id);
  if (!sub) return res.status(404).json({ error: 'Subscription not found' });
  res.json(sub);
});

// Quote Proration for preview before committing plan change
router.post('/subscriptions/quote-proration', (req: Request, res: Response) => {
  const { subscriptionId, newPlanId, newBillingInterval, couponCode } = req.body;
  const sub = storage.getSubscription(subscriptionId);
  if (!sub) return res.status(404).json({ error: 'Subscription not found' });

  const plan = storage.getPlan(newPlanId);
  if (!plan) return res.status(404).json({ error: 'New plan not found' });

  const customer = storage.getCustomer(sub.customerId);
  const coupon = couponCode ? storage.getCouponByCode(couponCode) : undefined;

  const quote = paymentGateway.calculateProration(
    sub,
    plan,
    (newBillingInterval || sub.billingInterval) as BillingInterval,
    coupon,
    customer?.balanceCredit || 0
  );

  res.json(quote);
});

// Change Subscription Plan (Upgrade / Downgrade)
router.post('/subscriptions/:id/change-plan', (req: Request, res: Response) => {
  const { actor, ipAddress } = getActorContext(req);
  const { newPlanId, newBillingInterval, couponCode } = req.body;

  const sub = storage.getSubscription(req.params.id);
  if (!sub) return res.status(404).json({ error: 'Subscription not found' });

  const targetPlan = storage.getPlan(newPlanId);
  if (!targetPlan) return res.status(404).json({ error: 'Target plan not found' });

  const customer = storage.getCustomer(sub.customerId);
  if (!customer) return res.status(404).json({ error: 'Customer not found' });

  const interval = (newBillingInterval || sub.billingInterval) as BillingInterval;
  const coupon = couponCode ? storage.getCouponByCode(couponCode) : undefined;

  const quote = paymentGateway.calculateProration(
    sub,
    targetPlan,
    interval,
    coupon,
    customer.balanceCredit || 0
  );

  // If there's an amount due immediately, process simulated charge
  let chargeResult: { success: boolean; chargeId: string; failureReason?: string } = { success: true, chargeId: 'ch_free' };
  if (quote.netDueNow > 0) {
    chargeResult = paymentGateway.processCharge(
      customer,
      quote.netDueNow,
      `Prorated upgrade to ${targetPlan.name}`
    );
    if (!chargeResult.success) {
      return res.status(402).json({
        error: `Payment failed: ${chargeResult.failureReason || 'Card declined'}`
      });
    }
  }

  // Deduct applied credit balance if any
  if (quote.accountCreditApplied > 0) {
    storage.updateCustomer(customer.id, {
      balanceCredit: Math.max((customer.balanceCredit || 0) - quote.accountCreditApplied, 0)
    });
  }

  // If coupon used, increment count
  if (coupon) {
    storage.incrementCouponRedemption(coupon.id);
  }

  // Generate an invoice for this transition
  const now = new Date().toISOString();
  const nextPeriodEnd = quote.nextBillingDate;

  const invoice = storage.createInvoice({
    customerId: customer.id,
    customerName: customer.name,
    customerEmail: customer.email,
    subscriptionId: sub.id,
    status: 'paid',
    currency: 'usd',
    subtotal: quote.newPlanCost,
    taxPercent: 8.5,
    taxAmount: Math.round(quote.netDueNow * 0.085),
    discountAmount: quote.unusedCurrentPlanCredit + quote.couponDiscount + quote.accountCreditApplied,
    totalAmount: quote.netDueNow + Math.round(quote.netDueNow * 0.085),
    amountPaid: quote.netDueNow + Math.round(quote.netDueNow * 0.085),
    amountDue: 0,
    dueDate: now,
    paidAt: now,
    periodStart: now,
    periodEnd: nextPeriodEnd,
    lineItems: [
      {
        id: `li_${Date.now()}_1`,
        description: `${targetPlan.name} (${interval === 'yearly' ? 'Annual' : 'Monthly'})`,
        quantity: sub.quantity || 1,
        unitAmount: quote.newPlanCost,
        totalAmount: quote.newPlanCost
      },
      ...(quote.unusedCurrentPlanCredit > 0
        ? [
            {
              id: `li_${Date.now()}_2`,
              description: `Prorated credit for unused time on ${sub.planName}`,
              quantity: 1,
              unitAmount: -quote.unusedCurrentPlanCredit,
              totalAmount: -quote.unusedCurrentPlanCredit
            }
          ]
        : [])
    ]
  });

  // Update subscription record
  const updatedSub = storage.updateSubscription(sub.id, {
    planId: targetPlan.id,
    planName: targetPlan.name,
    billingInterval: interval,
    unitPrice: interval === 'yearly' ? targetPlan.priceYearly : targetPlan.priceMonthly,
    totalAmount: quote.nextRecurringAmount,
    currentPeriodStart: now,
    currentPeriodEnd: nextPeriodEnd,
    status: 'active',
    appliedCouponId: coupon?.id,
    discountAmount: quote.couponDiscount,
    cancelAtPeriodEnd: false,
    paymentStatus: 'succeeded'
  });

  // Dispatch Webhooks
  paymentGateway.dispatchWebhookEvent('customer.subscription.updated', {
    subscription: updatedSub,
    previousPlan: sub.planName,
    newPlan: targetPlan.name,
    prorationQuote: quote
  });

  paymentGateway.dispatchWebhookEvent('invoice.payment_succeeded', {
    invoice
  });

  // Add Notification
  storage.addNotification({
    customerId: customer.id,
    title: `Plan Changed to ${targetPlan.name}`,
    message: `Your subscription has been switched to ${targetPlan.name} (${interval}). Invoice ${invoice.invoiceNumber} generated.`,
    type: 'success',
    read: false,
    category: 'subscription'
  });

  // Add Audit Log
  storage.addAuditLog({
    actorId: actor.id,
    actorName: actor.name,
    actorRole: actor.role,
    action: 'subscription.change_plan',
    targetType: 'subscription',
    targetId: sub.id,
    details: `Changed plan from "${sub.planName}" to "${targetPlan.name}" with proration credit of $${(quote.unusedCurrentPlanCredit / 100).toFixed(2)}`,
    ipAddress
  });

  res.json({
    subscription: updatedSub,
    invoice,
    prorationQuote: quote
  });
});

// Cancel Subscription (Immediate or At Period End)
router.post('/subscriptions/:id/cancel', (req: Request, res: Response) => {
  const { actor, ipAddress } = getActorContext(req);
  const { cancelImmediately, reason } = req.body;

  const sub = storage.getSubscription(req.params.id);
  if (!sub) return res.status(404).json({ error: 'Subscription not found' });

  const updates = cancelImmediately
    ? {
        status: 'canceled' as const,
        cancelAtPeriodEnd: false,
        canceledAt: new Date().toISOString()
      }
    : {
        cancelAtPeriodEnd: true,
        canceledAt: new Date().toISOString()
      };

  const updated = storage.updateSubscription(sub.id, updates);

  paymentGateway.dispatchWebhookEvent('customer.subscription.deleted', {
    subscription: updated,
    cancelImmediately,
    reason: reason || 'User requested cancellation'
  });

  storage.addNotification({
    customerId: sub.customerId,
    title: cancelImmediately ? 'Subscription Canceled' : 'Cancellation Scheduled',
    message: cancelImmediately
      ? 'Your subscription was canceled immediately.'
      : `Your subscription will remain active until ${new Date(sub.currentPeriodEnd).toLocaleDateString()}, after which it will not renew.`,
    type: 'warning',
    read: false,
    category: 'subscription'
  });

  storage.addAuditLog({
    actorId: actor.id,
    actorName: actor.name,
    actorRole: actor.role,
    action: 'subscription.cancel',
    targetType: 'subscription',
    targetId: sub.id,
    details: `Subscription cancellation (${cancelImmediately ? 'immediate' : 'at period end'}) - Reason: ${reason || 'None'}`,
    ipAddress
  });

  res.json(updated);
});

// Pause / Resume Subscription
router.post('/subscriptions/:id/pause', (req: Request, res: Response) => {
  const { actor, ipAddress } = getActorContext(req);
  const { resumeDate } = req.body;

  const sub = storage.getSubscription(req.params.id);
  if (!sub) return res.status(404).json({ error: 'Subscription not found' });

  const updated = storage.updateSubscription(sub.id, {
    status: 'paused',
    pausedAt: new Date().toISOString(),
    pauseResumeDate: resumeDate || new Date(Date.now() + 60 * 24 * 3600 * 1000).toISOString()
  });

  paymentGateway.dispatchWebhookEvent('customer.subscription.paused', { subscription: updated });

  storage.addNotification({
    customerId: sub.customerId,
    title: 'Subscription Paused',
    message: 'Billing has been temporarily paused. You will not be charged while paused.',
    type: 'info',
    read: false,
    category: 'subscription'
  });

  storage.addAuditLog({
    actorId: actor.id,
    actorName: actor.name,
    actorRole: actor.role,
    action: 'subscription.pause',
    targetType: 'subscription',
    targetId: sub.id,
    details: `Subscription paused until ${resumeDate || 'manual resume'}`,
    ipAddress
  });

  res.json(updated);
});

router.post('/subscriptions/:id/resume', (req: Request, res: Response) => {
  const { actor, ipAddress } = getActorContext(req);
  const sub = storage.getSubscription(req.params.id);
  if (!sub) return res.status(404).json({ error: 'Subscription not found' });

  const updated = storage.updateSubscription(sub.id, {
    status: 'active',
    pausedAt: undefined,
    pauseResumeDate: undefined
  });

  paymentGateway.dispatchWebhookEvent('customer.subscription.resumed', { subscription: updated });

  storage.addNotification({
    customerId: sub.customerId,
    title: 'Subscription Resumed',
    message: 'Your subscription is active again and normal billing has resumed.',
    type: 'success',
    read: false,
    category: 'subscription'
  });

  storage.addAuditLog({
    actorId: actor.id,
    actorName: actor.name,
    actorRole: actor.role,
    action: 'subscription.resume',
    targetType: 'subscription',
    targetId: sub.id,
    details: 'Subscription resumed from pause state',
    ipAddress
  });

  res.json(updated);
});

// Update Team Seats / Quantity
router.post('/subscriptions/:id/quantity', (req: Request, res: Response) => {
  const { quantity } = req.body;
  const num = Number(quantity);
  if (!num || num < 1) return res.status(400).json({ error: 'Quantity must be at least 1' });

  const sub = storage.getSubscription(req.params.id);
  if (!sub) return res.status(404).json({ error: 'Subscription not found' });

  const totalAmount = sub.unitPrice * num - (sub.discountAmount || 0);
  const updated = storage.updateSubscription(sub.id, {
    quantity: num,
    totalAmount: Math.max(totalAmount, 0)
  });

  res.json(updated);
});

// Invoices
router.get('/invoices', (req: Request, res: Response) => {
  const customerId = req.query.customerId as string;
  res.json(storage.getInvoices(customerId));
});

router.get('/invoices/:id', (req: Request, res: Response) => {
  const invoice = storage.getInvoice(req.params.id);
  if (!invoice) return res.status(404).json({ error: 'Invoice not found' });
  res.json(invoice);
});

// Manual / Retry payment on open invoice
router.post('/invoices/:id/pay', (req: Request, res: Response) => {
  const { actor, ipAddress } = getActorContext(req);
  const invoice = storage.getInvoice(req.params.id);
  if (!invoice) return res.status(404).json({ error: 'Invoice not found' });

  const customer = storage.getCustomer(invoice.customerId);
  if (!customer) return res.status(404).json({ error: 'Customer not found' });

  const charge = paymentGateway.processCharge(customer, invoice.amountDue, `Invoice payment ${invoice.invoiceNumber}`);
  if (!charge.success) {
    return res.status(402).json({ error: `Payment failed: ${charge.failureReason}` });
  }

  const updated = storage.updateInvoice(invoice.id, {
    status: 'paid',
    amountPaid: invoice.totalAmount,
    amountDue: 0,
    paidAt: new Date().toISOString()
  });

  // If there was a past-due subscription, reactivate it
  if (invoice.subscriptionId) {
    const sub = storage.getSubscription(invoice.subscriptionId);
    if (sub && sub.status === 'past_due') {
      storage.updateSubscription(sub.id, { status: 'active', paymentStatus: 'succeeded' });
    }
  }

  paymentGateway.dispatchWebhookEvent('invoice.payment_succeeded', { invoice: updated });

  storage.addNotification({
    customerId: invoice.customerId,
    title: 'Invoice Paid',
    message: `Invoice ${invoice.invoiceNumber} ($${(invoice.totalAmount / 100).toFixed(2)}) was settled successfully.`,
    type: 'success',
    read: false,
    category: 'billing'
  });

  storage.addAuditLog({
    actorId: actor.id,
    actorName: actor.name,
    actorRole: actor.role,
    action: 'invoice.pay_manual',
    targetType: 'invoice',
    targetId: invoice.id,
    details: `Processed charge for invoice ${invoice.invoiceNumber}`,
    ipAddress
  });

  res.json(updated);
});

// Refund Invoice
router.post('/invoices/:id/refund', (req: Request, res: Response) => {
  const { actor, ipAddress } = getActorContext(req);
  if (actor.role !== 'admin' && actor.role !== 'manager') {
    return res.status(403).json({ error: 'Admin or Manager role required to issue refunds' });
  }

  const invoice = storage.getInvoice(req.params.id);
  if (!invoice) return res.status(404).json({ error: 'Invoice not found' });

  const updated = storage.updateInvoice(invoice.id, {
    status: 'refunded',
    amountDue: 0
  });

  paymentGateway.dispatchWebhookEvent('charge.refunded', { invoice: updated });

  storage.addAuditLog({
    actorId: actor.id,
    actorName: actor.name,
    actorRole: actor.role,
    action: 'invoice.refund',
    targetType: 'invoice',
    targetId: invoice.id,
    details: `Issued refund of $${(invoice.amountPaid / 100).toFixed(2)} on invoice ${invoice.invoiceNumber}`,
    ipAddress
  });

  res.json(updated);
});

// Coupons
router.get('/coupons', (req: Request, res: Response) => {
  res.json(storage.getCoupons());
});

router.post('/coupons', (req: Request, res: Response) => {
  const { actor, ipAddress } = getActorContext(req);
  if (actor.role !== 'admin' && actor.role !== 'manager') {
    return res.status(403).json({ error: 'Permission denied' });
  }

  const { code, name, discountType, discountValue, duration, durationInMonths, maxRedemptions, validUntil } = req.body;
  if (!code || !discountType || discountValue === undefined) {
    return res.status(400).json({ error: 'Missing coupon fields' });
  }

  const coupon = storage.createCoupon({
    code: code.toUpperCase().trim(),
    name: name || `${code} Promotion`,
    discountType,
    discountValue: Number(discountValue),
    currency: 'usd',
    duration: duration || 'once',
    durationInMonths: durationInMonths ? Number(durationInMonths) : undefined,
    maxRedemptions: Number(maxRedemptions) || 100,
    validUntil: validUntil || new Date(Date.now() + 365 * 24 * 3600 * 1000).toISOString(),
    active: true
  });

  storage.addAuditLog({
    actorId: actor.id,
    actorName: actor.name,
    actorRole: actor.role,
    action: 'coupon.create',
    targetType: 'coupon',
    targetId: coupon.id,
    details: `Created promo code ${coupon.code}`,
    ipAddress
  });

  res.status(201).json(coupon);
});

router.post('/coupons/validate', (req: Request, res: Response) => {
  const { code } = req.body;
  if (!code) return res.status(400).json({ error: 'Code is required' });

  const coupon = storage.getCouponByCode(code);
  if (!coupon) {
    return res.status(404).json({ valid: false, error: 'Invalid or expired promo code' });
  }

  if (coupon.maxRedemptions && coupon.timesRedeemed >= coupon.maxRedemptions) {
    return res.status(400).json({ valid: false, error: 'Promo code redemption limit reached' });
  }

  res.json({ valid: true, coupon });
});

// Usage Metrics
router.get('/usage/:customerId', (req: Request, res: Response) => {
  res.json(storage.getUsageMetrics(req.params.customerId));
});

router.post('/usage/record', (req: Request, res: Response) => {
  const { customerId, metricKey, amount } = req.body;
  if (!customerId || !metricKey || amount === undefined) {
    return res.status(400).json({ error: 'Missing customerId, metricKey, or amount' });
  }

  const updated = storage.recordUsage(customerId, metricKey, Number(amount));
  res.json(updated);
});

router.post('/usage/simulate-spike', (req: Request, res: Response) => {
  const { customerId } = req.body;
  const custId = customerId || 'cust_acme';
  storage.recordUsage(custId, 'api_calls', 50000);
  storage.recordUsage(custId, 'storage_gb', 15);
  res.json({ success: true, message: 'Simulated usage spike recorded' });
});

// Webhooks
router.get('/webhooks', (req: Request, res: Response) => {
  res.json(storage.getWebhooks());
});

router.post('/webhooks/simulate-event', (req: Request, res: Response) => {
  const { type, payload } = req.body;
  const event = paymentGateway.dispatchWebhookEvent(
    type || 'payment_intent.succeeded',
    payload || { message: 'Simulated event payload', timestamp: Date.now() }
  );
  res.json(event);
});

// Notifications
router.get('/notifications', (req: Request, res: Response) => {
  const customerId = req.query.customerId as string;
  res.json(storage.getNotifications(customerId));
});

router.post('/notifications/:id/read', (req: Request, res: Response) => {
  storage.markNotificationAsRead(req.params.id);
  res.json({ success: true });
});

// Analytics
router.get('/analytics', (req: Request, res: Response) => {
  res.json(storage.getAnalytics());
});

// Audit Logs
router.get('/audit-logs', (req: Request, res: Response) => {
  res.json(storage.getAuditLogs());
});

// Automated Test Suite Runner
router.get('/tests/run', async (req: Request, res: Response) => {
  const testReport = await AutomatedTestSuite.runAllTests();
  res.json(testReport);
});

// Reset Demo Data
router.post('/system/reset-demo', (req: Request, res: Response) => {
  storage.resetToDefaults();
  res.json({ success: true, message: 'Platform demo data restored to initial pristine state' });
});

export default router;
