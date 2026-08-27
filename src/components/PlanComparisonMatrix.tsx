import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { Check, X, HelpCircle, ArrowRight, Zap, Shield } from 'lucide-react';
import { BillingInterval } from '../types';

export const PlanComparisonMatrix: React.FC = () => {
  const { plans, subscriptions, currentCustomer, setSelectedPlanForCheckout } = useApp();
  const [interval, setInterval] = useState<BillingInterval>('monthly');

  const currentSub = subscriptions.find(
    s => s.customerId === currentCustomer?.id && s.status !== 'canceled'
  );

  const matrixRows = [
    {
      category: 'Core Usage Quotas',
      items: [
        {
          name: 'Monthly API Requests',
          tooltip: 'Total REST & GraphQL API calls allowed per monthly billing cycle',
          values: plans.map(p => p.limits.apiRequestsMonthly.toLocaleString())
        },
        {
          name: 'Team Member Seats',
          tooltip: 'Collaborator logins with RBAC permission profiles',
          values: plans.map(p => `${p.limits.seatsIncluded} included`)
        },
        {
          name: 'Cloud Storage Capacity',
          tooltip: 'Encrypted asset and document storage quota',
          values: plans.map(p => `${p.limits.storageGB} GB`)
        },
        {
          name: 'Custom Domains with SSL',
          tooltip: 'White-label custom vanity CNAME domains',
          values: plans.map(p => `${p.limits.customDomains}`)
        }
      ]
    },
    {
      category: 'Infrastructure & SLA',
      items: [
        {
          name: 'Target Uptime SLA',
          tooltip: 'Guaranteed network and server uptime commitment',
          values: plans.map(p => `${p.limits.slaPercent}%`)
        },
        {
          name: 'Support Response SLA',
          tooltip: 'Maximum initial ticket turnaround time',
          values: ['< 24 Hours (Email)', '< 2 Hours (Priority)', '< 15 Mins (Dedicated)']
        },
        {
          name: 'Webhook Event Retries',
          tooltip: 'Automated exponential backoff retries for failed webhook deliveries',
          values: ['3 Retries', '10 Retries', 'Unlimited (Custom sink)']
        },
        {
          name: 'Data Retention History',
          tooltip: 'Historical audit log and metered event storage timeline',
          values: ['30 Days', '1 Year', '7 Years (Compliance Vault)']
        }
      ]
    },
    {
      category: 'Enterprise & Security',
      items: [
        {
          name: 'SAML / SSO & SCIM',
          tooltip: 'Single sign-on via Okta, Google Workspace, Azure AD',
          values: [false, true, true]
        },
        {
          name: 'Audit Trail Logs',
          tooltip: 'Immutable logs of all billing actions and team modifications',
          values: [false, true, true]
        },
        {
          name: 'Dedicated Solutions Architect',
          tooltip: 'Assigned technical architect for high-throughput setup',
          values: [false, false, true]
        },
        {
          name: 'Custom Invoice & Wire Invoicing',
          tooltip: 'Pay via ACH, SEPA, or Net-30 purchase orders',
          values: [false, false, true]
        }
      ]
    }
  ];

  return (
    <div className="space-y-6 animate-in fade-in">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-black text-slate-900 dark:text-white tracking-tight">
            Plan Comparison & Capability Matrix
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            Compare resource allowances, quotas, security levels, and enterprise SLA across all tiers.
          </p>
        </div>

        {/* Interval Selector */}
        <div className="flex items-center bg-slate-100 dark:bg-slate-800 p-0.5 rounded-lg border border-slate-200 dark:border-slate-700 text-xs self-start">
          <button
            onClick={() => setInterval('monthly')}
            className={`px-3.5 py-1.5 rounded-md font-semibold transition-all ${
              interval === 'monthly'
                ? 'bg-white dark:bg-slate-700 text-slate-900 dark:text-white shadow-xs'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900'
            }`}
          >
            Monthly Billing
          </button>
          <button
            onClick={() => setInterval('yearly')}
            className={`px-3.5 py-1.5 rounded-md font-semibold transition-all flex items-center gap-1.5 ${
              interval === 'yearly'
                ? 'bg-white dark:bg-slate-700 text-slate-900 dark:text-white shadow-xs'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900'
            }`}
          >
            <span>Annual Billing</span>
            <span className="px-1.5 py-0.2 rounded-full bg-emerald-500 text-white text-[10px] font-bold">
              Save 20%
            </span>
          </button>
        </div>
      </div>

      {/* Comparison Table */}
      <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden shadow-xs">
        <div className="overflow-x-auto">
          <table className="w-full text-xs">
            {/* Table Header with Plans */}
            <thead>
              <tr className="border-b border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-800/40">
                <th className="py-4 px-6 text-left w-1/3 text-slate-500 dark:text-slate-400 font-semibold">
                  Features & Quotas
                </th>
                {plans.map(p => {
                  const price = interval === 'yearly' ? p.priceYearly : p.priceMonthly;
                  const isCurrent = currentSub?.planId === p.id;
                  return (
                    <th key={p.id} className="py-4 px-6 text-center w-1/5">
                      <div className="flex flex-col items-center">
                        <span className="text-sm font-bold text-slate-900 dark:text-white">{p.name}</span>
                        <div className="mt-1 flex items-baseline gap-0.5">
                          <span className="text-lg font-black text-slate-900 dark:text-white">
                            ${(price / (interval === 'yearly' ? 1200 : 100)).toFixed(0)}
                          </span>
                          <span className="text-[10px] text-slate-500">/mo</span>
                        </div>
                        <button
                          onClick={() => setSelectedPlanForCheckout({ plan: p, interval })}
                          className={`mt-2.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors w-full max-w-[130px] ${
                            isCurrent
                              ? 'bg-slate-100 dark:bg-slate-800 text-slate-400 cursor-default'
                              : 'bg-blue-600 hover:bg-blue-700 text-white shadow-xs'
                          }`}
                        >
                          {isCurrent ? 'Active' : 'Choose Plan'}
                        </button>
                      </div>
                    </th>
                  );
                })}
              </tr>
            </thead>

            {/* Matrix Body Groups */}
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {matrixRows.map(section => (
                <React.Fragment key={section.category}>
                  <tr className="bg-slate-50/40 dark:bg-slate-800/20">
                    <td
                      colSpan={plans.length + 1}
                      className="py-2.5 px-6 font-bold text-[11px] text-blue-600 dark:text-blue-400 uppercase tracking-wider"
                    >
                      {section.category}
                    </td>
                  </tr>
                  {section.items.map((row, idx) => (
                    <tr key={idx} className="hover:bg-slate-50/50 dark:hover:bg-slate-800/30 transition-colors">
                      <td className="py-3 px-6 text-slate-800 dark:text-slate-200 font-medium flex items-center gap-1.5">
                        <span>{row.name}</span>
                        {row.tooltip && (
                          <span title={row.tooltip} className="cursor-help text-slate-400 hover:text-slate-600">
                            <HelpCircle className="w-3.5 h-3.5" />
                          </span>
                        )}
                      </td>
                      {row.values.map((val, vIdx) => (
                        <td key={vIdx} className="py-3 px-6 text-center text-slate-600 dark:text-slate-300">
                          {typeof val === 'boolean' ? (
                            val ? (
                              <Check className="w-4 h-4 text-emerald-500 mx-auto" />
                            ) : (
                              <X className="w-4 h-4 text-slate-300 dark:text-slate-600 mx-auto" />
                            )
                          ) : (
                            <span className="font-medium text-slate-900 dark:text-slate-100">{val}</span>
                          )}
                        </td>
                      ))}
                    </tr>
                  ))}
                </React.Fragment>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
