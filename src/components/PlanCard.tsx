import React from 'react';
import { Plan, BillingInterval, Subscription } from '../types';
import { Check, X, Zap, Shield, ArrowRight } from 'lucide-react';
import { useApp } from '../context/AppContext';

interface PlanCardProps {
  plan: Plan;
  interval: BillingInterval;
  currentSubscription?: Subscription;
  onSelect: (plan: Plan, interval: BillingInterval) => void;
}

export const PlanCard: React.FC<PlanCardProps> = ({
  plan,
  interval,
  currentSubscription,
  onSelect
}) => {
  const isCurrentPlan = currentSubscription?.planId === plan.id;
  const isCurrentInterval = isCurrentPlan && currentSubscription?.billingInterval === interval;
  const price = interval === 'yearly' ? plan.priceYearly : plan.priceMonthly;
  const monthlyEquiv = interval === 'yearly' ? Math.round(plan.priceYearly / 12) : plan.priceMonthly;

  const isPopular = plan.badge === 'Most Popular' || plan.badge === 'Popular';

  return (
    <div
      className={`relative flex flex-col rounded-xl p-6 transition-all duration-200 border ${
        isPopular
          ? 'border-blue-600 dark:border-blue-500 shadow-sm bg-white dark:bg-slate-900 ring-1 ring-blue-600/30'
          : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 hover:border-slate-300 dark:hover:border-slate-700 shadow-xs'
      }`}
    >
      {plan.badge && (
        <div className="absolute -top-3 left-6">
          <span className={`px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider rounded-full shadow-xs ${
            isPopular
              ? 'bg-blue-600 text-white'
              : 'bg-slate-900 text-white dark:bg-slate-100 dark:text-slate-900'
          }`}>
            {plan.badge}
          </span>
        </div>
      )}

      {/* Plan Header */}
      <div className="mb-4">
        <h3 className="text-xl font-bold text-slate-900 dark:text-white tracking-tight">
          {plan.name}
        </h3>
        <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 min-h-[32px]">
          {plan.tagline}
        </p>
      </div>

      {/* Pricing Header */}
      <div className="mb-6 pb-6 border-b border-slate-100 dark:border-slate-800">
        <div className="flex items-baseline gap-1">
          <span className="text-3xl font-bold tracking-tight text-slate-900 dark:text-white">
            ${(monthlyEquiv / 100).toFixed(0)}
          </span>
          <span className="text-xs text-slate-500 dark:text-slate-400 font-medium">/ month</span>
        </div>
        <p className="text-[11px] text-slate-400 mt-1">
          {interval === 'yearly'
            ? `Billed annually ($${(price / 100).toFixed(0)} / yr)`
            : 'Billed monthly, cancel anytime'}
        </p>
      </div>

      {/* Primary Quotas Highlights */}
      <div className="space-y-2 mb-6 text-xs">
        <div className="flex justify-between py-1 border-b border-slate-50 dark:border-slate-800/60">
          <span className="text-slate-500 dark:text-slate-400">Monthly API Calls:</span>
          <span className="font-semibold text-slate-900 dark:text-slate-100">
            {plan.limits.apiRequestsMonthly.toLocaleString()}
          </span>
        </div>
        <div className="flex justify-between py-1 border-b border-slate-50 dark:border-slate-800/60">
          <span className="text-slate-500 dark:text-slate-400">Team Seats:</span>
          <span className="font-semibold text-slate-900 dark:text-slate-100">
            {plan.limits.seatsIncluded} included
          </span>
        </div>
        <div className="flex justify-between py-1 border-b border-slate-50 dark:border-slate-800/60">
          <span className="text-slate-500 dark:text-slate-400">Cloud Storage:</span>
          <span className="font-semibold text-slate-900 dark:text-slate-100">
            {plan.limits.storageGB} GB
          </span>
        </div>
        <div className="flex justify-between py-1">
          <span className="text-slate-500 dark:text-slate-400">Uptime SLA:</span>
          <span className="font-semibold text-slate-900 dark:text-slate-100">
            {plan.limits.slaPercent}%
          </span>
        </div>
      </div>

      {/* Feature Bullet List */}
      <div className="flex-1 space-y-2.5 mb-6 text-xs">
        <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block mb-2">
          Features Included
        </span>
        {plan.features.map(f => (
          <div key={f.id} className="flex items-start gap-2.5">
            {f.included ? (
              <Check className="w-4 h-4 text-emerald-600 flex-shrink-0 mt-0.5" />
            ) : (
              <X className="w-4 h-4 text-slate-300 dark:text-slate-600 flex-shrink-0 mt-0.5" />
            )}
            <span
              className={`${
                f.included
                  ? 'text-slate-700 dark:text-slate-200 font-medium'
                  : 'text-slate-400 dark:text-slate-500 line-through'
              }`}
            >
              {f.name}
            </span>
          </div>
        ))}
      </div>

      {/* Call to Action */}
      <button
        onClick={() => onSelect(plan, interval)}
        disabled={isCurrentInterval}
        className={`w-full py-2 px-4 rounded-lg text-xs font-semibold transition-colors flex items-center justify-center gap-2 ${
          isCurrentInterval
            ? 'bg-slate-100 dark:bg-slate-800 text-slate-400 dark:text-slate-500 cursor-default'
            : isPopular
            ? 'bg-blue-600 hover:bg-blue-700 text-white shadow-xs'
            : 'bg-slate-900 hover:bg-slate-800 dark:bg-slate-800 dark:hover:bg-slate-700 text-white'
        }`}
      >
        {isCurrentInterval ? (
          <span>Current Active Plan</span>
        ) : isCurrentPlan ? (
          <span>Switch to {interval === 'yearly' ? 'Annual' : 'Monthly'}</span>
        ) : currentSubscription ? (
          <>
            <span>Upgrade / Downgrade</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </>
        ) : (
          <>
            <span>Get Started with {plan.name}</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </>
        )}
      </button>
    </div>
  );
};
