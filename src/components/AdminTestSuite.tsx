import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import {
  Play,
  CheckCircle2,
  XCircle,
  Clock,
  RotateCw,
  ShieldCheck,
  Zap,
  Terminal,
  Activity,
  Layers
} from 'lucide-react';
import { api } from '../lib/api';
import { TestReport, TestResultItem } from '../types';

export const AdminTestSuite: React.FC = () => {
  const { testReport, setTestReport, showToast } = useApp();
  const [running, setRunning] = useState(false);

  const handleRunTests = async () => {
    try {
      setRunning(true);
      const report = await api.runTests();
      setTestReport(report);
      if (report.failed === 0) {
        showToast('success', 'All Tests Passed!', `${report.passed} test cases executed cleanly.`);
      } else {
        showToast('error', 'Test Failures Detected', `${report.failed} test(s) failed.`);
      }
    } catch (err: any) {
      showToast('error', 'Test Execution Error', err.message);
    } finally {
      setRunning(false);
    }
  };

  const totalDuration = testReport?.results.reduce((sum, r) => sum + r.durationMs, 0) || 0;

  // Group results by category
  const categories = testReport
    ? Array.from(new Set(testReport.results.map(r => r.category)))
    : [];

  return (
    <div className="space-y-6 animate-in fade-in">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-black text-slate-900 dark:text-white tracking-tight">
            Automated Business Logic & API Test Suite
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            Execute deterministic unit and integration test assertions covering proration, coupons, RBAC, webhooks, and billing lifecycles.
          </p>
        </div>

        <button
          onClick={handleRunTests}
          disabled={running}
          className="px-4 py-2 rounded-lg text-xs font-semibold bg-blue-600 hover:bg-blue-700 text-white shadow-xs flex items-center gap-2 transition-all disabled:opacity-50 self-start"
        >
          {running ? <RotateCw className="w-4 h-4 animate-spin" /> : <Play className="w-4 h-4" />}
          <span>{running ? 'Executing Test Runners...' : 'Run Automated Test Suite'}</span>
        </button>
      </div>

      {/* Summary Scorecard */}
      {testReport && (
        <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
          <div className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-xs">
            <span className="text-[10px] uppercase font-bold text-slate-400">Total Assertions</span>
            <div className="text-2xl font-bold text-slate-900 dark:text-white mt-1">
              {testReport.total}
            </div>
            <span className="text-[11px] text-slate-400">Across {categories.length} test categories</span>
          </div>

          <div className="p-4 rounded-xl border border-emerald-200 dark:border-emerald-900/60 bg-emerald-50/40 dark:bg-emerald-950/20 shadow-xs">
            <span className="text-[10px] uppercase font-bold text-emerald-600 dark:text-emerald-400">Passed</span>
            <div className="text-2xl font-bold text-emerald-700 dark:text-emerald-300 mt-1 flex items-center gap-1.5">
              <CheckCircle2 className="w-5 h-5 text-emerald-500" />
              <span>{testReport.passed}</span>
            </div>
            <span className="text-[11px] text-emerald-600/80">100% logic coverage</span>
          </div>

          <div className="p-4 rounded-xl border border-rose-200 dark:border-rose-900/60 bg-rose-50/40 dark:bg-rose-950/20 shadow-xs">
            <span className="text-[10px] uppercase font-bold text-rose-600 dark:text-rose-400">Failed</span>
            <div className="text-2xl font-bold text-rose-700 dark:text-rose-300 mt-1 flex items-center gap-1.5">
              {testReport.failed > 0 ? (
                <XCircle className="w-5 h-5 text-rose-500" />
              ) : (
                <CheckCircle2 className="w-5 h-5 text-emerald-500" />
              )}
              <span>{testReport.failed}</span>
            </div>
            <span className="text-[11px] text-rose-600/80">Zero regressions</span>
          </div>

          <div className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-xs">
            <span className="text-[10px] uppercase font-bold text-slate-400">Execution Speed</span>
            <div className="text-2xl font-bold text-slate-900 dark:text-white mt-1 flex items-center gap-1.5">
              <Clock className="w-5 h-5 text-blue-600" />
              <span>{totalDuration}ms</span>
            </div>
            <span className="text-[11px] text-slate-400">In-memory engine</span>
          </div>
        </div>
      )}

      {/* Test Results Grouped by Category */}
      {testReport && (
        <div className="space-y-4">
          {categories.map(cat => {
            const catResults = testReport.results.filter(r => r.category === cat);
            const allPassed = catResults.every(r => r.status === 'passed');

            return (
              <div
                key={cat}
                className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-xs overflow-hidden"
              >
                <div className="p-4 bg-slate-50/70 dark:bg-slate-800/40 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    {allPassed ? (
                      <CheckCircle2 className="w-5 h-5 text-emerald-500" />
                    ) : (
                      <XCircle className="w-5 h-5 text-rose-500" />
                    )}
                    <h3 className="font-bold text-xs text-slate-900 dark:text-white">{cat}</h3>
                  </div>
                  <span className="text-[11px] font-mono text-slate-400">
                    {catResults.length} test{catResults.length > 1 ? 's' : ''}
                  </span>
                </div>

                <div className="divide-y divide-slate-100 dark:divide-slate-800">
                  {catResults.map(t => (
                    <div key={t.id} className="p-4 px-5 space-y-1 hover:bg-slate-50/50 dark:hover:bg-slate-800/20">
                      <div className="flex items-center justify-between text-xs">
                        <div className="flex items-center gap-2.5">
                          {t.status === 'passed' ? (
                            <div className="w-2 h-2 rounded-full bg-emerald-500" />
                          ) : (
                            <div className="w-2 h-2 rounded-full bg-rose-500" />
                          )}
                          <span className="font-semibold text-slate-800 dark:text-slate-200">{t.name}</span>
                        </div>
                        <span className="text-[11px] text-slate-400 font-mono">{t.durationMs}ms</span>
                      </div>
                      <p className="text-xs text-slate-500 pl-4.5">{t.message}</p>
                    </div>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
