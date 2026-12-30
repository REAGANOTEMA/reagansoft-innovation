import { MessageSquareQuote, Star } from 'lucide-react';
import { useApi } from '../../lib/hooks';
import { usePageMeta } from '../../lib/seo';
import { Badge, EmptyState, ErrorBlock, LoadingBlock, PageHeader } from '../../components/UI';
import { ReviewForm, Stars } from '../../components/ReviewsSection';
import { formatDate } from '../../lib/format';
import type { Review } from '../../lib/types';

export function PortalReviews() {
  usePageMeta('My reviews, Reagansoft portal');
  const { data, loading, error, reload } = useApi<Review[]>('client/reviews');

  const reviews = data ?? [];
  const approved = reviews.filter((review) => review.status === 'approved').length;
  const pending = reviews.filter((review) => review.status === 'pending').length;

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Customer voice"
        title="My reviews"
        description="Share your experience with other organisations and follow the status of reviews you have submitted."
      />

      <div className="grid gap-6 lg:grid-cols-[1fr_1fr]">
        <div className="space-y-4">
          {loading ? (
            <LoadingBlock label="Loading your reviews…" />
          ) : error ? (
            <ErrorBlock message={error} onRetry={reload} />
          ) : reviews.length === 0 ? (
            <EmptyState
              icon={<MessageSquareQuote className="h-6 w-6" />}
              title="You have not written a review yet"
              message="Use the form to tell others about your experience working with our team. Your review appears on the website once approved."
            />
          ) : (
            <>
              <div className="flex flex-wrap gap-2 text-[11px]">
                <span className="rounded-full bg-brand-50 px-3 py-1 font-semibold text-brand-700">{reviews.length} submitted</span>
                <span className="rounded-full bg-emerald-50 px-3 py-1 font-semibold text-emerald-700">{approved} published</span>
                <span className="rounded-full bg-amber-50 px-3 py-1 font-semibold text-amber-700">{pending} awaiting moderation</span>
              </div>
              <div className="space-y-3">
                {reviews.map((review) => (
                  <article key={review.id} className="rounded-2xl border border-brand-100 bg-white p-5 shadow-soft">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <Stars rating={review.rating} />
                      <Badge tone={review.status === 'approved' ? 'green' : review.status === 'rejected' ? 'red' : 'amber'}>{review.status}</Badge>
                    </div>
                    {review.title && <h3 className="mt-2.5 font-display text-[14px] font-semibold text-navy-900">{review.title}</h3>}
                    <p className="mt-1.5 whitespace-pre-line text-[12.5px] leading-relaxed text-ink-soft">{review.body}</p>
                    <p className="mt-3 text-[10.5px] text-ink-faint">
                      {review.service ? `${review.service} · ` : ''}Submitted {formatDate(review.created_at, true)}
                    </p>
                    {review.admin_reply && (
                      <div className="mt-3 rounded-xl bg-brand-50/70 px-3.5 py-2.5 text-[12px] leading-relaxed text-brand-900">
                        <span className="font-semibold">Reagansoft team:</span> {review.admin_reply}
                      </div>
                    )}
                  </article>
                ))}
              </div>
            </>
          )}
        </div>

        <div>
          <ReviewForm onSubmitted={reload} compact />
          <p className="mt-3 flex items-start gap-1.5 text-[11px] leading-relaxed text-ink-faint">
            <Star className="mt-0.5 h-3 w-3 shrink-0" /> Your review is linked to your client account automatically.
          </p>
        </div>
      </div>
    </div>
  );
}
