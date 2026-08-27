import React, { useState } from 'react';
import { AppProvider, useApp } from './context/AppContext';
import { Navbar } from './components/Navbar';
import { ToastContainer } from './components/ToastContainer';
import { InvoiceModal } from './components/InvoiceModal';
import { ProrationModal } from './components/ProrationModal';
import { CancellationModal } from './components/CancellationModal';
import { PlanCard } from './components/PlanCard';
import { PlanComparisonMatrix } from './components/PlanComparisonMatrix';
import { AdminDashboard } from './components/AdminDashboard';
import { AdminSubscriptions } from './components/AdminSubscriptions';
import { AdminCustomers } from './components/AdminCustomers';
import { AdminPlans } from './components/AdminPlans';
import { AdminCoupons } from './components/AdminCoupons';
import { AdminInvoices } from './components/AdminInvoices';
import { AdminWebhooks } from './components/AdminWebhooks';
import { AdminTestSuite } from './components/AdminTestSuite';
import { CustomerPortal } from './components/CustomerPortal';
import { BillingInterval } from './types';
import { Sparkles, Zap, ArrowRight, ShieldCheck, CheckCircle2 } from 'lucide-react';

const MainContent: React.FC = () => {
  const {
    activeView,
    plans,
    subscriptions,
    currentCustomer,
    setSelectedPlanForCheckout,
    loading
  } = useApp();

  const [interval, setInterval] = useState<BillingInterval>('monthly');

  const currentSub = subscriptions.find(
    s => s.customerId === currentCustomer?.id && s.status !== 'canceled'
  );

  if (loading) {
    return (
      <div className="min-h-[70vh] flex flex-col items-center justify-center space-y-3">
        <div className="w-8 h-8 rounded-full border-2 border-blue-600 border-t-transparent animate-spin" />
        <p className="text-xs font-semibold text-slate-500">Initializing SubFlow Billing Engine...</p>
      </div>
    );
  }

  return (
    <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Plans & Pricing View */}
      {(activeView === 'plans' || activeView === 'pricing') && (
        <div className="space-y-10 animate-in fade-in">
          {/* Header & Interval Toggle */}
          <div className="text-center max-w-3xl mx-auto space-y-3">
            <span className="inline-flex items-center px-3 py-1 rounded-full text-[11px] font-bold uppercase tracking-wider bg-blue-50 dark:bg-blue-950/60 text-blue-700 dark:text-blue-300 border border-blue-200 dark:border-blue-800">
              Transparent Pricing
            </span>
            <h1 className="text-3xl sm:text-4xl font-bold text-slate-900 dark:text-white tracking-tight">
              Predictable pricing designed to scale with your business
            </h1>
            <p className="text-sm text-slate-500 dark:text-slate-400">
              Instant mid-cycle prorations, rollover quotas, enterprise SLAs, and automated billing workflows.
            </p>

            {/* Monthly / Annual Toggle */}
            <div className="pt-3 flex items-center justify-center">
              <div className="inline-flex items-center bg-slate-100 dark:bg-slate-800 p-1 rounded-xl border border-slate-200 dark:border-slate-700 text-xs">
                <button
                  onClick={() => setInterval('monthly')}
                  className={`px-4 py-1.5 rounded-lg font-semibold transition-all ${
                    interval === 'monthly'
                      ? 'bg-white dark:bg-slate-700 text-slate-900 dark:text-white shadow-xs'
                      : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                  }`}
                >
                  Monthly Billing
                </button>
                <button
                  onClick={() => setInterval('yearly')}
                  className={`px-4 py-1.5 rounded-lg font-semibold transition-all flex items-center gap-1.5 ${
                    interval === 'yearly'
                      ? 'bg-white dark:bg-slate-700 text-slate-900 dark:text-white shadow-xs'
                      : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                  }`}
                >
                  <span>Annual Billing</span>
                  <span className="px-1.5 py-0.5 rounded-full bg-emerald-600 text-white text-[10px] font-bold">
                    Save 20%
                  </span>
                </button>
              </div>
            </div>
          </div>

          {/* Plan Cards Grid */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-stretch">
            {plans.map(plan => (
              <PlanCard
                key={plan.id}
                plan={plan}
                interval={interval}
                currentSubscription={currentSub}
                onSelect={(p, int) => setSelectedPlanForCheckout({ plan: p, interval: int })}
              />
            ))}
          </div>

          {/* Full Capability & SLA Comparison Matrix */}
          <PlanComparisonMatrix />
        </div>
      )}

      {/* Plan Matrix direct view */}
      {activeView === 'plan_matrix' && <PlanComparisonMatrix />}

      {/* Admin Revenue & Operations Dashboard */}
      {(activeView === 'analytics' || activeView === 'admin_dashboard') && <AdminDashboard />}

      {/* Subscription Master Directory */}
      {activeView === 'subscriptions' && <AdminSubscriptions />}

      {/* Customer 360 CRM */}
      {activeView === 'customers' && <AdminCustomers />}

      {/* Pricing Tier & Quota Editor */}
      {activeView === 'plans_admin' && <AdminPlans />}

      {/* Coupon & Promo Campaign Engine */}
      {activeView === 'coupons' && <AdminCoupons />}

      {/* Invoicing & Tax Receipts */}
      {activeView === 'invoices' && <AdminInvoices />}

      {/* Webhook Station & Delivery Bus */}
      {activeView === 'webhooks' && <AdminWebhooks />}

      {/* Automated Integration Test Suite */}
      {(activeView === 'tests' || activeView === 'test_suite') && <AdminTestSuite />}

      {/* Customer / Subscriber Portal */}
      {activeView === 'customer_portal' && <CustomerPortal />}
    </main>
  );
};

export default function App() {
  return (
    <AppProvider>
      <div className="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 transition-colors font-sans antialiased">
        <Navbar />
        <MainContent />
        <InvoiceModal />
        <ProrationModal />
        <CancellationModal />
        <ToastContainer />
      </div>
    </AppProvider>
  );
}
