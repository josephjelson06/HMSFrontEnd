'use client';

import React, { useEffect, useState } from 'react';
import {
  Archive,
  BarChart,
  Check,
  Edit3,
  HelpCircle,
  Layout,
  Monitor,
  Plus,
  Search,
  X
} from 'lucide-react';
import GlassCard from './ui/GlassCard';
import Pagination from './ui/Pagination';
import { adminPlansApi } from '@/lib/api/admin/plans';
import { useDebouncedValue } from '@/lib/hooks/use-debounced-value';
import type { Plan } from '@/lib/types/plans';
import { centsToInr, toUiStatus } from '@/lib/adapters/formatters';
import CreatePlanPanel from './CreatePlanPanel';
import { useTheme } from '@/providers/ThemeProvider';

interface PlanCardProps {
  plan: Plan & Record<string, unknown>;
  theme: 'blue' | 'purple' | 'orange';
  isPopular?: boolean;
}

const PlanCard: React.FC<PlanCardProps> = ({ plan, theme, isPopular }) => {
  const { isDarkMode } = useTheme();
  void isDarkMode;

  const priceCents = Number(plan.price_cents ?? 0);
  const subscribers = Number(plan.subscribers_count ?? 0);
  const rooms = Number(plan.max_rooms ?? 0) || (String(plan.code ?? '').toLowerCase().includes('starter') ? 30 : String(plan.code ?? '').toLowerCase().includes('pro') ? 100 : 250);
  const kiosks = Number(plan.max_kiosks ?? 0) || (String(plan.code ?? '').toLowerCase().includes('starter') ? 1 : String(plan.code ?? '').toLowerCase().includes('pro') ? 5 : 15);
  const support = String(plan.support_level ?? (theme === 'orange' ? 'Dedicated Account Mgr' : theme === 'purple' ? 'Phone + Email' : 'Email Only'));
  const revenue = Math.round((priceCents / 100) * subscribers);

  const themeStyles = {
    blue: { text: 'text-blue-500', border: 'border-blue-500/30', lightBg: 'bg-blue-500/10' },
    purple: { text: 'text-purple-500', border: 'border-purple-500/30', lightBg: 'bg-purple-500/10' },
    orange: { text: 'text-orange-500', border: 'border-orange-500/30', lightBg: 'bg-orange-500/10' }
  };
  const currentTheme = themeStyles[theme];

  const included = [
    'Front Desk',
    'Guest Registry',
    'Room Management',
    String(plan.billing_interval ? `${toUiStatus(plan.billing_interval)} Billing` : 'Billing')
  ];
  const excluded = theme === 'orange' ? [] : theme === 'purple' ? ['Multi-property'] : ['Advanced Reports', 'Multi-property', 'API Access'];

  return (
    <div
      className={`relative flex flex-col h-full rounded-[2.5rem] glass-card overflow-hidden transition-all duration-300 hover:-translate-y-2 border-t-8 ${
        currentTheme.border
      } ${isPopular ? 'ring-2 ring-blue-500/50 scale-105 z-10' : ''}`}
    >
      {isPopular && (
        <div className="absolute top-4 right-4 px-3 py-1 bg-blue-500 text-white text-[9px] font-black uppercase tracking-widest rounded-full shadow-lg">
          Most Popular
        </div>
      )}

      <div className="p-8 pb-0">
        <h3 className={`text-xs font-black uppercase tracking-[0.2em] mb-4 ${currentTheme.text}`}>{plan.name} Plan</h3>
        <div className="flex items-baseline gap-1 mb-1">
          <span className="text-4xl font-black dark:text-white tracking-tighter">{centsToInr(priceCents)}</span>
          <span className="text-sm font-bold text-gray-500">/{toUiStatus(plan.billing_interval)}</span>
        </div>
        <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">
          {plan.is_active ? 'Active Offering' : 'Archived Offering'}
        </p>
      </div>

      <div className="p-8 space-y-5 flex-1">
        <div className="grid grid-cols-2 gap-4 pb-5 border-b border-gray-100 dark:border-white/5">
          <div className="flex flex-col">
            <span className="text-[10px] font-bold text-gray-500 uppercase tracking-widest mb-1">Max Rooms</span>
            <span className="text-sm font-bold dark:text-white flex items-center gap-2">
              <Layout size={14} className="opacity-50" /> {rooms}
            </span>
          </div>
          <div className="flex flex-col">
            <span className="text-[10px] font-bold text-gray-500 uppercase tracking-widest mb-1">Max Kiosks</span>
            <span className="text-sm font-bold dark:text-white flex items-center gap-2">
              <Monitor size={14} className="opacity-50" /> {kiosks}
            </span>
          </div>
        </div>

        <div className="space-y-3">
          <p className="text-[10px] font-bold text-gray-500 uppercase tracking-widest mb-2">Modules & Entitlements</p>
          {included.map((item) => (
            <div key={item} className="flex items-center gap-3">
              <div className={`w-5 h-5 rounded-full flex items-center justify-center shrink-0 ${currentTheme.lightBg} ${currentTheme.text}`}>
                <Check size={12} strokeWidth={3} />
              </div>
              <span className="text-xs font-bold dark:text-gray-200">{item}</span>
            </div>
          ))}
          {excluded.map((item) => (
            <div key={item} className="flex items-center gap-3 opacity-30 grayscale">
              <div className="w-5 h-5 rounded-full flex items-center justify-center shrink-0 bg-gray-500/10 text-gray-500">
                <X size={12} strokeWidth={3} />
              </div>
              <span className="text-xs font-bold dark:text-gray-200 line-through">{item}</span>
            </div>
          ))}
          <div className="flex items-center gap-3 pt-2">
            <div className={`w-5 h-5 rounded-full flex items-center justify-center shrink-0 ${currentTheme.lightBg} ${currentTheme.text}`}>
              <HelpCircle size={12} />
            </div>
            <span className="text-xs font-bold dark:text-gray-200">{support} Support</span>
          </div>
        </div>
      </div>

      <div className="p-8 pt-0 mt-auto">
        <div className="p-5 rounded-2xl bg-black/5 dark:bg-white/5 border border-white/5 mb-6">
          <div className="flex justify-between items-center mb-3">
            <span className="text-[10px] font-bold text-gray-500 uppercase tracking-widest">Active Clients</span>
            <span className="text-sm font-black dark:text-white">{subscribers}</span>
          </div>
          <div className="flex justify-between items-center">
            <span className="text-[10px] font-bold text-gray-500 uppercase tracking-widest">Revenue Contribution</span>
            <span className={`text-sm font-black ${currentTheme.text}`}>₹{revenue.toLocaleString('en-IN')}</span>
          </div>
        </div>
        <div className="flex gap-2">
          <button className="flex-1 py-3 rounded-xl bg-gray-900 dark:bg-white text-white dark:text-black text-[10px] font-black uppercase tracking-[0.2em] shadow-lg hover:scale-[1.02] transition-all flex items-center justify-center gap-2">
            <Edit3 size={14} /> Edit Plan
          </button>
          <button
            disabled={subscribers > 0}
            className={`p-3 rounded-xl transition-all border ${
              subscribers > 0 ? 'opacity-30 cursor-not-allowed border-gray-300' : 'hover:bg-red-500/10 text-red-500 border-red-500/20'
            }`}
            title={subscribers > 0 ? 'Cannot archive plan with active subscribers' : 'Archive Plan'}
          >
            <Archive size={18} />
          </button>
        </div>
      </div>
    </div>
  );
};

