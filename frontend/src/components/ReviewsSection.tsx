import { useEffect, useMemo, useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, BadgeCheck, MessageSquareQuote, Send, Star } from 'lucide-react';
import { api, ApiError } from '../lib/api';
import { useApi } from '../lib/hooks';
import { useAuth } from '../lib/auth';
import { useSite } from '../lib/site';
import { formatDate } from '../lib/format';
import { cn } from '../lib/cn';
import { Reveal } from './Reveal';
import { SectionHeading } from './UI';
import type { Review, ReviewListData, ReviewSummary } from '../lib/types';

export function Stars({ rating, className, size = 'sm' }: { rating: number; className?: string; size?: 'sm' | 'md' | 'lg' }) {
  const px = size === 'lg' ? 'h-6 w-6' : size === 'md' ? 'h-5 w-5' : 'h-3.5 w-3.5';
  return (
    <span className={cn('inline-flex items-center gap-0.5', className)} aria-label={`${rating} out of 5 stars`}>
      {[1, 2, 3, 4, 5].map((value) => (
        <Star
          key={value}
          className={cn(px, value <= Math.round(rating) ? 'fill-amber-400 text-amber-400' : 'fill-transparent text-ink-faint/50')}
          aria-hidden="true"
        />
      ))}
    </span>
  );
}

export function ReviewCard({ review, className }: { review: Review; className?: string }) {
  return (
    <article className={cn('flex h-full flex-col rounded-2xl border border-brand-100 bg-white p-5 shadow-soft', className)}>
      <div className="flex items-start justify-between gap-3">
        <Stars rating={review.rating} />
        {review.service && (
          <span className="shrink-0 rounded-full bg-brand-50 px-2.5 py-0.5 text-[10px] font-semibold text-brand-700">{review.service}</span>
        )}
      </div>
      {review.title && <h3 className="mt-3 font-display text-[15px] font-semibold leading-snug text-navy-900">{review.title}</h3>}
      <p className="mt-2 flex-1 whitespace-pre-line text-[13px] leading-relaxed text-ink-soft">{review.body}</p>
      <footer className="mt-4 flex items-center gap-3 border-t border-brand-100/80 pt-3">
        <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-navy-900 font-display text-[12px] font-semibold text-white">
          {review.client_name.trim().charAt(0).toUpperCase() || 'C'}
        </span>
        <div className="min-w-0">
          <p className="flex items-center gap-1 truncate text-[12.5px] font-semibold text-navy-900">
            {review.client_name}
            <BadgeCheck className="h-3.5 w-3.5 shrink-0 text-brand-500" aria-label="Verified customer" />
          </p>
          <p className="truncate text-[11px] text-ink-muted">
            {[review.client_role, review.client_company, review.location].filter(Boolean).join(' · ') || 'Customer'}
            {' · '}
            {formatDate(review.created_at)}
          </p>
        </div>
      </footer>
      {review.admin_reply && (
        <div className="mt-3 rounded-xl bg-brand-50/70 px-3.5 py-2.5 text-[12px] leading-relaxed text-brand-900">
          <span className="font-semibold">Reagansoft team:</span> {review.admin_reply}
        </div>
      )}
    </article>
  );
}

export function ReviewSummaryBars({ summary }: { summary: ReviewSummary }) {
  const total = Math.max(summary.count, 1);
  return (
    <div className="rounded-2xl border border-brand-100 bg-white p-5 shadow-soft">
      <div className="flex items-end gap-3">
        <p className="font-display text-4xl font-semibold leading-none text-navy-900">{summary.count > 0 ? summary.average.toFixed(1) : '—'}</p>
        <div className="pb-0.5">
          <Stars rating={summary.average} size="md" />
          <p className="mt-1 text-[11px] text-ink-muted">{summary.count} published review{summary.count === 1 ? '' : 's'}</p>
        </div>
      </div>
      <div className="mt-4 space-y-1.5">
        {[5, 4, 3, 2, 1].map((star) => {
          const count = Number(summary.distribution?.[String(star)] ?? 0);
          return (
            <div key={star} className="flex items-center gap-2 text-[11px] text-ink-muted">
              <span className="w-8 shrink-0 tabular-nums">{star} star</span>
              <span className="h-1.5 flex-1 overflow-hidden rounded-full bg-brand-50">
                <span className="block h-full rounded-full bg-amber-400" style={{ width: `${Math.round((count / total) * 100)}%` }} />
              </span>
              <span className="w-7 shrink-0 text-right tabular-nums">{count}</span>
            </div>
          );
        })}
      </div>
    </div>
  );
}

interface ReviewFormProps {
  defaultServiceSlug?: string;
  onSubmitted?: () => void;
  compact?: boolean;
}

