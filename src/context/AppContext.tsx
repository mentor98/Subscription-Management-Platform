import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import {
  User,
  Customer,
  Plan,
  Subscription,
  Invoice,
  UsageMetric,
  Coupon,
  WebhookEvent,
  Notification,
  AuditLog,
  AnalyticsSummary
} from '../types';
import { api } from '../lib/api';

export interface Toast {
  id: string;
  type: 'success' | 'error' | 'info' | 'warning';
  title: string;
  message: string;
}

export type ViewMode =
  | 'analytics'
  | 'subscriptions'
  | 'customers'
  | 'plans'
  | 'invoices'
  | 'coupons'
  | 'webhooks'
  | 'tests'
  | 'audit'
  | 'customer_portal'
  | 'plan_matrix';

interface AppContextType {
  currentUser: User | null;
  allUsers: User[];
  setCurrentUser: (user: User) => void;
  currentCustomer: Customer | null;
  allCustomers: Customer[];
  setCurrentCustomer: (customer: Customer) => void;
  activeView: ViewMode;
  setActiveView: (view: ViewMode) => void;
  darkMode: boolean;
  toggleDarkMode: () => void;
  
  // Data
  plans: Plan[];
  subscriptions: Subscription[];
  invoices: Invoice[];
  usageMetrics: UsageMetric[];
  coupons: Coupon[];
  webhooks: WebhookEvent[];
  notifications: Notification[];
  auditLogs: AuditLog[];
  analytics: AnalyticsSummary | null;
  loading: boolean;
  
  // Actions
  refreshAllData: () => Promise<void>;
  showToast: (type: Toast['type'], title: string, message: string) => void;
  dismissToast: (id: string) => void;
  toasts: Toast[];
  
  // Modals & Active items
  selectedInvoice: Invoice | null;
  setSelectedInvoice: (inv: Invoice | null) => void;
  selectedPlanForCheckout: { plan: Plan; interval: 'monthly' | 'yearly' } | null;
  setSelectedPlanForCheckout: (item: { plan: Plan; interval: 'monthly' | 'yearly' } | null) => void;
  retentionModalOpen: boolean;
  setRetentionModalOpen: (open: boolean) => void;
  resetDemoData: () => Promise<void>;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [allUsers, setAllUsers] = useState<User[]>([]);
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [allCustomers, setAllCustomers] = useState<Customer[]>([]);
  const [currentCustomer, setCurrentCustomer] = useState<Customer | null>(null);
  const [activeView, setActiveView] = useState<ViewMode>('analytics');
  
  const [darkMode, setDarkMode] = useState<boolean>(() => {
    return localStorage.getItem('subflow_dark_mode') === 'true';
  });

  const [plans, setPlans] = useState<Plan[]>([]);
  const [subscriptions, setSubscriptions] = useState<Subscription[]>([]);
  const [invoices, setInvoices] = useState<Invoice[]>([]);
  const [usageMetrics, setUsageMetrics] = useState<UsageMetric[]>([]);
  const [coupons, setCoupons] = useState<Coupon[]>([]);
  const [webhooks, setWebhooks] = useState<WebhookEvent[]>([]);
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [auditLogs, setAuditLogs] = useState<AuditLog[]>([]);
  const [analytics, setAnalytics] = useState<AnalyticsSummary | null>(null);
  const [loading, setLoading] = useState<boolean>(true);

  const [toasts, setToasts] = useState<Toast[]>([]);
  const [selectedInvoice, setSelectedInvoice] = useState<Invoice | null>(null);
  const [selectedPlanForCheckout, setSelectedPlanForCheckout] = useState<{ plan: Plan; interval: 'monthly' | 'yearly' } | null>(null);
  const [retentionModalOpen, setRetentionModalOpen] = useState<boolean>(false);

  // Sync dark mode class with DOM
  useEffect(() => {
    if (darkMode) {
      document.documentElement.classList.add('dark');
      localStorage.setItem('subflow_dark_mode', 'true');
    } else {
      document.documentElement.classList.remove('dark');
      localStorage.setItem('subflow_dark_mode', 'false');
    }
  }, [darkMode]);

