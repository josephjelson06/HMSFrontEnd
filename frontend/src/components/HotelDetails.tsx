'use client';

import React, { useEffect, useMemo, useState } from 'react';
import { ArrowLeft, Building2, LogIn } from 'lucide-react';
import GlassCard from './ui/GlassCard';
import { hotelAdminApi } from '@/lib/api/admin/hotels';
import { adminKiosksApi } from '@/lib/api/admin/kiosks';
import { adminInvoicesApi } from '@/lib/api/admin/invoices';
import { adminAuditApi } from '@/lib/api/admin/audit';
import type { Hotel } from '@/lib/types/tenant';
import type { Kiosk } from '@/lib/types/kiosks';
import type { Invoice } from '@/lib/types/invoices';
import type { AuditLogRecord } from '@/lib/types/audit';
import { centsToInr, toUiDate, toUiStatus } from '@/lib/adapters/formatters';

interface HotelDetailsProps {
  hotelId: string;
  onBack: () => void;
  onLoginAsAdmin?: (tenantId: string, hotelName: string) => void;
}

const HotelDetails: React.FC<HotelDetailsProps> = ({ hotelId, onBack, onLoginAsAdmin }) => {
  const [hotel, setHotel] = useState<(Hotel & Record<string, unknown>) | null>(null);
  const [kiosks, setKiosks] = useState<Kiosk[]>([]);
  const [invoices, setInvoices] = useState<Invoice[]>([]);
  const [auditLogs, setAuditLogs] = useState<AuditLogRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let mounted = true;
    const load = async () => {
      setLoading(true);
      setError(null);
      try {
        const [hotelResponse, kioskResponse, invoiceResponse, auditResponse] = await Promise.all([
          hotelAdminApi.get(hotelId),
          adminKiosksApi.list({ page: 1, limit: 10, tenant_id: hotelId }),
          adminInvoicesApi.list({ page: 1, limit: 10, tenant_id: hotelId }),
          adminAuditApi.list({ page: 1, limit: 10, tenant_id: hotelId })
        ]);

        if (!mounted) return;
        setHotel(hotelResponse as Hotel & Record<string, unknown>);
        setKiosks(kioskResponse.items ?? []);
        setInvoices(invoiceResponse.items ?? []);
        setAuditLogs(auditResponse.items ?? []);
      } catch (err: unknown) {
        if (!mounted) return;
        setError(err instanceof Error ? err.message : 'Failed to load hotel details');
      } finally {
        if (mounted) setLoading(false);
      }
    };
    void load();
    return () => {
      mounted = false;
    };
  }, [hotelId]);

  const summary = useMemo(() => {
    const activeKiosks = kiosks.filter((item) => String(item.status).toLowerCase() === 'online').length;
    const totalRevenueCents = invoices.reduce((sum, invoice) => sum + Number(invoice.amount_cents ?? 0), 0);
    return {
      activeKiosks,
      totalKiosks: kiosks.length,
      totalRevenueCents
    };
  }, [kiosks, invoices]);

  if (loading) return <div className="p-8 text-sm text-gray-500">Loading hotel details...</div>;
  if (error) return <div className="p-8 text-sm text-red-500">{error}</div>;
  if (!hotel) return <div className="p-8 text-sm text-gray-500">Hotel not found.</div>;

  const hotelName = hotel.name;

  return (
    <div className="p-4 md:p-8 space-y-6 min-h-screen pb-20 animate-in fade-in duration-500">
      <button
        type="button"
        onClick={onBack}
        className="flex items-center gap-2 text-sm font-medium text-gray-500 hover:text-gray-900 dark:text-gray-400 dark:hover:text-white transition-colors"
      >
        <ArrowLeft size={16} />
        Back to Registry
      </button>

      <GlassCard>
        <div className="flex flex-col lg:flex-row justify-between lg:items-center gap-6">
          <div className="flex items-start gap-4">
            <div className="w-14 h-14 rounded-2xl bg-emerald-500/10 text-emerald-500 flex items-center justify-center">
              <Building2 size={28} />
            </div>
            <div>
              <h1 className="text-2xl font-black text-gray-900 dark:text-white">{hotelName}</h1>
              <p className="text-xs text-gray-500 mt-1">{String(hotel.address ?? 'Address unavailable')}</p>
              <p className="text-xs text-gray-500 mt-1">Plan: {String(hotel.plan_name ?? hotel.subscription_tier ?? 'N/A')}</p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => onLoginAsAdmin?.(hotel.id, hotelName)}
            className="px-5 py-2.5 rounded-xl text-sm font-bold shadow-lg shadow-orange-500/20 bg-gray-900 dark:bg-orange-500 text-white hover:scale-105 transition-all flex items-center gap-2"
          >
            <LogIn size={16} />
            Login as Manager
          </button>
        </div>
      </GlassCard>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <GlassCard>
          <p className="text-[10px] font-black uppercase tracking-widest text-gray-500">Kiosks Online</p>
          <p className="text-2xl font-black mt-2">{summary.activeKiosks}/{summary.totalKiosks}</p>
        </GlassCard>
        <GlassCard>
          <p className="text-[10px] font-black uppercase tracking-widest text-gray-500">Invoice Revenue</p>
          <p className="text-2xl font-black mt-2">{centsToInr(summary.totalRevenueCents)}</p>
        </GlassCard>
        <GlassCard>
          <p className="text-[10px] font-black uppercase tracking-widest text-gray-500">Audit Events</p>
          <p className="text-2xl font-black mt-2">{auditLogs.length}</p>
        </GlassCard>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <GlassCard noPadding className="overflow-hidden">
          <div className="px-6 py-4 border-b border-white/5">
            <h3 className="text-sm font-black">Kiosk Fleet</h3>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead>
                <tr className="text-[10px] uppercase tracking-widest text-gray-500">
                  <th className="px-6 py-3">Kiosk</th>
                  <th className="px-6 py-3">Status</th>
                  <th className="px-6 py-3">Last Seen</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {kiosks.map((kiosk) => (
                  <tr key={kiosk.id}>
                    <td className="px-6 py-3 text-sm font-semibold">{kiosk.id}</td>
                    <td className="px-6 py-3 text-xs uppercase">{toUiStatus(kiosk.status)}</td>
                    <td className="px-6 py-3 text-xs text-gray-500">{toUiDate(kiosk.last_seen_at)}</td>
                  </tr>
                ))}
                {kiosks.length === 0 && (
                  <tr>
                    <td className="px-6 py-3 text-sm text-gray-500" colSpan={3}>No kiosks found.</td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </GlassCard>

        <GlassCard noPadding className="overflow-hidden">
          <div className="px-6 py-4 border-b border-white/5">
            <h3 className="text-sm font-black">Invoice History</h3>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead>
                <tr className="text-[10px] uppercase tracking-widest text-gray-500">
                  <th className="px-6 py-3">Invoice</th>
                  <th className="px-6 py-3">Status</th>
                  <th className="px-6 py-3">Amount</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {invoices.map((invoice) => (
                  <tr key={invoice.id}>
                    <td className="px-6 py-3 text-sm font-semibold">{invoice.invoice_number || invoice.id}</td>
                    <td className="px-6 py-3 text-xs uppercase">{toUiStatus(invoice.status)}</td>
                    <td className="px-6 py-3 text-sm">{centsToInr(invoice.amount_cents)}</td>
                  </tr>
                ))}
                {invoices.length === 0 && (
                  <tr>
                    <td className="px-6 py-3 text-sm text-gray-500" colSpan={3}>No invoices found.</td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </GlassCard>
      </div>

      <GlassCard noPadding className="overflow-hidden">
        <div className="px-6 py-4 border-b border-white/5">
          <h3 className="text-sm font-black">Activity Log</h3>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead>
              <tr className="text-[10px] uppercase tracking-widest text-gray-500">
                <th className="px-6 py-3">Action</th>
                <th className="px-6 py-3">Resource</th>
                <th className="px-6 py-3">Timestamp</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {auditLogs.map((log) => (
                <tr key={log.id}>
                  <td className="px-6 py-3 text-sm">{toUiStatus(log.action)}</td>
                  <td className="px-6 py-3 text-xs uppercase">{toUiStatus(log.resource_type ?? '')}</td>
                  <td className="px-6 py-3 text-xs text-gray-500">{toUiDate(log.created_at)}</td>
                </tr>
              ))}
              {auditLogs.length === 0 && (
                <tr>
                  <td className="px-6 py-3 text-sm text-gray-500" colSpan={3}>No activity records found.</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </GlassCard>
    </div>
  );
};

export default HotelDetails;
