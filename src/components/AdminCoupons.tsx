import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { Tag, Plus, Check, X, Sparkles, Percent, DollarSign, Calendar } from 'lucide-react';
import { api } from '../lib/api';

export const AdminCoupons: React.FC = () => {
  const { coupons, currentUser, refreshAllData, showToast } = useApp();
  const [createOpen, setCreateOpen] = useState(false);
  const [code, setCode] = useState('');
  const [name, setName] = useState('');
  const [discountType, setDiscountType] = useState<'percent' | 'amount'>('percent');
  const [discountValue, setDiscountValue] = useState(20);
  const [maxRedemptions, setMaxRedemptions] = useState(100);
  const [duration, setDuration] = useState<'once' | 'repeating' | 'forever'>('repeating');

  const handleCreateCoupon = async () => {
    if (!code.trim()) return;
    try {
      await api.createCoupon(
        {
          code: code.trim().toUpperCase(),
          name: name || `${code.toUpperCase()} Promotion`,
          discountType,
          discountValue: discountType === 'percent' ? Number(discountValue) : Number(discountValue) * 100,
          duration,
          durationInMonths: duration === 'repeating' ? 12 : undefined,
          maxRedemptions: Number(maxRedemptions),
          validUntil: new Date(Date.now() + 365 * 24 * 3600 * 1000).toISOString()
        },
        currentUser?.id
      );
      showToast('success', 'Coupon Created', `Promo code ${code.toUpperCase()} is active.`);
      await refreshAllData();
      setCreateOpen(false);
      setCode('');
      setName('');
    } catch (err: any) {
      showToast('error', 'Creation Failed', err.message);
    }
  };

  return (
    <div className="space-y-6 animate-in fade-in">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-black text-slate-900 dark:text-white tracking-tight">
            Coupons, Promo Codes & Retention Grants
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            Manage promotional campaigns, percentage/flat discounts, redemption limits, and automatic billing adjustments.
          </p>
        </div>

        <button
          onClick={() => setCreateOpen(true)}
          className="px-3.5 py-2 rounded-lg text-xs font-semibold bg-blue-600 hover:bg-blue-700 text-white shadow-xs flex items-center gap-1.5 self-start"
        >
          <Plus className="w-4 h-4" />
          Create Promo Code
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {coupons.map(coupon => (
          <div
            key={coupon.id}
            className="p-5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-xs flex flex-col justify-between"
          >
            <div>
              <div className="flex items-center justify-between">
                <span className="font-mono font-bold text-xs text-blue-700 dark:text-blue-300 bg-blue-50 dark:bg-blue-950/60 px-2.5 py-1 rounded-md border border-blue-200 dark:border-blue-800">
                  {coupon.code}
                </span>
                <span className="px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-emerald-50 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800">
                  Active
                </span>
              </div>
              <h4 className="font-bold text-sm text-slate-900 dark:text-white mt-3">{coupon.name}</h4>

              <div className="mt-4 pt-3 border-t border-slate-100 dark:border-slate-800 space-y-1.5 text-xs">
                <div className="flex justify-between text-slate-600 dark:text-slate-400">
                  <span>Discount Value:</span>
                  <span className="font-bold text-slate-900 dark:text-white">
                    {coupon.discountType === 'percent'
                      ? `${coupon.discountValue}% OFF`
                      : `$${(coupon.discountValue / 100).toFixed(2)} OFF`}
                  </span>
                </div>
                <div className="flex justify-between text-slate-600 dark:text-slate-400">
                  <span>Duration:</span>
                  <span className="capitalize font-medium text-slate-900 dark:text-white">
                    {coupon.duration} {coupon.durationInMonths ? `(${coupon.durationInMonths} mo)` : ''}
                  </span>
                </div>
                <div className="flex justify-between text-slate-600 dark:text-slate-400">
                  <span>Redemptions:</span>
                  <span className="font-semibold text-slate-900 dark:text-white">
                    {coupon.timesRedeemed} / {coupon.maxRedemptions} used
                  </span>
                </div>
              </div>
            </div>

            <div className="mt-4 pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-[11px] text-slate-400">
              <span>Expires: {new Date(coupon.validUntil).toLocaleDateString()}</span>
            </div>
          </div>
        ))}
      </div>

      {createOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs">
          <div className="w-full max-w-md bg-white dark:bg-slate-900 rounded-xl p-6 shadow-xl border border-slate-200 dark:border-slate-800 space-y-4">
            <h3 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <Sparkles className="w-5 h-5 text-blue-600" />
              Create Promo Code
            </h3>

            <div className="space-y-3 text-xs">
              <div className="space-y-1">
                <label className="font-semibold text-slate-700 dark:text-slate-300">Coupon Code</label>
                <input
                  type="text"
                  value={code}
                  onChange={e => setCode(e.target.value.toUpperCase())}
                  placeholder="e.g. SUMMER25"
                  className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white font-mono font-bold"
                />
              </div>

              <div className="space-y-1">
                <label className="font-semibold text-slate-700 dark:text-slate-300">Campaign Name</label>
                <input
                  type="text"
                  value={name}
                  onChange={e => setName(e.target.value)}
                  placeholder="e.g. Summer Scale 25% Off"
                  className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white"
                />
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div className="space-y-1">
                  <label className="font-semibold text-slate-700 dark:text-slate-300">Type</label>
                  <select
                    value={discountType}
                    onChange={e => setDiscountType(e.target.value as any)}
                    className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white"
                  >
                    <option value="percent">Percentage (%)</option>
                    <option value="amount">Fixed Amount ($)</option>
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="font-semibold text-slate-700 dark:text-slate-300">
                    {discountType === 'percent' ? 'Discount %' : 'Amount ($ USD)'}
                  </label>
                  <input
                    type="number"
                    value={discountValue}
                    onChange={e => setDiscountValue(Number(e.target.value))}
                    className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white font-bold"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div className="space-y-1">
                  <label className="font-semibold text-slate-700 dark:text-slate-300">Duration</label>
                  <select
                    value={duration}
                    onChange={e => setDuration(e.target.value as any)}
                    className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white"
                  >
                    <option value="repeating">Repeating (12 Months)</option>
                    <option value="once">Once (First Invoice)</option>
                    <option value="forever">Forever</option>
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="font-semibold text-slate-700 dark:text-slate-300">Max Redemptions</label>
                  <input
                    type="number"
                    value={maxRedemptions}
                    onChange={e => setMaxRedemptions(Number(e.target.value))}
                    className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white"
                  />
                </div>
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-3 border-t border-slate-100 dark:border-slate-800">
              <button
                type="button"
                onClick={() => setCreateOpen(false)}
                className="px-3.5 py-1.5 rounded-lg text-xs font-semibold text-slate-600 dark:text-slate-400 hover:bg-slate-100"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleCreateCoupon}
                className="px-4 py-1.5 rounded-lg text-xs font-semibold bg-blue-600 hover:bg-blue-700 text-white shadow-xs"
              >
                Publish Coupon
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
