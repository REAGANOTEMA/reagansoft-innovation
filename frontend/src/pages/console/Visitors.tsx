import { useEffect, useMemo, useState } from 'react';
import {
  Activity,
  Bot,
  Clock3,
  Eye,
  Globe2,
  Languages,
  MapPin,
  Monitor,
  Radio,
  RefreshCw,
  Search,
  Smartphone,
  Tablet,
  Timer,
  UserRound,
  Users,
} from 'lucide-react';
import { useApi, useDebounced } from '../../lib/hooks';
import { usePageMeta } from '../../lib/seo';
import { Badge, ErrorBlock, LoadingBlock, Modal, PageHeader, StatCard } from '../../components/UI';
import { formatDate, timeAgo } from '../../lib/format';
import { cn } from '../../lib/cn';

interface VisitorSummary {
  total_visits: number;
  unique_visitors: number;
  pageviews: number;
  today_visitors: number;
  online_now: number;
  human_visits: number;
  bot_visits: number;
  countries: number;
}

interface RecentPage {
  path: string;
  title: string | null;
  at: string;
}

interface VisitorRow {
  id: number;
  visitor_uid: string;
  user_id: number | null;
  ip_address: string | null;
  user_agent: string | null;
  device_type: string;
  browser: string | null;
  os: string | null;
  country: string | null;
  country_name?: string;
  region: string | null;
  city: string | null;
  language: string | null;
  timezone: string | null;
  screen: string | null;
  referrer: string | null;
  referrer_host: string | null;
  landing_page: string | null;
  current_page: string | null;
  pages_viewed: number;
  is_bot: number;
  first_seen: string;
  last_seen: string;
  user_name?: string | null;
  user_role?: string | null;
  recent_pages?: RecentPage[];
}

interface ActivityRow {
  id: number;
  page_path: string;
  page_title: string | null;
  created_at: string;
  visitor_id: number;
  device_type: string;
  browser: string | null;
  os: string | null;
  country: string | null;
  country_name?: string;
  city: string | null;
  ip_address: string | null;
  is_bot: number;
  visitor_uid: string;
}

interface VisitorsData {
  installed: boolean;
  range: { preset: string; from: string | null; to: string };
  summary: VisitorSummary;
  daily: { date: string; label: string; visits: number; visitors: number }[];
  visitors: VisitorRow[];
  top_pages: { page_path: string; views: number | string; visitors: number | string }[];
  top_referrers: { source: string; visits: number | string }[];
  devices: { device_type: string; visits: number | string }[];
  browsers: { browser: string | null; visits: number | string }[];
  countries: { country: string; country_name: string; visits: number | string }[];
  activity: ActivityRow[];
  generated_at: string;
}

const RANGES: { value: string; label: string }[] = [
  { value: 'today', label: 'Today' },
  { value: '7d', label: '7 days' },
  { value: '30d', label: '30 days' },
  { value: 'all', label: 'All time' },
];

function DeviceIcon({ type, className }: { type: string; className?: string }) {
  if (type === 'mobile') return <Smartphone className={className} />;
  if (type === 'tablet') return <Tablet className={className} />;
  if (type === 'bot') return <Bot className={className} />;
  return <Monitor className={className} />;
}

function locationLine(item: { city?: string | null; region?: string | null; country_name?: string | null; country?: string | null }) {
  const parts = [item.city, item.region, item.country_name || item.country].filter(Boolean);
  return parts.length > 0 ? parts.join(', ') : 'Location not shared';
}

function CountTile({ label, value, sub }: { label: string; value: number | string; sub?: string }) {
  return (
    <div className="rounded-2xl border border-brand-100 bg-white p-4">
      <p className="font-mono text-[9px] font-bold uppercase tracking-[0.16em] text-ink-faint">{label}</p>
      <p className="mt-1.5 font-display text-xl font-semibold text-navy-900">{value}</p>
      {sub && <p className="mt-0.5 truncate text-[10.5px] text-ink-muted">{sub}</p>}
    </div>
  );
}

