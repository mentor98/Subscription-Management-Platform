import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { Tag, Plus, Edit2, Check, X, Shield, Zap, Sliders } from 'lucide-react';
import { Plan } from '../types';
import { api } from '../lib/api';

export const AdminPlans: React.FC = () => {
  const { plans, currentUser, refreshAllData, showToast } = useApp();
  const [createModalOpen, setCreateModalOpen] = useState(false);
  const [editPlan, setEditPlan] = useState<Plan | null>(null);

  const [formData, setFormData] = useState({
    name: '',
    tagline: '',
    description: '',
    priceMonthly: 49,
    priceYearly: 490,
    trialDays: 14,
    apiRequests: 250000,
    seats: 8,
    storageGB: 100,
    slaPercent: 99.9,
    badge: ''
  });

  const handleCreateOrUpdate = async () => {
    if (!formData.name) return;
    try {
      const planPayload: Partial<Plan> = {
        name: formData.name,
        tagline: formData.tagline,
        description: formData.description,
        priceMonthly: formData.priceMonthly * 100,
        priceYearly: formData.priceYearly * 100,
        trialPeriodDays: formData.trialDays,
        badge: formData.badge,
        limits: {
          apiRequestsMonthly: formData.apiRequests,
          seatsIncluded: formData.seats,
          storageGB: formData.storageGB,
          customDomains: 3,
          prioritySupport: true,
          slaPercent: formData.slaPercent
        },
        features: [
          { id: 'f1', name: `${formData.seats} Team Member Seats`, included: true },
          { id: 'f2', name: `${formData.apiRequests.toLocaleString()} Monthly API Calls`, included: true },
          { id: 'f3', name: `${formData.storageGB} GB Cloud Storage`, included: true },
          { id: 'f4', name: `${formData.slaPercent}% Uptime SLA`, included: true }
        ]
      };

      if (editPlan) {
        await api.updatePlan(editPlan.id, planPayload, currentUser?.id);
        showToast('success', 'Plan Updated', `Plan "${formData.name}" updated.`);
      } else {
        await api.createPlan(planPayload, currentUser?.id);
        showToast('success', 'Plan Created', `New tier "${formData.name}" added.`);
      }

      await refreshAllData();
      setCreateModalOpen(false);
      setEditPlan(null);
    } catch (err: any) {
      showToast('error', 'Operation Failed', err.message);
    }
  };

  const openEdit = (p: Plan) => {
    setEditPlan(p);
    setFormData({
      name: p.name,
      tagline: p.tagline,
      description: p.description,
      priceMonthly: Math.round(p.priceMonthly / 100),
      priceYearly: Math.round(p.priceYearly / 100),
      trialDays: p.trialPeriodDays,
      apiRequests: p.limits.apiRequestsMonthly,
      seats: p.limits.seatsIncluded,
      storageGB: p.limits.storageGB,
      slaPercent: p.limits.slaPercent,
      badge: p.badge || ''
    });
    setCreateModalOpen(true);
  };

  return (
    <div className="space-y-6 animate-in fade-in">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-black text-slate-900 dark:text-white tracking-tight">
            Plans, Pricing & Resource Quotas
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            Configure subscription tiers, price points, trial windows, metered limits, and feature permissions.
          </p>
        </div>

        <button
          onClick={() => {
            setEditPlan(null);
            setFormData({
              name: '',
              tagline: '',
              description: '',
              priceMonthly: 49,
              priceYearly: 490,
              trialDays: 14,
              apiRequests: 250000,
              seats: 8,
              storageGB: 100,
              slaPercent: 99.9,
              badge: ''
            });
            setCreateModalOpen(true);
          }}
          className="px-3.5 py-2 rounded-lg text-xs font-semibold bg-blue-600 hover:bg-blue-700 text-white shadow-xs flex items-center gap-1.5 self-start"
        >
          <Plus className="w-4 h-4" />
          Create New Plan Tier
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {plans.map(plan => (
          <div
            key={plan.id}
            className="p-6 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-xs flex flex-col justify-between"
          >
            <div>
              <div className="flex items-center justify-between">
                <h3 className="font-bold text-lg text-slate-900 dark:text-white">{plan.name}</h3>
                {plan.badge && (
                  <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-blue-50 dark:bg-blue-950/60 text-blue-700 dark:text-blue-300 border border-blue-200 dark:border-blue-800">
                    {plan.badge}
                  </span>
                )}
              </div>
              <p className="text-xs text-slate-500 mt-1 min-h-[32px]">{plan.tagline}</p>

              <div className="mt-4 pt-4 border-t border-slate-100 dark:border-slate-800">
                <div className="flex items-baseline gap-1">
                  <span className="text-3xl font-bold text-slate-900 dark:text-white">
                    ${(plan.priceMonthly / 100).toFixed(0)}
                  </span>
                  <span className="text-xs text-slate-500">/ mo</span>
                  <span className="text-xs text-slate-400 ml-2">
                    (${(plan.priceYearly / 100).toFixed(0)} / yr)
                  </span>
                </div>
              </div>

              <div className="mt-5 space-y-2 text-xs">
                <div className="flex justify-between py-1 border-b border-slate-50 dark:border-slate-800/50">
                  <span className="text-slate-500">API Requests:</span>
                  <span className="font-semibold text-slate-900 dark:text-slate-100">
                    {plan.limits.apiRequestsMonthly.toLocaleString()} / mo
                  </span>
                </div>
                <div className="flex justify-between py-1 border-b border-slate-50 dark:border-slate-800/50">
                  <span className="text-slate-500">Team Seats:</span>
                  <span className="font-semibold text-slate-900 dark:text-slate-100">
                    {plan.limits.seatsIncluded} seats
                  </span>
                </div>
                <div className="flex justify-between py-1 border-b border-slate-50 dark:border-slate-800/50">
                  <span className="text-slate-500">Storage:</span>
                  <span className="font-semibold text-slate-900 dark:text-slate-100">
                    {plan.limits.storageGB} GB
                  </span>
                </div>
                <div className="flex justify-between py-1 border-b border-slate-50 dark:border-slate-800/50">
                  <span className="text-slate-500">Trial Period:</span>
                  <span className="font-semibold text-slate-900 dark:text-slate-100">
                    {plan.trialPeriodDays} Days Free
                  </span>
                </div>
                <div className="flex justify-between py-1">
                  <span className="text-slate-500">SLA Guarantee:</span>
                  <span className="font-semibold text-slate-900 dark:text-slate-100">
                    {plan.limits.slaPercent}%
                  </span>
                </div>
              </div>
            </div>

            <div className="mt-6 pt-4 border-t border-slate-100 dark:border-slate-800 flex justify-end">
              <button
                onClick={() => openEdit(plan)}
                className="px-3 py-1.5 rounded-lg text-xs font-semibold text-blue-600 dark:text-blue-400 hover:bg-blue-50 dark:hover:bg-blue-950/40 transition-colors flex items-center gap-1.5"
              >
                <Edit2 className="w-3.5 h-3.5" />
                Edit Plan & Quotas
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* Create / Edit Plan Modal */}
      {createModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs">
          <div className="w-full max-w-lg bg-white dark:bg-slate-900 rounded-xl p-6 shadow-xl border border-slate-200 dark:border-slate-800 space-y-4 max-h-[90vh] overflow-y-auto">
            <h3 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <Sliders className="w-5 h-5 text-blue-600" />
              {editPlan ? `Edit Tier: ${editPlan.name}` : 'Create New Pricing Tier'}
            </h3>

            <div className="grid grid-cols-2 gap-3 text-xs">
              <div className="col-span-2 space-y-1">
                <label className="font-semibold text-slate-700 dark:text-slate-300">Plan Name</label>
                <input
                  type="text"
                  value={formData.name}
                  onChange={e => setFormData({ ...formData, name: e.target.value })}
                  placeholder="e.g. Growth Pro"
                  className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white"
                />
              </div>

              <div className="col-span-2 space-y-1">
                <label className="font-semibold text-slate-700 dark:text-slate-300">Tagline</label>
                <input
                  type="text"
                  value={formData.tagline}
                  onChange={e => setFormData({ ...formData, tagline: e.target.value })}
                  placeholder="Short tagline for pricing page"
                  className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white"
                />
              </div>

              <div className="space-y-1">
                <label className="font-semibold text-slate-700 dark:text-slate-300">Monthly Price ($ USD)</label>
                <input
                  type="number"
                  value={formData.priceMonthly}
                  onChange={e => setFormData({ ...formData, priceMonthly: Number(e.target.value) })}
                  className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white font-bold"
                />
              </div>

              <div className="space-y-1">
                <label className="font-semibold text-slate-700 dark:text-slate-300">Annual Price ($ USD)</label>
                <input
                  type="number"
                  value={formData.priceYearly}
                  onChange={e => setFormData({ ...formData, priceYearly: Number(e.target.value) })}
                  className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white font-bold"
                />
              </div>

              <div className="space-y-1">
                <label className="font-semibold text-slate-700 dark:text-slate-300">Monthly API Quota</label>
                <input
                  type="number"
                  value={formData.apiRequests}
                  onChange={e => setFormData({ ...formData, apiRequests: Number(e.target.value) })}
                  className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white"
                />
              </div>

              <div className="space-y-1">
                <label className="font-semibold text-slate-700 dark:text-slate-300">Included Team Seats</label>
                <input
                  type="number"
                  value={formData.seats}
                  onChange={e => setFormData({ ...formData, seats: Number(e.target.value) })}
                  className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white"
                />
              </div>

              <div className="space-y-1">
                <label className="font-semibold text-slate-700 dark:text-slate-300">Cloud Storage (GB)</label>
                <input
                  type="number"
                  value={formData.storageGB}
                  onChange={e => setFormData({ ...formData, storageGB: Number(e.target.value) })}
                  className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white"
                />
              </div>

              <div className="space-y-1">
                <label className="font-semibold text-slate-700 dark:text-slate-300">Trial Period (Days)</label>
                <input
                  type="number"
                  value={formData.trialDays}
                  onChange={e => setFormData({ ...formData, trialDays: Number(e.target.value) })}
                  className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white"
                />
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-3 border-t border-slate-100 dark:border-slate-800">
              <button
                type="button"
                onClick={() => setCreateModalOpen(false)}
                className="px-3.5 py-1.5 rounded-lg text-xs font-semibold text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleCreateOrUpdate}
                className="px-4 py-1.5 rounded-lg text-xs font-semibold bg-blue-600 hover:bg-blue-700 text-white shadow-xs"
              >
                {editPlan ? 'Save Changes' : 'Create Plan Tier'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
