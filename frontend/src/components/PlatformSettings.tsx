'use client';

import React, { useEffect, useState } from 'react';
import {
  BellRing,
  Building2,
  ChevronRight,
  Clock,
  Database,
  Mail,
  Monitor,
  Receipt,
  Save,
  Settings as SettingsIcon,
  Shield
} from 'lucide-react';
import GlassCard from './ui/GlassCard';
import Pagination from './ui/Pagination';
import { adminSettingsApi } from '@/lib/api/admin/settings';
import { useDebouncedValue } from '@/lib/hooks/use-debounced-value';
import type { Setting } from '@/lib/types/settings';
import { toUiDate } from '@/lib/adapters/formatters';
import { useTheme } from '@/providers/ThemeProvider';

type Section = 'COMPANY' | 'BILLING' | 'KIOSK' | 'TEMPLATES';

function sectionForKey(key: string): Section {
  const normalized = key.toLowerCase();
  if (normalized.includes('billing') || normalized.includes('invoice') || normalized.includes('payment') || normalized.includes('gst')) {
    return 'BILLING';
  }
  if (normalized.includes('kiosk') || normalized.includes('firmware') || normalized.includes('device') || normalized.includes('heartbeat')) {
    return 'KIOSK';
  }
  if (normalized.includes('template') || normalized.includes('email') || normalized.includes('sms') || normalized.includes('notification')) {
    return 'TEMPLATES';
  }
  return 'COMPANY';
}

