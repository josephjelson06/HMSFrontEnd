'use client';

import React, { useEffect, useMemo, useState } from 'react';
import { AlertTriangle, ArrowRight, Calendar, Plus, Search, Users } from 'lucide-react';
import GlassCard from '@/components/ui/GlassCard';
import Pagination from '@/components/ui/Pagination';
import GuestDetailPanel from './GuestDetailPanel';
import NewBookingWizard from './NewBookingWizard';
import { hotelGuestsApi } from '@/lib/api/hotel/guests';
import { hotelBookingsApi } from '@/lib/api/hotel/bookings';
import { useDebouncedValue } from '@/lib/hooks/use-debounced-value';
import type { Guest as ApiGuest } from '@/lib/types/guests';
import { toUiDate } from '@/lib/adapters/formatters';

export type KYCStatus = 'Verified' | 'Pending' | 'Manual Review' | 'Failed';
export type GuestStatus = 'Reserved' | 'Checked-In' | 'Checked-Out' | 'Cancelled' | 'No-Show';

export interface Guest {
  id: string;
  refId: string;
  name: string;
  mobile: string;
  email: string;
  room: string;
  roomCategory: string;
  checkIn: string;
  checkOut: string;
  kycStatus: KYCStatus;
  balance: number;
  status: GuestStatus;
  source: string;
  nationality: 'Indian' | 'Foreign';
  isReturning: boolean;
  visitCount?: number;
  checkedInAt?: string;
}

const STATUS_FILTERS: Array<'All' | GuestStatus> = [
  'All',
  'Reserved',
  'Checked-In',
  'Checked-Out',
  'Cancelled',
  'No-Show'
];

function normalizeGuestStatus(value?: string | null): GuestStatus {
  const status = (value ?? '').toLowerCase().replace(/_/g, '-');
  if (status === 'checked-in') return 'Checked-In';
  if (status === 'checked-out') return 'Checked-Out';
  if (status === 'cancelled' || status === 'canceled') return 'Cancelled';
  if (status === 'no-show') return 'No-Show';
  return 'Reserved';
}

function statusToApi(value: GuestStatus): string {
  if (value === 'Checked-In') return 'checked_in';
  if (value === 'Checked-Out') return 'checked_out';
  if (value === 'Cancelled') return 'cancelled';
  if (value === 'No-Show') return 'no_show';
  return 'booked';
}

function normalizeKycStatus(value: unknown): KYCStatus {
  const status = String(value ?? '').toLowerCase().replace(/_/g, ' ');
  if (status === 'verified') return 'Verified';
  if (status === 'manual review') return 'Manual Review';
  if (status === 'failed') return 'Failed';
  return 'Pending';
}

function mapGuest(item: ApiGuest & Record<string, unknown>): Guest {
  const firstName = String(item.first_name ?? '').trim();
  const lastName = String(item.last_name ?? '').trim();
  const name = `${firstName} ${lastName}`.trim() || String(item.id);
  const visitCountRaw = Number(item['visit_count'] ?? 0);
  const visitCount = Number.isFinite(visitCountRaw) && visitCountRaw > 0 ? visitCountRaw : undefined;

  return {
    id: item.id,
    refId: String(item.booking_id ?? item.id),
    name,
    mobile: String(item.phone ?? 'N/A'),
    email: String(item.email ?? 'N/A'),
    room: String(item.room_number ?? 'N/A'),
    roomCategory: String(item['room_type'] ?? 'N/A'),
    checkIn: toUiDate(item.check_in_at),
    checkOut: toUiDate(item.check_out_at),
    kycStatus: normalizeKycStatus(item['kyc_status']),
    balance: Number(item.balance ?? 0),
    status: normalizeGuestStatus(item.status),
    source: String(item.source ?? 'N/A'),
    nationality: String(item.nationality ?? '').toLowerCase().includes('foreign') ? 'Foreign' : 'Indian',
    isReturning: Boolean((visitCount ?? 0) > 1 || item.loyalty_tier),
    visitCount,
    checkedInAt: item.check_in_at ?? undefined
  };
}

