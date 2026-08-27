import crypto from 'crypto';
import { Plan, Subscription, Customer, Invoice, BillingInterval, Coupon } from './types';
import { storage } from './storage';

export interface ProrationQuote {
  currentPlanName: string;
  newPlanName: string;
  daysRemaining: number;
  totalDaysInPeriod: number;
  unusedCurrentPlanCredit: number; // in cents
  newPlanCost: number; // in cents
  couponDiscount: number; // in cents
  accountCreditApplied: number; // in cents
  netDueNow: number; // in cents
  nextBillingDate: string;
  nextRecurringAmount: number; // in cents
}

export class PaymentGatewayService {
  private secretKey: string;
  private webhookSecret: string;

  constructor() {
    this.secretKey = process.env.STRIPE_SECRET_KEY || 'sk_test_simulated_subflow_gateway_key_99812';
    this.webhookSecret = process.env.STRIPE_WEBHOOK_SECRET || 'whsec_subflow_test_secret_001928';
  }

  // Calculate proration accurately when switching plans mid-cycle
  calculateProration(
    currentSub: Subscription,
    newPlan: Plan,
    newInterval: BillingInterval,
    appliedCoupon?: Coupon,
    customerCredit: number = 0
  ): ProrationQuote {
    const now = new Date();
    const periodStart = new Date(currentSub.currentPeriodStart);
    const periodEnd = new Date(currentSub.currentPeriodEnd);

    const totalDurationMs = Math.max(periodEnd.getTime() - periodStart.getTime(), 1);
    const remainingMs = Math.max(periodEnd.getTime() - now.getTime(), 0);
    const ratioRemaining = Math.min(Math.max(remainingMs / totalDurationMs, 0), 1);

    // Unused credit from current active subscription
    const unusedCurrentPlanCredit = Math.round(currentSub.totalAmount * ratioRemaining);

    // New plan base price
    const baseNewPrice = newInterval === 'yearly' ? newPlan.priceYearly : newPlan.priceMonthly;
    const newPlanCost = baseNewPrice * (currentSub.quantity || 1);

    // Coupon calculation
    let couponDiscount = 0;
    if (appliedCoupon && appliedCoupon.active) {
      if (appliedCoupon.discountType === 'percent') {
        couponDiscount = Math.round((newPlanCost * appliedCoupon.discountValue) / 100);
      } else {
        couponDiscount = Math.min(appliedCoupon.discountValue, newPlanCost);
      }
    }

    const subtotalAfterCoupon = Math.max(newPlanCost - couponDiscount, 0);
    const netCostBeforeCredit = Math.max(subtotalAfterCoupon - unusedCurrentPlanCredit, 0);
    const accountCreditApplied = Math.min(customerCredit, netCostBeforeCredit);
    const netDueNow = Math.max(netCostBeforeCredit - accountCreditApplied, 0);

    return {
      currentPlanName: currentSub.planName,
      newPlanName: newPlan.name,
      daysRemaining: Math.ceil(remainingMs / (1000 * 60 * 60 * 24)),
      totalDaysInPeriod: Math.ceil(totalDurationMs / (1000 * 60 * 60 * 24)),
      unusedCurrentPlanCredit,
      newPlanCost,
      couponDiscount,
      accountCreditApplied,
      netDueNow,
      nextBillingDate: new Date(
        now.getTime() + (newInterval === 'yearly' ? 365 : 30) * 24 * 3600 * 1000
      ).toISOString(),
      nextRecurringAmount: subtotalAfterCoupon
    };
  }

  // Generate a simulated cryptographic webhook signature
  generateSignature(payload: string, timestamp: number = Math.floor(Date.now() / 1000)): string {
    const signedPayload = `${timestamp}.${payload}`;
    const hmac = crypto.createHmac('sha256', this.webhookSecret).update(signedPayload).digest('hex');
    return `t=${timestamp},v1=${hmac}`;
  }

  // Verify simulated or live webhook signatures
  verifyWebhookSignature(payload: string, headerSignature: string): boolean {
    if (!headerSignature) return false;
    try {
      const parts = headerSignature.split(',');
      const tPart = parts.find(p => p.startsWith('t='));
      const v1Part = parts.find(p => p.startsWith('v1='));
      if (!tPart || !v1Part) return false;

      const timestamp = parseInt(tPart.replace('t=', ''), 10);
      const signature = v1Part.replace('v1=', '');

      const expected = this.generateSignature(payload, timestamp);
      const expectedV1 = expected.split(',')[1].replace('v1=', '');

      return crypto.timingSafeEqual(Buffer.from(signature), Buffer.from(expectedV1));
    } catch {
      return false;
    }
  }

  // Dispatch webhook event to registered external webhook sinks & store log
  dispatchWebhookEvent(eventType: string, eventData: Record<string, any>, endpointUrl = 'https://api.subscriber.io/webhooks') {
    const payloadString = JSON.stringify(eventData);
    const signature = this.generateSignature(payloadString);

    const event = storage.createWebhookEvent({
      type: eventType,
      data: eventData,
      signature,
      deliveryStatus: 'delivered',
      attempts: 1,
      responseCode: 200,
      responseBody: JSON.stringify({ status: 'ok', eventId: `evt_${Date.now()}` }),
      endpointUrl
    });

    return event;
  }

  // Process a simulated charge
  processCharge(
    customer: Customer,
    amountInCents: number,
    description: string
  ): { success: boolean; chargeId: string; failureReason?: string } {
    const defaultPm = customer.paymentMethods.find(p => p.isDefault) || customer.paymentMethods[0];

    if (!defaultPm) {
      return {
        success: false,
        chargeId: `ch_failed_${Date.now()}`,
        failureReason: 'No payment method on file'
      };
    }

    // If card ends with 0002 or past due test simulate decline
    if (defaultPm.last4 === '0002') {
      return {
        success: false,
        chargeId: `ch_failed_${Date.now()}`,
        failureReason: 'card_declined_insufficient_funds'
      };
    }

    return {
      success: true,
      chargeId: `ch_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`
    };
  }
}

export const paymentGateway = new PaymentGatewayService();
