import React, { useState, useEffect } from 'react';
import { useApp } from '../context/AppContext';
import {
  X,
  Sparkles,
  CreditCard,
  Check,
  AlertCircle,
  ArrowRight,
  ShieldCheck,
  Zap,
  Tag,
  Lock
} from 'lucide-react';
import { api } from '../lib/api';
import { BillingInterval } from '../types';

export const ProrationModal: React.FC = () => {
  const {
    selectedPlanForCheckout,
    setSelectedPlanForCheckout,
    currentCustomer,
    subscriptions,
    currentUser,
    refreshAllData,
    showToast
  } = useApp();

  const [interval, setInterval] = useState<BillingInterval>('monthly');
  const [couponCode, setCouponCode] = useState('');
  const [appliedCoupon, setAppliedCoupon] = useState<any>(null);
  const [couponError, setCouponError] = useState('');
  const [quote, setQuote] = useState<any>(null);
  const [loadingQuote, setLoadingQuote] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [selectedCardId, setSelectedCardId] = useState<string>('');

  // Find customer's active subscription if any
  const currentSub = subscriptions.find(
    s => s.customerId === currentCustomer?.id && s.status !== 'canceled'
  );

  useEffect(() => {
    if (selectedPlanForCheckout) {
      setInterval(selectedPlanForCheckout.interval);
      if (currentCustomer && currentCustomer.paymentMethods.length > 0) {
        const defaultCard = currentCustomer.paymentMethods.find(p => p.isDefault) || currentCustomer.paymentMethods[0];
        setSelectedCardId(defaultCard.id);
      }
    }
  }, [selectedPlanForCheckout, currentCustomer]);

  // Recalculate quote whenever plan, interval, or coupon changes
  useEffect(() => {
    if (!selectedPlanForCheckout || !currentSub) {
      // Direct new subscription pricing
      return;
    }

    const fetchQuote = async () => {
      try {
        setLoadingQuote(true);
        const res = await api.quoteProration({
          subscriptionId: currentSub.id,
          newPlanId: selectedPlanForCheckout.plan.id,
          newBillingInterval: interval,
          couponCode: appliedCoupon?.code
        });
        setQuote(res);
      } catch (err: any) {
        console.error('Failed to quote:', err);
      } finally {
        setLoadingQuote(false);
      }
    };

    fetchQuote();
  }, [selectedPlanForCheckout, interval, appliedCoupon, currentSub]);

  if (!selectedPlanForCheckout) return null;

  const targetPlan = selectedPlanForCheckout.plan;
  const isExistingSub = !!currentSub;
  const isSamePlan = currentSub?.planId === targetPlan.id && currentSub?.billingInterval === interval;

  const handleValidateCoupon = async () => {
    if (!couponCode.trim()) return;
    setCouponError('');
    try {
      const res = await api.validateCoupon(couponCode);
      if (res.valid && res.coupon) {
        setAppliedCoupon(res.coupon);
        showToast('success', 'Promo Code Applied', `${res.coupon.name} activated.`);
      } else {
        setCouponError(res.error || 'Invalid promo code');
      }
    } catch {
      setCouponError('Could not validate code');
    }
  };

  const handleConfirmChange = async () => {
    try {
      setSubmitting(true);

      if (currentSub) {
        // Upgrade / Downgrade existing subscription
        await api.changePlan(
          currentSub.id,
          {
            newPlanId: targetPlan.id,
            newBillingInterval: interval,
            couponCode: appliedCoupon?.code
          },
          currentUser?.id
        );
        showToast(
          'success',
          'Plan Updated!',
          `Successfully updated subscription to ${targetPlan.name} (${interval}).`
        );
      } else {
        showToast('info', 'Subscribed', `Plan ${targetPlan.name} created successfully.`);
      }

      await refreshAllData();
      setSelectedPlanForCheckout(null);
    } catch (err: any) {
      showToast('error', 'Checkout Failed', err.message);
    } finally {
      setSubmitting(false);
    }
  };

  // Base costs
  const baseCost = interval === 'yearly' ? targetPlan.priceYearly : targetPlan.priceMonthly;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs animate-in fade-in">
      <div className="relative w-full max-w-xl bg-white dark:bg-slate-900 rounded-xl shadow-xl border border-slate-200 dark:border-slate-800 overflow-hidden flex flex-col max-h-[92vh]">
        {/* Modal Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-800/40">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-lg bg-blue-50 dark:bg-blue-950/50 text-blue-600 dark:text-blue-400">
              <Zap className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-bold text-slate-900 dark:text-white">
                {isExistingSub ? 'Review Plan Change & Proration' : `Subscribe to ${targetPlan.name}`}
              </h3>
              <p className="text-xs text-slate-500">
                {isExistingSub
                  ? `Switching from ${currentSub.planName} (${currentSub.billingInterval})`
                  : 'Select your preferences and payment method'}
              </p>
            </div>
          </div>
          <button
            onClick={() => setSelectedPlanForCheckout(null)}
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Modal Content */}
        <div className="p-6 overflow-y-auto space-y-5 text-slate-800 dark:text-slate-200">
          {/* Target Plan Summary Card */}
          <div className="p-4 rounded-xl border border-blue-200 dark:border-blue-800/60 bg-blue-50/40 dark:bg-blue-950/20">
            <div className="flex items-center justify-between">
              <div>
                <span className="text-xs font-semibold text-blue-600 dark:text-blue-400 uppercase tracking-wide">
                  Selected Tier
                </span>
                <h4 className="text-lg font-bold text-slate-900 dark:text-white mt-0.5">
                  {targetPlan.name}
                </h4>
                <p className="text-xs text-slate-600 dark:text-slate-400 mt-0.5">{targetPlan.tagline}</p>
              </div>
              <div className="text-right">
                <span className="text-2xl font-black text-slate-900 dark:text-white">
                  ${(baseCost / 100).toFixed(0)}
                </span>
                <span className="text-xs text-slate-500">/{interval === 'yearly' ? 'year' : 'month'}</span>
              </div>
            </div>

            {/* Billing Interval Toggle */}
            <div className="mt-4 pt-3 border-t border-blue-100 dark:border-blue-800/40 flex items-center justify-between">
              <span className="text-xs font-medium text-slate-700 dark:text-slate-300">
                Billing Cadence:
              </span>
              <div className="flex items-center bg-white dark:bg-slate-800 p-0.5 rounded-lg border border-slate-200 dark:border-slate-700 text-xs">
                <button
                  type="button"
                  onClick={() => setInterval('monthly')}
                  className={`px-3 py-1 rounded-md font-medium transition-colors ${
                    interval === 'monthly'
                      ? 'bg-blue-600 text-white shadow-xs'
                      : 'text-slate-600 dark:text-slate-400 hover:text-slate-900'
                  }`}
                >
                  Monthly
                </button>
                <button
                  type="button"
                  onClick={() => setInterval('yearly')}
                  className={`px-3 py-1 rounded-md font-medium transition-colors flex items-center gap-1 ${
                    interval === 'yearly'
                      ? 'bg-blue-600 text-white shadow-xs'
                      : 'text-slate-600 dark:text-slate-400 hover:text-slate-900'
                  }`}
                >
                  <span>Annual</span>
                  <span className="text-[10px] px-1 py-0.2 rounded bg-emerald-500 text-white font-bold">
                    Save 20%
                  </span>
                </button>
              </div>
            </div>
          </div>

          {/* Proration Calculation Details */}
          {isExistingSub && quote && (
            <div className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/40 space-y-2.5 text-xs">
              <div className="flex items-center justify-between font-bold text-slate-900 dark:text-white pb-1.5 border-b border-slate-200 dark:border-slate-700">
                <span>Proration Breakdown</span>
                <span className="text-[11px] font-normal text-slate-500">
                  {quote.daysRemaining} days remaining in cycle
                </span>
              </div>

              <div className="flex justify-between text-slate-600 dark:text-slate-400">
                <span>New {targetPlan.name} Plan ({interval}):</span>
                <span className="font-semibold text-slate-900 dark:text-white">
                  ${(quote.newPlanCost / 100).toFixed(2)}
                </span>
              </div>

              {quote.unusedCurrentPlanCredit > 0 && (
                <div className="flex justify-between text-emerald-600 dark:text-emerald-400">
                  <span>Unused Time Credit ({currentSub.planName}):</span>
                  <span>-${(quote.unusedCurrentPlanCredit / 100).toFixed(2)}</span>
                </div>
              )}

              {quote.couponDiscount > 0 && (
                <div className="flex justify-between text-emerald-600 dark:text-emerald-400">
                  <span>Applied Promo Discount:</span>
                  <span>-${(quote.couponDiscount / 100).toFixed(2)}</span>
                </div>
              )}

              {quote.accountCreditApplied > 0 && (
                <div className="flex justify-between text-emerald-600 dark:text-emerald-400">
                  <span>Customer Balance Credit Applied:</span>
                  <span>-${(quote.accountCreditApplied / 100).toFixed(2)}</span>
                </div>
              )}

              <div className="pt-2 border-t border-slate-200 dark:border-slate-700 flex justify-between items-center">
                <div>
                  <span className="text-sm font-bold text-slate-900 dark:text-white">Amount Due Today:</span>
                  <p className="text-[10px] text-slate-500">
                    Next cycle renews at ${(quote.nextRecurringAmount / 100).toFixed(2)} on{' '}
                    {new Date(quote.nextBillingDate).toLocaleDateString()}
                  </p>
                </div>
                <span className="text-lg font-bold text-blue-600 dark:text-blue-400">
                  ${(quote.netDueNow / 100).toFixed(2)}
                </span>
              </div>
            </div>
          )}

          {/* Promo Code Box */}
          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-slate-700 dark:text-slate-300 flex items-center gap-1.5">
              <Tag className="w-3.5 h-3.5 text-blue-600" />
              Promo Code / Coupon (Try: SAVE20, WELCOME50, STARTUP100)
            </label>
            <div className="flex gap-2">
              <input
                type="text"
                value={couponCode}
                onChange={e => setCouponCode(e.target.value.toUpperCase())}
                placeholder="Enter coupon code..."
                disabled={!!appliedCoupon}
                className="flex-1 px-3 py-2 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:outline-none focus:ring-1 focus:ring-blue-600"
              />
              {appliedCoupon ? (
                <button
                  type="button"
                  onClick={() => {
                    setAppliedCoupon(null);
                    setCouponCode('');
                  }}
                  className="px-3 py-2 text-xs font-medium text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/40 rounded-lg transition-colors border border-rose-200 dark:border-rose-800"
                >
                  Remove
                </button>
              ) : (
                <button
                  type="button"
                  onClick={handleValidateCoupon}
                  className="px-4 py-2 text-xs font-semibold bg-slate-800 dark:bg-slate-700 hover:bg-slate-900 text-white rounded-lg transition-colors"
                >
                  Apply
                </button>
              )}
            </div>
            {couponError && (
              <p className="text-[11px] text-rose-500 flex items-center gap-1 mt-1">
                <AlertCircle className="w-3 h-3" />
                {couponError}
              </p>
            )}
            {appliedCoupon && (
              <p className="text-[11px] text-emerald-600 dark:text-emerald-400 flex items-center gap-1 mt-1 font-medium">
                <Check className="w-3.5 h-3.5" />
                {appliedCoupon.name} applied successfully!
              </p>
            )}
          </div>

          {/* Payment Method Selector */}
          <div className="space-y-2">
            <span className="text-xs font-semibold text-slate-700 dark:text-slate-300 flex items-center gap-1.5">
              <CreditCard className="w-3.5 h-3.5 text-blue-600" />
              Charging To
            </span>
            {currentCustomer?.paymentMethods && currentCustomer.paymentMethods.length > 0 ? (
              <div className="space-y-2">
                {currentCustomer.paymentMethods.map(pm => (
                  <label
                    key={pm.id}
                    className={`flex items-center justify-between p-3 rounded-lg border text-xs cursor-pointer transition-all ${
                      selectedCardId === pm.id
                        ? 'border-blue-600 bg-blue-50/40 dark:bg-blue-950/30'
                        : 'border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800/50'
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <input
                        type="radio"
                        name="paymentMethod"
                        checked={selectedCardId === pm.id}
                        onChange={() => setSelectedCardId(pm.id)}
                        className="text-blue-600 focus:ring-blue-600"
                      />
                      <div>
                        <span className="font-semibold text-slate-900 dark:text-white capitalize">
                          {pm.brand} ending in {pm.last4}
                        </span>
                        <p className="text-[10px] text-slate-500">
                          Expires {pm.expMonth}/{pm.expYear} • {pm.cardholderName}
                        </p>
                      </div>
                    </div>
                    {pm.isDefault && (
                      <span className="px-2 py-0.5 text-[10px] font-semibold bg-slate-100 dark:bg-slate-700 text-slate-600 dark:text-slate-300 rounded-full">
                        Default
                      </span>
                    )}
                  </label>
                ))}
              </div>
            ) : (
              <div className="p-3 rounded-lg border border-amber-200 dark:border-amber-900 bg-amber-50 dark:bg-amber-950/20 text-xs text-amber-800 dark:text-amber-200 flex items-center gap-2">
                <AlertCircle className="w-4 h-4 text-amber-500 flex-shrink-0" />
                <span>No saved card found. A test card (Visa •••• 4242) will be auto-attached.</span>
              </div>
            )}
          </div>
        </div>

        {/* Modal Footer */}
        <div className="flex items-center justify-between px-6 py-4 border-t border-slate-100 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/40">
          <div className="flex items-center gap-1.5 text-[11px] text-slate-400">
            <Lock className="w-3.5 h-3.5 text-emerald-500" />
            <span>256-bit SSL Secure Checkout</span>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setSelectedPlanForCheckout(null)}
              className="px-3.5 py-1.5 rounded-lg text-xs font-semibold text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={handleConfirmChange}
              disabled={submitting || loadingQuote || isSamePlan}
              className="px-4 py-2 rounded-lg text-xs font-semibold bg-blue-600 hover:bg-blue-700 text-white shadow-xs transition-all flex items-center gap-1.5 disabled:opacity-50"
            >
              {submitting ? (
                <span>Processing...</span>
              ) : isSamePlan ? (
                <span>Current Plan</span>
              ) : (
                <>
                  <span>Confirm Subscription</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
