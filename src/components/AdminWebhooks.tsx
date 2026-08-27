import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import {
  Webhook,
  Send,
  CheckCircle2,
  AlertCircle,
  Clock,
  Code,
  Copy,
  Check,
  Zap,
  RotateCw,
  Key
} from 'lucide-react';
import { api } from '../lib/api';

export const AdminWebhooks: React.FC = () => {
  const { webhooks, currentUser, refreshAllData, showToast } = useApp();
  const [selectedEvent, setSelectedEvent] = useState('invoice.payment_succeeded');
  const [targetUrl, setTargetUrl] = useState('https://api.yourdomain.com/webhooks/subflow');
  const [dispatching, setDispatching] = useState(false);
  const [selectedLog, setSelectedLog] = useState<any>(null);
  const [copiedSecret, setCopiedSecret] = useState(false);

  const webhookSecret = 'whsec_prod_live_89b27f4019a4e392c10b78d89e4';

  const handleSimulateWebhook = async () => {
    try {
      setDispatching(true);
      await api.simulateWebhookEvent(selectedEvent, {
        targetUrl,
        timestamp: new Date().toISOString(),
        livemode: false
      });
      showToast('success', 'Webhook Dispatched', `Event "${selectedEvent}" emitted with signature header.`);
      await refreshAllData();
    } catch (err: any) {
      showToast('error', 'Webhook Dispatch Failed', err.message);
    } finally {
      setDispatching(false);
    }
  };

  const copySecret = () => {
    navigator.clipboard.writeText(webhookSecret);
    setCopiedSecret(true);
    setTimeout(() => setCopiedSecret(false), 2000);
  };

  return (
    <div className="space-y-6 animate-in fade-in">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-black text-slate-900 dark:text-white tracking-tight">
            Webhook Delivery Station & Event Bus
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            Test, simulate, and inspect cryptographically signed webhook payloads dispatched across billing events.
          </p>
        </div>
      </div>

      {/* Simulator Card & Security Secret */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {/* Simulator Form */}
        <div className="lg:col-span-2 p-5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-xs space-y-4">
          <div className="flex items-center gap-2 text-blue-600 dark:text-blue-400 font-bold text-sm">
            <Zap className="w-4 h-4" />
            <span>Simulate & Broadcast Webhook Event</span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
            <div className="space-y-1">
              <label className="font-semibold text-slate-700 dark:text-slate-300">Select Event Type</label>
              <select
                value={selectedEvent}
                onChange={e => setSelectedEvent(e.target.value)}
                className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white"
              >
                <option value="invoice.payment_succeeded">invoice.payment_succeeded</option>
                <option value="invoice.payment_failed">invoice.payment_failed</option>
                <option value="customer.subscription.created">customer.subscription.created</option>
                <option value="customer.subscription.updated">customer.subscription.updated</option>
                <option value="customer.subscription.deleted">customer.subscription.deleted</option>
                <option value="customer.subscription.trial_will_end">customer.subscription.trial_will_end</option>
              </select>
            </div>

            <div className="space-y-1">
              <label className="font-semibold text-slate-700 dark:text-slate-300">Target Endpoint URL</label>
              <input
                type="text"
                value={targetUrl}
                onChange={e => setTargetUrl(e.target.value)}
                className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white"
              />
            </div>
          </div>

          <div className="flex justify-end">
            <button
              onClick={handleSimulateWebhook}
              disabled={dispatching}
              className="px-4 py-2 rounded-lg text-xs font-semibold bg-blue-600 hover:bg-blue-700 text-white shadow-xs flex items-center gap-2 transition-colors disabled:opacity-50"
            >
              {dispatching ? <RotateCw className="w-3.5 h-3.5 animate-spin" /> : <Send className="w-3.5 h-3.5" />}
              <span>Dispatch Webhook Event</span>
            </button>
          </div>
        </div>

        {/* Webhook Secret & Signature Info */}
        <div className="p-5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-xs space-y-3">
          <div className="flex items-center gap-2 text-slate-900 dark:text-white font-bold text-sm">
            <Key className="w-4 h-4 text-emerald-500" />
            <span>Endpoint Signing Secret</span>
          </div>
          <p className="text-xs text-slate-500">
            Every payload includes a <code className="text-blue-600 dark:text-blue-400 font-mono text-[11px]">X-SubFlow-Signature</code> header generated via HMAC-SHA256.
          </p>

          <div className="p-2.5 rounded-lg bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 flex items-center justify-between">
            <span className="font-mono text-xs text-slate-700 dark:text-slate-300 truncate">
              {webhookSecret}
            </span>
            <button
              onClick={copySecret}
              className="p-1 rounded-md hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-500"
            >
              {copiedSecret ? <Check className="w-3.5 h-3.5 text-emerald-500" /> : <Copy className="w-3.5 h-3.5" />}
            </button>
          </div>
        </div>
      </div>

      {/* Webhook Logs History */}
      <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-xs overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between">
          <h3 className="font-bold text-sm text-slate-900 dark:text-white">Webhook Delivery Logs</h3>
          <span className="text-xs text-slate-400">{webhooks.length} events logged</span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-xs">
            <thead>
              <tr className="bg-slate-50/70 dark:bg-slate-800/40 text-slate-500 dark:text-slate-400 border-b border-slate-200 dark:border-slate-800 text-left font-semibold">
                <th className="py-3 px-4">Event Type</th>
                <th className="py-3 px-4">Destination Endpoint</th>
                <th className="py-3 px-4">HTTP Status</th>
                <th className="py-3 px-4">Attempts</th>
                <th className="py-3 px-4">Timestamp</th>
                <th className="py-3 px-4 text-right">Inspect</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {webhooks.map(wh => (
                <tr key={wh.id} className="hover:bg-slate-50/60 dark:hover:bg-slate-800/30 transition-colors">
                  <td className="py-3.5 px-4 font-mono font-bold text-blue-600 dark:text-blue-400">
                    {wh.eventType}
                  </td>
                  <td className="py-3.5 px-4 text-slate-600 dark:text-slate-300 font-mono text-[11px] truncate max-w-[240px]">
                    {wh.url}
                  </td>
                  <td className="py-3.5 px-4">
                    {wh.status === 'delivered' ? (
                      <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-emerald-50 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800">
                        <CheckCircle2 className="w-3 h-3" />
                        {wh.responseCode || 200} OK
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-amber-50 text-amber-700 dark:bg-amber-950/40 dark:text-amber-300 border border-amber-200 dark:border-amber-800">
                        <AlertCircle className="w-3 h-3" />
                        Pending
                      </span>
                    )}
                  </td>
                  <td className="py-3.5 px-4 text-slate-500">
                    {wh.attempts} / 3
                  </td>
                  <td className="py-3.5 px-4 text-slate-500">
                    {new Date(wh.createdAt).toLocaleTimeString()}
                  </td>
                  <td className="py-3.5 px-4 text-right">
                    <button
                      onClick={() => setSelectedLog(wh)}
                      className="px-2.5 py-1 rounded-lg text-xs font-semibold bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300"
                    >
                      Payload JSON
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* JSON Payload Inspector Modal */}
      {selectedLog && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs">
          <div className="w-full max-w-2xl bg-white dark:bg-slate-900 rounded-xl p-6 shadow-xl border border-slate-200 dark:border-slate-800 space-y-4 max-h-[85vh] flex flex-col">
            <div className="flex items-center justify-between">
              <h3 className="font-bold text-sm text-slate-900 dark:text-white flex items-center gap-2">
                <Code className="w-4 h-4 text-blue-600" />
                <span>Webhook Event Payload ({selectedLog.eventType})</span>
              </h3>
              <button
                onClick={() => setSelectedLog(null)}
                className="text-slate-400 hover:text-slate-600 text-xs font-bold"
              >
                Close
              </button>
            </div>

            <div className="space-y-2 text-xs">
              <div className="p-2.5 rounded-lg bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 font-mono text-[11px] text-slate-600 dark:text-slate-300 break-all">
                <strong>X-SubFlow-Signature:</strong> {selectedLog.signature}
              </div>

              <div className="flex-1 overflow-y-auto max-h-[400px]">
                <pre className="p-4 rounded-lg bg-slate-950 text-slate-200 font-mono text-xs overflow-x-auto leading-relaxed">
                  {JSON.stringify(selectedLog.payload, null, 2)}
                </pre>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
