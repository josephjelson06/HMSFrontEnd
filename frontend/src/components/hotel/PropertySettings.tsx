'use client';

import React, { useEffect, useState } from 'react';
import {
  BellRing,
  Building2,
  ChevronRight,
  DoorOpen,
  Receipt,
  Save,
  Settings2
} from 'lucide-react';
import GlassCard from '@/components/ui/GlassCard';
import Pagination from '@/components/ui/Pagination';
import { hotelSettingsApi } from '@/lib/api/hotel/settings';
import { useDebouncedValue } from '@/lib/hooks/use-debounced-value';
import type { JsonValue, Setting } from '@/lib/types/settings';
import { toUiDate } from '@/lib/adapters/formatters';
import { useTheme } from '@/providers/ThemeProvider';

type Tab = 'PROFILE' | 'TAX' | 'OPS' | 'ROOMS' | 'NOTIFS';

function stringifyValue(value: unknown): string {
  if (typeof value === 'string') return value;
  return JSON.stringify(value);
}

function parseValue(value: string): JsonValue {
  const trimmed = value.trim();
  if (trimmed === 'true') return true;
  if (trimmed === 'false') return false;
  if (trimmed === 'null') return null;
  if (trimmed !== '' && !Number.isNaN(Number(trimmed))) return Number(trimmed);
  try {
    return JSON.parse(trimmed) as JsonValue;
  } catch {
    return value;
  }
}

function tabForKey(key: string): Tab {
  const normalized = key.toLowerCase();
  if (normalized.includes('gst') || normalized.includes('tax') || normalized.includes('invoice')) return 'TAX';
  if (normalized.includes('room') || normalized.includes('inventory') || normalized.includes('rack')) return 'ROOMS';
  if (normalized.includes('notification') || normalized.includes('sms') || normalized.includes('alert')) return 'NOTIFS';
  if (normalized.includes('checkin') || normalized.includes('checkout') || normalized.includes('ops') || normalized.includes('operation')) return 'OPS';
  return 'PROFILE';
}