  const toggleDarkMode = () => setDarkMode(prev => !prev);

  const showToast = useCallback((type: Toast['type'], title: string, message: string) => {
    const id = `toast_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`;
    setToasts(prev => [...prev, { id, type, title, message }]);
    setTimeout(() => {
      setToasts(prev => prev.filter(t => t.id !== id));
    }, 4500);
  }, []);

  const dismissToast = useCallback((id: string) => {
    setToasts(prev => prev.filter(t => t.id !== id));
  }, []);

  const refreshAllData = useCallback(async () => {
    try {
      setLoading(true);
      const [
        usersData,
        customersData,
        plansData,
        subsData,
        invoicesData,
        couponsData,
        webhooksData,
        notifsData,
        auditData,
        analyticsData
      ] = await Promise.all([
        api.getUsers(),
        api.getCustomers(),
        api.getPlans(),
        api.getSubscriptions(),
        api.getInvoices(),
        api.getCoupons(),
        api.getWebhooks(),
        api.getNotifications(),
        api.getAuditLogs(),
        api.getAnalytics()
      ]);

      setAllUsers(usersData);
      setAllCustomers(customersData);
      setPlans(plansData);
      setSubscriptions(subsData);
      setInvoices(invoicesData);
      setCoupons(couponsData);
      setWebhooks(webhooksData);
      setNotifications(notifsData);
      setAuditLogs(auditData);
      setAnalytics(analyticsData);

      // Select default user if none
      if (!currentUser && usersData.length > 0) {
        setCurrentUser(usersData[0]);
      }

      // Select default customer
      if (!currentCustomer && customersData.length > 0) {
        setCurrentCustomer(customersData[0]);
        // Also fetch customer usage
        const usageData = await api.getUsage(customersData[0].id).catch(() => []);
        setUsageMetrics(usageData);
      } else if (currentCustomer) {
        const usageData = await api.getUsage(currentCustomer.id).catch(() => []);
        setUsageMetrics(usageData);
      }
    } catch (err) {
      console.error('Failed to load platform data:', err);
      showToast('error', 'Sync Failed', 'Could not retrieve data from server');
    } finally {
      setLoading(false);
    }
  }, [currentUser, currentCustomer, showToast]);

  // Initial Load
  useEffect(() => {
    refreshAllData();
  }, []);

  // When customer changes, refresh their usage
  useEffect(() => {
    if (currentCustomer) {
      api.getUsage(currentCustomer.id)
        .then(u => setUsageMetrics(u))
        .catch(() => setUsageMetrics([]));
    }
  }, [currentCustomer?.id]);

  // When switching to customer role, auto set view
  const handleSetCurrentUser = (user: User) => {
    setCurrentUser(user);
    if (user.role === 'customer') {
      const matchCust = allCustomers.find(c => c.email === user.email) || allCustomers[0];
      if (matchCust) setCurrentCustomer(matchCust);
      setActiveView('customer_portal');
    } else {
      if (activeView === 'customer_portal') {
        setActiveView('analytics');
      }
    }
  };

  const resetDemoData = async () => {
    try {
      await api.resetDemo();
      await refreshAllData();
      showToast('success', 'Reset Complete', 'Demo database restored to initial state');
    } catch (err: any) {
      showToast('error', 'Reset Failed', err.message);
    }
  };

  return (
    <AppContext.Provider
      value={{
        currentUser,
        allUsers,
        setCurrentUser: handleSetCurrentUser,
        currentCustomer,
        allCustomers,
        setCurrentCustomer,
        activeView,
        setActiveView,
        darkMode,
        toggleDarkMode,
        plans,
        subscriptions,
        invoices,
        usageMetrics,
        coupons,
        webhooks,
        notifications,
        auditLogs,
        analytics,
        loading,
        refreshAllData,
        showToast,
        dismissToast,
        toasts,
        selectedInvoice,
        setSelectedInvoice,
        selectedPlanForCheckout,
        setSelectedPlanForCheckout,
        retentionModalOpen,
        setRetentionModalOpen,
        resetDemoData
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => {
  const context = useContext(AppContext);
  if (!context) throw new Error('useApp must be used within an AppProvider');
  return context;
};
