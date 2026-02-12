'use client';

import React, { useEffect, useMemo, useState } from 'react';
import GlassCard from '@/components/ui/GlassCard';
import { hotelBillingApi } from '@/lib/api/hotel/billing';
import type { BillingSummary } from '@/lib/types/billing';
import type { Invoice } from '@/lib/types/invoices';
import { centsToInr, toUiDate, toUiStatus } from '@/lib/adapters/formatters';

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
    <div className="p-8 space-y-6 min-h-screen pb-20">
      <div>
        <h1 className="text-3xl font-black text-gray-900 dark:text-white tracking-tighter">Subscription & Billing</h1>
        <p className="text-sm font-bold text-gray-500 uppercase tracking-widest mt-1">Plan and invoice data from `/hotel/billing/*`</p>
      </div>

      {loading && <p className="text-sm text-gray-500">Loading billing data...</p>}
      {error && <p className="text-sm text-red-500">{error}</p>}

      {!loading && !error && summary && (
        <>
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4">
            <MetricCard label="Subscription" value={summary.subscription?.status ? toUiStatus(summary.subscription.status) : 'N/A'} />
            <MetricCard label="Plan" value={summary.plan?.name ?? 'N/A'} />
            <MetricCard label="Cycle Start" value={toUiDate(summary.subscription?.current_period_start)} />
            <MetricCard label="Cycle End" value={toUiDate(summary.subscription?.current_period_end)} />
          </div>

          <GlassCard>
            <h2 className="text-sm font-black uppercase tracking-[0.2em] text-gray-500 mb-4">Current Plan</h2>
            {summary.plan ? (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-sm">
                <p><span className="font-black uppercase text-xs text-gray-500 mr-2">Name:</span>{summary.plan.name}</p>
                <p><span className="font-black uppercase text-xs text-gray-500 mr-2">Code:</span>{summary.plan.code}</p>
                <p><span className="font-black uppercase text-xs text-gray-500 mr-2">Price:</span>{centsToInr(summary.plan.price_cents)}</p>
                <p><span className="font-black uppercase text-xs text-gray-500 mr-2">Interval:</span>{summary.plan.billing_interval}</p>
              </div>
            ) : (
              <p className="text-sm text-gray-500">No active plan information.</p>
            )}
          </GlassCard>

          <GlassCard noPadding className="overflow-hidden border-white/10">
            <div className="px-6 py-4 border-b border-white/10 bg-black/5">
              <h2 className="text-sm font-black uppercase tracking-[0.2em] text-gray-500">Invoice History</h2>
            </div>

            {invoices.length === 0 ? (
              <p className="p-6 text-sm text-gray-500">No invoices found.</p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left">
                  <thead>
                    <tr className="bg-black/10 dark:bg-white/5 text-[10px] font-black uppercase tracking-[0.2em] text-gray-500">
                      <th className="px-6 py-4">Invoice</th>
                      <th className="px-6 py-4">Status</th>
                      <th className="px-6 py-4">Issued</th>
                      <th className="px-6 py-4">Due</th>
                      <th className="px-6 py-4">Paid</th>
                      <th className="px-6 py-4 text-right">Amount</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/5">
                    {invoices.map((invoice) => (
                      <tr key={invoice.id}>
                        <td className="px-6 py-4">
                          <p className="text-sm font-mono text-blue-600">{invoice.invoice_number ?? invoice.id}</p>
                          <p className="text-xs text-gray-500">{invoice.plan_name ?? invoice.plan_code ?? '-'}</p>
                        </td>
                        <td className="px-6 py-4 text-xs uppercase">{toUiStatus(invoice.status)}</td>
                        <td className="px-6 py-4 text-xs text-gray-500">{toUiDate(invoice.issued_at)}</td>
                        <td className="px-6 py-4 text-xs text-gray-500">{toUiDate(invoice.due_at)}</td>
                        <td className="px-6 py-4 text-xs text-gray-500">{toUiDate(invoice.paid_at)}</td>
                        <td className="px-6 py-4 text-right text-sm font-bold">{centsToInr(invoice.amount_cents)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </GlassCard>
        </>
      )}
    </div>
  );
};

const MetricCard = ({ label, value }: { label: string; value: string }) => (
  <GlassCard>
    <p className="text-[10px] font-black uppercase tracking-[0.2em] text-gray-500">{label}</p>
    <p className="mt-2 text-2xl font-black dark:text-white tracking-tight">{value}</p>
  </GlassCard>
);

export default SubscriptionBilling;