function KycBadge({ status }: { status: KYCStatus }) {
  const styles: Record<KYCStatus, string> = {
    Verified: 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-500 border-emerald-500/20',
    Pending: 'bg-red-500/10 text-red-600 dark:text-red-500 border-red-500/20',
    'Manual Review': 'bg-amber-500/10 text-amber-700 dark:text-amber-500 border-amber-500/20',
    Failed: 'bg-slate-900 text-white border-transparent'
  };
  const dot: Record<KYCStatus, string> = {
    Verified: 'bg-emerald-500',
    Pending: 'bg-red-500',
    'Manual Review': 'bg-amber-500',
    Failed: 'bg-white'
  };

  return (
    <div className={`flex items-center gap-2 px-3 py-1.5 rounded-full border text-[10px] font-bold uppercase tracking-wider ${styles[status]}`}>
      <span className={`w-2 h-2 rounded-full ${dot[status]}`} />
      {status}
    </div>
  );
}

function StatusBadge({ status }: { status: GuestStatus }) {
  const styles: Record<GuestStatus, string> = {
    Reserved: 'bg-amber-500 text-white',
    'Checked-In': 'bg-emerald-600 text-white',
    'Checked-Out': 'bg-slate-400 text-white',
    Cancelled: 'bg-red-600 text-white',
    'No-Show': 'bg-slate-900 text-white'
  };

  return <span className={`px-3 py-1.5 rounded-lg text-[10px] font-black uppercase tracking-wider shadow-sm ${styles[status]}`}>{status}</span>;
}

