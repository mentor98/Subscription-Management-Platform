import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { X, Download, Printer, CheckCircle, Clock, AlertTriangle, RotateCcw, ShieldCheck, CreditCard } from 'lucide-react';
import { api } from '../lib/api';

export const InvoiceModal: React.FC = () => {
  const { selectedInvoice, setSelectedInvoice, currentUser, refreshAllData, showToast } = useApp();
  const [processing, setProcessing] = useState(false);

  if (!selectedInvoice) return null;

  const handlePay = async () => {
    try {
      setProcessing(true);
      await api.payInvoice(selectedInvoice.id, currentUser?.id);
      await refreshAllData();
      showToast('success', 'Payment Settled', `Invoice ${selectedInvoice.invoiceNumber} was paid successfully.`);
      setSelectedInvoice(null);
    } catch (err: any) {
      showToast('error', 'Payment Failed', err.message);
    } finally {
      setProcessing(false);
    }
  };

  const handleRefund = async () => {
    if (!window.confirm(`Issue full refund of $${(selectedInvoice.amountPaid / 100).toFixed(2)} for ${selectedInvoice.invoiceNumber}?`)) {
      return;
    }
    try {
      setProcessing(true);
      await api.refundInvoice(selectedInvoice.id, currentUser?.id);
      await refreshAllData();
      showToast('success', 'Refund Processed', `Invoice ${selectedInvoice.invoiceNumber} marked as refunded.`);
      setSelectedInvoice(null);
    } catch (err: any) {
      showToast('error', 'Refund Failed', err.message);
    } finally {
      setProcessing(false);
    }
  };

  const handlePrint = () => {
    window.print();
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'paid':
        return (
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-emerald-50 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800">
            <CheckCircle className="w-3.5 h-3.5" />
            Paid
          </span>
        );
      case 'open':
        return (
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-amber-50 text-amber-700 dark:bg-amber-950/40 dark:text-amber-300 border border-amber-200 dark:border-amber-800">
            <Clock className="w-3.5 h-3.5" />
            Payment Due
          </span>
        );
      case 'refunded':
        return (
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-purple-50 text-purple-700 dark:bg-purple-950/40 dark:text-purple-300 border border-purple-200 dark:border-purple-800">
            <RotateCcw className="w-3.5 h-3.5" />
            Refunded
          </span>
        );
      default:
        return (
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300">
            {status}
          </span>
        );
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs animate-in fade-in">
      <div className="relative w-full max-w-2xl bg-white dark:bg-slate-900 rounded-xl shadow-xl border border-slate-200 dark:border-slate-800 overflow-hidden flex flex-col max-h-[90vh]">
        {/* Header Actions */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/30">
          <div className="flex items-center gap-3">
            <span className="text-sm font-bold text-slate-900 dark:text-white">
              Invoice #{selectedInvoice.invoiceNumber}
            </span>
            {getStatusBadge(selectedInvoice.status)}
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={handlePrint}
              className="p-1.5 rounded-lg text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
              title="Print / Save as PDF"
            >
              <Printer className="w-4 h-4" />
            </button>
            <button
              onClick={() => {
                showToast('info', 'PDF Export', 'Simulated PDF receipt generated and ready for print or archive.');
                window.print();
              }}
              className="p-1.5 rounded-lg text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
              title="Download PDF"
            >
              <Download className="w-4 h-4" />
            </button>
            <button
              onClick={() => setSelectedInvoice(null)}
              className="p-1.5 rounded-lg text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Printable Invoice Body */}
        <div className="p-8 overflow-y-auto space-y-6 text-slate-800 dark:text-slate-200" id="printable-invoice">
          {/* Brand & Meta */}
          <div className="flex justify-between items-start border-b border-slate-100 dark:border-slate-800 pb-6">
            <div>
              <h2 className="text-xl font-bold tracking-tight text-blue-600 dark:text-blue-400">
                SubFlow Inc.
              </h2>
              <p className="text-xs text-slate-500 mt-1">SaaS Billing & Cloud Services</p>
              <p className="text-xs text-slate-500">VAT ID: US-EIN-98-382910</p>
              <p className="text-xs text-slate-500">support@subflow.io • www.subflow.io</p>
            </div>
            <div className="text-right">
              <span className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
                INVOICE
              </span>
              <p className="text-xs text-slate-500 mt-1">Invoice No: {selectedInvoice.invoiceNumber}</p>
              <p className="text-xs text-slate-500">Date: {new Date(selectedInvoice.createdAt).toLocaleDateString()}</p>
              <p className="text-xs text-slate-500">Due Date: {new Date(selectedInvoice.dueDate).toLocaleDateString()}</p>
            </div>
          </div>

          {/* Billed To */}
          <div className="grid grid-cols-2 gap-6 text-xs">
            <div>
              <span className="font-semibold text-slate-400 uppercase tracking-wider text-[10px]">
                Billed To
              </span>
              <p className="font-bold text-slate-900 dark:text-white mt-1">{selectedInvoice.customerName}</p>
              <p className="text-slate-600 dark:text-slate-400">{selectedInvoice.customerEmail}</p>
              <p className="text-slate-500 mt-0.5">Billing Period: {new Date(selectedInvoice.periodStart).toLocaleDateString()} – {new Date(selectedInvoice.periodEnd).toLocaleDateString()}</p>
            </div>
            <div className="text-right">
              <span className="font-semibold text-slate-400 uppercase tracking-wider text-[10px]">
                Payment Status
              </span>
              <div className="mt-1 flex items-center justify-end gap-1.5 font-semibold text-slate-900 dark:text-white">
                <CreditCard className="w-3.5 h-3.5 text-blue-600" />
                {selectedInvoice.status === 'paid' ? (
                  <span>Paid in Full on {new Date(selectedInvoice.paidAt || selectedInvoice.createdAt).toLocaleDateString()}</span>
                ) : (
                  <span className="text-rose-600 dark:text-rose-400">Payment Pending / Due</span>
                )}
              </div>
            </div>
          </div>

          {/* Line Items Table */}
          <div className="border border-slate-200 dark:border-slate-800 rounded-lg overflow-hidden">
            <table className="w-full text-xs">
              <thead className="bg-slate-50 dark:bg-slate-800/60 text-slate-500 dark:text-slate-400 font-semibold border-b border-slate-200 dark:border-slate-800">
                <tr>
                  <th className="text-left py-2.5 px-4">Description</th>
                  <th className="text-center py-2.5 px-4 w-20">Qty</th>
                  <th className="text-right py-2.5 px-4 w-28">Unit Price</th>
                  <th className="text-right py-2.5 px-4 w-28">Amount</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {selectedInvoice.lineItems.map((item, idx) => (
                  <tr key={item.id || idx}>
                    <td className="py-3 px-4 font-medium text-slate-900 dark:text-white">
                      {item.description}
                    </td>
                    <td className="py-3 px-4 text-center text-slate-600 dark:text-slate-400">
                      {item.quantity}
                    </td>
                    <td className="py-3 px-4 text-right text-slate-600 dark:text-slate-400">
                      ${(Math.abs(item.unitAmount) / 100).toFixed(2)}
                    </td>
                    <td className={`py-3 px-4 text-right font-semibold ${item.totalAmount < 0 ? 'text-emerald-600 dark:text-emerald-400' : 'text-slate-900 dark:text-white'}`}>
                      {item.totalAmount < 0 ? `-$${(Math.abs(item.totalAmount) / 100).toFixed(2)}` : `$${(item.totalAmount / 100).toFixed(2)}`}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Financial Summary */}
          <div className="flex justify-end pt-2">
            <div className="w-64 space-y-2 text-xs">
              <div className="flex justify-between text-slate-600 dark:text-slate-400">
                <span>Subtotal:</span>
                <span className="font-medium text-slate-900 dark:text-white">
                  ${(selectedInvoice.subtotal / 100).toFixed(2)}
                </span>
              </div>
              {selectedInvoice.discountAmount > 0 && (
                <div className="flex justify-between text-emerald-600 dark:text-emerald-400">
                  <span>Discounts & Credits:</span>
                  <span>-${(selectedInvoice.discountAmount / 100).toFixed(2)}</span>
                </div>
              )}
              <div className="flex justify-between text-slate-600 dark:text-slate-400">
                <span>Estimated Tax / VAT ({selectedInvoice.taxPercent}%):</span>
                <span className="font-medium text-slate-900 dark:text-white">
                  ${(selectedInvoice.taxAmount / 100).toFixed(2)}
                </span>
              </div>
              <div className="flex justify-between text-sm font-bold text-slate-900 dark:text-white pt-2 border-t border-slate-200 dark:border-slate-800">
                <span>Total Amount:</span>
                <span>${(selectedInvoice.totalAmount / 100).toFixed(2)}</span>
              </div>
              <div className="flex justify-between font-semibold text-slate-700 dark:text-slate-300">
                <span>Amount Paid:</span>
                <span>${(selectedInvoice.amountPaid / 100).toFixed(2)}</span>
              </div>
              {selectedInvoice.amountDue > 0 && (
                <div className="flex justify-between font-bold text-rose-600 dark:text-rose-400 pt-1">
                  <span>Amount Due Now:</span>
                  <span>${(selectedInvoice.amountDue / 100).toFixed(2)}</span>
                </div>
              )}
            </div>
          </div>

          {/* Security & Footer */}
          <div className="pt-6 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-[11px] text-slate-400">
            <div className="flex items-center gap-1.5">
              <ShieldCheck className="w-4 h-4 text-emerald-500" />
              <span>PCI-DSS Compliant • Encrypted Billing Infrastructure</span>
            </div>
            <span>Thank you for your business!</span>
          </div>
        </div>

        {/* Action Footer */}
        <div className="flex items-center justify-between px-6 py-4 border-t border-slate-100 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/40">
          <div>
            {(currentUser?.role === 'admin' || currentUser?.role === 'manager') && selectedInvoice.status === 'paid' && (
              <button
                onClick={handleRefund}
                disabled={processing}
                className="px-3.5 py-1.5 rounded-lg text-xs font-semibold text-rose-600 dark:text-rose-400 border border-rose-200 dark:border-rose-900 hover:bg-rose-50 dark:hover:bg-rose-950/40 transition-colors disabled:opacity-50"
              >
                Issue Refund
              </button>
            )}
          </div>

          <div className="flex items-center gap-2">
            {selectedInvoice.status === 'open' && (
              <button
                onClick={handlePay}
                disabled={processing}
                className="px-4 py-2 rounded-lg text-xs font-semibold bg-emerald-600 hover:bg-emerald-700 text-white shadow-xs transition-colors disabled:opacity-50 flex items-center gap-1.5"
              >
                <CreditCard className="w-3.5 h-3.5" />
                Pay Invoice Now (${(selectedInvoice.amountDue / 100).toFixed(2)})
              </button>
            )}
            <button
              onClick={() => setSelectedInvoice(null)}
              className="px-3.5 py-1.5 rounded-lg text-xs font-semibold text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors"
            >
              Close
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
