'use client';

import React, { useEffect, useState } from 'react';
import {
  ArrowLeft,
  BarChart3,
  Calendar,
  ChevronRight,
  Clock,
  Download,
  IndianRupee,
  LineChart,
  Monitor,
  TrendingUp,
  UserMinus
} from 'lucide-react';
import GlassCard from './ui/GlassCard';
import { adminReportsApi } from '@/lib/api/admin/reports';
import type { ReportCard, ReportDetail, ReportExport, ReportExportFormat } from '@/lib/types/reports';

const POLL_STATUSES = new Set(['pending', 'processing']);
const TERMINAL_FAILED_STATUSES = new Set(['failed']);

function sleep(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

const iconByCode: Record<string, React.ComponentType<{ size?: number }>> = {
  revenue: IndianRupee,
  growth: TrendingUp,
  health: Monitor,
  ar: Clock,
  churn: UserMinus
};

const ReportSummaryCard = ({
  icon: Icon,
  title,
  preview,
  onClick
}: {
  icon: React.ComponentType<{ size?: number }>;
  title: string;
  preview: string;
  onClick: () => void;
}) => (
  <button onClick={onClick} className="group text-left h-full transition-all">
    <GlassCard className="h-full flex flex-col hover:border-blue-500/50 dark:hover:border-orange-500/50 hover:bg-white/10 transition-all">
      <div className="flex justify-between items-start mb-6">
        <div className="p-3 rounded-2xl bg-black/5 dark:bg-white/5 text-gray-500 dark:text-gray-400 group-hover:text-blue-600 dark:group-hover:text-orange-500 transition-colors">
          <Icon size={24} />
        </div>
        <div className="p-1 rounded-full bg-black/5 group-hover:bg-blue-600 dark:group-hover:bg-orange-500 text-transparent group-hover:text-white transition-all">
          <ChevronRight size={16} />
        </div>
      </div>
      <h3 className="text-lg font-black dark:text-white mb-2">{title}</h3>
      <p className="text-xs text-gray-500 font-medium leading-relaxed">{preview}</p>
    </GlassCard>
  </button>
);

const Reports: React.FC = () => {
  const [reports, setReports] = useState<ReportCard[]>([]);
  const [selectedCode, setSelectedCode] = useState<string | null>(null);
  const [detail, setDetail] = useState<ReportDetail | null>(null);
  const [exportFormat, setExportFormat] = useState<ReportExportFormat>('csv');
  const [exporting, setExporting] = useState(false);
  const [exportError, setExportError] = useState<string | null>(null);
  const [lastExport, setLastExport] = useState<ReportExport | null>(null);
  const [loading, setLoading] = useState(true);
  const [detailLoading, setDetailLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let mounted = true;
    const load = async () => {
      setLoading(true);
      setError(null);
      try {
        const response = await adminReportsApi.list();
        if (mounted) setReports(response.items ?? []);
      } catch (err: unknown) {
        if (mounted) setError(err instanceof Error ? err.message : 'Failed to load reports');
      } finally {
        if (mounted) setLoading(false);
      }
    };
    void load();
    return () => {
      mounted = false;
    };
  }, []);

  const openReport = async (code: string) => {
    setSelectedCode(code);
    setDetailLoading(true);
    setError(null);
    setExportError(null);
    setLastExport(null);
    try {
      const response = await adminReportsApi.get(code);
      setDetail(response);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Failed to load report details');
    } finally {
      setDetailLoading(false);
    }
  };

  const startExport = async () => {
    if (!selectedCode) return;

    setExporting(true);
    setExportError(null);
    try {
      let exportState = await adminReportsApi.export(selectedCode, { format: exportFormat });
      setLastExport(exportState);

      if (exportState.id && POLL_STATUSES.has(String(exportState.status).toLowerCase())) {
        for (let attempt = 0; attempt < 8; attempt += 1) {
          await sleep(1500);
          exportState = await adminReportsApi.getExport(exportState.id);
          setLastExport(exportState);

          const status = String(exportState.status).toLowerCase();
          if (!POLL_STATUSES.has(status)) {
            break;
          }
        }
      }

      if (TERMINAL_FAILED_STATUSES.has(String(exportState.status).toLowerCase())) {
        setExportError(exportState.error_message ?? 'Export failed');
      }
    } catch (err: unknown) {
      setExportError(err instanceof Error ? err.message : 'Failed to export report');
    } finally {
      setExporting(false);
    }
  };

  const renderList = () => (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
      {reports.map((report) => (
        <ReportSummaryCard
          key={report.code}
          icon={iconByCode[report.code] ?? BarChart3}
          title={report.title}
          preview={report.description}
          onClick={() => void openReport(report.code)}
        />
      ))}

      <GlassCard className="lg:col-span-1 flex flex-col justify-center bg-blue-600 dark:bg-orange-500 text-white">
        <h4 className="text-[10px] font-black uppercase tracking-[0.2em] opacity-60 mb-2">Platform Summary</h4>
        <div className="space-y-4">
          <div className="flex justify-between items-end border-b border-white/20 pb-2">
            <span className="text-xs font-bold">Active Reports</span>
            <span className="text-2xl font-black">{reports.length}</span>
          </div>
          <div className="flex justify-between items-end border-b border-white/20 pb-2">
            <span className="text-xs font-bold">Catalog Mode</span>
            <span className="text-2xl font-black">Live</span>
          </div>
          <div className="flex justify-between items-end">
            <span className="text-xs font-bold">Data Source</span>
            <span className="text-2xl font-black">API</span>
          </div>
        </div>
      </GlassCard>
    </div>
  );

  const renderDetail = () => {
    if (detailLoading) {
      return (
        <GlassCard className="p-6">
          <p className="text-sm font-bold text-gray-500 uppercase tracking-widest">Loading report...</p>
        </GlassCard>
      );
    }
    if (!detail) {
      return (
        <GlassCard className="p-6">
          <p className="text-sm font-bold text-gray-500 uppercase tracking-widest">No report detail.</p>
        </GlassCard>
      );
    }

    return (
      <div className="space-y-6">
        <GlassCard>
          <h3 className="text-xl font-black dark:text-white">{detail.title}</h3>
          <p className="text-sm text-gray-500 mt-2">{detail.description}</p>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-4">
            {detail.summary.map((metric) => (
              <div key={`${detail.code}-${metric.label}`} className="p-4 rounded-2xl bg-black/5 dark:bg-white/5 border border-white/5">
                <p className="text-[10px] font-black uppercase tracking-[0.15em] text-gray-500">{metric.label}</p>
                <p className="text-lg font-black mt-2 dark:text-white">{String(metric.value)}</p>
              </div>
            ))}
          </div>
        </GlassCard>

        <GlassCard noPadding className="overflow-hidden border-white/10 shadow-2xl">
          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead>
                <tr className="bg-black/10 dark:bg-white/5 text-[10px] font-black uppercase tracking-[0.2em] text-gray-500">
                  {detail.columns.map((column) => (
                    <th key={column.key} className="px-6 py-4">
                      {column.label}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5 text-sm">
                {detail.rows.map((row, index) => (
                  <tr key={`${detail.code}-row-${index}`} className="hover:bg-white/5 transition-colors">
                    {detail.columns.map((column) => (
                      <td key={`${index}-${column.key}`} className="px-6 py-4">
                        {String(row[column.key] ?? '')}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </GlassCard>
      </div>
    );
  };

  return (
    <div className="p-8 space-y-8 min-h-screen pb-20 animate-in fade-in duration-500">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
        <div>
        {selectedCode && (
          <button
            type="button"
            onClick={() => {
              setSelectedCode(null);
              setDetail(null);
              setLastExport(null);
              setExportError(null);
            }}
            className="inline-flex items-center gap-2 text-[10px] font-black uppercase tracking-widest text-gray-500 hover:text-blue-600 dark:hover:text-orange-500 mb-2 transition-colors group"
          >
            <ArrowLeft size={14} className="group-hover:-translate-x-1 transition-transform" />
            Return to Insights Catalog
          </button>
        )}
          <h1 className="text-3xl font-black text-gray-900 dark:text-white tracking-tighter capitalize">
            {selectedCode ? detail?.title ?? 'Report Detail' : 'Business Intelligence'}
          </h1>
          <p className="text-sm text-gray-500 font-bold uppercase tracking-widest mt-1">
            {selectedCode ? 'Forensic Data Analysis' : 'Executive Analytical Dashboard'}
          </p>
        </div>

        {selectedCode && (
          <div className="flex gap-3">
            <button className="flex items-center gap-2 px-6 py-3 rounded-2xl border border-gray-200 dark:border-white/10 text-xs font-black uppercase tracking-widest hover:bg-black/5 dark:hover:bg-white/5 transition-all">
              <Calendar size={16} />
              Filter Range
            </button>
            <button
              type="button"
              onClick={() => void startExport()}
              disabled={exporting}
              className="flex items-center gap-2 px-6 py-3 rounded-2xl bg-gray-900 dark:bg-white text-white dark:text-black text-xs font-black uppercase tracking-widest shadow-xl hover:scale-[1.02] transition-all disabled:opacity-60"
            >
              <Download size={16} />
              {exporting ? 'Exporting...' : `Export ${exportFormat.toUpperCase()}`}
            </button>
          </div>
        )}
      </div>

      {selectedCode && (
        <GlassCard className="flex flex-col md:flex-row md:items-center gap-3">
          <div className="flex items-center gap-2">
            <label className="text-[10px] uppercase tracking-widest text-gray-500 font-black">Export Format</label>
            <select
              value={exportFormat}
              onChange={(event) => setExportFormat(event.target.value as ReportExportFormat)}
              className="px-3 py-2 rounded-xl bg-black/5 dark:bg-white/5 text-xs uppercase font-bold"
            >
              <option value="csv">CSV</option>
              <option value="pdf">PDF</option>
              <option value="excel">Excel</option>
            </select>
          </div>
          {exportError && <p className="text-xs text-red-500 font-semibold">{exportError}</p>}
          {lastExport && !exportError && (
            <p className="text-xs text-gray-500">
              Status: <span className="uppercase font-bold">{String(lastExport.status)}</span>
              {lastExport.download_path ? (
                <>
                  {' '}
                  |{' '}
                  <a href={lastExport.download_path} target="_blank" rel="noreferrer" className="underline">
                    Download
                  </a>
                </>
              ) : null}
            </p>
          )}
        </GlassCard>
      )}

      {loading && (
        <GlassCard className="p-6">
          <p className="text-sm text-gray-500 font-bold uppercase tracking-widest">Loading reports...</p>
        </GlassCard>
      )}
      {error && (
        <GlassCard className="p-6 border border-red-500/30">
          <p className="text-sm text-red-500 font-semibold">{error}</p>
        </GlassCard>
      )}
      {!loading && !error && (selectedCode ? renderDetail() : renderList())}
    </div>
  );
};

export default Reports;
