import { Link } from 'react-router-dom';
import { ArrowRight, Bell, PlusCircle, ReceiptText, Sparkles } from 'lucide-react';
import { useApi } from '../../lib/hooks';
import { useAuth } from '../../lib/auth';
import { usePageMeta } from '../../lib/seo';
import { timeAgo } from '../../lib/format';
import { ErrorBlock, LoadingBlock, PageHeader } from '../../components/UI';
import type { Invoice, Notification, Project } from '../../lib/types';
import { PortalAnalytics } from '../../components/analytics/PortalAnalytics';

interface Overview {
  stats: {
    active_projects: number;
    pending_requests: number;
    completed_projects: number;
    outstanding_invoices: number;
    outstanding_value: number;
    unread_notifications: number;
  };
  projects: Project[];
  invoices: Invoice[];
  notifications: Notification[];
}

export function PortalOverview() {
  usePageMeta('Client portal, Reagansoft Innovation');
  const { user } = useAuth();
  const { data, loading, error, reload } = useApi<Overview>('client/overview');

  if (loading) return <LoadingBlock label="Loading your workspace…" />;
  if (error || !data) return <ErrorBlock message={error || 'Could not load your overview.'} onRetry={reload} />;

  const { notifications } = data;
  const firstName = (user?.full_name ?? '').split(' ')[0];

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Client portal"
        title={`Welcome back${firstName ? `, ${firstName}` : ''}.`}
        description="Everything about your projects, invoices and updates with Reagansoft, in one place."
        actions={
          <>
            <Link to="/portal/request" className="btn-primary btn-sm"><PlusCircle className="h-3.5 w-3.5" /> New request</Link>
            <Link to="/portal/invoices" className="btn-ghost btn-sm"><ReceiptText className="h-3.5 w-3.5" /> Invoices</Link>
          </>
        }
      />

      <PortalAnalytics />

      <div className="grid gap-5 lg:grid-cols-[1.2fr_0.8fr]">
        <div className="rounded-2xl border border-brand-100 bg-white p-5">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-base font-semibold text-navy-900">Recent updates</h2>
            <Link to="/portal/notifications" className="text-[10.5px] font-semibold text-brand-700">All</Link>
          </div>
          {notifications.length === 0 ? (
            <div className="py-8 text-center">
              <Bell className="mx-auto h-5 w-5 text-ink-faint" />
              <p className="mt-2 text-[11.5px] text-ink-muted">No notifications yet.</p>
            </div>
          ) : (
            <ul className="mt-3 grid gap-2.5 sm:grid-cols-2">
              {notifications.map((item) => (
                <li key={item.id} className="flex gap-2.5 rounded-xl border border-brand-100 px-3 py-2.5">
                  <span className={`mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full `} />
                  <div className="min-w-0">
                    <p className={`text-[12px] leading-snug `}>{item.title}</p>
                    {item.message && <p className="mt-0.5 line-clamp-2 text-[10.5px] leading-relaxed text-ink-muted">{item.message}</p>}
                    <p className="mt-0.5 text-[9.5px] text-ink-faint">{timeAgo(item.created_at)}</p>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className="relative overflow-hidden rounded-2xl bg-navy-950 p-5 text-white">
          <div className="pointer-events-none absolute inset-0 bg-grid-dark opacity-30" />
          <div className="relative">
            <Sparkles className="h-5 w-5 text-brand-300" />
            <p className="mt-2 font-display text-sm font-semibold">Need a change or a new idea?</p>
            <p className="mt-1 text-[11px] leading-relaxed text-white/55">Send a request and we will scope it, quote it and schedule it.</p>
            <Link to="/portal/request" className="btn bg-white text-navy-900 btn-sm mt-3 w-full">New request <ArrowRight className="h-3.5 w-3.5" /></Link>
          </div>
        </div>
      </div>    </div>
  );
}
