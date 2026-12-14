import { useMemo } from 'react';
import { Link } from 'react-router-dom';
import { useApi } from '../../lib/hooks';
import { money, timeAgo, titleCase } from '../../lib/format';
import { projectStatus, invoiceStatus } from '../../lib/status';
import { Badge, ErrorBlock, LoadingBlock, ProgressBar } from '../UI';
import type { ClientAnalytics } from './types';
import { AnalyticsToolbar, ChartCard, KpiCard, useCsvExport } from './AnalyticsPrimitives';
import { useAnalyticsRange } from './useAnalyticsRange';
import { DualAreaChart, DonutChart, TrendAreaChart, SimpleBarChart } from './Charts';

export function PortalAnalytics() {
  const { range, setRange, from, setFrom, to, setTo, query } = useAnalyticsRange('30d');
  const { data, loading, error, reload } = useApi<ClientAnalytics>('client/analytics', query);
  const csv = useCsvExport();

  const financeSeries = useMemo(() => {
    if (!data) return [];
    const byKey = new Map<string, { label: string; invoiced: number; paid: number }>();
    data.series.invoices.forEach((p) => byKey.set(p.key, { label: p.label, invoiced: p.value, paid: 0 }));
    data.series.payments.forEach((p) => { const row = byKey.get(p.key) ?? { label: p.label, invoiced: 0, paid: 0 }; row.paid = p.value; byKey.set(p.key, row); });
    return Array.from(byKey.values());
  }, [data]);

  if (loading && !data) return <LoadingBlock label="Loading your analytics..." />;
  if (error && !data) return <ErrorBlock message={error} onRetry={reload} />;
  if (!data) return <ErrorBlock message="Analytics unavailable." onRetry={reload} />;

  const projectStatusData = data.distributions.project_status.map((r) => ({ name: titleCase(r.status), value: Number(r.c) }));
  const invoiceStatusData = data.distributions.invoice_status.map((r) => ({ label: titleCase(r.status), value: Number(r.c) }));
  const serviceData = data.distributions.service_mix.map((r) => ({ name: r.name, value: Number(r.c) }));

  function exportCsv() {
    if (!data) return;
    csv.download(`my-reagansoft-analytics-${data.range.from}-to-${data.range.to}.csv`, financeSeries.map((r) => ({ period: r.label, invoiced_ugx: r.invoiced, paid_ugx: r.paid })));
  }

  return (
    <div className="space-y-5">
      <AnalyticsToolbar range={range} from={from} to={to} onRangeChange={setRange} onFromChange={setFrom} onToChange={setTo} onRefresh={reload} loading={loading} onExport={exportCsv} scopeLabel="Your account analytics" />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {data.kpis.map((kpi) => <KpiCard key={kpi.key} kpi={kpi} />)}
      </div>

      <div className="grid gap-5 xl:grid-cols-[1.4fr_0.8fr]">
        <ChartCard title="Billing overview" subtitle={`${data.range.label} · invoiced vs confirmed payments`}>
          <DualAreaChart data={financeSeries} a="invoiced" b="paid" aName="Invoiced" bName="Paid" aColor="#8b5cf6" bColor="#10b981" moneyFormat />
        </ChartCard>
        <ChartCard title="Project status" subtitle="How your projects are distributed">
          <DonutChart data={projectStatusData} />
        </ChartCard>
      </div>

      <div className="grid gap-5 lg:grid-cols-2">
        <ChartCard title="Project requests over time" subtitle="Projects submitted in the selected period">
          <TrendAreaChart data={data.series.projects} name="Projects" color="#2563eb" />
        </ChartCard>
        <ChartCard title="Invoices by status" subtitle="Current billing status breakdown">
          <SimpleBarChart data={invoiceStatusData as any} name="Invoices" color="#2563eb" />
        </ChartCard>
      </div>

      <div className="grid gap-5 lg:grid-cols-2">
        <ChartCard title="Services used" subtitle="Your projects by service">
          <DonutChart data={serviceData} />
        </ChartCard>
        <ChartCard title="Recent projects" subtitle="Latest project activity">
          <div className="space-y-2">
            {data.recent_projects.length === 0 ? <p className="rounded-xl border border-dashed border-brand-100 bg-brand-50/30 px-4 py-8 text-center text-[12px] text-ink-muted">No projects in your account yet.</p> : data.recent_projects.map((p) => {
              const meta = projectStatus(p.status);
              return (
                <Link key={p.id} to={`/portal/projects/${p.id}`} className="block rounded-xl border border-brand-100 px-3 py-2.5 transition hover:border-brand-200 hover:bg-brand-50/20">
                  <div className="flex items-center justify-between gap-2">
                    <div className="min-w-0">
                      <p className="truncate text-[11.5px] font-semibold text-navy-900">{p.title}</p>
                      <p className="text-[10px] text-ink-faint">{p.ref_no} · {p.service || 'Custom project'} · {timeAgo(p.updated_at)}</p>
                    </div>
                    <Badge tone={meta.tone}>{meta.label}</Badge>
                  </div>
                  <div className="mt-2 flex items-center gap-2"><ProgressBar value={p.progress} className="flex-1" /><span className="font-mono text-[9px] text-brand-700">{p.progress}%</span></div>
                </Link>
              );
            })}
          </div>
        </ChartCard>
      </div>

      <ChartCard title="Recent invoices" subtitle="Latest billing documents">
        <div className="overflow-x-auto">
          <table className="data-table min-w-[560px]">
            <thead><tr><th>Invoice</th><th>Status</th><th>Due</th><th className="text-right">Total</th><th className="text-right">Balance</th></tr></thead>
            <tbody>
              {data.recent_invoices.length === 0 ? <tr><td colSpan={5} className="py-8 text-center text-[12px] text-ink-muted">No invoices yet.</td></tr> : data.recent_invoices.map((inv) => {
                const meta = invoiceStatus(inv.status);
                const balance = Math.max(0, Number(inv.total) - Number(inv.amount_paid));
                return (
                  <tr key={inv.id}>
                    <td className="font-mono text-[11px] font-semibold text-navy-900">{inv.invoice_no}</td>
                    <td><Badge tone={meta.tone}>{meta.label}</Badge></td>
                    <td className="text-[11px] text-ink-muted">{inv.due_date ? new Date(inv.due_date).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' }) : '-'}</td>
                    <td className="text-right font-mono text-[11px]">{money(inv.total)}</td>
                    <td className="text-right font-mono text-[11px] font-semibold text-amber-700">{money(balance)}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </ChartCard>
    </div>
  );
}
