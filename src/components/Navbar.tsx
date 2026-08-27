import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import {
  Layers,
  LayoutDashboard,
  Users,
  CreditCard,
  FileText,
  Tag,
  Webhook,
  CheckSquare,
  Shield,
  Sun,
  Moon,
  Bell,
  RotateCcw,
  UserCheck,
  Building,
  Check,
  ChevronDown,
  Sparkles,
  ExternalLink
} from 'lucide-react';
import { api } from '../lib/api';

export const Navbar: React.FC = () => {
  const {
    currentUser,
    allUsers,
    setCurrentUser,
    currentCustomer,
    allCustomers,
    setCurrentCustomer,
    activeView,
    setActiveView,
    darkMode,
    toggleDarkMode,
    notifications,
    refreshAllData,
    showToast,
    resetDemoData
  } = useApp();

  const [roleDropdownOpen, setRoleDropdownOpen] = useState(false);
  const [custDropdownOpen, setCustDropdownOpen] = useState(false);
  const [notifsOpen, setNotifsOpen] = useState(false);

  const unreadNotifs = notifications.filter(n => !n.read);

  const handleMarkNotifRead = async (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    try {
      await api.markNotificationRead(id);
      await refreshAllData();
    } catch {
      // ignore
    }
  };

  return (
    <header className="sticky top-0 z-40 w-full border-b border-slate-200 dark:border-slate-800 bg-white/95 dark:bg-slate-900/95 backdrop-blur">
      {/* Top Banner / System Bar */}
      <div className="flex items-center justify-between px-4 lg:px-8 py-2 border-b border-slate-100 dark:border-slate-800/80 text-xs">
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2">
            <span className="flex h-2 w-2 relative">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
            </span>
            <span className="font-semibold text-slate-700 dark:text-slate-300">Gateway Engine: Active</span>
          </div>
          <span className="text-slate-300 dark:text-slate-700">|</span>
          <span className="hidden sm:inline text-slate-500 dark:text-slate-400">Webhook Dispatcher: Ready (HMAC-SHA256)</span>
        </div>

        <div className="flex items-center gap-2 sm:gap-3">
          {/* Quick Demo Reset */}
          <button
            onClick={() => {
              if (window.confirm('Reset all demo subscriptions, invoices, and metrics to default state?')) {
                resetDemoData();
              }
            }}
            className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
            title="Reset platform demo state"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span className="hidden sm:inline font-medium">Reset Demo</span>
          </button>

          {/* Persona / Role Selector */}
          <div className="relative">
            <button
              onClick={() => setRoleDropdownOpen(prev => !prev)}
              className="flex items-center gap-2 px-3 py-1 rounded-lg bg-blue-50 dark:bg-blue-950/40 text-blue-700 dark:text-blue-300 border border-blue-200 dark:border-blue-800 hover:bg-blue-100 dark:hover:bg-blue-900/60 transition-colors"
            >
              <UserCheck className="w-3.5 h-3.5" />
              <span className="font-semibold">
                {currentUser?.role === 'admin'
                  ? 'Role: Super Admin'
                  : currentUser?.role === 'manager'
                  ? 'Role: Finance Mgr'
                  : 'Role: Customer'}
              </span>
              <ChevronDown className="w-3 h-3 opacity-70" />
            </button>

            {roleDropdownOpen && (
              <div className="absolute right-0 mt-2 w-72 rounded-xl bg-white dark:bg-slate-900 shadow-xl border border-slate-200 dark:border-slate-800 p-2 z-50 animate-in fade-in zoom-in-95">
                <div className="px-3 py-2 border-b border-slate-100 dark:border-slate-800 text-[10px] font-bold tracking-wider text-slate-400 uppercase">
                  Switch Active Persona / Role
                </div>
                <div className="mt-1 space-y-1">
                  {allUsers.map(user => {
                    const isSelected = currentUser?.id === user.id;
                    return (
                      <button
                        key={user.id}
                        onClick={() => {
                          setCurrentUser(user);
                          setRoleDropdownOpen(false);
                          showToast('info', 'Switched Persona', `Active user: ${user.name}`);
                        }}
                        className={`w-full flex items-center justify-between p-2 rounded-lg text-left text-xs transition-colors ${
                          isSelected
                            ? 'bg-blue-50 dark:bg-blue-900/30 text-blue-700 dark:text-blue-300 font-semibold'
                            : 'hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-300'
                        }`}
                      >
                        <div className="flex flex-col">
                          <span className="font-semibold">{user.name}</span>
                          <span className="text-[10px] text-slate-400 capitalize">
                            {user.role} • {user.company}
                          </span>
                        </div>
                        {isSelected && <Check className="w-4 h-4 text-blue-600 dark:text-blue-400" />}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}
          </div>

          {/* Dark Mode Toggle */}
          <button
            onClick={toggleDarkMode}
            className="p-1.5 rounded-lg text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
            aria-label="Toggle dark mode"
          >
            {darkMode ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4 text-slate-600" />}
          </button>
        </div>
      </div>

      {/* Main Navigation Bar */}
      <div className="px-4 lg:px-8 py-2.5 flex flex-wrap items-center justify-between gap-4">
        {/* Brand */}
        <div className="flex items-center gap-3">
          <div className="flex items-center justify-center w-9 h-9 rounded-xl bg-blue-600 text-white shadow-xs">
            <Layers className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="text-base font-bold tracking-tight text-slate-900 dark:text-white">
                SubFlow
              </span>
              <span className="px-2 py-0.5 text-[10px] font-bold tracking-wider uppercase rounded-full bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-slate-700">
                SaaS Billing
              </span>
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Subscription Management & Revenue Operations
            </p>
          </div>
        </div>

        {/* Navigation Tabs */}
        <nav className="flex items-center gap-1 overflow-x-auto py-1 max-w-full">
          {currentUser?.role !== 'customer' ? (
            <>
              <button
                onClick={() => setActiveView('analytics')}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-colors ${
                  activeView === 'analytics' || activeView === 'admin_dashboard'
                    ? 'bg-blue-600 text-white shadow-xs'
                    : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
                }`}
              >
                <LayoutDashboard className="w-3.5 h-3.5" />
                Analytics
              </button>

              <button
                onClick={() => setActiveView('subscriptions')}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-colors ${
                  activeView === 'subscriptions'
                    ? 'bg-blue-600 text-white shadow-xs'
                    : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
                }`}
              >
                <CreditCard className="w-3.5 h-3.5" />
                Subscriptions
              </button>

              <button
                onClick={() => setActiveView('customers')}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-colors ${
                  activeView === 'customers'
                    ? 'bg-blue-600 text-white shadow-xs'
                    : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
                }`}
              >
                <Users className="w-3.5 h-3.5" />
                Customers
              </button>

              <button
                onClick={() => setActiveView('plans')}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-colors ${
                  activeView === 'plans'
                    ? 'bg-blue-600 text-white shadow-xs'
                    : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
                }`}
              >
                <Tag className="w-3.5 h-3.5" />
                Pricing Plans
              </button>

              <button
                onClick={() => setActiveView('plans_admin')}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-colors ${
                  activeView === 'plans_admin'
                    ? 'bg-blue-600 text-white shadow-xs'
                    : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
                }`}
              >
                <Layers className="w-3.5 h-3.5" />
                Tier Config
              </button>

              <button
                onClick={() => setActiveView('invoices')}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-colors ${
                  activeView === 'invoices'
                    ? 'bg-blue-600 text-white shadow-xs'
                    : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
                }`}
              >
                <FileText className="w-3.5 h-3.5" />
                Invoices
              </button>

              <button
                onClick={() => setActiveView('coupons')}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-colors ${
                  activeView === 'coupons'
                    ? 'bg-blue-600 text-white shadow-xs'
                    : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
                }`}
              >
                <Sparkles className="w-3.5 h-3.5" />
                Coupons
              </button>

              <button
                onClick={() => setActiveView('webhooks')}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-colors ${
                  activeView === 'webhooks'
                    ? 'bg-blue-600 text-white shadow-xs'
                    : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
                }`}
              >
                <Webhook className="w-3.5 h-3.5" />
                Webhooks
              </button>

              <button
                onClick={() => setActiveView('tests')}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-colors ${
                  activeView === 'tests' || activeView === 'test_suite'
                    ? 'bg-blue-600 text-white shadow-xs'
                    : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
                }`}
              >
                <CheckSquare className="w-3.5 h-3.5" />
                Test Suite
              </button>

              <button
                onClick={() => setActiveView('customer_portal')}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-colors ml-2 border border-blue-200 dark:border-blue-900 bg-blue-50/50 dark:bg-blue-950/30 text-blue-600 dark:text-blue-400 hover:bg-blue-100 dark:hover:bg-blue-900/50"
              >
                <Building className="w-3.5 h-3.5" />
                Customer Portal
              </button>
            </>
          ) : (
            <>
              <button
                onClick={() => setActiveView('customer_portal')}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-colors ${
                  activeView === 'customer_portal'
                    ? 'bg-blue-600 text-white shadow-xs'
                    : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
                }`}
              >
                <Building className="w-3.5 h-3.5" />
                My Subscription & Portal
              </button>

              <button
                onClick={() => setActiveView('plan_matrix')}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-colors ${
                  activeView === 'plan_matrix'
                    ? 'bg-blue-600 text-white shadow-xs'
                    : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
                }`}
              >
                <Tag className="w-3.5 h-3.5" />
                Plan Comparison Matrix
              </button>

              <button
                onClick={() => setActiveView('plans')}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-colors ${
                  activeView === 'plans'
                    ? 'bg-blue-600 text-white shadow-xs'
                    : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
                }`}
              >
                <Sparkles className="w-3.5 h-3.5" />
                Explore Pricing
              </button>

              <button
                onClick={() => setActiveView('analytics')}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-colors text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 ml-2"
              >
                <Shield className="w-3.5 h-3.5" />
                Admin Console
              </button>
            </>
          )}
        </nav>

        {/* Customer Selector & Notification Center */}
        <div className="flex items-center gap-3">
          {/* Customer Context Indicator */}
          <div className="relative">
            <button
              onClick={() => setCustDropdownOpen(prev => !prev)}
              className="flex items-center gap-2 px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/80 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
            >
              <Building className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400" />
              <span className="max-w-[130px] truncate">{currentCustomer?.company || 'Select Tenant'}</span>
              <ChevronDown className="w-3 h-3 opacity-60" />
            </button>

            {custDropdownOpen && (
              <div className="absolute right-0 mt-2 w-64 rounded-xl bg-white dark:bg-slate-900 shadow-xl border border-slate-200 dark:border-slate-800 p-2 z-50">
                <div className="px-3 py-1.5 text-[10px] font-bold tracking-wider text-slate-400 uppercase">
                  Active Subscriber Tenant
                </div>
                <div className="mt-1 space-y-1 max-h-60 overflow-y-auto">
                  {allCustomers.map(cust => (
                    <button
                      key={cust.id}
                      onClick={() => {
                        setCurrentCustomer(cust);
                        setCustDropdownOpen(false);
                      }}
                      className={`w-full flex items-center justify-between p-2 rounded-lg text-left text-xs transition-colors ${
                        currentCustomer?.id === cust.id
                          ? 'bg-blue-50 dark:bg-blue-900/30 text-blue-700 dark:text-blue-300 font-semibold'
                          : 'hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-300'
                      }`}
                    >
                      <div className="flex flex-col truncate">
                        <span className="font-semibold">{cust.company}</span>
                        <span className="text-[10px] text-slate-400">{cust.name}</span>
                      </div>
                      {currentCustomer?.id === cust.id && <Check className="w-3.5 h-3.5 text-blue-600" />}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Notifications Popover */}
          <div className="relative">
            <button
              onClick={() => setNotifsOpen(prev => !prev)}
              className="relative p-2 rounded-lg text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
              aria-label="Notifications"
            >
              <Bell className="w-4 h-4" />
              {unreadNotifs.length > 0 && (
                <span className="absolute top-1 right-1 flex h-2 w-2">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-blue-400 opacity-75"></span>
                  <span className="relative inline-flex rounded-full h-2 w-2 bg-blue-600"></span>
                </span>
              )}
            </button>

            {notifsOpen && (
              <div className="absolute right-0 mt-2 w-80 rounded-xl bg-white dark:bg-slate-900 shadow-xl border border-slate-200 dark:border-slate-800 p-3 z-50">
                <div className="flex items-center justify-between pb-2 border-b border-slate-100 dark:border-slate-800">
                  <span className="text-xs font-bold text-slate-900 dark:text-white">Notifications & Alerts</span>
                  <span className="text-[10px] text-slate-500">{unreadNotifs.length} unread</span>
                </div>
                <div className="mt-2 space-y-2 max-h-72 overflow-y-auto">
                  {notifications.length === 0 ? (
                    <div className="p-4 text-center text-xs text-slate-400">No recent notifications</div>
                  ) : (
                    notifications.map(n => (
                      <div
                        key={n.id}
                        onClick={e => handleMarkNotifRead(n.id, e)}
                        className={`p-2.5 rounded-lg border text-xs cursor-pointer transition-colors ${
                          n.read
                            ? 'bg-slate-50/50 dark:bg-slate-800/30 border-slate-100 dark:border-slate-800/50 text-slate-500'
                            : 'bg-blue-50/50 dark:bg-blue-950/20 border-blue-200/60 dark:border-blue-800/50 text-slate-800 dark:text-slate-200'
                        }`}
                      >
                        <div className="flex items-center justify-between font-semibold">
                          <span>{n.title}</span>
                          {!n.read && <span className="h-1.5 w-1.5 rounded-full bg-blue-600"></span>}
                        </div>
                        <p className="text-[11px] mt-1 leading-relaxed">{n.message}</p>
                        <span className="text-[9px] text-slate-400 mt-1 block">
                          {new Date(n.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                        </span>
                      </div>
                    ))
                  )}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </header>
  );
};
