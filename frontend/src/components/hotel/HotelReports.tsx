'use client';

import React, { useEffect, useMemo, useState } from 'react';
import { ArrowLeft, BarChart3, Calendar, Download, FileText, PieChart, TrendingUp } from 'lucide-react';
import GlassCard from '@/components/ui/GlassCard';
import { hotelReportsApi } from '@/lib/api/hotel/reports';
import type { ReportCard, ReportDetail, ReportExport, ReportExportFormat } from '@/lib/types/reports';

const POLL_STATUSES = new Set(['pending', 'processing']);
const TERMINAL_FAILED_STATUSES = new Set(['failed']);

function sleep(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function formatMetric(value: unknown): string {
  if (value === null || value === undefined) return '-';
  if (typeof value === 'number') return Number.isFinite(value) ? value.toLocaleString('en-IN') : String(value);
  return String(value);
}

const iconPalette = [BarChart3, TrendingUp, PieChart, FileText];

const HotelReports: React.FC = () => {
  const [reports, setReports] = useState<ReportCard[]>([]);
  const [selectedCode, setSelectedCode] = useState<string | null>(null);
  const [detail, setDetail] = useState<ReportDetail | null>(null);
  const [exportFormat, setExportFormat] = useState<ReportExportFormat>('csv');
  const [exporting, setExporting] = useState(false);
  const [exportError, setExportError] = useState<string | null>(null);
  const [lastExport, setLastExport] = useState<ReportExport | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let mounted = true;
    const load = async () => {
      setLoading(true);
      setError(null);
      try {
        const response = await hotelReportsApi.list();
        if (!mounted) return;
        setReports(response.items ?? []);
      } catch (err: unknown) {
        if (!mounted) return;
        setError(err instanceof Error ? err.message : 'Failed to load reports');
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
    setDetail(null);
    setError(null);
    setExportError(null);
    setLastExport(null);
    try {
      const response = await hotelReportsApi.get(code);
      setDetail(response);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Failed to load report details');
    }
  };

  const startExport = async () => {
    if (!selectedCode) return;

    setExporting(true);
    setExportError(null);
    try {
      let exportState = await hotelReportsApi.export(selectedCode, { format: exportFormat });
      setLastExport(exportState);

      if (exportState.id && POLL_STATUSES.has(String(exportState.status).toLowerCase())) {
        for (let attempt = 0; attempt < 8; attempt += 1) {
          await sleep(1500);
          exportState = await hotelReportsApi.getExport(exportState.id);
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

  const selectedReport = useMemo(() => reports.find((report) => report.code === selectedCode) ?? null, [reports, selectedCode]);

  return (
    <div className="p-8 space-y-8 min-h-screen pb-24 animate-in fade-in duration-500">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
        <div>
          {selectedCode ? (
            <button
              type="button"
              onClick={() => {
                setSelectedCode(null);
                setDetail(null);
                setLastExport(null);
                setExportError(null);
              }}
              className="flex items-center gap-2 text-[10px] font-black uppercase tracking-widest text-gray-500 hover:text-white mb-2 transition-colors group"
            >
              <ArrowLeft size={14} className="group-hover:-translate-x-1 transition-transform" />
              Back to Intelligence Catalog
            </button>
          ) : null}
          <h1 className="text-3xl font-black text-gray-900 dark:text-white tracking-tighter uppercase">
            {selectedCode ? (selectedReport?.title ?? 'Report Detail') : 'Intelligence Catalog'}
          </h1>
          <p className="text-sm font-bold text-gray-500 uppercase tracking-widest mt-1">
            {selectedCode ? 'Forensic Deep-Dive' : 'Property Analytical Forensic Suite'}
          </p>
        </div>

        <div className="flex gap-3">
          <button className="flex items-center gap-2 px-6 py-3 rounded-2xl border border-white/10 text-xs font-black uppercase tracking-widest hover:bg-white/5 transition-all">
            <Calendar size={16} />
            Filter Range
          </button>
          <button
            type="button"
            onClick={() => void startExport()}
            disabled={!selectedCode || exporting}
            className="flex items-center gap-2 px-6 py-3 rounded-2xl bg-gray-900 dark:bg-white text-white dark:text-black text-xs font-black uppercase tracking-widest shadow-xl hover:scale-[1.02] transition-all disabled:opacity-50"
          >
            <Download size={16} />
            {exporting ? 'Exporting...' : 'Export Data'}
          </button>
        </div>
      </div>

      {selectedCode && (
        <GlassCard className="flex flex-col md:flex-row md:items-center gap-3">
          <div className="flex items-center gap-2">
            <label className="text-[10px] uppercase tracking-widest text-gray-500 font-black">Format</label>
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

          {exportError && <p className="text-xs text-red-500">{exportError}</p>}
          {lastExport && !exportError && (
            <p className="text-xs text-gray-500">
              Status: <span className="uppercase font-bold">{String(lastExport.status)}</span>
              {lastExport.download_path ? (
                <>
                  {' '}|{' '}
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
        <GlassCard>
          <p className="text-sm text-gray-500">Loading reports...</p>
        </GlassCard>
      )}

      {error && (
        <GlassCard className="border-red-500/30">
          <p className="text-sm text-red-500">{error}</p>
        </GlassCard>
      )}

      {!loading && !error && !selectedCode && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {reports.map((report, index) => {
            const Icon = iconPalette[index % iconPalette.length];
            const firstMetric = report.metrics[0];

            return (
              <button key={report.code} onClick={() => void openReport(report.code)} className="text-left group transition-all">
                <GlassCard className="h-full flex flex-col hover:border-blue-500/50 dark:hover:border-orange-500/50 hover:bg-white/10 transition-all">
                  <div className="flex justify-between items-start mb-6">
                    <div className="p-3 rounded-2xl text-blue-500 bg-blue-500/10">
                      <Icon size={24} />
                    </div>
                    <span className="text-[10px] font-black uppercase tracking-[0.2em] text-gray-500">{report.code}</span>
                  </div>

                  <p className="text-[10px] font-black uppercase tracking-[0.2em] text-gray-500 mb-1">{report.title}</p>
                  <h3 className="text-2xl font-black dark:text-white mb-2">{firstMetric ? formatMetric(firstMetric.value) : '-'}</h3>
                  <p className="text-xs text-gray-500 font-medium leading-relaxed">{report.description}</p>

                  <div className="mt-5 space-y-1">
                    {report.metrics.slice(0, 3).map((metric) => (
                      <p key={`${report.code}-${metric.label}`} className="text-xs text-gray-500">
                        <span className="font-black uppercase mr-1">{metric.label}:</span>
                        <span>{formatMetric(metric.value)}</span>
                      </p>
                    ))}
                  </div>
                </GlassCard>
              </button>
            );
          })}
        </div>
      )}

      {!loading && !error && selectedCode && !detail && (
        <GlassCard>
          <p className="text-sm text-gray-500">Loading report detail...</p>
        </GlassCard>
      )}

      {!loading && !error && detail && (
        <div className="space-y-8 animate-in slide-in-from-bottom-4 duration-500">
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-6">
            {(detail.summary.length > 0 ? detail.summary.slice(0, 4) : [{ label: 'Rows', value: detail.rows.length }]).map((metric, index) => (
              <GlassCard key={`${metric.label}-${index}`} className="flex items-center gap-4 py-8 border-l-4 border-l-blue-500">
                <div className="p-3 rounded-2xl bg-blue-500/10 text-blue-500"><BarChart3 size={24} /></div>
                <div>
                  <p className="text-[10px] font-black text-gray-500 uppercase">{metric.label}</p>
                  <h4 className="text-3xl font-black dark:text-white">{formatMetric(metric.value)}</h4>
                </div>
              </GlassCard>
            ))}
          </div>

          <GlassCard>
            <h2 className="text-2xl font-black dark:text-white tracking-tight">{detail.title}</h2>
            <p className="text-sm text-gray-500 mt-2">{detail.description}</p>
          </GlassCard>

          <GlassCard noPadding className="overflow-hidden border-white/10 shadow-2xl">
            {detail.rows.length === 0 ? (
              <p className="p-6 text-sm text-gray-500">No rows returned for this report.</p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left">
                  <thead>
                    <tr className="bg-black/10 dark:bg-white/5 text-[9px] font-black uppercase tracking-[0.2em] text-gray-500 border-b border-white/5">
                      {detail.columns.map((column) => (
                        <th key={column.key} className="px-8 py-5">{column.label}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/5">
                    {detail.rows.map((row, rowIndex) => (
                      <tr key={`${detail.code}-${rowIndex}`} className="hover:bg-white/5 transition-colors">
                        {detail.columns.map((column) => (
                          <td key={`${detail.code}-${rowIndex}-${column.key}`} className="px-8 py-4 text-sm">
                            {row[column.key] === null ? '-' : String(row[column.key])}
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </GlassCard>
        </div>
      )}
    </div>
  );
};

export default HotelReports;