const PlatformSettings: React.FC = () => {
  const { isDarkMode } = useTheme();
  const [items, setItems] = useState<Setting[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [search, setSearch] = useState('');
  const debouncedSearch = useDebouncedValue(search, 300);
  const [activeSection, setActiveSection] = useState<Section>('COMPANY');
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(20);
  const [total, setTotal] = useState(0);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [selectedValue, setSelectedValue] = useState('');
  const [saveMessage, setSaveMessage] = useState<string | null>(null);

  const loadSettings = async () => {
    const response = await adminSettingsApi.list(page, limit, debouncedSearch || undefined);
    setItems(response.items ?? []);
    setTotal(response.pagination?.total ?? 0);
  };

  useEffect(() => {
    let mounted = true;
    const load = async () => {
      setLoading(true);
      setError(null);
      try {
        const response = await adminSettingsApi.list(page, limit, debouncedSearch || undefined);
        if (!mounted) return;
        setItems(response.items ?? []);
        setTotal(response.pagination?.total ?? 0);
      } catch (err: unknown) {
        if (!mounted) return;
        setError(err instanceof Error ? err.message : 'Failed to load settings');
      } finally {
        if (mounted) setLoading(false);
      }
    };
    void load();
    return () => {
      mounted = false;
    };
  }, [page, limit, debouncedSearch]);

  const startEdit = (item: Setting) => {
    setSelectedId(item.id);
    setSelectedValue(typeof item.value === 'string' ? item.value : JSON.stringify(item.value));
  };

  const saveSetting = async () => {
    if (!selectedId) return;
    setSaveMessage(null);
    setError(null);
    try {
      let parsed: unknown = selectedValue;
      try {
        parsed = JSON.parse(selectedValue);
      } catch {
        parsed = selectedValue;
      }
      await adminSettingsApi.update(selectedId, { value: parsed as never });
      setSaveMessage('Setting updated.');
      setSelectedId(null);
      setSelectedValue('');
      await loadSettings();
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Failed to update setting');
    }
  };

  const totalPages = Math.max(1, Math.ceil(total / limit));
  const sectionItems = items.filter((item) => sectionForKey(item.key) === activeSection);

  const inputClass = `w-full px-4 py-3 rounded-xl outline-none transition-all duration-200 text-sm font-bold border ${
    isDarkMode
      ? 'bg-black/40 border-white/10 text-white placeholder-gray-500 focus:border-orange-500/50'
      : 'bg-white border-gray-200 text-gray-900 placeholder-gray-400 focus:border-blue-500/50 focus:ring-2 focus:ring-blue-500/10'
  }`;

  const NavItem = ({
    section,
    label,
    icon: Icon
  }: {
    section: Section;
    label: string;
    icon: React.ComponentType<{ size?: number; className?: string }>;
  }) => (
    <button
      onClick={() => setActiveSection(section)}
      className={`w-full flex items-center justify-between p-5 rounded-[1.5rem] transition-all group ${
        activeSection === section
          ? 'bg-blue-600 dark:bg-orange-500 text-white shadow-xl shadow-blue-900/20'
          : 'hover:bg-white/5 text-gray-500 hover:text-white'
      }`}
    >
      <div className="flex items-center gap-4">
        <Icon size={20} className={activeSection === section ? 'text-white' : 'group-hover:text-white'} />
        <span className="text-sm font-black uppercase tracking-widest">{label}</span>
      </div>
      <ChevronRight size={16} className={activeSection === section ? 'opacity-100' : 'opacity-0 group-hover:opacity-40'} />
    </button>
  );

  return (
    <div className="p-8 space-y-8 min-h-screen pb-20 animate-in fade-in duration-500">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
        <div>
          <h1 className="text-3xl font-black text-gray-900 dark:text-white tracking-tighter">Global Parameters</h1>
          <p className="text-sm text-gray-500 font-bold uppercase tracking-widest mt-1">Platform-wide governance & logic defaults</p>
        </div>
        <button
          type="button"
          disabled={!selectedId}
          onClick={() => void saveSetting()}
          className="flex items-center gap-2 bg-gray-900 disabled:bg-gray-700/50 dark:bg-white text-white dark:text-black px-10 py-3 rounded-2xl font-black text-xs uppercase tracking-widest shadow-xl disabled:cursor-not-allowed"
        >
          <Save size={18} />
          Sync All Nodes
        </button>
      </div>

      <GlassCard className="flex items-center gap-3" noPadding>
        <div className="px-4 py-3 w-full">
          <input
            type="text"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search by setting key..."
            className="w-full px-3 py-2 rounded-xl bg-black/5 dark:bg-white/5 text-sm"
          />
        </div>
      </GlassCard>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <div className="lg:col-span-3 space-y-3">
          <NavItem section="COMPANY" label="Company Profile" icon={Building2} />
          <NavItem section="BILLING" label="Billing Logic" icon={Receipt} />
          <NavItem section="KIOSK" label="Kiosk Thresholds" icon={Monitor} />
          <NavItem section="TEMPLATES" label="Comms Templates" icon={Mail} />

          <div className="pt-6 mt-6 border-t border-white/5 space-y-3">
            <div className="p-5 rounded-3xl bg-black/5 dark:bg-white/5 border border-dashed border-white/10">
              <div className="flex items-center gap-2 mb-2 text-emerald-500">
                <Shield size={14} />
                <span className="text-[10px] font-black uppercase">Data Sovereignty</span>
              </div>
              <p className="text-[10px] text-gray-500 font-medium leading-relaxed">
                Changes made here propagate through the backend API and proxy layer after save.
              </p>
            </div>
          </div>
        </div>

        <div className="lg:col-span-9">
          <GlassCard className="min-h-[600px] border-l-4 border-l-blue-600 dark:border-l-orange-500">
            <div className="space-y-6 animate-in fade-in slide-in-from-right-4 duration-300">
              <div className="flex items-center justify-between">
                <h2 className="text-2xl font-black dark:text-white tracking-tighter uppercase">
                  {activeSection === 'COMPANY' && 'ATC Platform Identity'}
                  {activeSection === 'BILLING' && 'Default Billing Logic'}
                  {activeSection === 'KIOSK' && 'Edge Hardware Protocols'}
                  {activeSection === 'TEMPLATES' && 'Comms & Messaging Templates'}
                </h2>
                <div className="w-14 h-14 rounded-2xl bg-black/5 dark:bg-white/5 border border-white/5 flex items-center justify-center text-gray-400">
                  <SettingsIcon size={28} />
                </div>
              </div>

              {saveMessage && <p className="text-sm text-emerald-500">{saveMessage}</p>}
              {error && <p className="text-sm text-red-500">{error}</p>}

              {loading && <p className="text-sm text-gray-500 uppercase tracking-widest font-bold">Loading settings...</p>}
              {!loading && sectionItems.length === 0 && <p className="text-sm text-gray-500 uppercase tracking-widest font-bold">No settings in this section.</p>}
              {!loading && sectionItems.length > 0 && (
                <div className="space-y-4">
                  {sectionItems.map((item) => (
                    <div
                      key={item.id}
                      className="p-5 rounded-2xl bg-black/5 dark:bg-white/5 border border-white/5 hover:border-blue-500/30 transition-all"
                    >
                      <div className="flex items-start justify-between gap-4">
                        <div className="min-w-0 flex-1">
                          <p className="text-[10px] font-black uppercase tracking-widest text-gray-500 mb-2">{item.key}</p>
                          {selectedId === item.id ? (
                            <input value={selectedValue} onChange={(event) => setSelectedValue(event.target.value)} className={inputClass} />
                          ) : (
                            <p className="text-sm font-bold dark:text-white break-words">{typeof item.value === 'string' ? item.value : JSON.stringify(item.value)}</p>
                          )}
                          <p className="text-[10px] text-gray-500 uppercase tracking-widest mt-2">{item.description ?? '-'}</p>
                        </div>
                        <div className="shrink-0 text-right">
                          <p className="text-[10px] font-black uppercase tracking-widest text-gray-500">{toUiDate(item.updated_at)}</p>
                          <button
                            type="button"
                            onClick={() => startEdit(item)}
                            className="mt-3 px-3 py-1.5 rounded-lg bg-black/5 dark:bg-white/5 text-xs uppercase font-bold hover:bg-black/10 dark:hover:bg-white/10 transition-colors"
                          >
                            {selectedId === item.id ? 'Editing' : 'Edit'}
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {activeSection === 'TEMPLATES' && (
                <div className="p-6 rounded-3xl bg-blue-600/10 border border-blue-600/20">
                  <h4 className="text-xs font-black uppercase text-blue-600 mb-3 flex items-center gap-2">
                    <Database size={14} /> Available Variables
                  </h4>
                  <div className="flex flex-wrap gap-2">
                    {['{{hotel_name}}', '{{owner_name}}', '{{invoice_id}}', '{{amount}}', '{{due_date}}', '{{kiosk_id}}'].map((variable) => (
                      <span
                        key={variable}
                        className="px-2.5 py-1 rounded-lg bg-white/10 text-[10px] font-mono font-bold dark:text-gray-300 border border-white/5"
                      >
                        {variable}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {activeSection === 'BILLING' && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="p-4 rounded-2xl bg-black/5 dark:bg-white/5 border border-white/5">
                    <p className="text-[10px] font-black uppercase tracking-widest text-gray-500">Billing Mode</p>
                    <p className="text-sm font-bold dark:text-white mt-2">Contract-based recurring invoices</p>
                  </div>
                  <div className="p-4 rounded-2xl bg-black/5 dark:bg-white/5 border border-white/5">
                    <p className="text-[10px] font-black uppercase tracking-widest text-gray-500">Terms</p>
                    <p className="text-sm font-bold dark:text-white mt-2">Net cycle from backend setting rules</p>
                  </div>
                </div>
              )}

              {activeSection === 'KIOSK' && (
                <div className="p-4 rounded-2xl bg-black/5 dark:bg-white/5 border border-white/5 flex items-center gap-3">
                  <Clock size={16} className="text-amber-500" />
                  <p className="text-sm font-medium text-gray-500">
                    Device thresholds and heartbeat windows are read from these live settings.
                  </p>
                </div>
              )}

              {activeSection === 'COMPANY' && (
                <div className="p-4 rounded-2xl bg-black/5 dark:bg-white/5 border border-white/5 flex items-center gap-3">
                  <BellRing size={16} className="text-blue-500" />
                  <p className="text-sm font-medium text-gray-500">Company identity values are consumed by invoice templates and exports.</p>
                </div>
              )}
            </div>
          </GlassCard>
        </div>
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
    </div>
  );
};

export default PlatformSettings;
