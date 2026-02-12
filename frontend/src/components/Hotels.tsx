'use client';

import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowUpRight,
  Building2,
  CheckSquare,
  ChevronDown,
  ExternalLink,
  LayoutGrid,
  List,
  LogIn,
  Mail,
  MoreHorizontal,
  Phone,
  Search,
  ShieldAlert,
  Square,
  Trash2
} from 'lucide-react';
import GlassCard from './ui/GlassCard';
import GlassDropdown from './ui/GlassDropdown';
import Pagination from './ui/Pagination';
import { hotelAdminApi } from '@/lib/api/admin/hotels';
import { useDebouncedValue } from '@/lib/hooks/use-debounced-value';
import type { Hotel } from '@/lib/types/tenant';
import { toHotelListItem } from '@/lib/adapters/admin';

interface HotelsProps {
  onSelectHotel: (hotelId: string) => void;
  onLoginAsAdmin?: (tenantId: string, hotelName: string) => void;
}

const PlanBadge = ({ plan }: { plan: string }) => {
  const styles: Record<string, string> = {
    starter: 'bg-blue-500/10 text-blue-600 border-blue-500/20',
    professional: 'bg-purple-500/10 text-purple-600 border-purple-500/20',
    enterprise: 'bg-orange-500/10 text-orange-600 border-orange-500/20',
    default: 'bg-gray-500/10 text-gray-600 border-gray-500/20'
  };
  const key = plan.toLowerCase();

  return (
    <span
      className={`px-2 py-0.5 rounded-lg border text-[9px] font-black uppercase tracking-wider ${
        styles[key] ?? styles.default
      }`}
    >
      {plan}
    </span>
  );
};

const StatusBadge = ({ status }: { status: string }) => {
  const styles: Record<string, string> = {
    active: 'text-emerald-600 bg-emerald-500/10 border-emerald-500/20',
    suspended: 'text-red-600 bg-red-500/10 border-red-500/20',
    onboarding: 'text-gray-500 bg-gray-500/10 border-gray-500/20',
    'past due': 'text-amber-600 bg-amber-500/10 border-amber-500/20',
    default: 'text-gray-600 bg-gray-500/10 border-gray-500/20'
  };

  const dots: Record<string, string> = {
    active: 'bg-emerald-500',
    suspended: 'bg-red-500',
    onboarding: 'bg-gray-400',
    'past due': 'bg-amber-500',
    default: 'bg-gray-500'
  };

  const key = status.toLowerCase();

  return (
    <div className={`flex items-center gap-1.5 px-2 py-0.5 rounded-full border ${styles[key] ?? styles.default} w-fit`}>
      <span className={`w-1 h-1 rounded-full ${dots[key] ?? dots.default} shadow-[0_0_8px_currentColor]`} />
      <span className="text-[9px] font-black uppercase tracking-tight">{status}</span>
    </div>
  );
};

