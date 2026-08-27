import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import {
  X,
  AlertTriangle,
  Gift,
  PauseCircle,
  CheckCircle2,
  ArrowRight,
  ShieldAlert
} from 'lucide-react';
import { api } from '../lib/api';

export const CancellationModal: React.FC = () => {
  const {
    retentionModalOpen,
    setRetentionModalOpen,
    currentCustomer,
    subscriptions,
    currentUser,
    refreshAllData,
    showToast
  } = useApp();

  const [step, setStep] = useState<'survey' | 'retention' | 'confirm'>('survey');
  const [reason, setReason] = useState<string>('pricing');
  const [feedback, setFeedback] = useState<string>('');
  const [cancelImmediately, setCancelImmediately] = useState<boolean>(false);
  const [processing, setProcessing] = useState<boolean>(false);

  const currentSub = subscriptions.find(
    s => s.customerId === currentCustomer?.id && s.status !== 'canceled'
  );

  if (!retentionModalOpen || !currentSub) return null;

  const handleApplyRetentionDiscount = async () => {
    try {
      setProcessing(true);
      await api.changePlan(
        currentSub.id,
        {
          newPlanId: currentSub.planId,
          newBillingInterval: currentSub.billingInterval,
          couponCode: 'SAVE20'
        },
        currentUser?.id
      );
      showToast('success', '20% Retention Discount Applied!', 'Your next renewals will include a 20% discount.');
      await refreshAllData();
      setRetentionModalOpen(false);
    } catch (err: any) {
      showToast('error', 'Failed to apply discount', err.message);
    } finally {
      setProcessing(false);
    }
  };

  const handlePauseSubscription = async () => {
    try {
      setProcessing(true);
      const resumeDate = new Date(Date.now() + 60 * 24 * 3600 * 1000).toISOString();
      await api.pauseSubscription(currentSub.id, { resumeDate }, currentUser?.id);
      showToast('info', 'Subscription Paused', 'Your subscription is paused for 60 days. You will not be billed.');
      await refreshAllData();
      setRetentionModalOpen(false);
    } catch (err: any) {
      showToast('error', 'Failed to pause subscription', err.message);
    } finally {
      setProcessing(false);
    }
  };

  const handleFinalCancel = async () => {
    try {
      setProcessing(true);
      await api.cancelSubscription(
        currentSub.id,
        {
          cancelImmediately,
          reason: `${reason}: ${feedback || 'None provided'}`
        },
        currentUser?.id
      );
      showToast(
        'warning',
        cancelImmediately ? 'Subscription Canceled' : 'Cancellation Scheduled',
        cancelImmediately
          ? 'Your plan was canceled immediately.'
          : `You will retain access until ${new Date(currentSub.currentPeriodEnd).toLocaleDateString()}.`
      );
      await refreshAllData();
      setRetentionModalOpen(false);
    } catch (err: any) {
      showToast('error', 'Cancellation Failed', err.message);
    } finally {
      setProcessing(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs animate-in fade-in">
      <div className="relative w-full max-w-lg bg-white dark:bg-slate-900 rounded-xl shadow-xl border border-slate-200 dark:border-slate-800 overflow-hidden flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100 dark:border-slate-800 bg-slate-50/60 dark:bg-slate-800/40">
          <div className="flex items-center gap-2 text-rose-600 dark:text-rose-400">
            <ShieldAlert className="w-5 h-5" />
            <h3 className="text-base font-bold text-slate-900 dark:text-white">
              Cancel Subscription ({currentSub.planName})
            </h3>
          </div>
          <button
            onClick={() => setRetentionModalOpen(false)}
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Content Steps */}
        <div className="p-6 space-y-4 text-xs text-slate-800 dark:text-slate-200">
          {step === 'survey' && (
            <div className="space-y-4">
              <p className="text-slate-600 dark:text-slate-400 text-xs leading-relaxed">
                We're sorry to see you go. Before you cancel, please let us know why you're leaving so we can improve:
              </p>

              <div className="space-y-2">
                {[
                  { id: 'pricing', label: 'It is too expensive for our current team budget' },
                  { id: 'missing_feature', label: 'Missing key features or integrations we require' },
                  { id: 'temporary', label: 'Just taking a temporary break / seasonal project' },
                  { id: 'competitor', label: 'Switching to an alternative platform' },
                  { id: 'other', label: 'Other reasons' }
                ].map(item => (
                  <label
                    key={item.id}
                    className={`flex items-center gap-2.5 p-3 rounded-lg border cursor-pointer transition-colors ${
                      reason === item.id
                        ? 'border-blue-600 bg-blue-50/50 dark:bg-blue-950/30 text-blue-900 dark:text-blue-200 font-medium'
                        : 'border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800/50'
                    }`}
                  >
                    <input
                      type="radio"
                      name="cancel_reason"
                      checked={reason === item.id}
                      onChange={() => setReason(item.id)}
                      className="text-blue-600 focus:ring-blue-600"
                    />
                    <span>{item.label}</span>
                  </label>
                ))}
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-slate-500 mb-1">
                  Additional Feedback (Optional)
                </label>
                <textarea
                  rows={2}
                  value={feedback}
                  onChange={e => setFeedback(e.target.value)}
                  placeholder="How can we make SubFlow better for you?"
                  className="w-full p-2.5 rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-800 text-xs focus:ring-1 focus:ring-blue-600 focus:outline-none"
                />
              </div>

              <div className="pt-2 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setRetentionModalOpen(false)}
                  className="px-3.5 py-1.5 rounded-lg font-semibold text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800"
                >
                  Keep My Plan
                </button>
                <button
                  type="button"
                  onClick={() => setStep('retention')}
                  className="px-4 py-1.5 rounded-lg font-semibold bg-slate-900 dark:bg-slate-700 text-white hover:bg-slate-800 flex items-center gap-1.5"
                >
                  <span>Continue</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          )}

          {step === 'retention' && (
            <div className="space-y-4">
              <div className="p-4 rounded-lg border border-blue-200 dark:border-blue-800 bg-blue-50/60 dark:bg-blue-950/40 space-y-3">
                <div className="flex items-start gap-3">
                  <div className="p-2 rounded-lg bg-blue-600 text-white flex-shrink-0">
                    <Gift className="w-5 h-5" />
                  </div>
                  <div>
                    <h4 className="font-bold text-sm text-slate-900 dark:text-white">
                      Special Offer: 20% Off For 3 Months
                    </h4>
                    <p className="text-xs text-slate-600 dark:text-slate-300 mt-1 leading-relaxed">
                      Stay with SubFlow and we will automatically apply a 20% discount on your next renewals to help with your budget.
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={handleApplyRetentionDiscount}
                  disabled={processing}
                  className="w-full py-2 px-4 rounded-lg bg-blue-600 hover:bg-blue-700 text-white font-semibold text-xs shadow-xs transition-colors flex items-center justify-center gap-1.5"
                >
                  <CheckCircle2 className="w-4 h-4" />
                  Claim 20% Discount & Keep Plan
                </button>
              </div>

              <div className="p-4 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/40 space-y-2">
                <div className="flex items-center gap-2.5">
                  <PauseCircle className="w-4 h-4 text-sky-500" />
                  <span className="font-bold text-slate-900 dark:text-white">Need a break? Pause instead</span>
                </div>
                <p className="text-xs text-slate-500">
                  Pause your subscription for 60 days. Keep your saved configurations, data, and API keys intact without charges.
                </p>
                <button
                  type="button"
                  onClick={handlePauseSubscription}
                  disabled={processing}
                  className="py-1.5 px-3 rounded-lg border border-slate-300 dark:border-slate-700 hover:bg-slate-200 dark:hover:bg-slate-700 text-xs font-semibold text-slate-800 dark:text-slate-200"
                >
                  Pause Billing for 60 Days
                </button>
              </div>

              <div className="pt-2 flex items-center justify-between border-t border-slate-100 dark:border-slate-800">
                <button
                  type="button"
                  onClick={() => setStep('survey')}
                  className="text-slate-500 hover:text-slate-800 dark:hover:text-slate-200 font-semibold"
                >
                  Back
                </button>
                <button
                  type="button"
                  onClick={() => setStep('confirm')}
                  className="text-rose-600 dark:text-rose-400 font-semibold hover:underline"
                >
                  No thanks, proceed to cancel
                </button>
              </div>
            </div>
          )}

          {step === 'confirm' && (
            <div className="space-y-4">
              <div className="p-3.5 rounded-lg border border-rose-200 dark:border-rose-900 bg-rose-50 dark:bg-rose-950/20 text-rose-800 dark:text-rose-200 text-xs space-y-1">
                <span className="font-bold flex items-center gap-1.5">
                  <AlertTriangle className="w-4 h-4 text-rose-500" />
                  Important details regarding cancellation:
                </span>
                <p className="leading-relaxed">
                  Upon cancellation, access to premium quotas (500k API calls, team seats, SLAs) will revert to free tier limits.
                </p>
              </div>

              <div className="space-y-2">
                <label className="flex items-center gap-2.5 p-3 rounded-lg border border-slate-200 dark:border-slate-800 cursor-pointer">
                  <input
                    type="radio"
                    name="cancel_timing"
                    checked={!cancelImmediately}
                    onChange={() => setCancelImmediately(false)}
                    className="text-blue-600 focus:ring-blue-600"
                  />
                  <div>
                    <span className="font-semibold text-slate-900 dark:text-white">
                      Cancel at period end ({new Date(currentSub.currentPeriodEnd).toLocaleDateString()})
                    </span>
                    <p className="text-[10px] text-slate-500">Recommended: Retain paid features until your current term expires.</p>
                  </div>
                </label>

                <label className="flex items-center gap-2.5 p-3 rounded-lg border border-slate-200 dark:border-slate-800 cursor-pointer">
                  <input
                    type="radio"
                    name="cancel_timing"
                    checked={cancelImmediately}
                    onChange={() => setCancelImmediately(true)}
                    className="text-blue-600 focus:ring-blue-600"
                  />
                  <div>
                    <span className="font-semibold text-slate-900 dark:text-white">
                      Cancel Immediately
                    </span>
                    <p className="text-[10px] text-slate-500">Service terms end right now without proration refund.</p>
                  </div>
                </label>
              </div>

              <div className="pt-3 flex items-center justify-between border-t border-slate-100 dark:border-slate-800">
                <button
                  type="button"
                  onClick={() => setStep('retention')}
                  className="text-slate-500 hover:text-slate-800 font-semibold"
                >
                  Back
                </button>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => setRetentionModalOpen(false)}
                    className="px-3.5 py-1.5 rounded-lg font-semibold text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"
                  >
                    Never Mind
                  </button>
                  <button
                    type="button"
                    onClick={handleFinalCancel}
                    disabled={processing}
                    className="px-4 py-1.5 rounded-lg font-semibold bg-rose-600 hover:bg-rose-700 text-white shadow-xs transition-colors disabled:opacity-50"
                  >
                    {processing ? 'Canceling...' : 'Confirm Cancellation'}
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
