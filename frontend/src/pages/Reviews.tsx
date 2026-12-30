import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, MessageSquareQuote, PenLine } from 'lucide-react';
import { useApi } from '../lib/hooks';
import { usePageMeta } from '../lib/seo';
import { useSite } from '../lib/site';
import { useAuth } from '../lib/auth';
import { canonicalServiceSlug } from '../lib/serviceSlugs';
import { EmptyState, ErrorBlock, LoadingBlock, Pagination } from '../components/UI';
import { ReviewCard, ReviewForm, ReviewSummaryBars, Stars } from '../components/ReviewsSection';
import { Reveal } from '../components/Reveal';
import type { ReviewListData } from '../lib/types';
import { media, MEDIA_ALT } from '../lib/media';

const PAGE_SIZE = 9;

export function Reviews() {
  usePageMeta(
    'Customer Reviews & Testimonials | Reagansoft Innovation',
    'Read real experiences from organisations that build websites, management systems, mobile apps and automations with Reagansoft Innovation in Uganda. Share your own experience.',
    media('team'),
  );
  const { services } = useSite();
  const { user } = useAuth();
  const [service, setService] = useState('');
  const [page, setPage] = useState(1);
  const { data, meta, loading, error, reload } = useApi<ReviewListData>('public/reviews', {
    page,
    limit: PAGE_SIZE,
    service: service || undefined,
  });

  useEffect(() => {
    setPage(1);
  }, [service]);

  const reviews = data?.reviews ?? [];
  const summary = data?.summary;
  const totalPages = Number(meta?.total_pages ?? 1);
  const total = Number(meta?.total ?? reviews.length);

  const serviceOptions = services.slice(0, 16);

  return (
    <>
      <section className="relative overflow-hidden border-b border-brand-100 bg-navy-950 pb-14 pt-12 text-white sm:pb-16 sm:pt-16">
        <img
          src={media('team')}
          alt={MEDIA_ALT.team ?? 'The Reagansoft team'}
          className="pointer-events-none absolute inset-0 h-full w-full object-cover opacity-20"
          loading="eager"
        />
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-r from-navy-950 via-navy-950/90 to-navy-950/60" />
        <div className="container-x relative">
          <div className="grid gap-10 lg:grid-cols-[1.2fr_0.8fr] lg:items-center">
            <div>
              <span className="eyebrow text-brand-300">Customer voices</span>
              <h1 className="h1 mt-3 max-w-2xl text-white">What our customers say about working with us.</h1>
              <p className="lead mt-4 max-w-xl text-white/70">
                Honest feedback from the schools, businesses and organisations we have built for. Every review below was written by a customer and checked by our team before publishing.
              </p>
              <div className="mt-6 flex flex-wrap items-center gap-3">
                <a href="#write" className="btn bg-white text-navy-900 hover:bg-brand-50">
                  <PenLine className="h-4 w-4" /> Write a review
                </a>
                <Link to="/contact" className="btn border border-white/25 bg-white/5 text-white hover:bg-white/10">
                  Start a project <ArrowRight className="h-4 w-4" />
                </Link>
              </div>
              {summary && summary.count > 0 && (
                <div className="mt-6 flex items-center gap-3 text-white/80">
                  <Stars rating={summary.average} size="md" />
                  <span className="text-[13px] font-semibold">{summary.average.toFixed(1)} average · {summary.count} review{summary.count === 1 ? '' : 's'}</span>
                </div>
              )}
            </div>
            {summary && <div className="lg:justify-self-end lg:w-full lg:max-w-sm"><ReviewSummaryBars summary={summary} /></div>}
          </div>
        </div>
      </section>

      <section className="bg-white py-14 sm:py-16">
        <div className="container-x">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <span className="eyebrow text-brand-600">Published reviews</span>
              <h2 className="h2 mt-3 text-navy-900">{service ? 'Reviews for this service' : 'Latest from our customers'}</h2>
            </div>
            <p className="text-[12px] text-ink-muted">{total} published review{total === 1 ? '' : 's'}{service ? ' for this service' : ''}</p>
          </div>

          <div className="mt-6 flex flex-wrap gap-2" role="group" aria-label="Filter reviews by service">
            <button
              type="button"
              onClick={() => setService('')}
              className={`rounded-full border px-3.5 py-1.5 text-[12px] font-semibold transition ${service === '' ? 'border-brand-600 bg-brand-600 text-white' : 'border-brand-100 bg-white text-ink-muted hover:border-brand-300 hover:text-brand-700'}`}
            >
              All services
            </button>
            {serviceOptions.map((item) => {
              const slug = canonicalServiceSlug(item.slug);
              const active = service === item.slug || service === slug;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setService(active ? '' : item.slug)}
                  className={`rounded-full border px-3.5 py-1.5 text-[12px] font-semibold transition ${active ? 'border-brand-600 bg-brand-600 text-white' : 'border-brand-100 bg-white text-ink-muted hover:border-brand-300 hover:text-brand-700'}`}
                >
                  {item.name}
                </button>
              );
            })}
          </div>

          <div className="mt-8">
            {loading ? (
              <LoadingBlock label="Loading reviews…" />
            ) : error ? (
              <ErrorBlock message={error} onRetry={reload} />
            ) : reviews.length === 0 ? (
              <EmptyState
                icon={<MessageSquareQuote className="h-6 w-6" />}
                title={service ? 'No reviews for this service yet' : 'No published reviews yet'}
                message="We only publish reviews written by real customers, so this page stays empty until genuine feedback arrives."
                action={<a href="#write" className="btn-primary btn-sm">Be the first to write one <ArrowRight className="h-3.5 w-3.5" /></a>}
              />
            ) : (
              <>
                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                  {reviews.map((review, index) => (
                    <Reveal key={review.id} delay={Math.min(index, 5) * 50}>
                      <ReviewCard review={review} />
                    </Reveal>
                  ))}
                </div>
                {totalPages > 1 && (
                  <div className="mt-8 flex justify-center">
                    <Pagination page={page} totalPages={totalPages} onPage={setPage} />
                  </div>
                )}
              </>
            )}
          </div>
        </div>
      </section>

      <section id="write" className="scroll-mt-28 border-t border-brand-100 bg-brand-50/50 py-14 sm:py-16">
        <div className="container-x grid gap-8 lg:grid-cols-[0.9fr_1.1fr]">
          <div>
            <span className="eyebrow text-brand-600">Your turn</span>
            <h2 className="h2 mt-3 text-navy-900">Worked with us? Tell the story.</h2>
            <p className="mt-3 max-w-md text-[14px] leading-relaxed text-ink-muted">
              Your honest review helps other schools, businesses and organisations choose the right partner. Reviews are moderated before publishing, and we never edit what you wrote.
            </p>
            <ul className="mt-5 space-y-2 text-[13px] text-ink-soft">
              {[
                'Choose a star rating and the service you used.',
                'Signed-in clients can also track review status in the client portal.',
                'We may reply publicly to thank you or follow up.',
              ].map((item) => (
                <li key={item} className="flex gap-2">
                  <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-brand-500" /> {item}
                </li>
              ))}
            </ul>
            {user?.role === 'client' ? (
              <Link to="/portal/reviews" className="btn-ghost btn-sm mt-6">Track my reviews in the portal <ArrowRight className="h-3.5 w-3.5" /></Link>
            ) : !user ? (
              <p className="mt-5 text-[12px] text-ink-muted">
                Already a client? <Link to="/login" className="font-semibold text-brand-700 hover:underline">Sign in</Link> so your review is linked to your account.
              </p>
            ) : null}
          </div>
          <ReviewForm />
        </div>
      </section>
    </>
  );
}