const Hotels: React.FC<HotelsProps> = ({ onSelectHotel, onLoginAsAdmin }) => {
  const [items, setItems] = useState<(Hotel & Record<string, unknown>)[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [search, setSearch] = useState('');
  const debouncedSearch = useDebouncedValue(search, 300);
  const [status, setStatus] = useState('all');
  const [plan, setPlan] = useState('all');
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [selectedHotels, setSelectedHotels] = useState<string[]>([]);
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(10);
  const [total, setTotal] = useState(0);

  useEffect(() => {
    let mounted = true;
    const load = async () => {
      setLoading(true);
      setError(null);
      try {
        const response = await hotelAdminApi.list({
          page,
          limit,
          search: debouncedSearch || undefined,
          status: status === 'all' ? undefined : status
        });
        if (!mounted) return;
        setItems((response.items ?? []) as (Hotel & Record<string, unknown>)[]);
        setTotal(response.pagination?.total ?? 0);
      } catch (err: unknown) {
        if (!mounted) return;
        setError(err instanceof Error ? err.message : 'Failed to load hotels');
      } finally {
        if (mounted) setLoading(false);
      }
    };
    void load();
    return () => {
      mounted = false;
    };
  }, [page, limit, debouncedSearch, status]);

  const rows = useMemo(() => {
    const mapped = items.map(toHotelListItem);
    if (plan === 'all') return mapped;
    return mapped.filter((row) => row.plan.toLowerCase() === plan);
  }, [items, plan]);
  const totalPages = Math.max(1, Math.ceil(total / limit));
  const planLabel = plan === 'all' ? 'All Plans' : plan.charAt(0).toUpperCase() + plan.slice(1);
  const statusLabel =
    status === 'all' ? 'All Status' : status === 'past_due' ? 'Past Due' : status.charAt(0).toUpperCase() + status.slice(1);

  const toggleSelect = (id: string) => {
    setSelectedHotels((prev) => (prev.includes(id) ? prev.filter((hotelId) => hotelId !== id) : [...prev, id]));
  };

  return (
    <div className="p-4 md:p-8 space-y-8 min-h-screen pb-24 animate-in fade-in duration-500">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div>
          <h1 className="text-3xl font-black text-gray-900 dark:text-white tracking-tighter uppercase leading-none">Hotels Registry</h1>
          <p className="text-sm font-bold text-gray-500 uppercase tracking-widest mt-2">Core Tenant Ecosystem • {total} Active Accounts</p>
        </div>
        <div className="flex items-center gap-3">
          <div className="flex bg-black/5 dark:bg-white/5 rounded-2xl p-1 border border-white/10 mr-2">
            <button
              type="button"
              onClick={() => setViewMode('grid')}
              className={`p-2.5 rounded-xl transition-all ${
                viewMode === 'grid' ? 'bg-white dark:bg-white/10 shadow-lg text-blue-600 dark:text-orange-500' : 'text-gray-400'
              }`}
              aria-label="Grid view"
            >
              <LayoutGrid size={20} />
            </button>
            <button
              type="button"
              onClick={() => setViewMode('list')}
              className={`p-2.5 rounded-xl transition-all ${
                viewMode === 'list' ? 'bg-white dark:bg-white/10 shadow-lg text-blue-600 dark:text-orange-500' : 'text-gray-400'
              }`}
              aria-label="List view"
            >
              <List size={20} />
            </button>
          </div>
        </div>
      </div>

      <div className="relative z-30">
        <GlassCard className="flex flex-col md:flex-row gap-4 items-center justify-between" noPadding>
          <div className="p-2 w-full flex-1 flex flex-col md:flex-row gap-2">
            <div className="relative group flex-1">
              <div className="absolute inset-y-0 left-0 pl-5 flex items-center pointer-events-none">
                <Search className="h-5 w-5 text-gray-400 group-focus-within:text-blue-500 dark:group-focus-within:text-orange-500 transition-colors" />
              </div>
              <input
                type="text"
                value={search}
                onChange={(event) => {
                  setPage(1);
                  setSearch(event.target.value);
                }}
                className="block w-full pl-14 pr-4 py-4 border-none rounded-xl bg-transparent text-gray-900 dark:text-gray-100 placeholder-gray-400 focus:outline-none sm:text-sm font-bold"
                placeholder="Search by Hotel Name, GSTIN or Manager..."
              />
            </div>

            <div className="flex items-center gap-2 px-3">
              <GlassDropdown
                trigger={
                  <div className="flex items-center justify-between gap-3 px-5 py-3 bg-black/5 dark:bg-white/5 rounded-xl cursor-pointer hover:bg-black/10 transition-all min-w-[140px]">
                    <span className="text-[10px] font-black uppercase text-gray-700 dark:text-gray-300">{planLabel}</span>
                    <ChevronDown size={14} className="text-gray-400" />
                  </div>
                }
                items={[
                  { label: 'All Plans', onClick: () => setPlan('all'), variant: plan === 'all' ? 'selected' : 'default' },
                  { label: 'Starter', onClick: () => setPlan('starter'), variant: plan === 'starter' ? 'selected' : 'default' },
                  {
                    label: 'Professional',
                    onClick: () => setPlan('professional'),
                    variant: plan === 'professional' ? 'selected' : 'default'
                  },
                  {
                    label: 'Enterprise',
                    onClick: () => setPlan('enterprise'),
                    variant: plan === 'enterprise' ? 'selected' : 'default'
                  }
                ]}
              />

              <GlassDropdown
                trigger={
                  <div className="flex items-center justify-between gap-3 px-5 py-3 bg-black/5 dark:bg-white/5 rounded-xl cursor-pointer hover:bg-black/10 transition-all min-w-[140px]">
                    <span className="text-[10px] font-black uppercase text-gray-700 dark:text-gray-300">{statusLabel}</span>
                    <ChevronDown size={14} className="text-gray-400" />
                  </div>
                }
                items={[
                  { label: 'All Status', onClick: () => setStatus('all'), variant: status === 'all' ? 'selected' : 'default' },
                  { label: 'Active', onClick: () => setStatus('active'), variant: status === 'active' ? 'selected' : 'default' },
                  {
                    label: 'Past Due',
                    onClick: () => setStatus('past_due'),
                    variant: status === 'past_due' ? 'selected' : 'default'
                  },
                  {
                    label: 'Suspended',
                    onClick: () => setStatus('suspended'),
                    variant: status === 'suspended' ? 'selected' : 'default'
                  },
                  {
                    label: 'Onboarding',
                    onClick: () => setStatus('onboarding'),
                    variant: status === 'onboarding' ? 'selected' : 'default'
                  }
                ]}
              />
            </div>
          </div>
        </GlassCard>
      </div>

      <div className="relative z-10">
        {loading && (
          <GlassCard className="p-8">
            <p className="text-sm font-bold text-gray-500 uppercase tracking-widest">Loading hotels...</p>
          </GlassCard>
        )}

        {error && (
          <GlassCard className="p-8 border border-red-500/30">
            <p className="text-sm font-bold text-red-500 uppercase tracking-widest">{error}</p>
          </GlassCard>
        )}

        {!loading && !error && rows.length === 0 && (
          <div className="py-24 flex flex-col items-center justify-center text-center opacity-40">
            <Building2 size={64} className="text-gray-500 mb-6" />
            <h3 className="text-2xl font-black dark:text-white uppercase tracking-tighter">No Properties Found</h3>
            <p className="text-sm font-bold text-gray-500 uppercase mt-2">Adjust your filters or try a different search query.</p>
          </div>
        )}

        {!loading && !error && rows.length > 0 && viewMode === 'grid' && (
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4 gap-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
            {rows.map((hotel) => (
              <GlassCard key={hotel.id} noPadding className="group flex flex-col h-full border-white/10 hover:border-orange-500/30">
                <div className="aspect-[16/9] w-full bg-black/20 relative overflow-hidden rounded-t-[1.5rem]">
                  <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent z-10" />
                  <div className="absolute inset-0 flex items-center justify-center">
                    <Building2 size={48} className="text-white/10 group-hover:scale-110 transition-transform duration-700" />
                  </div>
                  <div
                    className="absolute inset-0 opacity-20 bg-cover bg-center grayscale group-hover:grayscale-0 transition-all duration-700"
                    style={{
                      backgroundImage:
                        "url('https://images.unsplash.com/photo-1566073771259-6a8506099945?w=600&auto=format&fit=crop&q=60')"
                    }}
                  />

                  <div className="absolute bottom-4 left-5 right-5 z-20">
                    <div className="flex justify-between items-end">
                      <div>
                        <StatusBadge status={hotel.status} />
                        <h3 className="text-xl font-black text-white mt-2 leading-none">{hotel.name}</h3>
                      </div>
                    </div>
                  </div>

                  <div className="absolute top-4 right-4 z-20">
                    <PlanBadge plan={hotel.plan} />
                  </div>
                </div>

                <div className="p-6 flex-1 flex flex-col justify-between space-y-6">
                  <div className="space-y-4">
                    <p className="text-[10px] font-mono font-bold text-gray-500 dark:text-gray-400 uppercase tracking-tight">{hotel.gstin}</p>

                    <div className="grid grid-cols-2 gap-4 pt-2 border-t border-white/5">
                      <div className="space-y-2">
                        <p className="text-[9px] font-black text-gray-500 uppercase tracking-widest">Manager Contact</p>
                        <div className="space-y-1">
                          <p className="text-xs font-bold dark:text-white truncate">{hotel.owner}</p>
                          <div className="flex items-center gap-3">
                            <a
                              href={`tel:${hotel.phone}`}
                              title="Call Manager"
                              className="p-1.5 rounded-lg bg-black/5 dark:bg-white/5 text-gray-500 hover:text-blue-500 dark:hover:text-orange-500 transition-colors"
                            >
                              <Phone size={12} />
                            </a>
                            <a
                              href={`mailto:${hotel.email}`}
                              title="Email Manager"
                              className="p-1.5 rounded-lg bg-black/5 dark:bg-white/5 text-gray-500 hover:text-blue-500 dark:hover:text-orange-500 transition-colors"
                            >
                              <Mail size={12} />
                            </a>
                          </div>
                        </div>
                      </div>
                      <div className="text-right">
                        <p className="text-[9px] font-black text-gray-500 uppercase tracking-widest mb-1">Address</p>
                        <p className="text-[10px] font-bold dark:text-gray-300 uppercase tracking-tighter">{hotel.address}</p>
                      </div>
                    </div>
                  </div>

                  <div className="pt-4 border-t border-white/5">
                    <div className="flex justify-between items-center mb-6">
                      <div className="flex gap-4">
                        <div className="flex flex-col">
                          <span className="text-[9px] font-black text-gray-500 uppercase">Kiosks</span>
                          <span className="text-lg font-black dark:text-white">{hotel.kiosks}</span>
                        </div>
                        <div className="flex flex-col">
                          <span className="text-[9px] font-black text-gray-500 uppercase">MRR</span>
                          <span className="text-lg font-black text-emerald-500">{hotel.mrr}</span>
                        </div>
                      </div>

                      <GlassDropdown
                        trigger={
                          <button className="p-3 rounded-2xl bg-black/5 dark:bg-white/5 text-gray-500 hover:text-white transition-all">
                            <MoreHorizontal size={20} />
                          </button>
                        }
                        items={[
                          {
                            icon: LogIn,
                            label: 'Impersonate Admin',
                            onClick: () => onLoginAsAdmin?.(hotel.id, hotel.name),
                            variant: 'primary',
                            hasSeparatorAfter: true
                          },
                          { icon: ExternalLink, label: 'View Analytics', onClick: () => onSelectHotel(hotel.id) },
                          { icon: ShieldAlert, label: 'Suspend Account', onClick: () => {}, variant: 'warning' },
                          { icon: Trash2, label: 'Delete Registry', onClick: () => {}, variant: 'danger' }
                        ]}
                      />
                    </div>

                    <button
                      onClick={() => onSelectHotel(hotel.id)}
                      className="w-full py-4 rounded-2xl bg-black dark:bg-white/5 border border-white/10 text-white dark:text-gray-300 text-[10px] font-black uppercase tracking-widest hover:bg-white hover:text-black dark:hover:bg-white dark:hover:text-black transition-all flex items-center justify-center gap-2 group/btn"
                    >
                      View Property Profile{' '}
                      <ArrowUpRight size={14} className="group-hover/btn:translate-x-0.5 group-hover/btn:-translate-y-0.5 transition-transform" />
                    </button>
                  </div>
                </div>
              </GlassCard>
            ))}
          </div>
        )}

        {!loading && !error && rows.length > 0 && viewMode === 'list' && (
          <div className="space-y-0.5 animate-in fade-in slide-in-from-bottom-4 duration-500">
            <div className="px-8 py-5 grid grid-cols-12 gap-4 text-[10px] font-black uppercase tracking-[0.2em] text-gray-500 bg-black/10 dark:bg-white/5 rounded-t-[1.5rem] border-x border-t border-white/5">
              <div className="col-span-1 flex items-center">
                <CheckSquare size={14} className="opacity-30" />
              </div>
              <div className="col-span-3 flex items-center">Identity & Location</div>
              <div className="col-span-2 flex items-center">Tax Identifier</div>
              <div className="col-span-2 flex items-center">Owner / Contact</div>
              <div className="col-span-1 flex items-center">Plan</div>
              <div className="col-span-1 flex items-center justify-center">Status</div>
              <div className="col-span-1 flex items-center justify-end">Yield</div>
              <div className="col-span-1 flex items-center justify-end pr-2">Command</div>
            </div>

            <div className="space-y-2.5 pt-2.5">
              {rows.map((hotel) => (
                <div
                  key={hotel.id}
                  className="group relative grid grid-cols-12 gap-4 items-center p-5 rounded-[1.5rem] glass-card border-white/5 dark:border-white/10 transition-all"
                >
                  <div
                    className="col-span-1"
                    onClick={(event) => {
                      event.stopPropagation();
                      toggleSelect(hotel.id);
                    }}
                  >
                    {selectedHotels.includes(hotel.id) ? (
                      <CheckSquare size={18} className="text-blue-600 dark:text-orange-500" />
                    ) : (
                      <Square size={18} className="text-gray-500" />
                    )}
                  </div>
                  <div className="col-span-3 flex items-center gap-4">
                    <div className="w-12 h-12 rounded-2xl bg-black/10 flex items-center justify-center text-gray-500 shrink-0">
                      <Building2 size={24} />
                    </div>
                    <div className="min-w-0">
                      <button
                        type="button"
                        onClick={() => onSelectHotel(hotel.id)}
                        className="font-black text-gray-900 dark:text-white text-sm hover:text-blue-600 dark:hover:text-orange-500 transition-colors text-left truncate block w-full"
                      >
                        {hotel.name}
                      </button>
                      <div className="flex items-center gap-2 mt-1 text-[9px] font-bold text-gray-500 uppercase tracking-tighter">{hotel.address}</div>
                    </div>
                  </div>
                  <div className="col-span-2 text-xs font-mono font-black text-gray-500 dark:text-gray-400">{hotel.gstin}</div>
                  <div className="col-span-2 flex flex-col">
                    <span className="text-xs font-black text-gray-800 dark:text-gray-200">{hotel.owner}</span>
                    <div className="flex items-center gap-2 mt-1">
                      <a href={`tel:${hotel.phone}`} className="text-gray-500 hover:text-blue-500 transition-colors" aria-label={`Call ${hotel.owner}`}>
                        <Phone size={10} />
                      </a>
                      <a href={`mailto:${hotel.email}`} className="text-gray-500 hover:text-blue-500 transition-colors" aria-label={`Email ${hotel.owner}`}>
                        <Mail size={10} />
                      </a>
                    </div>
                  </div>
                  <div className="col-span-1">
                    <PlanBadge plan={hotel.plan} />
                  </div>
                  <div className="col-span-1 flex justify-center">
                    <StatusBadge status={hotel.status} />
                  </div>
                  <div className="col-span-1 text-right">
                    <p className="text-sm font-black dark:text-white">{hotel.mrr}</p>
                    <p className="text-[9px] font-bold text-gray-500 uppercase">{hotel.kiosks} Kiosks</p>
                  </div>
                  <div className="col-span-1 flex justify-end">
                    <GlassDropdown
                      trigger={
                        <button className="p-3 rounded-xl text-gray-400 hover:text-gray-900 dark:hover:text-white transition-all">
                          <MoreHorizontal size={20} />
                        </button>
                      }
                      items={[
                        {
                          icon: LogIn,
                          label: 'Impersonate Admin',
                          onClick: () => onLoginAsAdmin?.(hotel.id, hotel.name),
                          variant: 'primary',
                          hasSeparatorAfter: true
                        },
                        { icon: ExternalLink, label: 'Full Analytics', onClick: () => onSelectHotel(hotel.id) },
                        { icon: ShieldAlert, label: 'Suspend', onClick: () => {}, variant: 'warning' },
                        { icon: Trash2, label: 'Delete', onClick: () => {}, variant: 'danger' }
                      ]}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {!loading && !error && (
        <Pagination
          currentPage={Math.min(page, totalPages)}
          totalPages={totalPages}
          onPageChange={setPage}
          itemsPerPage={limit}
          onItemsPerPageChange={(value) => {
            setPage(1);
            setLimit(value);
          }}
          totalItems={total}
        />
      )}
    </div>
  );
};

export default Hotels;