const Plans: React.FC = () => {
  const [items, setItems] = useState<(Plan & Record<string, unknown>)[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isCreatePanelOpen, setIsCreatePanelOpen] = useState(false);
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(10);
  const [search, setSearch] = useState('');
  const debouncedSearch = useDebouncedValue(search, 300);
  const [total, setTotal] = useState(0);

  useEffect(() => {
    let mounted = true;
    const load = async () => {
      setLoading(true);
      setError(null);
      try {
        const response = await adminPlansApi.list({
          page,
          limit,
          search: debouncedSearch || undefined
        });
        if (!mounted) return;
        setItems((response.items ?? []) as (Plan & Record<string, unknown>)[]);
        setTotal(response.pagination?.total ?? 0);
      } catch (err: unknown) {
        if (!mounted) return;
        setError(err instanceof Error ? err.message : 'Failed to load plans');
      } finally {
        if (mounted) setLoading(false);
      }
    };
    void load();
    return () => {
      mounted = false;
    };
  }, [page, limit, debouncedSearch]);

  const totalPages = Math.max(1, Math.ceil(total / limit));

  return (
    <div className="p-8 space-y-8 min-h-screen pb-20 animate-in fade-in duration-500">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
        <div>
          <h1 className="text-3xl font-black text-gray-900 dark:text-white tracking-tighter">Product Catalog</h1>
          <p className="text-sm text-gray-500 font-bold uppercase tracking-widest mt-1">Configure Pricing & Offerings</p>
        </div>
        <div className="flex gap-4">
          <div className="hidden lg:flex items-center gap-2 px-5 py-3 rounded-2xl bg-white/5 border border-white/5">
            <BarChart size={18} className="text-orange-500" />
            <div className="flex flex-col">
              <span className="text-[9px] font-bold text-gray-500 uppercase leading-none mb-1">Recurring Portfolio</span>
              <span className="text-sm font-black dark:text-white leading-none">
                ₹
                {Math.round(
                  items.reduce((acc, item) => acc + (Number(item.price_cents ?? 0) / 100) * Number(item.subscribers_count ?? 0), 0)
                ).toLocaleString('en-IN')}
                /mo
              </span>
            </div>
          </div>
          <button
            onClick={() => setIsCreatePanelOpen(true)}
            className="flex items-center gap-2 bg-blue-600 dark:bg-orange-500 text-white px-6 py-3 rounded-2xl font-black text-xs uppercase tracking-widest shadow-xl hover:scale-[1.02] active:scale-95 transition-all"
          >
            <Plus size={18} strokeWidth={3} />
            Create New Plan
          </button>
        </div>
      </div>

      <GlassCard className="flex items-center gap-3" noPadding>
        <div className="px-4 py-3 w-full">
          <Search size={16} className="absolute" />
          <input
            type="text"
            value={search}
            onChange={(event) => {
              setPage(1);
              setSearch(event.target.value);
            }}
            placeholder="Search plans..."
            className="w-full px-3 py-2 rounded-xl bg-black/5 dark:bg-white/5 text-sm"
          />
        </div>
      </GlassCard>

      {loading && (
        <GlassCard className="p-6">
          <p className="text-sm font-bold text-gray-500 uppercase tracking-widest">Loading plans...</p>
        </GlassCard>
      )}
      {error && (
        <GlassCard className="p-6 border border-red-500/30">
          <p className="text-sm font-bold text-red-500 uppercase tracking-widest">{error}</p>
        </GlassCard>
      )}
      {!loading && !error && items.length === 0 && (
        <GlassCard className="p-6">
          <p className="text-sm font-bold text-gray-500 uppercase tracking-widest">No plans found.</p>
        </GlassCard>
      )}

      {!loading && !error && items.length > 0 && (
        <>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {items.map((item, index) => (
              <PlanCard key={item.id} plan={item} theme={index === 0 ? 'blue' : index === 1 ? 'purple' : 'orange'} isPopular={index === 1} />
            ))}
          </div>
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
        </>
      )}

      <CreatePlanPanel isOpen={isCreatePanelOpen} onClose={() => setIsCreatePanelOpen(false)} />
    </div>
  );
};

export default Plans;
