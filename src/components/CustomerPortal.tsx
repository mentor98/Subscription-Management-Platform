import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import {
  Zap,
  CreditCard,
  CheckCircle2,
  Clock,
  AlertTriangle,
  FileText,
  Plus,
  ShieldCheck,
  TrendingUp,
  HardDrive,
  Users,
  Globe,
  ArrowRight,
  Sparkles,
  PauseCircle,
  HelpCircle
} from 'lucide-react';
import { api } from '../lib/api';
import { PaymentMethod } from '../types';

export const CustomerPortal: React.FC = () => {
  const {
    currentCustomer,
    subscriptions,
    plans,
    invoices,
    setSelectedInvoice,
    setSelectedPlanForCheckout,
    setRetentionModalOpen,
    currentUser,
    refreshAllData,
    showToast,
    setActiveView
  } = useApp();

  const [simulating, setSimulating] = useState(false);
  const [addCardOpen, setAddCardOpen] = useState(false);
  const [newCardNumber, setNewCardNumber] = useState('4242 •••• •••• 9821');
  const [newCardHolder, setNewCardHolder] = useState(currentCustomer?.name || 'Jane Doe');

  if (!currentCustomer) {
    return (
      <div className="text-center py-20 text-slate-500">
        No customer account selected. Switch personas from the top navigation.
      </div>
    );
  }

  const activeSub = subscriptions.find(
    s => s.customerId === currentCustomer.id && s.status !== 'canceled'
  );

  const planObj = plans.find(p => p.id === activeSub?.planId) || plans[0];
  const customerInvoices = invoices.filter(i => i.customerId === currentCustomer.id);

  // Metered usage metrics
  const apiUsed = currentCustomer.usageMetrics?.apiRequestsCurrent || 0;
  const apiLimit = planObj.limits.apiRequestsMonthly || 100000;
  const apiPercent = Math.min(100, Math.round((apiUsed / apiLimit) * 100));

  const storageUsed = currentCustomer.usageMetrics?.storageGBCurrent || 0;
  const storageLimit = planObj.limits.storageGB || 25;
  const storagePercent = Math.min(100, Math.round((storageUsed / storageLimit) * 100));

  const seatsUsed = currentCustomer.usageMetrics?.seatsUsed || 1;
  const seatsLimit = planObj.limits.seatsIncluded || 3;

  const handleSimulateApiTraffic = async (amount: number) => {
    try {
      setSimulating(true);
      await api.recordUsage(currentCustomer.id, 'api_calls', amount);
      await refreshAllData();
      showToast('success', 'Usage Recorded', `Logged ${amount.toLocaleString()} metered API requests.`);
    } catch (err: any) {
      showToast('error', 'Failed to log usage', err.message);
    } finally {
      setSimulating(false);
    }
  };

  const handleAddPaymentMethod = async () => {
    try {
      const newMethod: PaymentMethod = {
        id: `pm_${Date.now()}`,
        brand: 'visa',
        last4: newCardNumber.slice(-4) || '9821',
        expMonth: 12,
        expYear: 2028,
        isDefault: currentCustomer.paymentMethods.length === 0,
        cardholderName: newCardHolder
      };

      const updatedMethods = [...currentCustomer.paymentMethods, newMethod];
      await fetch(`/api/customers/${currentCustomer.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json', 'x-user-id': currentUser?.id || 'usr_admin' },
        body: JSON.stringify({ paymentMethods: updatedMethods })
      });

      showToast('success', 'Payment Method Added', `Saved Visa •••• ${newMethod.last4}`);
      await refreshAllData();
      setAddCardOpen(false);
    } catch (err: any) {
      showToast('error', 'Card Save Failed', err.message);
    }
  };

  return (
    <div className="space-y-6 animate-in fade-in">
      {/* Top Banner / Customer Persona Greeting */}
      <div className="p-6 rounded-xl bg-slate-900 text-white shadow-sm border border-slate-800 flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div>
          <div className="flex items-center gap-2 text-blue-400 text-xs font-semibold uppercase tracking-wider">
            <ShieldCheck className="w-4 h-4" />
            <span>Customer Billing Portal</span>
          </div>
          <h2 className="text-2xl font-bold tracking-tight mt-1">
            {currentCustomer.company}
          </h2>
          <p className="text-xs text-slate-400 mt-0.5">
            Logged in as <strong className="text-slate-100">{currentCustomer.name}</strong> ({currentCustomer.email})
          </p>
        </div>

        {/* Balance Credit Pill */}
        <div className="flex items-center gap-4">
          <div className="bg-slate-800/80 rounded-xl p-3 px-4 border border-slate-700/60 text-right">
            <span className="text-[10px] uppercase font-bold text-slate-400 block tracking-wider">Account Credit</span>
            <span className="text-xl font-bold text-emerald-400">
              ${((currentCustomer.balanceCredit || 0) / 100).toFixed(2)}
            </span>
          </div>
        </div>
      </div>

      {/* Main Active Subscription Card */}
      {activeSub ? (
        <div className="p-6 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-xs space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-slate-100 dark:border-slate-800">
            <div className="flex items-center gap-3">
              <div className="p-3 rounded-xl bg-blue-50 dark:bg-blue-950/60 text-blue-600 dark:text-blue-400 border border-blue-100 dark:border-blue-900">
                <Zap className="w-5 h-5" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <h3 className="text-lg font-bold text-slate-900 dark:text-white">
                    {activeSub.planName} Plan
                  </h3>
                  <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-emerald-50 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800">
                    {activeSub.status}
                  </span>
                  {activeSub.cancelAtPeriodEnd && (
                    <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-amber-50 text-amber-700 dark:bg-amber-950/40 dark:text-amber-300 border border-amber-200 dark:border-amber-800">
                      Cancels on Period End
                    </span>
                  )}
                </div>
                <p className="text-xs text-slate-500 mt-0.5">
                  Billed ${(activeSub.totalAmount / 100).toFixed(2)} / {activeSub.billingInterval}. Renews on{' '}
                  <strong className="text-slate-700 dark:text-slate-300">
                    {new Date(activeSub.currentPeriodEnd).toLocaleDateString()}
                  </strong>
                </p>
              </div>
            </div>

            {/* Quick Actions */}
            <div className="flex items-center gap-2">
              <button
                onClick={() => setSelectedPlanForCheckout({ plan: planObj, interval: activeSub.billingInterval })}
                className="px-3.5 py-2 rounded-lg text-xs font-semibold bg-blue-600 hover:bg-blue-700 text-white shadow-xs transition-colors flex items-center gap-1.5"
              >
                <span>Upgrade / Change Tier</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
              <button
                onClick={() => setRetentionModalOpen(true)}
                className="px-3 py-2 rounded-lg text-xs font-semibold text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/40 transition-colors"
              >
                Cancel Plan
              </button>
            </div>
          </div>

          {/* Real-time Metered Usage Gauges */}
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h4 className="text-sm font-bold text-slate-900 dark:text-white">Metered Resource Usage</h4>
                <p className="text-xs text-slate-500">Live consumed quota for current cycle ({new Date(activeSub.currentPeriodStart).toLocaleDateString()} – {new Date(activeSub.currentPeriodEnd).toLocaleDateString()})</p>
              </div>

              {/* Simulation buttons */}
              <div className="flex items-center gap-2">
                <button
                  onClick={() => handleSimulateApiTraffic(5000)}
                  disabled={simulating}
                  className="px-3 py-1 rounded-lg text-xs font-medium bg-slate-100 dark:bg-slate-800 hover:bg-blue-50 dark:hover:bg-blue-950/40 text-slate-700 dark:text-slate-300 transition-colors flex items-center gap-1"
                >
                  <TrendingUp className="w-3.5 h-3.5 text-blue-600" />
                  <span>Simulate +5k API Calls</span>
                </button>
                <button
                  onClick={() => handleSimulateApiTraffic(25000)}
                  disabled={simulating}
                  className="px-3 py-1 rounded-lg text-xs font-medium bg-slate-100 dark:bg-slate-800 hover:bg-blue-50 dark:hover:bg-blue-950/40 text-slate-700 dark:text-slate-300 transition-colors"
                >
                  +25k Spike
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {/* API Requests Gauge */}
              <div className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/30 space-y-2">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-semibold text-slate-700 dark:text-slate-300 flex items-center gap-1.5">
                    <TrendingUp className="w-3.5 h-3.5 text-blue-600" />
                    API Requests
                  </span>
                  <span className="font-bold text-slate-900 dark:text-white">
                    {apiUsed.toLocaleString()} / {apiLimit.toLocaleString()}
                  </span>
                </div>
                <div className="w-full h-2 rounded-full bg-slate-200 dark:bg-slate-700 overflow-hidden">
                  <div
                    className={`h-full rounded-full transition-all duration-500 ${
                      apiPercent > 90 ? 'bg-rose-500' : apiPercent > 75 ? 'bg-amber-500' : 'bg-blue-600'
                    }`}
                    style={{ width: `${apiPercent}%` }}
                  />
                </div>
                <span className="text-[10px] text-slate-400 block">{100 - apiPercent}% quota remaining</span>
              </div>

              {/* Cloud Storage Gauge */}
              <div className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/30 space-y-2">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-semibold text-slate-700 dark:text-slate-300 flex items-center gap-1.5">
                    <HardDrive className="w-3.5 h-3.5 text-sky-500" />
                    Encrypted Storage
                  </span>
                  <span className="font-bold text-slate-900 dark:text-white">
                    {storageUsed} GB / {storageLimit} GB
                  </span>
                </div>
                <div className="w-full h-2 rounded-full bg-slate-200 dark:bg-slate-700 overflow-hidden">
                  <div
                    className="h-full rounded-full bg-sky-500 transition-all duration-500"
                    style={{ width: `${storagePercent}%` }}
                  />
                </div>
                <span className="text-[10px] text-slate-400 block">{storageLimit - storageUsed} GB available</span>
              </div>

              {/* Team Seats */}
              <div className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/30 space-y-2">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-semibold text-slate-700 dark:text-slate-300 flex items-center gap-1.5">
                    <Users className="w-3.5 h-3.5 text-emerald-500" />
                    Team Licenses
                  </span>
                  <span className="font-bold text-slate-900 dark:text-white">
                    {seatsUsed} / {seatsLimit} Seats
                  </span>
                </div>
                <div className="w-full h-2 rounded-full bg-slate-200 dark:bg-slate-700 overflow-hidden">
                  <div
                    className="h-full rounded-full bg-emerald-500 transition-all duration-500"
                    style={{ width: `${Math.round((seatsUsed / seatsLimit) * 100)}%` }}
                  />
                </div>
                <span className="text-[10px] text-slate-400 block">{seatsLimit - seatsUsed} unassigned seats</span>
              </div>
            </div>
          </div>
        </div>
      ) : (
        <div className="p-8 rounded-xl border border-dashed border-blue-300 dark:border-blue-800 bg-blue-50/30 dark:bg-blue-950/20 text-center space-y-3">
          <Sparkles className="w-8 h-8 text-blue-600 mx-auto" />
          <h3 className="text-base font-bold text-slate-900 dark:text-white">
            No Active Subscription on File
          </h3>
          <p className="text-xs text-slate-500 max-w-md mx-auto">
            Choose a subscription plan to unlock full API capabilities, automated cloud synchronization, and dedicated SLAs.
          </p>
          <button
            onClick={() => setActiveView('plans')}
            className="px-4 py-2 rounded-lg text-xs font-semibold bg-blue-600 hover:bg-blue-700 text-white shadow-xs"
          >
            Explore Available Plans
          </button>
        </div>
      )}

      {/* Two Columns: Payment Methods & Billing Invoices */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Payment Methods Section */}
        <div className="p-5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-xs space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-sm font-bold text-slate-900 dark:text-white">Payment Instruments</h3>
              <p className="text-xs text-slate-500">Credit cards & billing methods on file</p>
            </div>
            <button
              onClick={() => setAddCardOpen(true)}
              className="px-3 py-1.5 rounded-lg text-xs font-semibold text-blue-600 dark:text-blue-400 hover:bg-blue-50 dark:hover:bg-blue-950/40 transition-colors flex items-center gap-1"
            >
              <Plus className="w-3.5 h-3.5" />
              Add Card
            </button>
          </div>

          <div className="space-y-2">
            {currentCustomer.paymentMethods.map(pm => (
              <div
                key={pm.id}
                className="p-3.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/30 flex items-center justify-between text-xs"
              >
                <div className="flex items-center gap-3">
                  <div className="p-2 rounded-lg bg-white dark:bg-slate-800 shadow-2xs">
                    <CreditCard className="w-4 h-4 text-blue-600" />
                  </div>
                  <div>
                    <span className="font-bold text-slate-900 dark:text-white capitalize">
                      {pm.brand} ending in •••• {pm.last4}
                    </span>
                    <p className="text-[10px] text-slate-500">
                      Expires {pm.expMonth}/{pm.expYear} • {pm.cardholderName}
                    </p>
                  </div>
                </div>
                {pm.isDefault && (
                  <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-emerald-50 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800">
                    Default
                  </span>
                )}
              </div>
            ))}
          </div>

          {/* Add Card Form */}
          {addCardOpen && (
            <div className="p-4 rounded-xl border border-blue-200 dark:border-blue-800 bg-blue-50/40 dark:bg-blue-950/20 space-y-3 text-xs">
              <h4 className="font-bold text-slate-900 dark:text-white">Attach Test Card</h4>
              <div className="space-y-2">
                <div>
                  <label className="text-[11px] text-slate-500">Cardholder Name</label>
                  <input
                    type="text"
                    value={newCardHolder}
                    onChange={e => setNewCardHolder(e.target.value)}
                    className="w-full p-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs"
                  />
                </div>
                <div>
                  <label className="text-[11px] text-slate-500">Card Number</label>
                  <input
                    type="text"
                    value={newCardNumber}
                    onChange={e => setNewCardNumber(e.target.value)}
                    placeholder="4242 •••• •••• 9821"
                    className="w-full p-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs font-mono"
                  />
                </div>
              </div>
              <div className="flex justify-end gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => setAddCardOpen(false)}
                  className="px-3 py-1 rounded-lg text-slate-600 dark:text-slate-400 text-xs font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={handleAddPaymentMethod}
                  className="px-3.5 py-1.5 rounded-lg bg-blue-600 text-white text-xs font-semibold"
                >
                  Save Card
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Invoices & Receipts Section */}
        <div className="p-5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-xs space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-sm font-bold text-slate-900 dark:text-white">Billing Receipts & History</h3>
              <p className="text-xs text-slate-500">Tax invoices and PDF receipts</p>
            </div>
          </div>

          <div className="space-y-2">
            {customerInvoices.length === 0 ? (
              <p className="text-xs text-slate-400 py-4 text-center">No invoices generated yet.</p>
            ) : (
              customerInvoices.map(inv => (
                <div
                  key={inv.id}
                  className="p-3.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/30 flex items-center justify-between text-xs"
                >
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-slate-900 dark:text-white">{inv.invoiceNumber}</span>
                      {inv.status === 'paid' ? (
                        <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-700 bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 px-2 py-0.5 rounded-full">
                          Paid
                        </span>
                      ) : (
                        <span className="text-[10px] font-bold uppercase tracking-wider text-amber-700 bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800 px-2 py-0.5 rounded-full">
                          Due
                        </span>
                      )}
                    </div>
                    <span className="text-[10px] text-slate-400">{new Date(inv.createdAt).toLocaleDateString()}</span>
                  </div>

                  <div className="flex items-center gap-3">
                    <span className="font-bold text-slate-900 dark:text-white">
                      ${(inv.totalAmount / 100).toFixed(2)}
                    </span>
                    <button
                      onClick={() => setSelectedInvoice(inv)}
                      className="p-1.5 rounded-lg text-blue-600 dark:text-blue-400 hover:bg-blue-50 dark:hover:bg-blue-950/40 font-semibold"
                      title="View PDF"
                    >
                      <FileText className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