const GuestRegistry: React.FC = () => {
  const [rows, setRows] = useState<Guest[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [search, setSearch] = useState('');
  const debouncedSearch = useDebouncedValue(search, 300);
  const [activeFilter, setActiveFilter] = useState<'All' | GuestStatus>('All');
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(10);
  const [totalItems, setTotalItems] = useState(0);

  const [selectedGuest, setSelectedGuest] = useState<Guest | null>(null);
  const [isWizardOpen, setIsWizardOpen] = useState(false);
  const [reloadToken, setReloadToken] = useState(0);

  useEffect(() => {
    let mounted = true;
    const load = async () => {
      setLoading(true);
      setError(null);
      try {
        const response = await hotelGuestsApi.list({
          page: currentPage,
          limit: itemsPerPage,
          search: debouncedSearch || undefined,
          status: activeFilter === 'All' ? undefined : statusToApi(activeFilter)
        });

        if (!mounted) return;
        const mapped = (response.items ?? []).map((item) => mapGuest(item as ApiGuest & Record<string, unknown>));
        setRows(mapped);
        setTotalItems(response.pagination?.total ?? 0);
      } catch (err: unknown) {
        if (!mounted) return;
        setError(err instanceof Error ? err.message : 'Failed to load guests');
      } finally {
        if (mounted) setLoading(false);
      }
    };

    void load();
    return () => {
      mounted = false;
    };
  }, [currentPage, itemsPerPage, debouncedSearch, activeFilter, reloadToken]);

  const handleCreateBooking = async (payload: {
    name: string;
    mobile: string;
    checkIn: string;
    checkOut: string;
    roomId: string;
    roomNumber: string;
  }) => {
    const nameParts = payload.name.trim().split(/\s+/).filter(Boolean);
    const firstName = nameParts[0] ?? 'Guest';
    const lastName = nameParts.slice(1).join(' ') || 'Walk-in';

    await hotelGuestsApi.create({
      first_name: firstName,
      last_name: lastName,
      phone: payload.mobile,
      status: 'booked',
      check_in_at: payload.checkIn,
      check_out_at: payload.checkOut
    });

    await hotelBookingsApi.create({
      room_id: payload.roomId,
      room_number: payload.roomNumber,
      guest_name: payload.name,
      status: 'booked',
      start_date: payload.checkIn,
      end_date: payload.checkOut
    });

    setIsWizardOpen(false);
    setCurrentPage(1);
    setReloadToken((value) => value + 1);
  };

  const handleGuestAction = async (guest: Guest, action: 'check_in' | 'check_out') => {
    const status = action === 'check_in' ? 'checked_in' : 'checked_out';
    await hotelGuestsApi.update(guest.id, { status });
    setReloadToken((value) => value + 1);
  };

  const totalPages = Math.max(1, Math.ceil(totalItems / itemsPerPage));

  const summary = useMemo(() => {
    const checkedIn = rows.filter((row) => row.status === 'Checked-In').length;
    const reserved = rows.filter((row) => row.status === 'Reserved').length;
    const escalations = rows.filter((row) => row.status === 'Checked-In' && row.kycStatus === 'Pending').length;
    return { checkedIn, reserved, escalations };
  }, [rows]);

  return (
    <div className="p-4 md:p-8 space-y-6 min-h-screen pb-20 animate-in fade-in duration-500">
      <div className="flex flex-col gap-1">
        <h1 className="text-3xl font-black text-gray-900 dark:text-white tracking-tighter uppercase">Guest Registry</h1>
        <p className="text-sm font-medium text-gray-500 tracking-wide">Active Guest List</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <MetricCard label="Checked-In" value={String(summary.checkedIn).padStart(2, '0')} color="text-emerald-500" />
        <MetricCard label="Reserved" value={String(summary.reserved).padStart(2, '0')} color="text-blue-500" />
        <MetricCard label="Escalations" value={String(summary.escalations).padStart(2, '0')} color="text-red-500" />
      </div>

      <div className="flex flex-col lg:flex-row items-center gap-4">
        <div className="relative flex-1 w-full group">
          <Search className="absolute left-6 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-400 group-focus-within:text-blue-600 transition-colors" />
          <input
            type="text"
            value={search}
            onChange={(event) => {
              setCurrentPage(1);
              setSearch(event.target.value);
            }}
            className="block w-full pl-16 pr-6 py-4 border border-slate-200 dark:border-white/10 rounded-2xl bg-white/40 dark:bg-black/40 text-gray-900 dark:text-gray-100 placeholder-gray-400 focus:outline-none focus:ring-4 focus:ring-blue-500/10 sm:text-sm shadow-sm backdrop-blur-md font-medium"
            placeholder="Search phone, name, room or ref ID..."
          />
        </div>

        <div className="flex items-center gap-4 w-full lg:w-auto">
          <div className="flex p-1.5 rounded-2xl bg-slate-100 dark:bg-white/5 border border-slate-200 dark:border-white/5 overflow-x-auto no-scrollbar">
            {STATUS_FILTERS.map((status) => (
              <button
                key={status}
                onClick={() => {
                  setCurrentPage(1);
                  setActiveFilter(status);
                }}
                className={`px-5 py-2.5 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all whitespace-nowrap ${activeFilter === status ? 'bg-white dark:bg-white/10 text-blue-600 dark:text-white shadow-sm border border-slate-200 dark:border-white/10' : 'text-slate-500 hover:text-slate-900 dark:hover:text-gray-300'}`}
              >
                {status}
              </button>
            ))}
            <button className="px-5 py-2.5 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all whitespace-nowrap flex items-center gap-2 text-red-500 hover:bg-red-50 dark:hover:bg-red-900/10">
              <AlertTriangle size={14} />
              Escalations
            </button>
          </div>

          <button
            onClick={() => setIsWizardOpen(true)}
            className="flex items-center gap-2 bg-blue-600 text-white px-8 py-4 rounded-2xl font-black text-xs uppercase tracking-widest shadow-lg shadow-blue-900/20 hover:scale-[1.02] active:scale-95 transition-all whitespace-nowrap"
          >
            <Plus size={18} strokeWidth={3} />
            New Booking
          </button>
        </div>
      </div>

      <GlassCard noPadding className="overflow-hidden border-slate-200 dark:border-white/10 shadow-xl">
        {loading && <p className="p-6 text-sm text-gray-500">Loading guests...</p>}
        {error && <p className="p-6 text-sm text-red-500">{error}</p>}
        {!loading && !error && rows.length === 0 && <p className="p-6 text-sm text-gray-500">No guests found.</p>}

        {!loading && !error && rows.length > 0 && (
          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead>
                <tr className="bg-slate-50 dark:bg-white/5 text-xs font-semibold text-slate-600 dark:text-slate-300 border-b border-slate-200 dark:border-white/10">
                  <th className="px-8 py-5">Booking Ref</th>
                  <th className="px-8 py-5">Guest Name</th>
                  <th className="px-8 py-5">Phone</th>
                  <th className="px-8 py-5 text-center">Room</th>
                  <th className="px-8 py-5">Stay Dates</th>
                  <th className="px-8 py-5">KYC Status</th>
                  <th className="px-8 py-5 text-right">Balance</th>
                  <th className="px-8 py-5">Status</th>
                  <th className="px-8 py-5 text-right pr-10">Channel</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-white/5">
                {rows.map((guest) => (
                  <tr
                    key={guest.id}
                    onClick={() => setSelectedGuest(guest)}
                    className="hover:bg-blue-50/30 dark:hover:bg-white/5 transition-all group cursor-pointer border-l-4 border-transparent hover:border-blue-600"
                  >
                    <td className="px-8 py-6 align-middle">
                      <span className="text-sm font-bold text-orange-800 dark:text-orange-400 group-hover:underline font-mono">{guest.refId}</span>
                    </td>
                    <td className="px-8 py-6 align-middle">
                      <div className="flex items-center gap-4">
                        <div className="w-11 h-11 rounded-xl bg-slate-100 dark:bg-white/10 flex items-center justify-center text-xs font-black text-slate-600 dark:text-white shadow-inner">
                          {guest.name.split(' ').map((name) => name[0]).join('').slice(0, 2).toUpperCase()}
                        </div>
                        <div className="flex flex-col">
                          <span className="text-sm font-black text-slate-900 dark:text-white leading-none mb-1.5">{guest.name}</span>
                          {guest.isReturning ? (
                            <span className="text-[9px] font-bold text-blue-600 bg-blue-50 dark:bg-blue-500/10 px-1.5 py-0.5 rounded border border-blue-100 dark:border-blue-500/20 uppercase w-fit">Repeat Guest</span>
                          ) : null}
                        </div>
                      </div>
                    </td>
                    <td className="px-8 py-6 align-middle text-sm font-medium text-slate-500 dark:text-slate-400">{guest.mobile}</td>
                    <td className="px-8 py-6 align-middle text-center"><span className="text-sm font-black text-slate-900 dark:text-slate-200">#{guest.room}</span></td>
                    <td className="px-8 py-6 align-middle">
                      <div className="flex items-center gap-2 text-[11px] font-bold text-slate-500 dark:text-gray-400 whitespace-nowrap">
                        <Calendar size={12} className="text-slate-400" />
                        {guest.checkIn}
                        <ArrowRight size={10} className="text-slate-400" />
                        {guest.checkOut}
                      </div>
                    </td>
                    <td className="px-8 py-6 align-middle"><KycBadge status={guest.kycStatus} /></td>
                    <td className="px-8 py-6 align-middle text-right">
                      <span className={`text-sm font-black ${guest.balance > 0 ? 'text-red-600' : guest.balance < 0 ? 'text-blue-600' : 'text-emerald-600'}`}>
                        {guest.balance > 0 ? `INR ${guest.balance.toLocaleString('en-IN')}` : guest.balance < 0 ? `-INR ${Math.abs(guest.balance).toLocaleString('en-IN')}` : 'INR 0.00'}
                      </span>
                    </td>
                    <td className="px-8 py-6 align-middle"><StatusBadge status={guest.status} /></td>
                    <td className="px-8 py-6 align-middle text-right pr-10">
                      <span className="text-[10px] font-black uppercase text-slate-400 dark:text-slate-500 bg-slate-50 dark:bg-white/5 px-2.5 py-1 rounded-md border border-slate-200 dark:border-white/5">{guest.source}</span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </GlassCard>

      <Pagination
        currentPage={Math.min(currentPage, totalPages)}
        totalPages={totalPages}
        onPageChange={setCurrentPage}
        itemsPerPage={itemsPerPage}
        onItemsPerPageChange={(value) => {
          setCurrentPage(1);
          setItemsPerPage(value);
        }}
        totalItems={totalItems}
      />

      {!loading && !error && rows.length === 0 && (
        <div className="py-24 flex flex-col items-center justify-center text-center opacity-60">
          <Users size={64} className="text-slate-300 mb-6" />
          <h3 className="text-2xl font-black text-slate-900 dark:text-white uppercase tracking-tighter">No Registry Matches</h3>
          <p className="text-sm font-medium text-slate-500 mt-2">Adjust your filters or try a different search term.</p>
        </div>
      )}

      <GuestDetailPanel
        isOpen={Boolean(selectedGuest)}
        guest={selectedGuest}
        onClose={() => setSelectedGuest(null)}
        onGuestAction={handleGuestAction}
      />
      <NewBookingWizard
        isOpen={isWizardOpen}
        onClose={() => setIsWizardOpen(false)}
        onSubmit={handleCreateBooking}
      />
    </div>
  );
};

const MetricCard = ({ label, value, color }: { label: string; value: string; color: string }) => (
  <GlassCard className="flex flex-col justify-between h-28 border-white/5 bg-black/5 dark:bg-white/[0.01]">
    <p className="text-[10px] font-black text-gray-500 uppercase tracking-widest">{label}</p>
    <p className={`text-3xl font-black tracking-tighter ${color}`}>{value}</p>
  </GlassCard>
);

export default GuestRegistry;