export function ConsoleVisitors() {
  usePageMeta('Website visitors, Reagansoft console');
  const [range, setRange] = useState('7d');
  const [search, setSearch] = useState('');
  const q = useDebounced(search.trim(), 350);
  const [selected, setSelected] = useState<VisitorRow | null>(null);
  const { data, loading, error, reload } = useApi<VisitorsData>('admin/visitors', { range, q });

  useEffect(() => {
    const timer = window.setInterval(reload, 20_000);
    return () => window.clearInterval(timer);
  }, [reload]);

  const dailyMax = useMemo(() => Math.max(1, ...(data?.daily ?? []).map((day) => day.visits)), [data]);

  if (loading && !data) return <LoadingBlock label="Loading visitor intelligence…" />;
  if (error || !data) return <ErrorBlock message={error || 'Could not load visitor activity.'} onRetry={reload} />;

  const { summary, activity, visitors, daily } = data;

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Visitor intelligence"
        title="Website visitors"
        description="Every public page visit is collected with device, location, referral and page-trail details. New human visitors also alert the CEO and administrators in Notifications."
        actions={
          <>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-100 bg-emerald-50 px-3 py-1.5 font-mono text-[10px] font-semibold uppercase tracking-[0.14em] text-emerald-700">
              <span className="relative flex h-2 w-2">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-70" />
                <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-500" />
              </span>
              Live
            </span>
            <button type="button" onClick={reload} className="btn-ghost btn-sm" disabled={loading}>
              <RefreshCw className={cn('h-3.5 w-3.5', loading && 'animate-spin')} /> Refresh
            </button>
          </>
        }
      />

      {!data.installed && (
        <div className="rounded-2xl border border-amber-200 bg-amber-50 px-4 py-3 text-[12.5px] leading-relaxed text-amber-900">
          Visitor tracking tables are not installed on this database yet. Run <code className="rounded bg-white/70 px-1.5 py-0.5 font-mono text-[11px]">php tools/apply-visitor-migration.php</code> on the server, then refresh.
        </div>
      )}

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="inline-flex flex-wrap gap-1.5 rounded-2xl border border-brand-100 bg-white p-1">
          {RANGES.map((item) => (
            <button
              key={item.value}
              type="button"
              onClick={() => setRange(item.value)}
              className={cn(
                'rounded-xl px-3.5 py-1.5 text-[11.5px] font-semibold transition',
                range === item.value ? 'bg-navy-950 text-white shadow-soft' : 'text-ink-muted hover:bg-brand-50 hover:text-navy-900',
              )}
            >
              {item.label}
            </button>
          ))}
        </div>
        <div className="relative w-full sm:w-72">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-ink-faint" />
          <input
            className="input py-2.5 pl-9 text-[12.5px]"
            placeholder="Search page, city, browser, IP…"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            aria-label="Search visitors"
          />
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-5">
        <StatCard
          label="Online now"
          value={summary.online_now}
          sub="Active in the last 5 minutes"
          icon={<Radio className="h-5 w-5" />}
          tone="green"
        />
        <StatCard
          label="Visitors today"
          value={summary.today_visitors}
          sub="Unique people today"
          icon={<Users className="h-5 w-5" />}
          tone="blue"
        />
        <StatCard
          label="Unique visitors"
          value={summary.unique_visitors}
          sub={RANGES.find((item) => item.value === range)?.label}
          icon={<UserRound className="h-5 w-5" />}
          tone="violet"
        />
        <StatCard
          label="Page views"
          value={summary.pageviews}
          sub={`${summary.total_visits} visits in range`}
          icon={<Eye className="h-5 w-5" />}
          tone="cyan"
        />
        <StatCard
          label="Countries"
          value={summary.countries}
          sub={`${summary.bot_visits} automated visits excluded`}
          icon={<Globe2 className="h-5 w-5" />}
          tone="blue"
        />
      </div>

      <div className="grid gap-5 xl:grid-cols-[1.35fr_0.65fr]">
        <div className="space-y-5">
          <section className="rounded-2xl border border-brand-100 bg-white p-5">
            <div className="flex items-center justify-between gap-3">
              <div>
                <h2 className="font-display text-sm font-semibold text-navy-900">Visitors, last 14 days</h2>
                <p className="mt-0.5 text-[11px] text-ink-muted">Human visits per day, live from the website tracker.</p>
              </div>
              <Badge tone="blue">HD live feed</Badge>
            </div>
            <div className="mt-5 flex h-40 items-end gap-1.5 sm:gap-2">
              {daily.map((day) => {
                const height = day.visits > 0 ? Math.max(12, Math.round((day.visits / dailyMax) * 100)) : 4;
                return (
                  <div key={day.date} className="group flex min-w-0 flex-1 flex-col items-center justify-end gap-1.5" title={`${day.label}: ${day.visits} visits · ${day.visitors} visitors`}>
                    <span className="text-[9px] font-semibold text-brand-700 opacity-0 transition group-hover:opacity-100">{day.visits}</span>
                    <div className="relative w-full overflow-hidden rounded-t-md bg-brand-50">
                      <div
                        className="w-full rounded-t-md bg-gradient-to-t from-brand-700 via-brand-500 to-cyan-300 transition-all duration-700 group-hover:brightness-110"
                        style={{ height: `${height}%`, minHeight: height <= 4 ? 4 : undefined }}
                      />
                    </div>
                    <span className="truncate text-[8.5px] font-mono uppercase tracking-tight text-ink-faint">{day.label.split(' ')[1]}</span>
                  </div>
                );
              })}
            </div>
          </section>

          <section className="overflow-hidden rounded-2xl border border-brand-100 bg-white">
            <div className="flex items-center justify-between gap-3 border-b border-brand-50 px-5 py-4">
              <div>
                <h2 className="font-display text-sm font-semibold text-navy-900">Live visitor feed</h2>
                <p className="mt-0.5 text-[11px] text-ink-muted">The newest page views across the public website.</p>
              </div>
              <Activity className="h-4 w-4 text-brand-600" />
            </div>
            <div className="max-h-[430px] divide-y divide-brand-50 overflow-y-auto">
              {activity.length === 0 && (
                <p className="px-5 py-10 text-center text-[12px] text-ink-faint">No visits recorded for this filter yet.</p>
              )}
              {activity.map((item) => (
                <div key={item.id} className="flex items-start gap-3 px-5 py-3 transition hover:bg-brand-50/40">
                  <span className={cn('mt-0.5 grid h-8 w-8 shrink-0 place-items-center rounded-xl', item.is_bot ? 'bg-slate-100 text-slate-500' : 'bg-brand-50 text-brand-600')}>
                    <DeviceIcon type={item.device_type} className="h-4 w-4" />
                  </span>
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <p className="truncate font-mono text-[11.5px] font-semibold text-navy-900">{item.page_path}</p>
                      {item.is_bot ? <Badge tone="gray">Bot</Badge> : null}
                      <span className="ml-auto shrink-0 text-[10px] text-ink-faint">{timeAgo(item.created_at)}</span>
                    </div>
                    {item.page_title && <p className="mt-0.5 truncate text-[11px] text-ink-muted">{item.page_title}</p>}
                    <p className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-0.5 text-[10px] text-ink-faint">
                      <span className="inline-flex items-center gap-1"><MapPin className="h-3 w-3" /> {locationLine(item)}</span>
                      <span>{item.browser || 'Unknown browser'} · {item.os || 'Unknown OS'}</span>
                      {item.ip_address && <span className="font-mono">{item.ip_address}</span>}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </section>
        </div>

        <div className="space-y-5">
          <section className="rounded-2xl border border-brand-100 bg-white p-5">
            <h2 className="font-display text-sm font-semibold text-navy-900">Most-viewed pages</h2>
            <div className="mt-3 space-y-2">
              {data.top_pages.length === 0 && <p className="text-[11px] text-ink-faint">No page views yet.</p>}
              {data.top_pages.map((page) => (
                <div key={page.page_path} className="flex items-center justify-between gap-3 rounded-xl bg-brand-50/50 px-3 py-2">
                  <span className="truncate font-mono text-[11px] text-navy-800">{page.page_path}</span>
                  <span className="shrink-0 text-[10.5px] font-semibold text-brand-700">{Number(page.views)} views</span>
                </div>
              ))}
            </div>
          </section>

          <section className="rounded-2xl border border-brand-100 bg-white p-5">
            <h2 className="font-display text-sm font-semibold text-navy-900">How people found you</h2>
            <div className="mt-3 space-y-2">
              {data.top_referrers.length === 0 && <p className="text-[11px] text-ink-faint">No referrer data yet.</p>}
              {data.top_referrers.map((ref) => (
                <div key={ref.source} className="flex items-center justify-between gap-3 text-[11.5px]">
                  <span className="truncate text-ink-soft">{ref.source}</span>
                  <span className="shrink-0 font-mono text-[10.5px] font-semibold text-navy-900">{Number(ref.visits)}</span>
                </div>
              ))}
            </div>
          </section>

          <section className="rounded-2xl border border-brand-100 bg-white p-5">
            <h2 className="font-display text-sm font-semibold text-navy-900">Devices & browsers</h2>
            <div className="mt-3 grid grid-cols-2 gap-2">
              {data.devices.map((item) => (
                <CountTile key={item.device_type} label={item.device_type} value={Number(item.visits)} />
              ))}
            </div>
            <div className="mt-3 space-y-1.5">
              {data.browsers.map((row) => (
                <div key={row.browser || 'unknown'} className="flex items-center justify-between text-[11px] text-ink-muted">
                  <span>{row.browser || 'Unknown'}</span>
                  <span className="font-mono text-[10.5px] font-semibold text-navy-900">{Number(row.visits)}</span>
                </div>
              ))}
            </div>
          </section>

          <section className="rounded-2xl border border-brand-100 bg-white p-5">
            <h2 className="font-display text-sm font-semibold text-navy-900">Top locations</h2>
            <div className="mt-3 space-y-1.5">
              {data.countries.length === 0 && <p className="text-[11px] text-ink-faint">Location headers are supplied by the CDN when available.</p>}
              {data.countries.map((row) => (
                <div key={row.country || 'unknown'} className="flex items-center justify-between gap-3 text-[11.5px] text-ink-muted">
                  <span className="truncate">{row.country_name}</span>
                  <span className="font-mono text-[10.5px] font-semibold text-navy-900">{Number(row.visits)}</span>
                </div>
              ))}
            </div>
          </section>
        </div>
      </div>

      <section className="overflow-hidden rounded-2xl border border-brand-100 bg-white">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-brand-50 px-5 py-4">
          <div>
            <h2 className="font-display text-sm font-semibold text-navy-900">Visitor records</h2>
            <p className="mt-0.5 text-[11px] text-ink-muted">Click any visitor to see every detail collected for that visit.</p>
          </div>
          <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-ink-faint">{visitors.length} records</span>
        </div>
        <div className="overflow-x-auto">
          <table className="data-table min-w-[900px]">
            <thead>
              <tr>
                <th>Visitor</th>
                <th>Location</th>
                <th>Device</th>
                <th>Pages</th>
                <th>Source</th>
                <th>Last seen</th>
              </tr>
            </thead>
            <tbody>
              {visitors.map((visitor) => (
                <tr key={visitor.id} className="cursor-pointer" onClick={() => setSelected(visitor)}>
                  <td>
                    <div className="flex items-center gap-2.5">
                      <span className={cn('grid h-8 w-8 shrink-0 place-items-center rounded-xl', visitor.is_bot ? 'bg-slate-100 text-slate-500' : 'bg-brand-50 text-brand-600')}>
                        <DeviceIcon type={visitor.device_type} className="h-4 w-4" />
                      </span>
                      <div className="min-w-0">
                        <p className="truncate font-mono text-[10.5px] font-semibold text-navy-900">{visitor.ip_address || 'IP hidden'}</p>
                        <p className="truncate text-[10px] text-ink-faint">
                          {visitor.user_name ? `${visitor.user_name} · ${visitor.user_role || 'user'}` : `${visitor.visitor_uid.slice(0, 10)}…`}
                        </p>
                      </div>
                    </div>
                  </td>
                  <td>
                    <p className="text-[11.5px] text-ink-soft">{visitor.country_name || 'Unknown'}</p>
                    <p className="text-[10px] text-ink-faint">{[visitor.city, visitor.region].filter(Boolean).join(', ') || visitor.timezone || '—'}</p>
                  </td>
                  <td>
                    <p className="text-[11.5px] text-ink-soft">{visitor.browser || 'Unknown'} · {visitor.os || 'Unknown'}</p>
                    <p className="text-[10px] text-ink-faint">{visitor.device_type}{visitor.screen ? ` · ${visitor.screen}` : ''}</p>
                  </td>
                  <td>
                    <p className="text-[11.5px] font-semibold text-navy-900">{visitor.pages_viewed}</p>
                    <p className="max-w-[170px] truncate font-mono text-[10px] text-ink-faint">{visitor.current_page}</p>
                  </td>
                  <td className="max-w-[150px] truncate text-[11px] text-ink-muted">{visitor.referrer_host || 'Direct / none'}</td>
                  <td>
                    <p className="text-[11px] text-ink-soft">{timeAgo(visitor.last_seen)}</p>
                    <p className="text-[10px] text-ink-faint">{visitor.is_bot ? 'Automated' : 'Human'}</p>
                  </td>
                </tr>
              ))}
              {visitors.length === 0 && (
                <tr><td colSpan={6} className="py-8 text-center text-[12px] text-ink-faint">No visitors match this filter yet. Open the public website in another tab to see live tracking.</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </section>

      <Modal
        open={Boolean(selected)}
        onClose={() => setSelected(null)}
        title={selected ? `Visitor ${selected.visitor_uid.slice(0, 12)}…` : 'Visitor'}
        description={selected ? `First seen ${formatDate(selected.first_seen, true)} · last seen ${formatDate(selected.last_seen, true)}` : undefined}
        size="lg"
      >
        {selected && (
          <div className="space-y-5">
            <div className="grid gap-3 sm:grid-cols-2">
              <CountTile label="Location" value={selected.country_name || 'Unknown'} sub={[selected.city, selected.region, selected.country].filter(Boolean).join(', ') || 'No city/region shared'} />
              <CountTile label="IP address" value={selected.ip_address || 'Hidden'} sub={selected.user_name ? `${selected.user_name} (${selected.user_role || 'user'})` : 'Anonymous visitor'} />
              <CountTile label="Device" value={`${selected.browser || 'Unknown'} on ${selected.os || 'Unknown'}`} sub={`${selected.device_type}${selected.is_bot ? ' · bot' : ' · human'}${selected.screen ? ` · screen ${selected.screen}` : ''}`} />
              <CountTile label="Pages viewed" value={selected.pages_viewed} sub={`Landing page ${selected.landing_page || '/'}`} />
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <div className="rounded-2xl border border-brand-100 bg-brand-50/40 p-4 text-[11.5px] text-ink-soft">
                <p className="mb-2 flex items-center gap-1.5 font-mono text-[9px] font-bold uppercase tracking-[0.16em] text-brand-700"><Globe2 className="h-3.5 w-3.5" /> Referral</p>
                <p className="break-anywhere">{selected.referrer_host || 'Direct visit or no referrer'}</p>
                {selected.referrer && <p className="mt-1 break-anywhere font-mono text-[10px] text-ink-faint">{selected.referrer}</p>}
              </div>
              <div className="rounded-2xl border border-brand-100 bg-brand-50/40 p-4 text-[11.5px] text-ink-soft">
                <p className="mb-2 flex items-center gap-1.5 font-mono text-[9px] font-bold uppercase tracking-[0.16em] text-brand-700"><Languages className="h-3.5 w-3.5" /> Locale & timing</p>
                <p>Language: {selected.language || 'Unknown'}</p>
                <p className="mt-0.5">Timezone: {selected.timezone || 'Unknown'}</p>
                <p className="mt-0.5">Current page: <span className="font-mono">{selected.current_page || '/'}</span></p>
              </div>
            </div>

            <div className="rounded-2xl border border-brand-100 p-4">
              <p className="mb-2 flex items-center gap-1.5 font-mono text-[9px] font-bold uppercase tracking-[0.16em] text-brand-700"><Timer className="h-3.5 w-3.5" /> Page trail</p>
              {(selected.recent_pages ?? []).length === 0 ? (
                <p className="text-[11.5px] text-ink-faint">No page trail recorded.</p>
              ) : (
                <ol className="space-y-2">
                  {(selected.recent_pages ?? []).map((page, index) => (
                    <li key={`${page.path}-${page.at}-${index}`} className="flex items-start justify-between gap-3 rounded-xl bg-brand-50/50 px-3 py-2">
                      <div className="min-w-0">
                        <p className="truncate font-mono text-[11px] font-semibold text-navy-900">{page.path}</p>
                        {page.title && <p className="truncate text-[10px] text-ink-faint">{page.title}</p>}
                      </div>
                      <span className="shrink-0 text-[10px] text-ink-faint">{timeAgo(page.at)}</span>
                    </li>
                  ))}
                </ol>
              )}
            </div>

            <div className="rounded-2xl border border-brand-100 bg-navy-950 p-4 text-white">
              <p className="mb-2 flex items-center gap-1.5 font-mono text-[9px] font-bold uppercase tracking-[0.16em] text-brand-300"><Clock3 className="h-3.5 w-3.5" /> User agent</p>
              <p className="break-anywhere font-mono text-[10.5px] leading-relaxed text-white/70">{selected.user_agent || 'Not supplied by browser'}</p>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