export function ReviewForm({ defaultServiceSlug = '', onSubmitted, compact = false }: ReviewFormProps) {
  const { user } = useAuth();
  const { services } = useSite();
  const [rating, setRating] = useState(5);
  const [hover, setHover] = useState(0);
  const [form, setForm] = useState({
    client_name: user?.full_name ?? '',
    client_role: '',
    client_company: '',
    location: '',
    title: '',
    body: '',
    service_slug: defaultServiceSlug,
    company_website: '',
  });
  const [submitting, setSubmitting] = useState(false);
  const [done, setDone] = useState('');
  const [error, setError] = useState('');
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    if (user?.full_name && !form.client_name) {
      setForm((current) => ({ ...current, client_name: user.full_name }));
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user?.id]);

  useEffect(() => {
    setForm((current) => ({ ...current, service_slug: defaultServiceSlug }));
  }, [defaultServiceSlug]);

  const set = (key: keyof typeof form, value: string) => {
    setForm((current) => ({ ...current, [key]: value }));
    if (fieldErrors[key]) setFieldErrors((current) => ({ ...current, [key]: '' }));
  };

  async function submit(event: FormEvent) {
    event.preventDefault();
    setError('');
    setFieldErrors({});
    if (form.body.trim().length < 20) {
      setFieldErrors({ body: 'Please write at least 20 characters about your experience.' });
      return;
    }
    setSubmitting(true);
    try {
      const res = await api<{ message: string }>('public/reviews', {
        method: 'POST',
        body: { ...form, rating },
      });
      setDone(res.data?.message || 'Thank you! Your review has been sent for moderation.');
      setForm({
        client_name: user?.full_name ?? '',
        client_role: '',
        client_company: '',
        location: '',
        title: '',
        body: '',
        service_slug: defaultServiceSlug,
        company_website: '',
      });
      setRating(5);
      onSubmitted?.();
    } catch (err) {
      if (err instanceof ApiError) {
        setError(err.message);
        const flat: Record<string, string> = {};
        Object.entries(err.errors ?? {}).forEach(([key, value]) => {
          flat[key] = Array.isArray(value) ? value[0] : String(value);
        });
        setFieldErrors(flat);
      } else {
        setError('We could not send your review right now. Please try again in a moment.');
      }
    } finally {
      setSubmitting(false);
    }
  }

  if (done) {
    return (
      <div className="rounded-2xl border border-emerald-200 bg-emerald-50 p-6 text-center">
        <MessageSquareQuote className="mx-auto h-8 w-8 text-emerald-600" />
        <p className="mt-3 font-display text-base font-semibold text-emerald-900">Thank you for sharing your experience!</p>
        <p className="mt-1 text-[12.5px] leading-relaxed text-emerald-800">{done}</p>
        <button type="button" className="btn-ghost btn-sm mt-4" onClick={() => setDone('')}>Write another review</button>
      </div>
    );
  }

  const inputClass = 'w-full rounded-xl border border-brand-100 bg-white px-3.5 py-2.5 text-[13px] text-navy-900 placeholder:text-ink-faint focus:border-brand-400 focus:outline-none focus:ring-2 focus:ring-brand-500/20';
  const labelClass = 'mb-1.5 block text-[11px] font-semibold uppercase tracking-[0.12em] text-ink-muted';

  return (
    <form onSubmit={submit} className={cn('rounded-2xl border border-brand-100 bg-white p-5 shadow-soft sm:p-6', compact && 'p-4 sm:p-5')} noValidate>
      <h3 className="font-display text-base font-semibold text-navy-900">Share your experience</h3>
      <p className="mt-1 text-[12px] leading-relaxed text-ink-muted">
        Worked with us before? Tell other customers what the process and results were like. Every review is checked by our team before it is published.
      </p>

      <div className="mt-4">
        <span className={labelClass}>Your rating</span>
        <div className="flex items-center gap-1" role="radiogroup" aria-label="Rating">
          {[1, 2, 3, 4, 5].map((value) => (
            <button
              key={value}
              type="button"
              role="radio"
              aria-checked={rating === value}
              aria-label={`${value} star${value === 1 ? '' : 's'}`}
              onMouseEnter={() => setHover(value)}
              onMouseLeave={() => setHover(0)}
              onClick={() => setRating(value)}
              className="grid h-10 w-10 place-items-center rounded-xl transition hover:bg-amber-50"
            >
              <Star className={cn('h-6 w-6 transition', value <= (hover || rating) ? 'fill-amber-400 text-amber-400' : 'fill-transparent text-ink-faint/50')} />
            </button>
          ))}
          <span className="ml-2 text-[12px] font-semibold text-ink-muted">{rating}/5</span>
        </div>
      </div>

      <div className="mt-4 grid gap-3 sm:grid-cols-2">
        <div>
          <label htmlFor="rv-name" className={labelClass}>Your name</label>
          <input id="rv-name" className={inputClass} value={form.client_name} onChange={(e) => set('client_name', e.target.value)} placeholder="e.g. Sarah Namukasa" maxLength={120} required />
          {fieldErrors.client_name && <p className="mt-1 text-[11px] text-red-600">{fieldErrors.client_name}</p>}
        </div>
        <div>
          <label htmlFor="rv-service" className={labelClass}>Service used</label>
          <select id="rv-service" className={inputClass} value={form.service_slug} onChange={(e) => set('service_slug', e.target.value)}>
            <option value="">General experience</option>
            {services.map((service) => (
              <option key={service.id} value={service.slug}>{service.name}</option>
            ))}
          </select>
        </div>
        <div>
          <label htmlFor="rv-role" className={labelClass}>Role or title <span className="font-normal normal-case tracking-normal text-ink-faint">(optional)</span></label>
          <input id="rv-role" className={inputClass} value={form.client_role} onChange={(e) => set('client_role', e.target.value)} placeholder="e.g. School Director" maxLength={150} />
        </div>
        <div>
          <label htmlFor="rv-company" className={labelClass}>Company / organisation <span className="font-normal normal-case tracking-normal text-ink-faint">(optional)</span></label>
          <input id="rv-company" className={inputClass} value={form.client_company} onChange={(e) => set('client_company', e.target.value)} placeholder="e.g. Bright Future School" maxLength={150} />
        </div>
        <div className="sm:col-span-2">
          <label htmlFor="rv-title" className={labelClass}>Headline <span className="font-normal normal-case tracking-normal text-ink-faint">(optional)</span></label>
          <input id="rv-title" className={inputClass} value={form.title} onChange={(e) => set('title', e.target.value)} placeholder="e.g. A school system our teachers actually enjoy using" maxLength={160} />
        </div>
        <div className="sm:col-span-2">
          <label htmlFor="rv-body" className={labelClass}>Your experience</label>
          <textarea id="rv-body" rows={compact ? 4 : 5} className={inputClass} value={form.body} onChange={(e) => set('body', e.target.value)} placeholder="What did we build for you, how did the process feel, and what changed for your team?" maxLength={3000} required />
          <div className="mt-1 flex items-center justify-between text-[11px]">
            <span className="text-red-600">{fieldErrors.body ?? ''}</span>
            <span className="text-ink-faint">{form.body.length}/3000</span>
          </div>
        </div>
      </div>

      {/* Honeypot field for bots; hidden from people and assistive tech. */}
      <div className="hidden" aria-hidden="true">
        <label htmlFor="rv-website">Company website</label>
        <input id="rv-website" tabIndex={-1} autoComplete="off" value={form.company_website} onChange={(e) => set('company_website', e.target.value)} />
      </div>

      {error && <p className="mt-3 rounded-xl bg-red-50 px-3.5 py-2.5 text-[12px] text-red-700 ring-1 ring-red-100">{error}</p>}

      <button type="submit" className="btn-primary mt-4 w-full sm:w-auto" disabled={submitting}>
        {submitting ? 'Sending…' : 'Submit review'} <Send className="h-3.5 w-3.5" />
      </button>
    </form>
  );
}