const PropertySettings: React.FC = () => {
  const { isDarkMode } = useTheme();
  const [items, setItems] = useState<Setting[]>([]);
  const [draft, setDraft] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<Tab>('PROFILE');

  const [search, setSearch] = useState('');
  const debouncedSearch = useDebouncedValue(search, 300);
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(20);
  const [totalItems, setTotalItems] = useState(0);

  const [savingId, setSavingId] = useState<string | null>(null);
  const [saveMessage, setSaveMessage] = useState<string | null>(null);

  const loadSettings = async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await hotelSettingsApi.list(currentPage, itemsPerPage, debouncedSearch || undefined);
      setItems(response.items ?? []);
      setTotalItems(response.pagination?.total ?? 0);
      setDraft(
        Object.fromEntries((response.items ?? []).map((item) => [item.id, stringifyValue(item.value)]))
      );
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Failed to load property settings');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void loadSettings();
  }, [currentPage, itemsPerPage, debouncedSearch]);

  const saveSetting = async (id: string) => {
    const setting = items.find((item) => item.id === id);
    if (!setting) return;

    setSavingId(id);
    setError(null);
    setSaveMessage(null);
    try {
      await hotelSettingsApi.update(id, { value: parseValue(draft[id] ?? '') });
      await loadSettings();
      setSaveMessage('Setting updated.');
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Failed to update setting');
    } finally {
      setSavingId(null);
    }
  };

  const totalPages = Math.max(1, Math.ceil(totalItems / itemsPerPage));
  const tabItems = items.filter((item) => tabForKey(item.key) === activeTab);
  const inputClass = `w-full px-4 py-3 rounded-xl outline-none transition-all duration-200 text-sm font-bold border ${
    isDarkMode
      ? 'bg-black/40 border-white/10 text-white placeholder-gray-500 focus:border-orange-500/50'
      : 'bg-white border-gray-200 text-gray-900 placeholder-gray-400 focus:border-blue-500/50'
  }`;

  const NavItem = ({
    tab,
    label,
    icon: Icon
  }: {
    tab: Tab;
    label: string;
    icon: React.ComponentType<{ size?: number; className?: string }>;
  }) => (
    <button
      onClick={() => setActiveTab(tab)}
      className={`w-full flex items-center justify-between p-5 rounded-[1.5rem] transition-all group ${
        activeTab === tab ? 'bg-blue-600 dark:bg-orange-500 text-white shadow-xl' : 'hover:bg-white/5 text-gray-500 hover:text-white'
      }`}
    >
      <div className="flex items-center gap-4">
        <Icon size={20} className={activeTab === tab ? 'text-white' : 'group-hover:text-white'} />
        <span className="text-xs font-black uppercase tracking-widest">{label}</span>
      </div>
      <ChevronRight size={16} className={activeTab === tab ? 'opacity-100' : 'opacity-0 group-hover:opacity-40'} />
    </button>
  );

  return (
    <div className="p-8 space-y-8 min-h-screen pb-24 animate-in fade-in duration-500">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
        <div>
          <h1 className="text-3xl font-black text-gray-900 dark:text-white tracking-tighter uppercase">The Configuration</h1>
          <p className="text-sm font-bold text-gray-500 uppercase tracking-widest mt-1">Property-wide Logic & Compliance Defaulting</p>
        </div>
        <button
          disabled={!savingId && tabItems.length === 0}
          className="flex items-center gap-2 bg-gray-900 disabled:bg-gray-700/50 dark:bg-white text-white dark:text-black px-10 py-3.5 rounded-2xl font-black text-xs uppercase tracking-widest shadow-xl disabled:cursor-not-allowed"
        >
          <Save size={18} strokeWidth={3} />
          Sync All Departments
        </button>
      </div>

      {error && <p className="text-sm text-red-500">{error}</p>}
      {saveMessage && <p className="text-sm text-emerald-500">{saveMessage}</p>}

      <GlassCard className="flex flex-col lg:flex-row gap-3 lg:items-center" noPadding>
        <div className="px-4 py-3 flex-1">
          <input
            type="text"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Filter by key or description..."
            className="w-full px-3 py-2 rounded-xl bg-black/5 dark:bg-white/5 text-sm"
          />
        </div>
      </GlassCard>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <div className="lg:col-span-3 space-y-3">
          <NavItem tab="PROFILE" label="Property Identity" icon={Building2} />
          <NavItem tab="TAX" label="Tax & GST Engine" icon={Receipt} />
          <NavItem tab="OPS" label="Operations Logic" icon={Settings2} />
          <NavItem tab="ROOMS" label="Inventory Setup" icon={DoorOpen} />
          <NavItem tab="NOTIFS" label="SMS & Staff Alerts" icon={BellRing} />
        </div>

        <div className="lg:col-span-9">
          <GlassCard className="min-h-[650px] border-l-4 border-l-blue-600 dark:border-l-orange-500">
            <div className="space-y-6 animate-in fade-in slide-in-from-right-4 duration-300">
              <h2 className="text-2xl font-black dark:text-white tracking-tighter uppercase">
                {activeTab === 'PROFILE' && 'Property Identity'}
                {activeTab === 'TAX' && 'Tax & GST Engine'}
                {activeTab === 'OPS' && 'Operations Blueprint'}
                {activeTab === 'ROOMS' && 'Physical Blueprint'}
                {activeTab === 'NOTIFS' && 'Automated Switchboard'}
              </h2>

              {loading && <p className="text-sm text-gray-500 uppercase tracking-widest font-bold">Loading settings...</p>}
              {!loading && tabItems.length === 0 && <p className="text-sm text-gray-500 uppercase tracking-widest font-bold">No settings in this section.</p>}

              {!loading && tabItems.length > 0 && (
                <div className="space-y-4">
                  {tabItems.map((item) => (
                    <div key={item.id} className="p-5 rounded-2xl bg-black/5 dark:bg-white/[0.02] border border-white/5">
                      <div className="grid grid-cols-1 lg:grid-cols-[1fr_2fr_auto] gap-4 items-start">
                        <div>
                          <p className="text-xs font-black uppercase tracking-widest text-gray-500">{item.key}</p>
                          <p className="text-xs text-gray-500 mt-1">{item.description ?? 'No description'}</p>
                          <p className="text-[10px] text-gray-400 mt-2">Updated: {toUiDate(item.updated_at)}</p>
                        </div>

                        <textarea
                          rows={2}
                          value={draft[item.id] ?? ''}
                          onChange={(event) =>
                            setDraft((prev) => ({
                              ...prev,
                              [item.id]: event.target.value
                            }))
                          }
                          className={inputClass}
                        />

                        <button
                          onClick={() => void saveSetting(item.id)}
                          disabled={savingId === item.id}
                          className="px-4 py-2 rounded-xl bg-blue-600 text-white text-xs font-black uppercase tracking-widest disabled:opacity-50"
                        >
                          {savingId === item.id ? 'Saving...' : 'Save'}
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </GlassCard>
        </div>
      </div>

      {!loading && items.length === 0 && (
        <GlassCard className="p-6">
          <p className="text-sm text-gray-500 uppercase tracking-widest font-bold">No settings found.</p>
        </GlassCard>
      )}

      {!loading && items.length > 0 && (
        <GlassCard className="p-4 border border-orange-500/20 bg-orange-500/5">
          <p className="text-[10px] font-bold uppercase tracking-widest text-orange-600">
            Changes propagate to guest kiosks and POS terminals via the backend sync cycle.
          </p>
        </GlassCard>
      )}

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
    </div>
  );
};

export default PropertySettings;
