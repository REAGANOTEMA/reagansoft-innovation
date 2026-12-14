import { useState, type ReactNode } from 'react';
import { ArrowDownRight, ArrowUpRight, CalendarRange, Download, Minus, RefreshCw } from 'lucide-react';
import { cn } from '../../lib/cn';
import { money, compactMoney } from '../../lib/format';
import type { Kpi } from './types';

export const RANGE_OPTIONS = [
  { value: 'today', label: 'Today' },
  { value: 'yesterday', label: 'Yesterday' },
  { value: '7d', label: 'Last 7 days' },
  { value: '30d', label: 'Last 30 days' },
  { value: '90d', label: 'Last 90 days' },
  { value: 'this_month', label: 'This month' },
  { value: 'last_month', label: 'Last month' },
  { value: 'this_quarter', label: 'This quarter' },
  { value: 'this_year', label: 'This year' },
  { value: 'last_year', label: 'Last year' },
  { value: 'custom', label: 'Custom range' },
] as const;

export type RangeValue = (typeof RANGE_OPTIONS)[number]['value'];

const toneMap: Record<string, string> = {
  green: 'bg-emerald-50 text-emerald-700 ring-emerald-100',
  amber: 'bg-amber-50 text-amber-700 ring-amber-100',
  red: 'bg-rose-50 text-rose-700 ring-rose-100',
  blue: 'bg-brand-50 text-brand-700 ring-brand-100',
  violet: 'bg-violet-50 text-violet-700 ring-violet-100',
  gray: 'bg-slate-100 text-slate-600 ring-slate-200',
  cyan: 'bg-cyan-50 text-cyan-700 ring-cyan-100',
};

export function formatKpiValue(kpi: Kpi): string {
  if (kpi.format === 'money') return money(kpi.value);
  if (kpi.format === 'percent') return `${kpi.value.toFixed(1)}%`;
  return new Intl.NumberFormat('en-UG').format(Math.round(kpi.value));
}

export function KpiCard({ kpi }: { kpi: Kpi }) {
  const change = kpi.change;
  const positiveGood = !kpi.invert;
  const isUp = typeof change === 'number' && change > 0;
  const isDown = typeof change === 'number' && change < 0;
  const good = (isUp && positiveGood) || (isDown && !positiveGood);
  const bad = (isUp && !positiveGood) || (isDown && positiveGood);
  const tone = kpi.tone ?? 'blue';
  return (
    <div className="stat-card group">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-ink-faint">{kpi.label}</p>
          <p className="mt-2 font-display text-2xl font-semibold tracking-tight text-navy-900">{formatKpiValue(kpi)}</p>
          <div className="mt-1.5 flex flex-wrap items-center gap-2">
            {typeof change === 'number' && (
              <span className={cn('inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-semibold',
                good ? 'bg-emerald-50 text-emerald-700' : bad ? 'bg-rose-50 text-rose-700' : 'bg-slate-100 text-slate-600')}>
                {isUp ? <ArrowUpRight className="h-3 w-3" /> : isDown ? <ArrowDownRight className="h-3 w-3" /> : <Minus className="h-3 w-3" />}
                {Math.abs(change).toFixed(1)}%
              </span>
            )}
            {kpi.sub && <span className="text-[11px] text-ink-muted">{kpi.sub}</span>}
          </div>
        </div>
        <span className={cn('grid h-11 w-11 shrink-0 place-items-center rounded-2xl ring-1', toneMap[tone] ?? toneMap.blue)}>
          <span className="font-display text-sm font-bold">{kpi.format === 'money' ? compactMoney(kpi.value).slice(-1) : '#'}</span>
        </span>
      </div>
      <span className="pointer-events-none absolute -right-6 -top-8 h-24 w-24 rounded-full bg-brand-50/80 blur-2xl transition group-hover:bg-brand-100/90" />
    </div>
  );
}

export function ChartCard({ title, subtitle, action, children, className }: { title: string; subtitle?: string; action?: ReactNode; children: ReactNode; className?: string }) {
  return (
    <section className={cn('rounded-2xl border border-brand-100 bg-white p-5 shadow-soft/30', className)}>
      <div className="mb-4 flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="font-display text-[15px] font-semibold text-navy-900">{title}</h2>
          {subtitle && <p className="mt-0.5 text-[11px] text-ink-muted">{subtitle}</p>}
        </div>
        {action}
      </div>
      {children}
    </section>
  );
}

