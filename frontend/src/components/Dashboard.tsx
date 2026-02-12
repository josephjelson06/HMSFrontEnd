'use client';

import React, { useEffect, useMemo, useState } from 'react';
import { Activity, AlertCircle, Building, IndianRupee, Monitor, TrendingUp } from 'lucide-react';
import GlassCard from './ui/GlassCard';
import GlassDatePicker from './ui/GlassDatePicker';
import TenantOnboardingTrend from './charts/TenantOnboardingTrend';
import CriticalAlertsFeed from './CriticalAlertsFeed';
import { adminDashboardApi } from '@/lib/api/admin/dashboard';
import type { AdminDashboardSummary } from '@/lib/types/dashboard';
import { toDashboardMetrics } from '@/lib/adapters/admin';
import { centsToInr } from '@/lib/adapters/formatters';

const IconMap = {
  hotels: Building,
  revenue: IndianRupee,
  fleet: Monitor,
  overdue: TrendingUp
};

const Dashboard: React.FC = () => {
  const [summary, setSummary] = useState<AdminDashboardSummary | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let mounted = true;
    const load = async () => {
      setLoading(true);
      setError(null);
      try {
        const data = await adminDashboardApi.summary();
        if (mounted) setSummary(data);
      } catch (err: unknown) {
        if (mounted) {
          const message = err instanceof Error ? err.message : 'Failed to load dashboard';
          setError(message);
        }
      } finally {
        if (mounted) setLoading(false);
      }
    };
    void load();
    return () => {
      mounted = false;
    };
  }, []);

  const metrics = useMemo(() => {
    if (!summary) return [];
    const base = toDashboardMetrics(summary);
    return [
      {
        icon: IconMap.hotels,
        title: base[0].label,
        value: base[0].value,
        hint: base[0].hint
      },
      {
        icon: IconMap.revenue,
        title: base[1].label,
        value: base[1].value,
        hint: base[1].hint
      },
      {
        icon: IconMap.fleet,
        title: 'Kiosk Fleet',
        value: `${summary?.active_hotels ?? 0}/${summary?.total_hotels ?? 0}`,
        hint: 'Active hotels / total hotels'
      },
      {
        icon: IconMap.overdue,
        title: 'Outstanding Balance',
        value: centsToInr(summary?.outstanding_balance_cents ?? 0),
        hint: base[3].hint
      }
    ];
  }, [summary]);

  if (loading) {
    return <div className="p-8 text-sm text-gray-500">Loading dashboard...</div>;
  }

  if (error) {
    return (
      <div className="p-8">
        <GlassCard className="border border-red-500/30">
          <div className="flex items-center gap-3 text-red-500">
            <AlertCircle size={18} />
            <p className="text-sm font-semibold">{error}</p>
          </div>
        </GlassCard>
      </div>
    );
  }

  if (!summary) {
    return <div className="p-8 text-sm text-gray-500">No dashboard data available.</div>;
  }

  const trend = (summary as AdminDashboardSummary & { onboarding_trend?: { month: string; count: number }[] }).onboarding_trend ?? [];
  const alerts = (summary as AdminDashboardSummary & { critical_alerts?: { id: string; type: string; message: string; time: string }[] }).critical_alerts ?? [];

  return (
    <div className="p-8 space-y-8 min-h-screen pb-20 animate-in fade-in duration-700">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-black text-slate-900 dark:text-white tracking-tighter">Business Overview</h1>
          <p className="text-sm font-medium text-slate-500 dark:text-gray-400 uppercase tracking-widest">
            Platform Status: Nominal
          </p>
        </div>
        <GlassDatePicker />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {metrics.map((metric, index) => (
          <GlassCard key={`${metric.title}-${index}`} className="flex flex-col justify-between h-36 border border-white/10">
            <div className="flex justify-between items-start">
              <div>
                <p className="text-[10px] font-bold text-gray-500 uppercase tracking-widest mb-1">{metric.title}</p>
                <h3 className="text-2xl font-black text-slate-900 dark:text-white tracking-tighter">{metric.value}</h3>
              </div>
              <div className="p-2.5 rounded-2xl bg-black/5 dark:bg-white/5 text-gray-500">
                <metric.icon size={20} />
              </div>
            </div>
            <p className="text-[10px] font-bold uppercase tracking-wider text-slate-500 dark:text-gray-400">{metric.hint}</p>
          </GlassCard>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <GlassCard className="lg:col-span-1 flex flex-col h-[420px]">
          <div className="flex justify-between items-center mb-8">
            <div>
              <h3 className="font-black text-slate-900 dark:text-white uppercase tracking-tighter">Tenant Onboarding</h3>
              <p className="text-[10px] text-gray-500 uppercase tracking-widest mt-1">Growth Metrics</p>
            </div>
            <Activity size={16} className="text-gray-400" />
          </div>
          <div className="flex-1 min-h-0">
            <TenantOnboardingTrend data={trend} />
          </div>
        </GlassCard>

        <div className="lg:col-span-2 h-[420px]">
          <CriticalAlertsFeed alerts={alerts} />
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
