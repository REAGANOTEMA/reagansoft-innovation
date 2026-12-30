import { useEffect, useState } from 'react';
import { Check, MessageSquareQuote, Reply, Star, Trash2, X } from 'lucide-react';
import { api, ApiError } from '../../lib/api';
import { useApi } from '../../lib/hooks';
import { usePageMeta } from '../../lib/seo';
import { useAuth } from '../../lib/auth';
import { useToast } from '../../components/Toast';
import { Badge, EmptyState, ErrorBlock, LoadingBlock, Modal, PageHeader, Pagination } from '../../components/UI';
import { Stars } from '../../components/ReviewsSection';
import { formatDate, timeAgo } from '../../lib/format';
import { cn } from '../../lib/cn';
import type { Review } from '../../lib/types';

interface AdminReviewData {
  reviews: Review[];
  counts: { pending: number; approved: number; rejected: number };
}

const filters = [
  { key: '', label: 'All' },
  { key: 'pending', label: 'Pending' },
  { key: 'approved', label: 'Approved' },
  { key: 'rejected', label: 'Rejected' },
] as const;

export function ConsoleReviews() {
  usePageMeta('Reviews, Reagansoft console');
  const { push } = useToast();
  const { user } = useAuth();
  const [filter, setFilter] = useState('');
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [replyTo, setReplyTo] = useState<Review | null>(null);
  const [replyText, setReplyText] = useState('');
  const [saving, setSaving] = useState(false);

  const { data, meta, loading, error, reload } = useApi<AdminReviewData>('admin/reviews', {
    page,
    status: filter || undefined,
    search: search.trim() || undefined,
  });

  useEffect(() => {
    setPage(1);
  }, [filter, search]);

  const reviews = data?.reviews ?? [];
  const counts = data?.counts ?? { pending: 0, approved: 0, rejected: 0 };
  const totalAll = counts.pending + counts.approved + counts.rejected;
  const totalPages = Number(meta?.total_pages ?? 1);

  const countFor = (key: string) => (key === '' ? totalAll : counts[key as keyof typeof counts] ?? 0);

  async function update(review: Review, body: Record<string, unknown>, message: string) {
    try {
      await api(`admin/reviews/${review.id}`, { method: 'PATCH', body });
      push('success', message);
      reload();
    } catch (err) {
      push('error', err instanceof ApiError ? err.message : 'Could not update the review.');
    }
  }

  async function remove(review: Review) {
    if (!window.confirm(`Delete the review from ${review.client_name}? This cannot be undone.`)) return;
    try {
      await api(`admin/reviews/${review.id}`, { method: 'DELETE' });
      push('success', 'Review deleted.');
      reload();
    } catch (err) {
      push('error', err instanceof ApiError ? err.message : 'Could not delete the review.');
    }
  }

  async function saveReply() {
    if (!replyTo) return;
    setSaving(true);
    try {
      await api(`admin/reviews/${replyTo.id}`, { method: 'PATCH', body: { admin_reply: replyText.trim() } });
      push('success', replyText.trim() ? 'Reply saved.' : 'Reply removed.');
      setReplyTo(null);
      setReplyText('');
      reload();
    } catch (err) {
      push('error', err instanceof ApiError ? err.message : 'Could not save the reply.');
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Customer voices"
        title="Reviews"
        description="Moderate customer reviews submitted from the website and client portal. Only approved reviews appear publicly."
      />

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap gap-1 rounded-xl border border-brand-100 bg-white p-1.5">
          {filters.map((item) => (
            <button
              key={item.key || 'all'}
              type="button"
              onClick={() => setFilter(item.key)}
              className={cn(
                'inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-[12px] font-semibold transition',
                filter === item.key ? 'bg-brand-600 text-white' : 'text-ink-muted hover:bg-brand-50 hover:text-brand-700',
              )}
            >
              {item.label}
              <span className={cn('rounded-full px-1.5 py-0.5 text-[10px] tabular-nums', filter === item.key ? 'bg-white/20 text-white' : 'bg-brand-50 text-brand-700')}>
                {countFor(item.key)}
              </span>
            </button>
          ))}
        </div>
        <input
          type="search"
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          placeholder="Search name, headline or text…"
          aria-label="Search reviews"
          className="w-full rounded-xl border border-brand-100 bg-white px-3.5 py-2.5 text-[12.5px] text-navy-900 placeholder:text-ink-faint focus:border-brand-400 focus:outline-none focus:ring-2 focus:ring-brand-500/20 sm:max-w-xs"
        />
      </div>

      {loading ? (
        <LoadingBlock label="Loading reviews…" />
      ) : error ? (
        <ErrorBlock message={error} onRetry={reload} />
      ) : reviews.length === 0 ? (
        <EmptyState
          icon={<MessageSquareQuote className="h-6 w-6" />}
          title={search || filter ? 'No matching reviews' : 'No reviews yet'}
          message="Customer reviews submitted from the website will appear here for moderation."
        />
      ) : (
        <>
          <div className="space-y-2.5">
            {reviews.map((review) => (
              <div
                key={review.id}
                className={cn(
                  'rounded-2xl border p-4 sm:p-5',
                  review.status === 'pending' ? 'border-amber-200 bg-amber-50/40' : 'border-brand-100 bg-white',
                )}
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <p className="text-[12.5px] font-semibold text-navy-900">{review.client_name}</p>
                      <Stars rating={review.rating} />
                      <Badge tone={review.status === 'approved' ? 'green' : review.status === 'rejected' ? 'red' : 'amber'}>{review.status}</Badge>
                      {review.featured ? <Badge tone="blue">Featured</Badge> : null}
                    </div>
                    <p className="mt-0.5 text-[10.5px] text-ink-faint">
                      {[review.client_role, review.client_company, review.location].filter(Boolean).join(' · ') || 'Customer'}
                      {review.service ? ` · ${review.service}` : ''} · {formatDate(review.created_at, true)} · {timeAgo(review.created_at)}
                    </p>
                  </div>
                  <div className="flex flex-wrap items-center gap-1.5">
                    {review.status !== 'approved' && (
                      <button type="button" onClick={() => update(review, { status: 'approved' }, 'Review approved and published.')} className="btn-primary btn-sm">
                        <Check className="h-3.5 w-3.5" /> Approve
                      </button>
                    )}
                    {review.status !== 'rejected' && (
                      <button type="button" onClick={() => update(review, { status: 'rejected' }, 'Review rejected.')} className="btn-ghost btn-sm">
                        <X className="h-3.5 w-3.5" /> Reject
                      </button>
                    )}
                    {review.status === 'approved' && (
                      <button
                        type="button"
                        onClick={() => update(review, { featured: !review.featured }, review.featured ? 'Removed from featured.' : 'Marked as featured.')}
                        className={cn('btn-ghost btn-sm', Boolean(review.featured) && 'text-amber-700')}
                        aria-pressed={Boolean(review.featured)}
                      >
                        <Star className={cn('h-3.5 w-3.5', Boolean(review.featured) && 'fill-amber-400 text-amber-500')} /> {review.featured ? 'Unfeature' : 'Feature'}
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => { setReplyTo(review); setReplyText(review.admin_reply ?? ''); }}
                      className="btn-ghost btn-sm"
                    >
                      <Reply className="h-3.5 w-3.5" /> Reply
                    </button>
                    {user?.role === 'admin' && (
                      <button type="button" onClick={() => remove(review)} className="rounded-lg p-2 text-ink-faint transition hover:bg-rose-50 hover:text-rose-600" aria-label="Delete review">
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    )}
                  </div>
                </div>
                {review.title && <p className="mt-2.5 text-[12.5px] font-semibold text-navy-900">{review.title}</p>}
                <p className="mt-1 whitespace-pre-line text-[12.5px] leading-relaxed text-ink-soft">{review.body}</p>
                {review.admin_reply && (
                  <div className="mt-3 rounded-xl bg-brand-50/70 px-3.5 py-2.5 text-[12px] leading-relaxed text-brand-900">
                    <span className="font-semibold">Public reply:</span> {review.admin_reply}
                  </div>
                )}
                {review.user_email && <p className="mt-2 text-[10.5px] text-ink-faint">Linked account: {review.user_email}</p>}
              </div>
            ))}
          </div>
          {totalPages > 1 && <Pagination page={page} totalPages={totalPages} onPage={setPage} />}
        </>
      )}

      <Modal
        open={Boolean(replyTo)}
        onClose={() => setReplyTo(null)}
        title={`Reply to ${replyTo?.client_name ?? 'customer'}`}
        description="Your reply is shown publicly under the review once it is approved. Leave it empty to remove the reply."
        size="md"
        footer={
          <>
            <button type="button" className="btn-ghost btn-sm" onClick={() => setReplyTo(null)}>Cancel</button>
            <button type="button" className="btn-primary btn-sm" onClick={saveReply} disabled={saving}>{saving ? 'Saving…' : 'Save reply'}</button>
          </>
        }
      >
        <label className="label" htmlFor="review-reply">Public reply</label>
        <textarea
          id="review-reply"
          rows={5}
          maxLength={2000}
          value={replyText}
          onChange={(event) => setReplyText(event.target.value)}
          className="w-full rounded-xl border border-brand-100 bg-white px-3.5 py-2.5 text-[13px] text-navy-900 focus:border-brand-400 focus:outline-none focus:ring-2 focus:ring-brand-500/20"
          placeholder="Thank you for the kind words…"
        />
      </Modal>
    </div>
  );
}
