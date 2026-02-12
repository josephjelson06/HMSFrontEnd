'use client';

import React, { useEffect, useMemo, useState } from 'react';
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

  const visibleRows = useMemo(() => rows, [rows]);

  return (
    <div className="p-8 space-y-6 min-h-screen pb-20">
      <div className="flex flex-col gap-2">
        <h1 className="text-3xl font-black text-gray-900 dark:text-white tracking-tighter">Guest Registry</h1>
        <p className="text-sm font-bold text-gray-500 uppercase tracking-widest">API-backed guest list from `/hotel/guests`</p>
      </div>

      <GlassCard className="flex flex-col lg:flex-row gap-3 lg:items-center" noPadding>
        <div className="px-4 py-3 flex-1">
          <input
            type="text"
            value={search}
            onChange={(event) => {
              setCurrentPage(1);
              setSearch(event.target.value);
            }}
            className="w-full px-3 py-2 rounded-xl bg-black/5 dark:bg-white/5 text-sm"
            placeholder="Search by name, phone, room, booking..."
          />
        </div>

        <div className="px-4 pb-3 lg:pb-0 flex gap-2 flex-wrap">
          {STATUS_FILTERS.map((status) => (
            <button
              key={status}
              onClick={() => {
                setCurrentPage(1);
                setActiveFilter(status);
              }}
              className={`px-3 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest border ${
                activeFilter === status
                  ? 'bg-blue-600 text-white border-blue-600'
                  : 'bg-black/5 dark:bg-white/5 border-transparent text-gray-500'
              }`}
            >
              {status}
            </button>
          ))}
        </div>

        <div className="px-4 pb-3 lg:pb-0">
          <button
            onClick={() => setIsWizardOpen(true)}
            className="px-4 py-2 rounded-xl bg-blue-600 text-white text-xs font-black uppercase tracking-widest"
          >
            New Booking
          </button>
        </div>
      </GlassCard>

      <GlassCard noPadding className="overflow-hidden border-white/10">
        {loading && <p className="p-6 text-sm text-gray-500">Loading guests...</p>}
        {error && <p className="p-6 text-sm text-red-500">{error}</p>}
        {!loading && !error && visibleRows.length === 0 && <p className="p-6 text-sm text-gray-500">No guests found.</p>}

        {!loading && !error && visibleRows.length > 0 && (
          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead>
                <tr className="bg-black/10 dark:bg-white/5 text-[10px] font-black uppercase tracking-[0.2em] text-gray-500">
                  <th className="px-6 py-4">Booking</th>
                  <th className="px-6 py-4">Guest</th>
                  <th className="px-6 py-4">Room</th>
                  <th className="px-6 py-4">Stay</th>
                  <th className="px-6 py-4">KYC</th>
                  <th className="px-6 py-4">Status</th>
                  <th className="px-6 py-4 text-right">Balance</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {visibleRows.map((guest) => (
                  <tr key={guest.id} className="cursor-pointer hover:bg-white/5" onClick={() => setSelectedGuest(guest)}>
                    <td className="px-6 py-4 text-sm font-mono text-blue-600">{guest.refId}</td>
                    <td className="px-6 py-4">
                      <p className="text-sm font-semibold dark:text-white">{guest.name}</p>
                      <p className="text-xs text-gray-500">{guest.mobile}</p>
                    </td>
                    <td className="px-6 py-4 text-sm">#{guest.room}</td>
                    <td className="px-6 py-4 text-xs text-gray-500">{guest.checkIn} - {guest.checkOut}</td>
                    <td className="px-6 py-4 text-xs uppercase">{guest.kycStatus}</td>
                    <td className="px-6 py-4 text-xs uppercase">{guest.status}</td>
                    <td className="px-6 py-4 text-right text-sm font-bold">INR {guest.balance.toLocaleString('en-IN')}</td>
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

export default GuestRegistry;
