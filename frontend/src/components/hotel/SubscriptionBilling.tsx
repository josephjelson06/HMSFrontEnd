'use client';

import React, { useEffect, useMemo, useState } from 'react';
import { ArrowRightLeft, Calendar, Check, ChevronRight, CreditCard, Download, HelpCircle, History, IndianRupee, Package, ShieldCheck } from 'lucide-react';
import GlassCard from '@/components/ui/GlassCard';
import { hotelBillingApi } from '@/lib/api/hotel/billing';
import type { BillingSummary } from '@/lib/types/billing';
import type { Invoice } from '@/lib/types/invoices';
import { centsToInr, toUiDate, toUiStatus } from '@/lib/adapters/formatters';

const includedModules = [
  'Front Desk Operations',
  'Guest KYC Registry',
  'Room Inventory Manager',
  'Point-of-Sale Billing',
  'Incident Tracker',
  'Standard Reports',
  'Kiosk Fleet Integration',
  '24/7 Priority Support'
];

const SubscriptionBilling: React.FC = () => {
  const [summary, setSummary] = useState<BillingSummary | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let mounted = true;
    const load = async () => {
      setLoading(true);
      setError(null);
      try {
        const response = await hotelBillingApi.summary(20);
        if (!mounted) return;
        setSummary(response);
      } catch (err: unknown) {
        if (!mounted) return;
        setError(err instanceof Error ? err.message : 'Failed to load billing summary');
      } finally {
        if (mounted) setLoading(false);
      }
    };

    void load();
    return () => {
      mounted = false;
    };
  }, []);

  const invoices = useMemo<Invoice[]>(() => summary?.invoices ?? [], [summary]);

  return (
    <div className="p-8 space-y-8 min-h-screen pb-24 animate-in fade-in duration-500">
      <div>
        <h1 className="text-3xl font-black text-gray-900 dark:text-white tracking-tighter uppercase">My Plan and Payments</h1>
        <p className="text-sm font-bold text-gray-500 uppercase tracking-widest mt-1">Platform Subscription and B2B Ledger</p>
      </div>

      {loading ? (
        <GlassCard>
          <p className="text-sm text-gray-500">Loading billing data...</p>
        </GlassCard>
      ) : null}

      {error ? (
        <GlassCard className="border-red-500/30">
          <p className="text-sm text-red-500">{error}</p>
        </GlassCard>
      ) : null}

      {!loading && !error && summary ? (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <div className="lg:col-span-8 space-y-8">
            <GlassCard noPadding className="border-t-8 border-t-orange-500 overflow-hidden shadow-2xl">
              <div className="p-10 flex flex-col md:flex-row justify-between gap-10">
                <div className="space-y-6 flex-1">
                  <div className="flex items-center gap-4">
                    <div className="w-14 h-14 rounded-2xl bg-orange-500/10 text-orange-500 flex items-center justify-center shadow-inner">
                      <Package size={32} />
                    </div>
                    <div>
                      <h2 className="text-2xl font-black dark:text-white tracking-tighter uppercase">{summary.plan?.name ?? 'No Active Plan'}</h2>
                      <p className="text-[10px] font-bold text-gray-500 uppercase tracking-[0.2em]">{summary.plan?.code ?? 'N/A'}</p>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-8 pt-4">
                    <div>
                      <span className="block text-[10px] font-black uppercase tracking-widest mb-1 text-gray-500">Subscription Fee</span>
                      <div className="flex items-baseline gap-1">
                        <span className="text-3xl font-black dark:text-white tracking-tighter">{summary.plan ? centsToInr(summary.plan.price_cents) : 'N/A'}</span>
                        <span className="text-sm font-bold text-gray-500">/{summary.plan?.billing_interval ?? 'period'}</span>
                      </div>
                    </div>
                    <div>
                      <span className="block text-[10px] font-black uppercase tracking-widest mb-1 text-gray-500">Next Renewal</span>
                      <div className="flex items-center gap-2 text-xl font-black dark:text-white tracking-tight">
                        <Calendar size={18} className="text-orange-500" />
                        {toUiDate(summary.subscription?.current_period_end)}
                      </div>
                    </div>
                  </div>

                  <div className="pt-8 border-t border-white/5 space-y-4">
                    <span className="block text-[10px] font-black uppercase tracking-widest mb-1 text-gray-500">Modules and Capabilities Unlocked</span>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                      {includedModules.map((module) => (
                        <div key={module} className="flex items-center gap-2">
                          <div className="p-1 rounded-full bg-emerald-500/10 text-emerald-500">
                            <Check size={10} strokeWidth={4} />
                          </div>
                          <span className="text-xs font-bold dark:text-gray-300">{module}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="md:w-64 space-y-6">
                  <div className="p-6 rounded-[2rem] bg-black/5 dark:bg-white/[0.02] border border-white/5 space-y-4">
                    <div className="flex justify-between items-center">
                      <span className="text-[10px] font-black uppercase text-gray-500">Subscription State</span>
                      <span className="text-[10px] font-black uppercase text-emerald-500">{toUiStatus(summary.subscription?.status)}</span>
                    </div>
                    <p className="text-[9px] font-medium text-gray-500 leading-relaxed">
                      Current cycle: {toUiDate(summary.subscription?.current_period_start)} to {toUiDate(summary.subscription?.current_period_end)}
                    </p>
                    <button className="w-full py-2.5 rounded-xl border border-white/10 text-[9px] font-black uppercase tracking-widest text-gray-400 hover:text-white transition-all">Update Card</button>
                  </div>

                  <button className="w-full py-4 rounded-2xl bg-blue-600 text-white text-[10px] font-black uppercase tracking-widest shadow-xl flex items-center justify-center gap-2 hover:scale-[1.02] transition-all">
                    <ArrowRightLeft size={16} />
                    Request Plan Change
                  </button>
                </div>
              </div>
            </GlassCard>

            <GlassCard noPadding className="overflow-hidden border-white/10">
              <div className="px-8 py-5 border-b border-white/5 bg-black/5 flex items-center gap-2">
                <History size={16} className="text-gray-500" />
                <h3 className="text-[10px] font-black uppercase tracking-[0.2em] text-gray-500">Platform Invoices</h3>
              </div>

              {invoices.length === 0 ? (
                <p className="p-6 text-sm text-gray-500">No invoices found.</p>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left">
                    <thead>
                      <tr className="text-[9px] font-black uppercase tracking-widest text-gray-500 border-b border-white/5">
                        <th className="px-8 py-4">Invoice ID</th>
                        <th className="px-8 py-4">Plan</th>
                        <th className="px-8 py-4 text-right">Amount</th>
                        <th className="px-8 py-4 text-center">Status</th>
                        <th className="px-8 py-4">Due Date</th>
                        <th className="px-8 py-4 text-right pr-10">Download</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-white/5">
                      {invoices.map((invoice) => (
                        <tr key={invoice.id} className="hover:bg-white/5 transition-colors group">
                          <td className="px-8 py-5 text-xs font-mono font-bold dark:text-white">{invoice.invoice_number ?? invoice.id}</td>
                          <td className="px-8 py-5 text-sm font-bold dark:text-gray-400">{invoice.plan_name ?? invoice.plan_code ?? '-'}</td>
                          <td className="px-8 py-5 text-right text-sm font-black dark:text-white">{centsToInr(invoice.amount_cents)}</td>
                          <td className="px-8 py-5 text-center">
                            <span className="px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-500 border border-emerald-500/20 text-[9px] font-black uppercase tracking-tighter">
                              {toUiStatus(invoice.status)}
                            </span>
                          </td>
                          <td className="px-8 py-5 text-xs font-bold text-gray-500 uppercase">{toUiDate(invoice.due_at)}</td>
                          <td className="px-8 py-5 text-right pr-10">
                            <a
                              href={invoice.id ? `/api/admin/invoices/${invoice.id}` : '#'}
                              className="inline-flex p-2 rounded-xl bg-black/5 dark:bg-white/5 text-gray-500 hover:text-white transition-all"
                            >
                              <Download size={16} />
                            </a>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </GlassCard>
          </div>

          <div className="lg:col-span-4 space-y-6">
            <GlassCard className="border-white/5 bg-black/5 dark:bg-white/[0.01]">
              <div className="flex items-center gap-3 mb-6">
                <div className="p-2 rounded-xl bg-blue-500/10 text-blue-500"><HelpCircle size={20} /></div>
                <h3 className="text-xs font-black uppercase tracking-[0.2em] dark:text-white">Billing Support</h3>
              </div>
              <p className="text-xs font-medium text-gray-500 leading-relaxed mb-6">
                Questions about platform bills, GST credits, or annual plans can be routed to corporate support.
              </p>
              <div className="space-y-3">
                <button className="w-full flex items-center justify-between p-4 rounded-2xl bg-black/5 hover:bg-white/5 transition-all group border border-white/5">
                  <span className="text-xs font-black uppercase text-gray-500 group-hover:text-white">Raise Billing Ticket</span>
                  <ChevronRight size={14} className="text-gray-700 group-hover:translate-x-1 transition-transform" />
                </button>
                <button className="w-full flex items-center justify-between p-4 rounded-2xl bg-black/5 hover:bg-white/5 transition-all group border border-white/5">
                  <span className="text-xs font-black uppercase text-gray-500 group-hover:text-white">GST Invoicing FAQ</span>
                  <ChevronRight size={14} className="text-gray-700 group-hover:translate-x-1 transition-transform" />
                </button>
              </div>
            </GlassCard>

            <div className="p-8 rounded-[2.5rem] bg-blue-600 text-white shadow-2xl flex items-center gap-6">
              <div className="w-14 h-14 rounded-2xl bg-white/20 flex items-center justify-center shrink-0">
                <IndianRupee size={28} />
              </div>
              <div>
                <h4 className="text-sm font-black leading-tight mb-1 uppercase italic tracking-tighter">Tax Benefit</h4>
                <p className="text-[10px] font-medium opacity-90 leading-relaxed">
                  Applicable GST components can be claimed as Input Tax Credit under eligible filings.
                </p>
              </div>
            </div>

            <GlassCard className="border-l-4 border-l-blue-600 bg-blue-600/5">
              <h3 className="text-[10px] font-black uppercase tracking-widest text-blue-600 mb-4 flex items-center gap-2">
                <ShieldCheck size={14} />
                Security Compliance
              </h3>
              <p className="text-[11px] font-medium text-gray-500 leading-relaxed">
                Financial data is encrypted in transit and at rest with enterprise-grade controls.
              </p>
            </GlassCard>
          </div>
        </div>
      ) : null}
    </div>
  );
};

export default SubscriptionBilling;