export function HomeReviews() {
  const { data } = useApi<ReviewListData>('public/reviews', { limit: 3 });
  const reviews = data?.reviews ?? [];
  const summary = data?.summary;
  const hasReviews = reviews.length > 0;

  const heading = useMemo(
    () => (
      <SectionHeading
        eyebrow="Customer voices"
        title="Trusted by the teams we build for."
        lead="Real experiences shared by customers. Read what they say, or add yours if we have worked together."
      />
    ),
    [],
  );

  return (
    <section className="border-t border-brand-100 bg-brand-50/40 py-16 sm:py-20">
      <div className="container-x">
        <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          {heading}
          <div className="flex flex-wrap items-center gap-3">
            <Link to="/reviews" className="btn-primary btn-sm">Read all reviews <ArrowRight className="h-3.5 w-3.5" /></Link>
            <Link to="/reviews#write" className="btn-ghost btn-sm">Write a review</Link>
          </div>
        </div>

        {hasReviews ? (
          <div className="mt-10 grid gap-6 lg:grid-cols-[280px_1fr]">
            <Reveal>
              {summary && <ReviewSummaryBars summary={summary} />}
            </Reveal>
            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
              {reviews.map((review, index) => (
                <Reveal key={review.id} delay={index * 60}>
                  <ReviewCard review={review} />
                </Reveal>
              ))}
            </div>
          </div>
        ) : (
          <Reveal>
            <div className="mt-10 flex flex-col items-center gap-4 rounded-3xl border border-dashed border-brand-200 bg-white px-6 py-10 text-center">
              <span className="grid h-12 w-12 place-items-center rounded-2xl bg-brand-50 text-brand-600">
                <MessageSquareQuote className="h-6 w-6" />
              </span>
              <div>
                <p className="font-display text-lg font-semibold text-navy-900">Be the first to share your experience</p>
                <p className="mx-auto mt-1 max-w-md text-[13px] leading-relaxed text-ink-muted">
                  We only publish reviews written by real customers, so this space stays honest and empty until they come in.
                </p>
              </div>
              <Link to="/reviews#write" className="btn-primary btn-sm">Write a review <ArrowRight className="h-3.5 w-3.5" /></Link>
            </div>
          </Reveal>
        )}
      </div>
    </section>
  );
}
