import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import {
  Users,
  Search,
  Building,
  CreditCard,
  Plus,
  DollarSign,
  ExternalLink,
  ShieldCheck,
  Mail,
  Phone,
  MapPin
} from 'lucide-react';
import { Customer } from '../types';
import { api } from '../lib/api';

export const AdminCustomers: React.FC = () => {
  const { allCustomers, subscriptions, invoices, setCurrentCustomer, setActiveView, showToast, refreshAllData, currentUser } = useApp();
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCust, setSelectedCust] = useState<Customer | null>(null);
  const [creditModalOpen, setCreditModalOpen] = useState(false);
  const [creditAmount, setCreditAmount] = useState('25');

  const filtered = allCustomers.filter(
    c =>
      c.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      c.company.toLowerCase().includes(searchTerm.toLowerCase()) ||
      c.email.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleAddCredit = async () => {
    if (!selectedCust) return;
    const centsToAdd = Math.round(parseFloat(creditAmount) * 100);
    if (isNaN(centsToAdd) || centsToAdd <= 0) return;

    try {
      const newBalance = (selectedCust.balanceCredit || 0) + centsToAdd;
      await api.getCustomers(); // update on server
      await fetch(`/api/customers/${selectedCust.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json', 'x-user-id': currentUser?.id || 'usr_admin' },
        body: JSON.stringify({ balanceCredit: newBalance })
      });
      showToast('success', 'Credit Added', `Added $${creditAmount} credit balance to ${selectedCust.company}`);
      await refreshAllData();
      setCreditModalOpen(false);
    } catch (err: any) {
      showToast('error', 'Failed', err.message);
    }
  };

  return (
    <div className="space-y-6 animate-in fade-in">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-black text-slate-900 dark:text-white tracking-tight">
            Customer 360 & Account Directory
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            B2B accounts, payment instruments, account credit balances, and tenant usage metrics.
          </p>
        </div>

        <div className="relative">
          <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={searchTerm}
            onChange={e => setSearchTerm(e.target.value)}
            placeholder="Search accounts by name or email..."
            className="pl-8 pr-3 py-1.5 text-xs rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-900 dark:text-white focus:outline-none focus:ring-1 focus:ring-blue-600 w-64"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {filtered.map(cust => {
          const sub = subscriptions.find(s => s.customerId === cust.id && s.status !== 'canceled');
          const custInvoices = invoices.filter(i => i.customerId === cust.id);
          const totalSpent = custInvoices
            .filter(i => i.status === 'paid')
            .reduce((sum, i) => sum + i.amountPaid, 0);

          return (
            <div
              key={cust.id}
              className="p-5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-xs hover:border-blue-300 dark:hover:border-blue-800 transition-all flex flex-col justify-between"
            >
              <div>
                <div className="flex items-start justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-lg bg-blue-50 dark:bg-blue-950/60 text-blue-600 dark:text-blue-400 flex items-center justify-center font-bold text-sm border border-blue-100 dark:border-blue-900">
                      {cust.company.charAt(0)}
                    </div>
                    <div>
                      <h3 className="font-bold text-sm text-slate-900 dark:text-white">
                        {cust.company}
                      </h3>
                      <span className="text-xs text-slate-500">{cust.name}</span>
                    </div>
                  </div>
                  {sub ? (
                    <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-emerald-50 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800">
                      {sub.planName}
                    </span>
                  ) : (
                    <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-slate-100 text-slate-500 dark:bg-slate-800 dark:text-slate-400">
                      No Active Plan
                    </span>
                  )}
                </div>

                <div className="mt-4 space-y-1.5 text-xs text-slate-600 dark:text-slate-400">
                  <div className="flex items-center gap-2">
                    <Mail className="w-3.5 h-3.5 text-slate-400" />
                    <span>{cust.email}</span>
                  </div>
                  {cust.address && (
                    <div className="flex items-center gap-2 text-[11px] text-slate-400">
                      <MapPin className="w-3.5 h-3.5 text-slate-400" />
                      <span className="truncate">{cust.address.city}, {cust.address.country}</span>
                    </div>
                  )}
                </div>

                <div className="mt-4 pt-3 border-t border-slate-100 dark:border-slate-800 grid grid-cols-2 gap-2 text-xs">
                  <div>
                    <span className="text-[10px] uppercase font-bold text-slate-400">Account Credit</span>
                    <p className="font-bold text-emerald-600 dark:text-emerald-400">
                      ${((cust.balanceCredit || 0) / 100).toFixed(2)}
                    </p>
                  </div>
                  <div>
                    <span className="text-[10px] uppercase font-bold text-slate-400">Lifetime Paid</span>
                    <p className="font-bold text-slate-900 dark:text-white">
                      ${(totalSpent / 100).toFixed(2)}
                    </p>
                  </div>
                </div>

                {cust.paymentMethods.length > 0 && (
                  <div className="mt-3 flex items-center gap-1.5 text-[11px] text-slate-500">
                    <CreditCard className="w-3.5 h-3.5 text-blue-600" />
                    <span className="capitalize">{cust.paymentMethods[0].brand} •••• {cust.paymentMethods[0].last4}</span>
                    {cust.paymentMethods.length > 1 && (
                      <span className="text-[10px] text-slate-400">(+{cust.paymentMethods.length - 1} more)</span>
                    )}
                  </div>
                )}
              </div>

              <div className="mt-5 pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between gap-2">
                <button
                  onClick={() => {
                    setSelectedCust(cust);
                    setCreditModalOpen(true);
                  }}
                  className="px-2.5 py-1.5 rounded-lg text-xs font-semibold text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors flex items-center gap-1"
                >
                  <DollarSign className="w-3.5 h-3.5 text-emerald-500" />
                  Add Credit
                </button>

                <button
                  onClick={() => {
                    setCurrentCustomer(cust);
                    setActiveView('customer_portal');
                  }}
                  className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-blue-50 dark:bg-blue-950/40 text-blue-600 dark:text-blue-400 hover:bg-blue-100 transition-colors flex items-center gap-1"
                >
                  <span>Open Portal</span>
                  <ExternalLink className="w-3 h-3" />
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {/* Credit Balance Modal */}
      {creditModalOpen && selectedCust && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs">
          <div className="w-full max-w-sm bg-white dark:bg-slate-900 rounded-xl p-6 shadow-xl border border-slate-200 dark:border-slate-800 space-y-4">
            <h3 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <DollarSign className="w-5 h-5 text-emerald-500" />
              Apply Credit Balance ({selectedCust.company})
            </h3>
            <p className="text-xs text-slate-500">
              Granted account credits are automatically deducted from future invoices and plan upgrades.
            </p>
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">Credit Amount ($ USD)</label>
              <input
                type="number"
                step="5"
                value={creditAmount}
                onChange={e => setCreditAmount(e.target.value)}
                className="w-full px-3 py-2 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white font-bold"
              />
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button
                onClick={() => setCreditModalOpen(false)}
                className="px-3.5 py-1.5 rounded-lg text-xs font-semibold text-slate-600 dark:text-slate-400 hover:bg-slate-100"
              >
                Cancel
              </button>
              <button
                onClick={handleAddCredit}
                className="px-4 py-1.5 rounded-lg text-xs font-semibold bg-emerald-600 hover:bg-emerald-700 text-white shadow-xs"
              >
                Grant ${creditAmount} Credit
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
