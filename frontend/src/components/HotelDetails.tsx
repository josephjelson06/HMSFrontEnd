'use client';

import React, { useEffect, useMemo, useState } from 'react';
import { ArrowLeft, Building2, CreditCard, FileText, History, LogIn, Mail, MapPin, Monitor } from 'lucide-react';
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

type DetailTab = 'Overview' | 'Kiosk Fleet' | 'Invoice History';

const HotelDetails: React.FC<HotelDetailsProps> = ({ hotelId, onBack, onLoginAsAdmin }) => {
  const [hotel, setHotel] = useState<(Hotel & Record<string, unknown>) | null>(null);
  const [kiosks, setKiosks] = useState<Kiosk[]>([]);
  const [invoices, setInvoices] = useState<Invoice[]>([]);
  const [auditLogs, setAuditLogs] = useState<AuditLogRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<DetailTab>('Overview');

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

  if (loading) {
    return (
      <div className="p-8">
        <GlassCard>
          <p className="text-sm text-gray-500">Loading hotel details...</p>
        </GlassCard>
      </div>
    );
  }

  if (error) {
    return (
      <div className="p-8">
        <GlassCard className="border-red-500/30">
          <p className="text-sm text-red-500">{error}</p>
        </GlassCard>
      </div>
    );
  }

  if (!hotel) {
    return (
      <div className="p-8">
        <GlassCard>
          <p className="text-sm text-gray-500">Hotel not found.</p>
        </GlassCard>
      </div>
    );
  }

  const hotelName = hotel.name;
  const hotelAddress = String(hotel['address'] ?? hotel['city'] ?? 'Address unavailable');
  const hotelEmail = String(hotel['email'] ?? hotel['contact_email'] ?? '');
  const subscriptionTier = String(hotel['plan_name'] ?? hotel.subscription_tier ?? 'N/A');

  return (
    <div className="p-4 md:p-8 space-y-6 min-h-screen pb-20 animate-in fade-in duration-500">
      <button
        type="button"
        onClick={onBack}
        className="flex items-center gap-2 text-sm font-medium text-gray-500 hover:text-gray-900 dark:text-gray-400 dark:hover:text-white transition-colors group"
      >
        <ArrowLeft size={16} className="group-hover:-translate-x-1 transition-transform" />
        Back to Registry
      </button>

      <GlassCard className="relative overflow-hidden">
        <div className="absolute top-0 right-0 w-96 h-96 bg-blue-500/5 dark:bg-orange-500/10 rounded-full blur-3xl -translate-y-1/2 translate-x-1/3 pointer-events-none" />
        <div className="flex flex-col lg:flex-row justify-between lg:items-center gap-6 relative z-10">
          <div className="flex items-start gap-5">
            <div className="w-16 h-16 rounded-2xl flex items-center justify-center shrink-0 shadow-xl bg-emerald-500/10 text-emerald-500 border border-white/10">
              <Building2 size={32} />
            </div>
            <div>
              <div className="flex items-center gap-3 mb-2 flex-wrap">
                <h1 className="text-2xl md:text-3xl font-bold text-gray-900 dark:text-white">{hotelName}</h1>
                <span className="px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-widest bg-emerald-500/10 text-emerald-500 border border-emerald-500/20">
                  {toUiStatus(hotel.status)}
                </span>
              </div>
              <div className="flex flex-wrap gap-x-6 gap-y-2 text-sm text-gray-600 dark:text-gray-400">
                <div className="flex items-center gap-1.5"><MapPin size={14} /><span>{hotelAddress}</span></div>
                {hotelEmail ? (
                  <div className="flex items-center gap-1.5"><Mail size={14} /><a href={`mailto:${hotelEmail}`} className="hover:text-orange-500">{hotelEmail}</a></div>
                ) : null}
              </div>
            </div>
          </div>
          <button
            onClick={() => onLoginAsAdmin?.(hotel.id, hotelName)}
            className="px-5 py-2.5 rounded-xl text-sm font-bold shadow-lg shadow-orange-500/20 bg-gray-900 dark:bg-orange-500 text-white hover:scale-105 transition-all flex items-center gap-2"
          >
            <LogIn size={16} />
            Login as Manager
          </button>
        </div>
      </GlassCard>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <GlassCard className="flex flex-col justify-center h-28 relative overflow-hidden group">
          <p className="text-[10px] font-bold text-gray-500 dark:text-gray-400 uppercase tracking-widest mb-2">Kiosks Online</p>
          <div className="flex items-baseline gap-2">
            <h3 className="text-3xl font-bold dark:text-white">{summary.activeKiosks}</h3>
            <span className="text-xs font-semibold text-gray-400">/ {summary.totalKiosks}</span>
          </div>
        </GlassCard>
        <GlassCard className="flex flex-col justify-center h-28 relative overflow-hidden group">
          <p className="text-[10px] font-bold text-gray-500 dark:text-gray-400 uppercase tracking-widest mb-2">Subscription</p>
          <h3 className="text-2xl font-bold text-orange-500">{subscriptionTier}</h3>
        </GlassCard>
        <GlassCard className="flex flex-col justify-center h-28 relative overflow-hidden group">
          <p className="text-[10px] font-bold text-gray-500 dark:text-gray-400 uppercase tracking-widest mb-2">Invoice Records</p>
          <h3 className="text-3xl font-bold dark:text-white">{invoices.length}</h3>
        </GlassCard>
        <GlassCard className="flex flex-col justify-center h-28 relative overflow-hidden group">
          <p className="text-[10px] font-bold text-gray-500 dark:text-gray-400 uppercase tracking-widest mb-2">Total Revenue</p>
          <h3 className="text-3xl font-bold text-blue-500">{centsToInr(summary.totalRevenueCents)}</h3>
        </GlassCard>
      </div>

      <div className="flex overflow-x-auto pb-1 gap-2 no-scrollbar">
        {([
          { name: 'Overview', icon: FileText },
          { name: 'Kiosk Fleet', icon: Monitor },
          { name: 'Invoice History', icon: CreditCard }
        ] as Array<{ name: DetailTab; icon: React.ComponentType<{ size?: number }> }>).map((tab) => (
          <button
            key={tab.name}
            onClick={() => setActiveTab(tab.name)}
            className={`flex items-center gap-2 px-5 py-2.5 rounded-full text-sm font-semibold whitespace-nowrap transition-all ${activeTab === tab.name ? 'bg-gray-900 text-white dark:bg-white dark:text-black shadow-lg' : 'text-gray-600 dark:text-gray-400 hover:bg-black/5 dark:hover:bg-white/10'}`}
          >
            <tab.icon size={16} />
            {tab.name}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          {activeTab === 'Overview' && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <GlassCard>
                <h3 className="text-lg font-bold dark:text-white mb-6">Hotel Profile</h3>
                <div className="space-y-4 text-sm">
                  {[
                    { label: 'Property Name', value: hotel.name },
                    { label: 'Tenant ID', value: hotel.id, mono: true },
                    { label: 'Slug', value: hotel.slug, mono: true },
                    { label: 'Address', value: hotelAddress },
                    { label: 'Created', value: toUiDate(hotel.created_at) }
                  ].map((item) => (
                    <div key={item.label} className="flex flex-col gap-1 border-b border-white/5 pb-2 last:border-0">
                      <span className="text-[10px] font-bold text-gray-500 uppercase tracking-wider">{item.label}</span>
                      <span className={`font-semibold dark:text-white ${item.mono ? 'font-mono' : ''}`}>{item.value}</span>
                    </div>
                  ))}
                </div>
              </GlassCard>

              <GlassCard>
                <h3 className="text-lg font-bold dark:text-white mb-6">Subscription Info</h3>
                <div className="space-y-4 text-sm">
                  {[
                    { label: 'Current Plan', value: subscriptionTier },
                    { label: 'Status', value: toUiStatus(hotel.status) },
                    { label: 'Invoices', value: String(invoices.length) },
                    { label: 'Audit Events', value: String(auditLogs.length) }
                  ].map((item) => (
                    <div key={item.label} className="flex justify-between items-center py-2 border-b border-white/5 last:border-0">
                      <span className="text-gray-500">{item.label}</span>
                      <span className="font-bold dark:text-white">{item.value}</span>
                    </div>
                  ))}
                </div>
              </GlassCard>
            </div>
          )}

          {activeTab === 'Kiosk Fleet' && (
            <GlassCard noPadding>
              <table className="w-full text-left">
                <thead className="bg-black/5 dark:bg-white/5 text-[10px] font-bold uppercase tracking-widest text-gray-500">
                  <tr>
                    <th className="px-6 py-4">Device ID</th>
                    <th className="px-6 py-4">Location Label</th>
                    <th className="px-6 py-4">Status</th>
                    <th className="px-6 py-4 text-right">Last Heartbeat</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/5">
                  {kiosks.map((kiosk) => (
                    <tr key={kiosk.id} className="hover:bg-white/5 transition-colors">
                      <td className="px-6 py-4 text-sm font-mono font-bold dark:text-white">{kiosk.device_id ?? kiosk.id}</td>
                      <td className="px-6 py-4 text-sm dark:text-gray-300 font-medium">{kiosk.location ?? kiosk.name}</td>
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-2">
                          <div className={`w-1.5 h-1.5 rounded-full ${String(kiosk.status).toLowerCase() === 'online' ? 'bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.5)]' : 'bg-red-500 shadow-[0_0_8px_rgba(239,68,68,0.5)]'}`} />
                          <span className="text-xs font-bold uppercase tracking-wider">{toUiStatus(kiosk.status)}</span>
                        </div>
                      </td>
                      <td className="px-6 py-4 text-sm text-right text-gray-500">{toUiDate(kiosk.last_seen_at)}</td>
                    </tr>
                  ))}
                  {kiosks.length === 0 && (
                    <tr>
                      <td className="px-6 py-4 text-sm text-gray-500" colSpan={4}>No kiosks found for this hotel.</td>
                    </tr>
                  )}
                </tbody>
              </table>
            </GlassCard>
          )}

          {activeTab === 'Invoice History' && (
            <GlassCard noPadding>
              <table className="w-full text-left">
                <thead className="bg-black/5 dark:bg-white/5 text-[10px] font-bold uppercase tracking-widest text-gray-500">
                  <tr>
                    <th className="px-6 py-4">Number</th>
                    <th className="px-6 py-4">Issued</th>
                    <th className="px-6 py-4 text-right">Amount</th>
                    <th className="px-6 py-4">Status</th>
                    <th className="px-6 py-4">Due</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/5">
                  {invoices.map((invoice) => (
                    <tr key={invoice.id} className="hover:bg-white/5 transition-colors">
                      <td className="px-6 py-4 text-sm font-mono font-bold dark:text-white">{invoice.invoice_number || invoice.id}</td>
                      <td className="px-6 py-4 text-sm dark:text-gray-300">{toUiDate(invoice.issued_at)}</td>
                      <td className="px-6 py-4 text-sm font-bold text-right">{centsToInr(invoice.amount_cents)}</td>
                      <td className="px-6 py-4 text-xs uppercase">{toUiStatus(invoice.status)}</td>
                      <td className="px-6 py-4 text-xs text-gray-500">{toUiDate(invoice.due_at)}</td>
                    </tr>
                  ))}
                  {invoices.length === 0 && (
                    <tr>
                      <td className="px-6 py-4 text-sm text-gray-500" colSpan={5}>No invoices found for this hotel.</td>
                    </tr>
                  )}
                </tbody>
              </table>
            </GlassCard>
          )}
        </div>

        <GlassCard className="flex flex-col h-fit">
          <h3 className="text-lg font-bold dark:text-white mb-6 flex items-center gap-2">
            <History size={18} />
            Activity Log
          </h3>
          <div className="space-y-6">
            {auditLogs.map((event) => (
              <div key={event.id} className="flex gap-4 relative pb-6 last:pb-0">
                <div className="w-2 h-2 mt-1.5 rounded-full shrink-0 shadow-lg bg-blue-500" />
                <div>
                  <h4 className="text-sm font-bold dark:text-white leading-tight mb-1">{toUiStatus(event.action)}</h4>
                  <p className="text-xs text-gray-500 mb-1">{toUiStatus(event.resource_type ?? 'System')}</p>
                  <span className="text-[10px] font-medium text-gray-500 uppercase tracking-widest">{toUiDate(event.created_at)}</span>
                </div>
              </div>
            ))}
            {auditLogs.length === 0 && (
              <p className="text-sm text-gray-500">No activity records found.</p>
            )}
          </div>
        </GlassCard>
      </div>
    </div>
  );
};

export default HotelDetails;
