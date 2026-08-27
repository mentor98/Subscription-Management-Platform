import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import {
  Search,
  Filter,
  CreditCard,
  CheckCircle2,
  Clock,
  AlertTriangle,
  PauseCircle,
  XCircle,
  MoreVertical,
  Zap,
  ArrowUpDown,
  RefreshCw,
  Users,
  Building
} from 'lucide-react';
import { api } from '../lib/api';
import { Subscription, SubscriptionStatus } from '../types';

export const AdminSubscriptions: React.FC = () => {
  const {
    subscriptions,
    plans,
    allCustomers,
    currentUser,
    refreshAllData,
    showToast,
    setSelectedPlanForCheckout,
    setCurrentCustomer,
    setActiveView
  } = useApp();

  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [activeActionSubId, setActiveActionSubId] = useState<string | null>(null);
  const [seatEditSub, setSeatEditSub] = useState<{ id: string; quantity: number } | null>(null);

  const filteredSubs = subscriptions.filter(sub => {
    const matchesSearch =
      sub.customerName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      sub.customerEmail.toLowerCase().includes(searchTerm.toLowerCase()) ||
      sub.planName.toLowerCase().includes(searchTerm.toLowerCase());

    const matchesStatus = statusFilter === 'all' || sub.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const getStatusBadge = (status: SubscriptionStatus, cancelAtEnd?: boolean) => {
    if (cancelAtEnd) {
      return (
        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-amber-50 text-amber-700 dark:bg-amber-950/40 dark:text-amber-300 border border-amber-200 dark:border-amber-800">
          <Clock className="w-3 h-3" />
          Canceling
        </span>
      );
    }
    switch (status) {
      case 'active':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-emerald-50 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800">
            <CheckCircle2 className="w-3 h-3" />
            Active
          </span>
        );
      case 'trialing':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-sky-50 text-sky-700 dark:bg-sky-950/40 dark:text-sky-300 border border-sky-200 dark:border-sky-800">
            <Clock className="w-3 h-3" />
            Trialing
          </span>
        );
      case 'past_due':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-rose-50 text-rose-700 dark:bg-rose-950/40 dark:text-rose-300 border border-rose-200 dark:border-rose-800">
            <AlertTriangle className="w-3 h-3" />
            Past Due
          </span>
        );
      case 'paused':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-purple-50 text-purple-700 dark:bg-purple-950/40 dark:text-purple-300 border border-purple-200 dark:border-purple-800">
            <PauseCircle className="w-3 h-3" />
            Paused
          </span>
        );
      case 'canceled':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-400">
            <XCircle className="w-3 h-3" />
            Canceled
          </span>
        );
      default:
        return <span>{status}</span>;
    }
  };

  const handlePause = async (sub: Subscription) => {
    try {
      await api.pauseSubscription(sub.id, {}, currentUser?.id);
      showToast('info', 'Subscription Paused', `Paused billing for ${sub.customerName}`);
      await refreshAllData();
      setActiveActionSubId(null);
    } catch (err: any) {
      showToast('error', 'Action Failed', err.message);
    }
  };

  const handleResume = async (sub: Subscription) => {
    try {
      await api.resumeSubscription(sub.id, currentUser?.id);
      showToast('success', 'Subscription Resumed', `Active billing resumed for ${sub.customerName}`);
      await refreshAllData();
      setActiveActionSubId(null);
    } catch (err: any) {
      showToast('error', 'Action Failed', err.message);
    }
  };

  const handleCancelImmediate = async (sub: Subscription) => {
    if (!window.confirm(`Are you sure you want to cancel ${sub.customerName}'s subscription immediately?`)) {
      return;
    }
    try {
      await api.cancelSubscription(sub.id, { cancelImmediately: true, reason: 'Admin canceled' }, currentUser?.id);
      showToast('warning', 'Subscription Canceled', `Canceled subscription for ${sub.customerName}`);
      await refreshAllData();
      setActiveActionSubId(null);
    } catch (err: any) {
      showToast('error', 'Action Failed', err.message);
    }
  };

  const handleSaveSeats = async () => {
    if (!seatEditSub) return;
    try {
      await api.updateQuantity(seatEditSub.id, seatEditSub.quantity, currentUser?.id);
      showToast('success', 'Seats Updated', `Allocated ${seatEditSub.quantity} team seats.`);
      await refreshAllData();
      setSeatEditSub(null);
    } catch (err: any) {
      showToast('error', 'Update Failed', err.message);
    }
  };

  return (
    <div className="space-y-6 animate-in fade-in">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-black text-slate-900 dark:text-white tracking-tight">
            Subscription Lifecycle Management
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            Monitor subscriber states, proration terms, renewals, seat allocations, and dunning workflows.
          </p>
        </div>

        {/* Search & Filter Bar */}
        <div className="flex items-center gap-2 flex-wrap">
          <div className="relative">
            <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={searchTerm}
              onChange={e => setSearchTerm(e.target.value)}
              placeholder="Search subscriber, email, plan..."
              className="pl-8 pr-3 py-1.5 text-xs rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-900 dark:text-white focus:outline-none focus:ring-1 focus:ring-blue-600 w-56"
            />
          </div>

          <div className="flex items-center bg-slate-100 dark:bg-slate-800 p-0.5 rounded-lg border border-slate-200 dark:border-slate-700 text-xs">
            {['all', 'active', 'trialing', 'past_due', 'paused'].map(status => (
              <button
                key={status}
                onClick={() => setStatusFilter(status)}
                className={`px-3 py-1 rounded-md font-semibold capitalize transition-all ${
                  statusFilter === status
                    ? 'bg-white dark:bg-slate-700 text-slate-900 dark:text-white shadow-xs'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900'
                }`}
              >
                {status.replace('_', ' ')}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Subscriptions Table */}
      <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-xs">
            <thead>
              <tr className="bg-slate-50/70 dark:bg-slate-800/40 text-slate-500 dark:text-slate-400 border-b border-slate-200 dark:border-slate-800 text-left font-semibold">
                <th className="py-3 px-4">Customer & Account</th>
                <th className="py-3 px-4">Plan & Billing Interval</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-4">Quantity (Seats)</th>
                <th className="py-3 px-4">Recurring MRR</th>
                <th className="py-3 px-4">Current Period End</th>
                <th className="py-3 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {filteredSubs.map(sub => {
                const isMonthly = sub.billingInterval === 'monthly';
                const recurringCents = isMonthly ? sub.totalAmount : Math.round(sub.totalAmount / 12);
                const cust = allCustomers.find(c => c.id === sub.customerId);

                return (
                  <tr key={sub.id} className="hover:bg-slate-50/60 dark:hover:bg-slate-800/30 transition-colors">
                    {/* Customer */}
                    <td className="py-3.5 px-4">
                      <div className="flex items-center gap-2.5">
                        <div className="w-8 h-8 rounded-lg bg-blue-50 dark:bg-blue-950/60 text-blue-600 dark:text-blue-400 flex items-center justify-center font-bold text-xs border border-blue-100 dark:border-blue-900">
                          {sub.customerName.charAt(0)}
                        </div>
                        <div>
                          <div className="font-bold text-slate-900 dark:text-white flex items-center gap-1.5">
                            <span>{sub.customerName}</span>
                            {cust?.company && (
                              <span className="text-[10px] font-normal text-slate-400">
                                ({cust.company})
                              </span>
                            )}
                          </div>
                          <span className="text-[11px] text-slate-400">{sub.customerEmail}</span>
                        </div>
                      </div>
                    </td>

                    {/* Plan */}
                    <td className="py-3.5 px-4">
                      <div className="font-bold text-slate-900 dark:text-white flex items-center gap-1.5">
                        <Zap className="w-3.5 h-3.5 text-blue-600" />
                        <span>{sub.planName}</span>
                      </div>
                      <span className="text-[10px] text-slate-500 capitalize">
                        {sub.billingInterval} billing (${(sub.totalAmount / 100).toFixed(2)}/cycle)
                      </span>
                    </td>

                    {/* Status */}
                    <td className="py-3.5 px-4">
                      {getStatusBadge(sub.status, sub.cancelAtPeriodEnd)}
                    </td>

                    {/* Seats / Quantity */}
                    <td className="py-3.5 px-4">
                      <button
                        onClick={() => setSeatEditSub({ id: sub.id, quantity: sub.quantity || 1 })}
                        className="flex items-center gap-1.5 px-2 py-1 rounded-md bg-slate-100 dark:bg-slate-800 hover:bg-blue-50 dark:hover:bg-blue-950/40 text-slate-700 dark:text-slate-300 font-semibold transition-colors"
                        title="Click to modify seat allocation"
                      >
                        <Users className="w-3 h-3 text-blue-600" />
                        <span>{sub.quantity || 1} Seats</span>
                      </button>
                    </td>

                    {/* MRR */}
                    <td className="py-3.5 px-4 font-bold text-slate-900 dark:text-white">
                      ${(recurringCents / 100).toFixed(2)}/mo
                    </td>

                    {/* Renewal Date */}
                    <td className="py-3.5 px-4 text-slate-500">
                      <div>{new Date(sub.currentPeriodEnd).toLocaleDateString()}</div>
                      {sub.trialEnd && sub.status === 'trialing' && (
                        <span className="text-[10px] text-sky-600 dark:text-sky-400 font-semibold">
                          Trial ends {new Date(sub.trialEnd).toLocaleDateString()}
                        </span>
                      )}
                    </td>

                    {/* Actions Menu */}
                    <td className="py-3.5 px-4 text-right">
                      <div className="flex items-center justify-end gap-1.5">
                        <button
                          onClick={() => {
                            if (cust) setCurrentCustomer(cust);
                            const currentPlanObj = plans.find(p => p.id === sub.planId) || plans[0];
                            setSelectedPlanForCheckout({ plan: currentPlanObj, interval: sub.billingInterval });
                          }}
                          className="px-2.5 py-1 rounded-lg font-semibold bg-blue-50 dark:bg-blue-950/40 text-blue-600 dark:text-blue-400 hover:bg-blue-100 transition-colors"
                        >
                          Change Tier
                        </button>

                        <div className="relative">
                          <button
                            onClick={() =>
                              setActiveActionSubId(activeActionSubId === sub.id ? null : sub.id)
                            }
                            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800"
                          >
                            <MoreVertical className="w-4 h-4" />
                          </button>

                          {activeActionSubId === sub.id && (
                            <div className="absolute right-0 mt-1 w-44 rounded-lg bg-white dark:bg-slate-900 shadow-xl border border-slate-200 dark:border-slate-800 p-1.5 z-30 text-left animate-in fade-in">
                              {sub.status === 'paused' ? (
                                <button
                                  onClick={() => handleResume(sub)}
                                  className="w-full px-2.5 py-1.5 text-xs rounded-md hover:bg-emerald-50 dark:hover:bg-emerald-950/30 text-emerald-600 dark:text-emerald-400 font-medium text-left flex items-center gap-2"
                                >
                                  <RefreshCw className="w-3.5 h-3.5" />
                                  Resume Billing
                                </button>
                              ) : (
                                <button
                                  onClick={() => handlePause(sub)}
                                  className="w-full px-2.5 py-1.5 text-xs rounded-md hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-300 font-medium text-left flex items-center gap-2"
                                >
                                  <PauseCircle className="w-3.5 h-3.5" />
                                  Pause Subscription
                                </button>
                              )}

                              <button
                                onClick={() => {
                                  if (cust) {
                                    setCurrentCustomer(cust);
                                    setActiveView('customer_portal');
                                  }
                                }}
                                className="w-full px-2.5 py-1.5 text-xs rounded-md hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-300 font-medium text-left flex items-center gap-2"
                              >
                                <Building className="w-3.5 h-3.5" />
                                Open Portal View
                              </button>

                              {sub.status !== 'canceled' && (
                                <button
                                  onClick={() => handleCancelImmediate(sub)}
                                  className="w-full px-2.5 py-1.5 text-xs rounded-md hover:bg-rose-50 dark:hover:bg-rose-950/30 text-rose-600 dark:text-rose-400 font-medium text-left flex items-center gap-2 border-t border-slate-100 dark:border-slate-800 mt-1 pt-1.5"
                                >
                                  <XCircle className="w-3.5 h-3.5" />
                                  Cancel Immediately
                                </button>
                              )}
                            </div>
                          )}
                        </div>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Seat Edit Modal */}
      {seatEditSub && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs">
          <div className="w-full max-w-sm bg-white dark:bg-slate-900 rounded-xl p-6 shadow-xl border border-slate-200 dark:border-slate-800 space-y-4">
            <h3 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <Users className="w-5 h-5 text-blue-600" />
              Adjust Team Seats
            </h3>
            <p className="text-xs text-slate-500">
              Update the number of active licenses / collaborator seats allocated to this tenant.
            </p>
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">Total Seats</label>
              <input
                type="number"
                min="1"
                max="500"
                value={seatEditSub.quantity}
                onChange={e => setSeatEditSub({ ...seatEditSub, quantity: Math.max(1, parseInt(e.target.value) || 1) })}
                className="w-full px-3 py-2 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white"
              />
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button
                onClick={() => setSeatEditSub(null)}
                className="px-3.5 py-1.5 rounded-lg text-xs font-semibold text-slate-600 dark:text-slate-400 hover:bg-slate-100"
              >
                Cancel
              </button>
              <button
                onClick={handleSaveSeats}
                className="px-4 py-1.5 rounded-lg text-xs font-semibold bg-blue-600 hover:bg-blue-700 text-white shadow-xs"
              >
                Save Allocation
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
