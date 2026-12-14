import { useMemo } from 'react';
import { useApi } from '../../lib/hooks';
import { money, titleCase } from '../../lib/format';
import { cn } from '../../lib/cn';
import { ErrorBlock, LoadingBlock } from '../UI';
import type { AdminAnalytics } from './types';
import { AnalyticsToolbar, ChartCard, KpiCard, useCsvExport } from './AnalyticsPrimitives';
import { useAnalyticsRange } from './useAnalyticsRange';
import { TrendAreaChart, DualAreaChart, DonutChart, SimpleBarChart, RadarPerformanceChart, ComboBarLineChart } from './Charts';

export function ConsoleAnalytics({ compact = false }: { compact?: boolean }) {
  const { range, setRange, from, setFrom, to, setTo, query } = useAnalyticsRange('30d');
  const { data, loading, error, reload } = useApi<AdminAnalytics>('admin/analytics', query);
  const csv = useCsvExport();

  const financeSeries = useMemo(() => {
    if (!data) return [];
    const byKey = new Map<string, { label: string; revenue: number; expenses: number; net: number }>();
    data.series.revenue.forEach((p) => byKey.set(p.key, { label: p.label, revenue: p.value, expenses: 0, net: p.value }));
    data.series.expenses.forEach((p) => {
      const row = byKey.get(p.key) ?? { label: p.label, revenue: 0, expenses: 0, net: 0 };
      row.expenses = p.value; row.net = row.revenue - row.expenses; byKey.set(p.key, row);
    });
    return Array.from(byKey.values());
  }, [data]);

  const radar = useMemo(() => {
    if (!data) return [];
    const get = (k: string) => data.kpis.find((x) => x.key === k)?.value ?? 0;
    const revenue = get('revenue');
    const expenses = get('expenses');
    const completed = get('completed_projects');
    const active = get('active_projects');
    const tasks = get('tasks_completed');
    const netMargin = revenue > 0 ? Math.max(0, ((revenue - expenses) / revenue) * 100) : 0;
    const delivery = (active + completed) > 0 ? (completed / (active + completed)) * 100 : 0;
    return [
      { subject: 'Revenue', value: Math.min(100, revenue > 0 ? 100 : 0), fullMark: 100 },
      { subject: 'Net margin', value: Math.min(100, netMargin), fullMark: 100 },
      { subject: 'Delivery', value: Math.min(100, delivery), fullMark: 100 },
      { subject: 'Task flow', value: Math.min(100, tasks > 0 ? Math.min(100, tasks * 5) : 0), fullMark: 100 },
      { subject: 'Activity', value: Math.min(100, (get('tasks_completed') + get('completed_projects')) * 10), fullMark: 100 },
    ];
  }, [data]);

  if (loading && !data) return <LoadingBlock label="Loading analytics..." />;
  if (error && !data) return <ErrorBlock message={error} onRetry={reload} />;
  if (!data) return <ErrorBlock message="Analytics unavailable." onRetry={reload} />;

  const statusData = data.distributions.project_status.map((r) => ({ name: titleCase(r.status), value: Number(r.c) }));
  const serviceData = data.distributions.service_mix.map((r) => ({ name: r.name, value: Number(r.c) }));
  const expenseData = data.distributions.expense_categories.map((r) => ({ label: r.category, value: Number(r.total) }));
  const methodData = data.distributions.payment_methods.map((r) => ({ name: titleCase(r.method), value: Number(r.total) }));
  const invoiceStatusData = data.distributions.invoice_status.map((r) => ({ name: titleCase(r.status), value: Number(r.c), billed: Number(r.total), paid: Number(r.paid) }));
  const taskStatusData = data.distributions.task_status.map((r) => ({ label: titleCase(r.status), value: Number(r.c) }));

  function exportCsv() {
    if (!data) return;
    const rows = financeSeries.map((r) => ({ period: r.label, revenue: r.revenue, expenses: r.expenses, net: r.net }));
    csv.download(`reagansoft-analytics-${data.range.from}-to-${data.range.to}.csv`, rows.length ? rows : [{ note: 'No data' }]);
  }

  const kpis = compact ? data.kpis.slice(0, 4) : data.kpis;

  return (
    <div className="space-y-5">
      <AnalyticsToolbar range={range} from={from} to={to} onRangeChange={setRange} onFromChange={setFrom} onToChange={setTo} onRefresh={reload} loading={loading} onExport={exportCsv} scopeLabel={data.scope === 'organization' ? 'Organization analytics' : 'My assigned work'} />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {kpis.map((kpi) => <KpiCard key={kpi.key} kpi={kpi} />)}
      </div>

      <div className="grid gap-5 xl:grid-cols-[1.45fr_0.85fr]">
        <ChartCard title="Revenue performance" subtitle={`${data.range.label} · confirmed payments over time`}>
          <DualAreaChart data={financeSeries} a="revenue" b="expenses" aName="Revenue" bName="Expenses" moneyFormat />
        </ChartCard>
        <ChartCard title="Project status mix" subtitle="Current distribution across delivery statuses">
          <DonutChart data={statusData} />
        </ChartCard>
      </div>

      <div className="grid gap-5 lg:grid-cols-2">
        <ChartCard title="Net position trend" subtitle="Revenue minus expenses by period">
          <ComboBarLineChart data={financeSeries} barKey="revenue" lineKey="net" barName="Revenue" lineName="Net position" moneyFormat />
        </ChartCard>
        <ChartCard title="Operational throughput" subtitle="New projects and completed tasks in period">
          <TrendAreaChart data={data.series.projects.map((p, i) => ({ ...p, value: p.value }))} name="New projects" color="#2563eb" />
          <div className="mt-4">
            <TrendAreaChart data={data.series.tasks} name="Tasks created" color="#10b981" height={180} />
          </div>
        </ChartCard>
      </div>

      {!compact && (
        <>
          <div className="grid gap-5 lg:grid-cols-3">
            <ChartCard title="Expense categories" subtitle="Where money was spent in the selected period">
              <SimpleBarChart data={expenseData as any} name="Expenses" color="#f59e0b" moneyFormat horizontal />
            </ChartCard>
            <ChartCard title="Payment methods" subtitle="Confirmed payment value by method">
              <DonutChart data={methodData} moneyFormat />
            </ChartCard>
            <ChartCard title="Performance radar" subtitle="Delivery and financial health snapshot">
              <RadarPerformanceChart data={radar} />
            </ChartCard>
          </div>

          <div className="grid gap-5 lg:grid-cols-2">
            <ChartCard title="Invoice status" subtitle="Billing pipeline by status">
              <SimpleBarChart data={invoiceStatusData.map((r) => ({ label: r.name, value: r.value })) as any} name="Invoices" color="#8b5cf6" />
            </ChartCard>
            <ChartCard title="Service mix" subtitle="Projects by service">
              <DonutChart data={serviceData} />
            </ChartCard>
          </div>

          <div className="grid gap-5 lg:grid-cols-2">
            <ChartCard title="Task status" subtitle="Current workload distribution">
              <SimpleBarChart data={taskStatusData as any} name="Tasks" color="#06b6d4" horizontal />
            </ChartCard>
            <ChartCard title="Top clients by confirmed revenue" subtitle="Highest value client relationships">
              <div className="space-y-2">
                {data.rankings.top_clients.length === 0 ? <p className="rounded-xl border border-dashed border-brand-100 bg-brand-50/30 px-4 py-8 text-center text-[12px] text-ink-muted">No confirmed client revenue in this view.</p> : data.rankings.top_clients.map((c, i) => (
                  <div key={`${c.full_name}-${i}`} className="flex items-center justify-between gap-3 rounded-xl border border-brand-100 px-3 py-2.5">
                    <div className="flex items-center gap-2.5">
                      <span className="grid h-6 w-6 place-items-center rounded-full bg-brand-50 font-mono text-[9px] font-bold text-brand-700">{i + 1}</span>
                      <div>
                        <p className="text-[11.5px] font-semibold text-navy-900">{c.full_name}</p>
                        {c.company && <p className="text-[9.5px] text-ink-faint">{c.company}</p>}
                      </div>
                    </div>
                    <span className="font-mono text-[11px] font-semibold text-emerald-700">{money(c.total)}</span>
                  </div>
                ))}
              </div>
            </ChartCard>
          </div>

          <ChartCard title="Recent activity" subtitle="Latest audited actions across the workspace">
            <div className="grid gap-2 md:grid-cols-2">
              {data.recent_activity.length === 0 ? <p className="text-[12px] text-ink-muted">No recent activity.</p> : data.recent_activity.map((a, i) => (
                <div key={i} className="flex items-center justify-between gap-3 rounded-xl border border-brand-100 px-3 py-2.5">
                  <div className="min-w-0">
                    <p className="truncate text-[11.5px] font-semibold text-navy-900">{titleCase(a.action)}</p>
                    <p className="text-[10px] text-ink-faint">{a.full_name ?? 'System'}{a.entity_type ? ` · ${titleCase(a.entity_type)}` : ''}</p>
                  </div>
                  <span className="shrink-0 text-[10px] text-ink-muted">{new Date(a.created_at).toLocaleString('en-GB', { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' })}</span>
                </div>
              ))}
            </div>
          </ChartCard>
        </>
      )}
    </div>
  );
}