export function AnalyticsToolbar({
  range, from, to, onRangeChange, onFromChange, onToChange, onRefresh, loading, onExport, scopeLabel,
}: {
  range: RangeValue; from: string; to: string;
  onRangeChange: (v: RangeValue) => void; onFromChange: (v: string) => void; onToChange: (v: string) => void;
  onRefresh: () => void; loading?: boolean; onExport?: () => void; scopeLabel?: string;
}) {
  return (
    <div className="flex flex-col gap-3 rounded-2xl border border-brand-100 bg-white/90 p-3 shadow-soft/30 backdrop-blur sm:flex-row sm:items-center sm:justify-between">
      <div className="flex flex-wrap items-center gap-2">
        <span className="inline-flex items-center gap-1.5 rounded-xl bg-brand-50 px-2.5 py-2 text-[11px] font-semibold text-brand-700">
          <CalendarRange className="h-3.5 w-3.5" /> {scopeLabel ?? 'Analytics period'}
        </span>
        <select value={range} onChange={(e) => onRangeChange(e.target.value as RangeValue)} className="input h-9 w-auto min-w-[170px] py-0 text-[12px]">
          {RANGE_OPTIONS.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
        </select>
        {range === 'custom' && (
          <div className="flex items-center gap-2">
            <input type="date" value={from} onChange={(e) => onFromChange(e.target.value)} className="input h-9 w-auto py-0 text-[12px]" />
            <span className="text-[11px] text-ink-faint">to</span>
            <input type="date" value={to} onChange={(e) => onToChange(e.target.value)} className="input h-9 w-auto py-0 text-[12px]" />
          </div>
        )}
      </div>
      <div className="flex items-center gap-2">
        <button type="button" onClick={onRefresh} className="btn-ghost btn-sm" disabled={loading}>
          <RefreshCw className={cn('h-3.5 w-3.5', loading && 'animate-spin')} /> Refresh
        </button>
        {onExport && (
          <button type="button" onClick={onExport} className="btn-primary btn-sm">
            <Download className="h-3.5 w-3.5" /> Export CSV
          </button>
        )}
      </div>
    </div>
  );
}

export function ChartEmpty({ message = 'No data for the selected period.' }: { message?: string }) {
  return <div className="flex h-48 items-center justify-center rounded-xl border border-dashed border-brand-100 bg-brand-50/30 px-4 text-center text-[12px] text-ink-muted">{message}</div>;
}

export function chartTooltipStyle() {
  return {
    contentStyle: { borderRadius: 12, border: '1px solid #dbeafe', boxShadow: '0 8px 24px rgba(15,23,42,.08)', fontSize: 12 },
    labelStyle: { color: '#0f2a4a', fontWeight: 700, marginBottom: 4 },
  };
}

export const PALETTE = ['#2563eb', '#10b981', '#f59e0b', '#8b5cf6', '#ef4444', '#06b6d4', '#64748b', '#ec4899'];

export function formatAxisMoney(v: number): string {
  if (Math.abs(v) >= 1_000_000) return `${(v / 1_000_000).toFixed(1)}M`;
  if (Math.abs(v) >= 1_000) return `${(v / 1_000).toFixed(0)}K`;
  return String(v);
}

export function useCsvExport() {
  const [busy, setBusy] = useState(false);
  function download(filename: string, rows: Record<string, unknown>[]) {
    setBusy(true);
    try {
      const cols = Array.from(rows.reduce<Set<string>>((s, r) => { Object.keys(r).forEach((k) => s.add(k)); return s; }, new Set()));
      const esc = (v: unknown) => {
        const s = v == null ? '' : String(v);
        return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
      };
      const csv = [cols.join(','), ...rows.map((r) => cols.map((c) => esc(r[c])).join(','))].join('\n');
      const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url; a.download = filename; a.click();
      URL.revokeObjectURL(url);
    } finally { setBusy(false); }
  }
  return { download, busy };
}
