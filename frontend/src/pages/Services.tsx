import { useCallback, useEffect, useMemo, useRef, useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowDown,
  ArrowRight,
  ArrowUpRight,
  Check,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock3,
  Images,
  Layers3,
  Mail,
  MapPin,
  Maximize2,
  MessageCircle,
  Pause,
  Phone,
  Play,
  Send,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import { SERVICE_CATALOGUE, type CatalogueService } from '../data/serviceCatalogue';
import { canonicalServiceSlug } from '../lib/serviceSlugs';
import { useSite } from '../lib/site';
import { usePageMeta } from '../lib/seo';
import { useToast } from '../components/Toast';
import { api, ApiError } from '../lib/api';
import { media, mediaAlt, MEDIA, MEDIA_ALT, frameFit, REELS, type MediaKey } from '../lib/media';
import { CinemaBand } from '../components/CinemaBand';
import { ImageLightbox } from '../components/ImageLightbox';
import { Reveal } from '../components/Reveal';
import { SectionHeading, Field } from '../components/UI';
import { AiArt, CloudInfraArt, SecurityArt, ServiceGlyph } from '../components/Graphics';
import { LOGO_NEW_WHITE, LOGO_NEW } from '../lib/env';
import { cn } from '../lib/cn';

interface HeroSlide {
  key: MediaKey;
  label: string;
  caption: string;
}

const HERO_SLIDES: HeroSlide[] = [
  { key: 'technology', label: 'Engineering', caption: 'One studio for software, systems and AI.' },
  { key: 'softwareDevelopment', label: 'Custom software', caption: 'Built around the way your organisation works.' },
  { key: 'businessWebsite', label: 'Websites', caption: 'A fast, credible digital front door.' },
  { key: 'webMobileApps', label: 'Mobile apps', caption: 'For Android, iOS and the browser.' },
  { key: 'administration', label: 'Management systems', caption: 'Schools, clinics, hotels and offices.' },
  { key: 'aiAutomation', label: 'AI & automation', caption: 'Practical intelligence with human control.' },
  { key: 'cybersecurity', label: 'Cybersecurity', caption: 'Protection, audits and reliable backups.' },
  { key: 'developerClassroom', label: 'Training', caption: 'Your team trained, not just handed a login.' },
];

const ENQUIRY_INTENTS = [
  { label: 'Request a Consultation', prefix: 'Consultation request' },
  { label: 'Request a Software Proposal', prefix: 'Software proposal request' },
  { label: 'Discuss Your Project', prefix: 'Project discussion' },
  { label: 'Contact the Development Team', prefix: 'Development team enquiry' },
] as const;

const SERVICE_FAQS = [
  {
    q: 'How do I choose the right service?',
    a: 'Start with the problem you want solved. If you need a credible online presence, begin with website design. If you need to manage students, patients, guests, stock or payments, begin with a management system. If you are unsure, request a consultation and we will map the right scope with you.',
  },
  {
    q: 'Do you build software for organisations outside Jinja?',
    a: 'Yes. We are based in Jinja, Uganda, and work with organisations across the country. We also travel to client sites for installation, training and support when the work calls for it.',
  },
  {
    q: 'Can you improve a website or system we already have?',
    a: 'Yes. We review the existing build, identify security, performance or workflow gaps, and then plan upgrades that protect your current data rather than starting from scratch unnecessarily.',
  },
  {
    q: 'How are prices and timelines agreed?',
    a: 'Price ranges on this page are real starting points drawn from our service catalogue. After a short discovery conversation we confirm scope, milestones and a written fixed quote before build work begins.',
  },
  {
    q: 'Will our team be trained to use and manage the system?',
    a: 'Yes. Every delivery includes practical sessions, written guides and a walkthrough your team can revisit. Training and handover are part of the project, not an optional extra.',
  },
  {
    q: 'What happens after launch?',
    a: 'We stay available for monitoring, backups, fixes, content updates and phased improvements. You can arrange ongoing support that fits your operation.',
  },
];

function HeroReel() {
  const [active, setActive] = useState(0);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    if (paused) return;
    const timer = window.setInterval(() => setActive((current) => (current + 1) % HERO_SLIDES.length), 4800);
    return () => window.clearInterval(timer);
  }, [paused]);

  const next = useCallback(() => setActive((current) => (current + 1) % HERO_SLIDES.length), []);
  const prev = useCallback(() => setActive((current) => (current - 1 + HERO_SLIDES.length) % HERO_SLIDES.length), []);

  return (
    <section
      className="relative isolate min-h-[min(92vh,860px)] overflow-hidden bg-navy-950 pt-20 text-white"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      aria-label="Services cinematic introduction"
    >
      <div className="cine-stack absolute inset-0" aria-hidden="true">
        {HERO_SLIDES.map((slide, index) => (
          <div
            key={slide.key}
            className={cn(
              'absolute inset-0',
              index === active ? 'cine-slide-in' : index === (active - 1 + HERO_SLIDES.length) % HERO_SLIDES.length ? 'cine-slide-out' : 'opacity-0',
            )}
          >
            <img
              src={media(slide.key)}
              alt=""
              aria-hidden="true"
              className="absolute inset-0 h-full w-full scale-110 object-cover opacity-25 blur-2xl"
              loading={index === 0 ? 'eager' : 'lazy'}
              decoding="async"
            />
            <img
              src={media(slide.key)}
              alt=""
              className={cn('relative z-[1] h-full w-full bg-transparent object-contain object-center px-2 py-4 sm:px-6', index === active && !paused && 'kenburns')}
              loading={index === 0 ? 'eager' : 'lazy'}
              decoding="async"
            />
          </div>
        ))}
      </div>
      <div className="pointer-events-none absolute inset-0 z-[1] bg-gradient-to-r from-navy-950/92 via-navy-950/55 to-navy-950/20" aria-hidden="true" />
      <div className="pointer-events-none absolute inset-0 z-[1] bg-gradient-to-t from-navy-950 via-navy-950/15 to-navy-950/55" aria-hidden="true" />
      <div className="pointer-events-none absolute inset-0 bg-grid-dark opacity-20" aria-hidden="true" />
      <div className="aurora opacity-40" aria-hidden="true" />

      <div className="container-x relative z-10 grid min-h-[calc(min(92vh,860px)-5rem)] gap-10 pb-16 pt-10 lg:grid-cols-[1.25fr_0.75fr] lg:items-center">
        <div>
          <span className="eyebrow inline-flex items-center gap-2 text-brand-300 slide-rise">
            <Sparkles className="h-3.5 w-3.5" /> Services · Reagansoft Innovation
          </span>
          <h1 className="h1 mt-5 max-w-4xl text-white slide-rise slide-delay-1">
            Software engineered for the way your organisation <span className="text-brand-300">actually works.</span>
          </h1>
          <p className="mt-6 max-w-2xl text-[1.05rem] leading-relaxed text-white/75 slide-rise slide-delay-2">
            Twelve focused service lines, delivered by one accountable studio in Jinja, Uganda. From a fast company website to a
            school, hospital, hotel or ERP system, we design, build, train and support the tools your team relies on.
          </p>
          <div className="mt-8 flex flex-wrap items-center gap-3 slide-rise slide-delay-3">
            <a href="#enquiry" className="btn-primary">
              Request a Consultation <ArrowRight className="h-4 w-4" />
            </a>
            <a href="#catalogue" className="btn border border-white/20 bg-white/5 text-white backdrop-blur hover:bg-white/10">
              Explore all 12 services <ArrowDown className="h-4 w-4" />
            </a>
          </div>

          <div className="mt-10 flex flex-wrap items-center gap-4 text-[11px] font-mono uppercase tracking-[0.18em] text-white/50 slide-rise slide-delay-4">
            <span>Jinja, Uganda</span>
            <span className="h-1 w-1 rounded-full bg-brand-400" />
            <span>Web · Mobile · Systems · AI</span>
            <span className="h-1 w-1 rounded-full bg-brand-400" />
            <span>Built to be supported</span>
          </div>
        </div>

        <div className="hidden lg:block slide-rise slide-delay-3">
          <div className="relative mx-auto max-w-[400px] [perspective:1400px]">
            <div className="pointer-events-none absolute -inset-10 -z-10">
              <span className="orbit-spin-slow absolute inset-0 rounded-full border border-dashed border-brand-400/20" />
              <span className="orbit-reverse absolute inset-6 rounded-full border border-brand-300/15" />
              <span className="orbit-pulse absolute inset-16 rounded-full bg-brand-500/10 blur-2xl" />
            </div>
            <div className="screen-sheen group relative overflow-hidden rounded-[30px] border border-white/15 bg-white/[0.07] p-3 shadow-[0_40px_120px_-30px_rgba(0,0,0,.9)] backdrop-blur-xl [transform:rotateY(-8deg)_rotateX(4deg)] transition-transform duration-700 hover:[transform:rotateY(0deg)_rotateX(0deg)_translateY(-4px)]">
              <div className="relative overflow-hidden rounded-[22px] border border-white/10 bg-[#03101d]">
                <img
                  src={media(HERO_SLIDES[active].key)}
                  alt={mediaAlt(HERO_SLIDES[active].key)}
                  className="aspect-[16/10] h-auto w-full object-contain object-center p-1.5 transition duration-700 group-hover:scale-[1.02]"
                  loading="lazy"
                  decoding="async"
                />
                <span className="absolute right-3 top-3 rounded-full border border-white/20 bg-navy-950/70 px-2.5 py-1 font-mono text-[8.5px] uppercase tracking-[0.18em] text-white/80 backdrop-blur">
                  <Maximize2 className="mr-1 inline h-2.5 w-2.5" /> Full frame
                </span>
              </div>
              <div className="flex items-end justify-between gap-3 px-3 pb-2 pt-3">
                <div>
                  <p className="font-mono text-[9px] uppercase tracking-[0.2em] text-brand-300">{HERO_SLIDES[active].label}</p>
                  <p className="mt-1 text-[12px] font-medium text-white/90">{HERO_SLIDES[active].caption}</p>
                </div>
                <span className="live-eq text-brand-300" aria-hidden="true">
                  {[0.5, 0.8, 1, 0.7, 0.55].map((scale, index) => (
                    <span key={index} style={{ animationDuration: `${0.6 + index * 0.1}s`, animationPlayState: paused ? 'paused' : 'running' }} />
                  ))}
                </span>
              </div>
              <div className="flex items-center justify-between gap-4 px-3 py-4">
                <div className="flex items-center gap-3">
                  <img src={LOGO_NEW_WHITE} alt="" className="h-10 w-10 object-contain" />
                  <div>
                    <p className="font-display text-[13px] font-semibold text-white">Reagansoft Innovation</p>
                    <p className="font-mono text-[9px] uppercase tracking-[0.18em] text-brand-300">12 core services</p>
                  </div>
                </div>
                <div className="flex items-center gap-1">
                  <button type="button" onClick={prev} className="grid h-8 w-8 place-items-center rounded-lg border border-white/15 text-white/70 transition hover:bg-white/10 hover:text-white" aria-label="Previous slide">
                    <ChevronLeft className="h-4 w-4" />
                  </button>
                  <button type="button" onClick={() => setPaused((value) => !value)} className="grid h-8 w-8 place-items-center rounded-lg border border-white/15 text-white/70 transition hover:bg-white/10 hover:text-white" aria-label={paused ? 'Play slideshow' : 'Pause slideshow'}>
                    {paused ? <Play className="h-3.5 w-3.5" /> : <Pause className="h-3.5 w-3.5" />}
                  </button>
                  <button type="button" onClick={next} className="grid h-8 w-8 place-items-center rounded-lg border border-white/15 text-white/70 transition hover:bg-white/10 hover:text-white" aria-label="Next slide">
                    <ChevronRight className="h-4 w-4" />
                  </button>
                </div>
              </div>
              <div className="flex gap-1.5 px-3 pb-2">
                {HERO_SLIDES.map((slide, index) => (
                  <button
                    key={slide.key}
                    type="button"
                    onClick={() => setActive(index)}
                    aria-label={`Show ${slide.label}`}
                    className={cn('h-1 flex-1 overflow-hidden rounded-full bg-white/15', index === active && 'bg-white/40')}
                  >
                    {index === active && !paused && <span key={`${active}-${paused}`} className="tv-progress block h-full w-full bg-brand-300" style={{ animationDuration: '4.8s' }} />}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="container-x relative z-10 flex items-center justify-between border-t border-white/10 pb-6 pt-4">
        <div className="flex items-center gap-3 overflow-x-auto">
          {HERO_SLIDES.map((slide, index) => (
            <button
              key={slide.key}
              type="button"
              onClick={() => setActive(index)}
              className={cn(
                'shrink-0 font-mono text-[9.5px] uppercase tracking-[0.18em] transition',
                index === active ? 'text-brand-300' : 'text-white/35 hover:text-white/70',
              )}
            >
              {slide.label}
            </button>
          ))}
        </div>
        <a href="#catalogue" className="ml-4 hidden shrink-0 items-center gap-1.5 font-mono text-[9.5px] uppercase tracking-[0.18em] text-white/50 hover:text-white sm:inline-flex">
          Scroll <ArrowDown className="h-3 w-3" />
        </a>
      </div>
    </section>
  );
}

function ServiceNavRail() {
  return (
    <div className="sticky top-[72px] z-30 border-b border-brand-100 bg-white/92 backdrop-blur-xl">
      <div className="container-x flex items-center gap-2 overflow-x-auto py-3">
        <span className="shrink-0 font-mono text-[9px] font-semibold uppercase tracking-[0.2em] text-ink-faint">Explore</span>
        {SERVICE_CATALOGUE.map((service) => (
          <a
            key={service.slug}
            href={`#${service.slug}`}
            className="shrink-0 rounded-full border border-brand-100 bg-brand-50/50 px-3 py-1.5 text-[11px] font-medium text-ink-soft transition hover:border-brand-300 hover:bg-brand-600 hover:text-white"
          >
            <span className="mr-1.5 font-mono text-[9px] opacity-60">{service.number}</span>
            {service.short}
          </a>
        ))}
      </div>
    </div>
  );
}

function ServiceFeature({
  service,
  index,
  dbService,
  onEnquire,
}: {
  service: CatalogueService;
  index: number;
  dbService?: { slug: string; price_short: string; delivery_days?: number | null };
  onEnquire: (serviceName: string) => void;
}) {
  const reversed = index % 2 === 1;
  const price = service.priceLabel === 'Contact for a quote' ? service.priceLabel : (dbService?.price_short || service.priceLabel);
  const photos = useMemo(() => [service.image, ...service.gallery], [service]);
  const [activePhoto, setActivePhoto] = useState(0);
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const safePhoto = Math.min(activePhoto, photos.length - 1);
  const activeKey = photos[safePhoto] ?? service.image;
  const activeSrc = media(activeKey);
  const activeAlt = mediaAlt(activeKey);
  const closeLightbox = useCallback(() => setLightboxOpen(false), []);

  return (
    <article id={service.slug} className="relative scroll-mt-36 overflow-hidden border-b border-brand-100/80 py-16 sm:py-22">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-24 top-10 h-72 w-72 rounded-full opacity-15 blur-3xl"
        style={{ backgroundColor: service.accent }}
      />
      <div className="container-x relative grid gap-10 lg:grid-cols-[1fr_1fr] lg:items-center lg:gap-14">
        <Reveal className={cn(reversed && 'lg:order-2')}>
          <div className="group relative [perspective:1400px]">
            <div className="relative rounded-[28px] border border-brand-100 bg-white p-2.5 shadow-[0_32px_80px_-38px_rgba(3,26,46,.55)] transition duration-700 [transform:rotateY(-3deg)] hover:[transform:rotateY(0deg)_translateY(-4px)]">
              <button
                type="button"
                onClick={() => setLightboxOpen(true)}
                className="media-stage relative block w-full cursor-zoom-in overflow-hidden rounded-[20px] text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500 focus-visible:ring-offset-2"
                aria-label={`View ${service.name} photo full frame`}
              >
                <img
                  key={activeKey}
                  src={activeSrc}
                  alt={activeAlt}
                  className="media-stage-img block aspect-[4/3] w-full bg-white object-contain object-center p-2 sm:aspect-[16/10] sm:p-3"
                  loading="lazy"
                  decoding="async"
                />
                <span className="absolute left-4 top-4 rounded-full border border-navy-900/10 bg-white/90 px-3 py-1 font-mono text-[9px] uppercase tracking-[0.18em] text-navy-800 shadow-sm backdrop-blur">
                  {service.eyebrow}
                </span>
                <span className="absolute right-4 top-4 grid h-9 w-9 place-items-center rounded-full bg-navy-950/85 font-display text-[13px] font-semibold text-white shadow-lg backdrop-blur" style={{ color: service.accent }}>
                  {service.number}
                </span>
                <span className="media-zoom-chip">
                  <Maximize2 className="h-3 w-3" /> Full frame
                </span>
              </button>
            </div>
            <div className="mt-3 grid grid-cols-4 gap-2">
              {photos.map((key, photoIndex) => (
                <button
                  key={`${key}-${photoIndex}`}
                  type="button"
                  onClick={() => setActivePhoto(photoIndex)}
                  aria-label={`Show photo ${photoIndex + 1} of ${photos.length}`}
                  aria-pressed={photoIndex === safePhoto}
                  className={cn(
                    'media-thumb group/thumb relative block overflow-hidden rounded-xl border bg-white p-1 transition',
                    photoIndex === safePhoto ? 'is-active border-brand-400 shadow-[0_10px_24px_-14px_rgba(6,42,74,.55)]' : 'border-brand-100 hover:border-brand-300',
                  )}
                >
                  <img
                    src={media(key)}
                    alt={mediaAlt(key)}
                    className="block h-20 w-full bg-white object-contain object-center sm:h-24"
                    loading="lazy"
                    decoding="async"
                  />
                  <span className="pointer-events-none absolute bottom-1.5 right-1.5 rounded-full bg-navy-950/75 px-1.5 py-0.5 font-mono text-[8px] font-semibold text-white backdrop-blur">
                    {String(photoIndex + 1).padStart(2, '0')}
                  </span>
                </button>
              ))}
            </div>
            <p className="mt-2.5 flex items-center gap-1.5 font-mono text-[9px] uppercase tracking-[0.16em] text-ink-faint">
              <Images className="h-3 w-3" /> {photos.length} full-frame photos · tap any frame to enlarge
            </p>
          </div>
        </Reveal>

        <Reveal delay={90} className={cn(reversed && 'lg:order-1')}>
          <div className="flex items-center gap-3">
            <span
              className="grid h-12 w-12 place-items-center rounded-2xl text-white shadow-soft"
              style={{ background: `linear-gradient(135deg, ${service.accent}, #062a4a)` }}
            >
              <ServiceGlyph name={service.icon} className="h-6 w-6" />
            </span>
            <span className="font-mono text-[10px] uppercase tracking-[0.22em] text-ink-faint">
              Service {service.number} / 12
            </span>
          </div>

          <h2 className="mt-5 font-display text-[clamp(1.6rem,3.6vw,2.5rem)] font-semibold leading-[1.12] tracking-tight text-navy-900">
            {service.name}
          </h2>
          <p className="mt-4 text-[15px] font-medium leading-relaxed text-brand-700">{service.intro}</p>
          <div className="mt-4 space-y-3 text-[13.5px] leading-relaxed text-ink-muted">
            {service.description.map((paragraph) => (
              <p key={paragraph}>{paragraph}</p>
            ))}
          </div>

          <div className="mt-6 grid gap-3 sm:grid-cols-2">
            <div className="rounded-2xl border border-brand-100 bg-brand-50/45 p-4">
              <p className="font-mono text-[9px] font-semibold uppercase tracking-[0.2em] text-brand-700">Capabilities</p>
              <ul className="mt-3 space-y-2">
                {service.capabilities.slice(0, 5).map((item) => (
                  <li key={item} className="flex items-start gap-2 text-[12px] leading-snug text-ink-soft">
                    <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-brand-600" strokeWidth={2.5} /> {item}
                  </li>
                ))}
              </ul>
            </div>
            <div className="rounded-2xl border border-brand-100 bg-white p-4 shadow-[0_10px_30px_-24px_rgba(6,42,74,.45)]">
              <p className="font-mono text-[9px] font-semibold uppercase tracking-[0.2em] text-brand-700">What you gain</p>
              <ul className="mt-3 space-y-2">
                {service.benefits.slice(0, 4).map((item) => (
                  <li key={item} className="flex items-start gap-2 text-[12px] leading-snug text-ink-soft">
                    <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-500" strokeWidth={2.5} /> {item}
                  </li>
                ))}
              </ul>
            </div>
          </div>

          <div className="mt-5">
            <p className="font-mono text-[9px] font-semibold uppercase tracking-[0.2em] text-ink-faint">Where it fits</p>
            <div className="mt-2 flex flex-wrap gap-1.5">
              {service.industries.map((industry) => (
                <span key={industry} className="rounded-full border border-brand-100 bg-white px-2.5 py-1 text-[10.5px] font-medium text-ink-soft">
                  {industry}
                </span>
              ))}
            </div>
          </div>

          <div className="mt-6 flex flex-col gap-3 rounded-2xl bg-navy-950 p-4 text-white sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="font-mono text-[9px] uppercase tracking-[0.2em] text-brand-300">Indicative pricing</p>
              <p className="mt-1 font-display text-[15px] font-semibold">{price}</p>
              <p className="mt-0.5 text-[10.5px] text-white/50">{service.priceNote}</p>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <button type="button" onClick={() => onEnquire(service.name)} className="btn bg-white text-navy-950 btn-sm hover:bg-brand-50">
                {service.enquiryCta} <ArrowRight className="h-3.5 w-3.5" />
              </button>
              <Link to={`/services/${service.slug}`} className="btn border border-white/20 bg-white/5 text-white btn-sm hover:bg-white/10">
                Full detail <ArrowUpRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          </div>
        </Reveal>
      </div>
      <ImageLightbox
        open={lightboxOpen}
        onClose={closeLightbox}
        src={activeSrc}
        alt={activeAlt}
        title={`${service.name} · ${service.eyebrow}`}
        caption={`${activeAlt} · Photo ${safePhoto + 1} of ${photos.length}`}
      />
    </article>
  );
}

function ZoomablePhoto({
  src,
  alt,
  title,
  caption,
  imgClassName,
  eager = false,
}: {
  src: string;
  alt: string;
  title?: string;
  caption?: string;
  imgClassName?: string;
  eager?: boolean;
}) {
  const [open, setOpen] = useState(false);
  const close = useCallback(() => setOpen(false), []);
  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="media-stage relative block w-full cursor-zoom-in overflow-hidden text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500 focus-visible:ring-offset-2"
        aria-label={`View ${alt} full frame`}
      >
        <img
          src={src}
          alt={alt}
          className={cn('media-stage-img block w-full object-contain object-center', imgClassName)}
          loading={eager ? 'eager' : 'lazy'}
          decoding="async"
        />
        <span className="media-zoom-chip">
          <Maximize2 className="h-3 w-3" /> Full frame
        </span>
      </button>
      <ImageLightbox open={open} onClose={close} src={src} alt={alt} title={title || alt} caption={caption || alt} />
    </>
  );
}

function WhyChooseUs() {
  return (
    <section className="relative overflow-hidden bg-navy-950 py-20 text-white">
      <div className="aurora opacity-55" />
      <div className="pointer-events-none absolute inset-0 bg-grid-dark opacity-20" />
      <div className="container-x relative grid gap-10 lg:grid-cols-[0.95fr_1.05fr] lg:items-center">
        <Reveal>
          <div className="relative overflow-hidden rounded-[28px] border border-white/10 bg-white/[0.05] p-3 shadow-[0_40px_100px_-40px_rgba(0,0,0,.85)]">
            <div className="media-glow overflow-hidden rounded-[20px] bg-[#03101d]">
              <ZoomablePhoto
                src={media('founderAlt')}
                alt={MEDIA_ALT.founderAlt}
                title="Reagan Otema · Founder & CEO"
                caption={MEDIA_ALT.founderAlt}
                imgClassName="aspect-[4/3] p-1.5"
              />
            </div>
            <div className="flex items-center gap-3 px-3 py-4">
              <img src={LOGO_NEW_WHITE} alt="" className="h-9 w-9 object-contain" />
              <div>
                <p className="font-display text-[13px] font-semibold">Reagan Otema · Founder & CEO</p>
                <p className="font-mono text-[9px] uppercase tracking-[0.18em] text-brand-300">BSc Software Development, BYU in Idaho, USA</p>
              </div>
            </div>
          </div>
        </Reveal>
        <Reveal delay={100}>
          <span className="eyebrow text-brand-300">Why choose our company</span>
          <h2 className="h2 mt-4 max-w-xl text-white">A real studio, one accountable team, and systems built to last.</h2>
          <p className="mt-4 max-w-xl text-[14.5px] leading-relaxed text-white/65">
            We are a software company based in Jinja, Uganda. We design and build websites, business systems, ecommerce
            stores and custom software for organisations across the country, and we stay around to look after them after
            launch.
          </p>
          <div className="mt-7 grid gap-3 sm:grid-cols-2">
            {[
              ['Direct access', 'The person who scopes your project stays close to the build and the support.'],
              ['Real handover', 'Training, written guides and documentation so your team owns the system.'],
              ['On-site willingness', 'We travel to your shop, school, clinic or office to see how the work really happens.'],
              ['Honest scoping', 'A written quote and fixed milestones before code begins, with no invented claims.'],
            ].map(([title, body]) => (
              <div key={title} className="rounded-2xl border border-white/10 bg-white/[0.04] p-4">
                <p className="font-display text-[13.5px] font-semibold text-white">{title}</p>
                <p className="mt-1.5 text-[12px] leading-relaxed text-white/55">{body}</p>
              </div>
            ))}
          </div>
          <div className="mt-6 flex flex-wrap gap-3">
            <Link to="/about" className="btn bg-white text-navy-950 btn-sm hover:bg-brand-50">
              Meet the company <ArrowRight className="h-3.5 w-3.5" />
            </Link>
            <Link to="/portfolio" className="btn border border-white/20 bg-white/5 text-white btn-sm hover:bg-white/10">
              See delivered work <ArrowUpRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </Reveal>
      </div>
    </section>
  );
}

function Approach() {
  const steps = [
    ['01', 'Discovery', 'We listen, map the real workflow and agree what success looks like.'],
    ['02', 'Design', 'Interfaces, data structures and permissions are shaped before code begins.'],
    ['03', 'Engineering', 'Weekly increments, tested features and a build you can review as it grows.'],
    ['04', 'Launch & training', 'Careful deployment, data checks, practical sessions and written guides.'],
    ['05', 'Support', 'Monitoring, backups, fixes and phased improvements after launch.'],
  ];
  return (
    <section className="py-20">
      <div className="container-x">
        <SectionHeading
          eyebrow="Our software development approach"
          title="A calm, visible process from first call to long-term support."
          lead="No mystery phases and no surprise handovers. You see working increments, agree each milestone and keep a team that understands your operation."
        />
        <div className="mt-10 grid gap-4 md:grid-cols-2 lg:grid-cols-5">
          {steps.map(([num, title, body], index) => (
            <Reveal key={num} delay={index * 50}>
              <div className="card card-hover flex h-full flex-col p-5">
                <span className="font-mono text-[10px] font-bold tracking-[0.2em] text-brand-600">{num}</span>
                <h3 className="mt-4 font-display text-[15px] font-semibold text-navy-900">{title}</h3>
                <p className="mt-2 text-[12px] leading-relaxed text-ink-muted">{body}</p>
              </div>
            </Reveal>
          ))}
        </div>
        <div className="mt-8 overflow-hidden rounded-[26px] border border-brand-100 bg-[#03101d] p-1.5">
          <ZoomablePhoto
            src={media('heroProcess')}
            alt={MEDIA_ALT.heroProcess}
            title="Our software development approach"
            caption={MEDIA_ALT.heroProcess}
            imgClassName="aspect-[16/9] rounded-[20px] bg-white p-1 sm:p-2"
          />
        </div>
      </div>
    </section>
  );
}

function Industries() {
  const marks: Array<{ key: MediaKey; name: string; sector: string }> = [
    { key: 'logoIganga', name: 'Iganga School of Nursing and Midwifery', sector: 'Education' },
    { key: 'logoParadise', name: 'Hotel Paradise on the Nile', sector: 'Hospitality' },
    { key: 'logoSalemPhoto', name: 'Salem Dominion Ministries', sector: 'Ministries' },
    { key: 'logoAltarPhoto', name: 'Altar at the Gates Ministries', sector: 'Ministries' },
    { key: 'logoSalem', name: 'Salem Dominion Ministries', sector: 'Community' },
    { key: 'logoAltar', name: 'Altar at the Gates Ministries', sector: 'Community' },
  ];
  return (
    <section className="border-y border-brand-100 bg-brand-50/40 py-20">
      <div className="container-x">
        <SectionHeading
          eyebrow="Industries we serve"
          title="The same engineering discipline, applied across real Ugandan sectors."
          lead="Schools, hotels, ministries, shops, clinics and growing companies all need reliable records, clear communication and systems their teams can actually use."
        />
        <div className="mt-10 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {marks.map((item) => (
            <div key={`${item.key}-${item.sector}`} className="flex items-center gap-4 rounded-2xl border border-brand-100 bg-white p-4 shadow-[0_10px_30px_-26px_rgba(6,42,74,.45)]">
              <div className="grid h-16 w-16 shrink-0 place-items-center rounded-xl bg-navy-950 p-2">
                <img src={media(item.key)} alt={mediaAlt(item.key)} className={cn('h-full w-full object-center', frameFit(media(item.key)))} loading="lazy" decoding="async" />
              </div>
              <div className="min-w-0">
                <p className="font-mono text-[9px] uppercase tracking-[0.18em] text-brand-600">{item.sector}</p>
                <p className="mt-1 text-[12.5px] font-semibold leading-snug text-navy-900">{item.name}</p>
              </div>
            </div>
          ))}
        </div>
        <div className="mt-6 flex flex-wrap gap-2">
          {['Education', 'Healthcare', 'Hospitality', 'Commerce & retail', 'Ministries', 'Agriculture', 'NGOs', 'Professional services'].map((sector) => (
            <span key={sector} className="rounded-full border border-brand-200 bg-white px-3.5 py-1.5 text-[11.5px] font-medium text-ink-soft">
              {sector}
            </span>
          ))}
        </div>
      </div>
    </section>
  );
}

function TechnologyApproach() {
  return (
    <section className="relative overflow-hidden bg-navy-950 py-20 text-white">
      <div className="aurora opacity-50" />
      <div className="pointer-events-none absolute inset-0 bg-grid-dark opacity-20" />
      <div className="container-x relative">
        <div className="max-w-2xl">
          <span className="eyebrow text-brand-300">Our technology and innovation approach</span>
          <h2 className="h2 mt-4 text-white">Practical tools, chosen for reliability and handover.</h2>
          <p className="mt-4 text-[14.5px] leading-relaxed text-white/65">
            React and TypeScript for the interface, PHP 8 and MySQL for the service layer, REST APIs where systems need to
            talk to each other, and carefully scoped AI where it removes repetitive work. We choose tools per project, not
            by trend.
          </p>
        </div>
        <div className="mt-9 grid gap-4 lg:grid-cols-3">
          <Reveal>
            <div className="overflow-hidden rounded-[24px] border border-white/10 bg-white/[0.05] p-3">
              <CloudInfraArt className="rounded-[18px]" />
              <p className="px-2 py-3 text-[12px] font-medium text-white/75">Infrastructure designed to be hosted, backed up and maintained.</p>
            </div>
          </Reveal>
          <Reveal delay={90}>
            <div className="overflow-hidden rounded-[24px] border border-white/10 bg-white/[0.05] p-3">
              <AiArt className="rounded-[18px]" />
              <p className="px-2 py-3 text-[12px] font-medium text-white/75">AI assistants and automation grounded in approved company knowledge.</p>
            </div>
          </Reveal>
          <Reveal delay={180}>
            <div className="overflow-hidden rounded-[24px] border border-white/10 bg-white/[0.05] p-3">
              <SecurityArt className="rounded-[18px]" />
              <p className="px-2 py-3 text-[12px] font-medium text-white/75">Permissions, audits and recovery built into the foundation.</p>
            </div>
          </Reveal>
        </div>
        <div className="mt-6 flex flex-wrap gap-2">
          {['React', 'TypeScript', 'PHP 8', 'MySQL', 'REST APIs', 'Flutter', 'Python', 'Mobile Money', 'Cloud', 'AI Agents'].map((tool) => (
            <span key={tool} className="rounded-full border border-white/12 bg-white/[0.05] px-3 py-1.5 font-mono text-[10px] uppercase tracking-[0.14em] text-white/60">
              {tool}
            </span>
          ))}
        </div>
      </div>
    </section>
  );
}


function ServiceFaq() {
  const [open, setOpen] = useState(0);
  return (
    <section className="border-t border-brand-100 bg-brand-50/40 py-20">
      <div className="container-x grid gap-10 lg:grid-cols-[0.8fr_1.2fr]">
        <Reveal>
          <SectionHeading
            eyebrow="Frequently asked"
            title="Straight answers before you enquire."
            lead="Still unsure which service fits? Tell us the problem and we will help you choose."
          />
          <Link to="/faq" className="btn-ghost btn-sm mt-5">
            More questions <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </Reveal>
        <div className="space-y-2.5">
          {SERVICE_FAQS.map((item, index) => (
            <div key={item.q} className="overflow-hidden rounded-2xl border border-brand-100 bg-white">
              <button
                type="button"
                onClick={() => setOpen(open === index ? -1 : index)}
                aria-expanded={open === index}
                className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left text-[13.5px] font-semibold text-navy-900 transition hover:bg-brand-50/50"
              >
                {item.q}
                <span className={cn('grid h-6 w-6 shrink-0 place-items-center rounded-full bg-brand-50 text-brand-700 transition', open === index && 'rotate-45 bg-brand-600 text-white')}>
                  +
                </span>
              </button>
              {open === index && <p className="border-t border-brand-50 px-5 py-4 text-[12.5px] leading-relaxed text-ink-muted">{item.a}</p>}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

function ServiceEnquiry({
  selectedService,
  onSelectedChange,
}: {
  selectedService: string;
  onSelectedChange: (value: string) => void;
}) {
  const { push } = useToast();
  const [intent, setIntent] = useState<(typeof ENQUIRY_INTENTS)[number]['label']>(ENQUIRY_INTENTS[0].label);
  const [sending, setSending] = useState(false);
  const [sent, setSent] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [form, setForm] = useState({
    full_name: '',
    email: '',
    phone: '',
    company: '',
    budget: '',
    message: '',
    company_website: '',
  });

  useEffect(() => {
    if (!selectedService) return;
    setForm((current) => ({
      ...current,
      message: current.message || `I would like to discuss ${selectedService}.`,
    }));
  }, [selectedService]);

  function update(key: keyof typeof form, value: string) {
    setForm((current) => ({ ...current, [key]: value }));
    setErrors((current) => {
      if (!current[key]) return current;
      const next = { ...current };
      delete next[key];
      return next;
    });
  }

  async function submit(event: FormEvent) {
    event.preventDefault();
    setSending(true);
    setErrors({});
    const prefix = ENQUIRY_INTENTS.find((item) => item.label === intent)?.prefix ?? 'Service enquiry';
    const subject = [prefix, selectedService || 'General services', form.budget ? `Budget: ${form.budget}` : ''].filter(Boolean).join(' · ');
    try {
      await api('public/contact', {
        method: 'POST',
        body: {
          full_name: form.full_name,
          email: form.email,
          phone: form.phone,
          company: form.company,
          subject,
          message: form.message,
          company_website: form.company_website,
        },
      });
      setSent(true);
      push('success', 'Message sent. We will get back to you shortly.');
    } catch (error) {
      if (error instanceof ApiError) {
        const mapped: Record<string, string> = {};
        Object.entries(error.errors).forEach(([key, value]) => {
          mapped[key] = Array.isArray(value) ? value[0] : value;
        });
        setErrors(mapped);
        push('error', error.message);
      } else {
        push('error', 'Could not send your message. Please try again.');
      }
    } finally {
      setSending(false);
    }
  }

  return (
    <section id="enquiry" className="relative scroll-mt-36 overflow-hidden bg-navy-950 py-20 text-white">
      <div className="aurora opacity-55" />
      <div className="pointer-events-none absolute inset-0 bg-grid-dark opacity-20" />
      <div className="container-x relative grid gap-10 lg:grid-cols-[0.85fr_1.15fr] lg:items-start">
        <Reveal>
          <span className="eyebrow text-brand-300">Start a conversation</span>
          <h2 className="h2 mt-4 text-white">Tell us what you want to build.</h2>
          <p className="mt-4 max-w-lg text-[14.5px] leading-relaxed text-white/65">
            Choose how you would like to start. Every enquiry goes straight to our team in Jinja, Uganda, and we reply with
            clear next steps. No automated false confirmations, no mailing list unless you ask.
          </p>
          <div className="mt-6 flex flex-wrap gap-2">
            {ENQUIRY_INTENTS.map((item) => (
              <button
                key={item.label}
                type="button"
                onClick={() => setIntent(item.label)}
                className={cn(
                  'rounded-full border px-3.5 py-2 text-[11.5px] font-medium transition',
                  intent === item.label
                    ? 'border-brand-400 bg-brand-500/20 text-white'
                    : 'border-white/15 bg-white/5 text-white/60 hover:bg-white/10 hover:text-white',
                )}
              >
                {item.label}
              </button>
            ))}
          </div>
          <div className="mt-7 space-y-2.5">
            <a href="mailto:info@reagansoftinnovation.com" className="flex items-center gap-3 rounded-xl border border-white/10 bg-white/[0.04] px-4 py-3 text-[12.5px] text-white/75 transition hover:bg-white/10">
              <Mail className="h-4 w-4 text-brand-300" /> info@reagansoftinnovation.com
            </a>
            <a href="tel:+256772514889" className="flex items-center gap-3 rounded-xl border border-white/10 bg-white/[0.04] px-4 py-3 text-[12.5px] text-white/75 transition hover:bg-white/10">
              <Phone className="h-4 w-4 text-brand-300" /> +256772514889 · +256730314979
            </a>
            <a href="https://wa.me/256772514889" target="_blank" rel="noreferrer" className="flex items-center gap-3 rounded-xl border border-white/10 bg-white/[0.04] px-4 py-3 text-[12.5px] text-white/75 transition hover:bg-white/10">
              <MessageCircle className="h-4 w-4 text-emerald-300" /> WhatsApp the team
            </a>
            <p className="flex items-center gap-3 rounded-xl border border-white/10 bg-white/[0.04] px-4 py-3 text-[12.5px] text-white/75">
              <MapPin className="h-4 w-4 text-brand-300" /> Jinja, Uganda · Mon - Fri, 8:00am - 6:00pm EAT
            </p>
          </div>
        </Reveal>

        <Reveal delay={100}>
          <div className="rounded-[28px] border border-white/10 bg-white p-6 text-navy-900 shadow-[0_40px_100px_-30px_rgba(0,0,0,.7)] sm:p-8">
            {sent ? (
              <div className="flex min-h-[420px] flex-col items-center justify-center text-center">
                <span className="grid h-16 w-16 place-items-center rounded-3xl bg-emerald-50 text-emerald-600">
                  <CheckCircle2 className="h-8 w-8" />
                </span>
                <h3 className="mt-5 font-display text-2xl font-semibold">Message received.</h3>
                <p className="mt-2 max-w-md text-sm leading-relaxed text-ink-muted">
                  Thank you, {form.full_name.split(' ')[0] || 'there'}. Your {intent.toLowerCase()} about{' '}
                  {selectedService || 'our services'} has been saved and our team will respond to {form.email}.
                </p>
                <button
                  type="button"
                  className="btn-primary btn-sm mt-6"
                  onClick={() => {
                    setSent(false);
                    setForm({ full_name: '', email: '', phone: '', company: '', budget: '', message: '', company_website: '' });
                  }}
                >
                  Send another message
                </button>
              </div>
            ) : (
              <form onSubmit={submit} className="space-y-4">
                <div>
                  <p className="font-mono text-[9.5px] uppercase tracking-[0.2em] text-brand-600">{intent}</p>
                  <h3 className="mt-1 font-display text-xl font-semibold text-navy-900">Project enquiry</h3>
                  <p className="mt-1 text-[12px] text-ink-muted">Fields marked * are required.</p>
                </div>
                <div className="grid gap-4 sm:grid-cols-2">
                  <Field label="Full name *" error={errors.full_name}>
                    <input className="input" value={form.full_name} onChange={(event) => update('full_name', event.target.value)} required autoComplete="name" placeholder="Your name" />
                  </Field>
                  <Field label="Email address *" error={errors.email}>
                    <input className="input" type="email" value={form.email} onChange={(event) => update('email', event.target.value)} required autoComplete="email" placeholder="you@company.com" />
                  </Field>
                  <Field label="Phone number *" error={errors.phone}>
                    <input className="input" value={form.phone} onChange={(event) => update('phone', event.target.value)} required autoComplete="tel" placeholder="+256 7xx xxx xxx" />
                  </Field>
                  <Field label="Company / organisation" error={errors.company}>
                    <input className="input" value={form.company} onChange={(event) => update('company', event.target.value)} autoComplete="organization" placeholder="Optional" />
                  </Field>
                  <Field label="Service of interest">
                    <select className="input" value={selectedService} onChange={(event) => onSelectedChange(event.target.value)}>
                      <option value="">Not sure yet / general enquiry</option>
                      {SERVICE_CATALOGUE.map((service) => (
                        <option key={service.slug} value={service.name}>{service.name}</option>
                      ))}
                    </select>
                  </Field>
                  <Field label="Budget range">
                    <select className="input" value={form.budget} onChange={(event) => update('budget', event.target.value)}>
                      <option value="">Prefer to discuss</option>
                      <option value="Under UGX 1M">Under UGX 1M</option>
                      <option value="UGX 1M - 5M">UGX 1M - 5M</option>
                      <option value="UGX 5M - 15M">UGX 5M - 15M</option>
                      <option value="UGX 15M - 40M">UGX 15M - 40M</option>
                      <option value="Above UGX 40M">Above UGX 40M</option>
                    </select>
                  </Field>
                </div>
                <Field label="Tell us about the project *" error={errors.message} hint="What should it do, who will use it, and what is the deadline?">
                  <textarea
                    className="input min-h-[130px] resize-y"
                    value={form.message}
                    onChange={(event) => update('message', event.target.value)}
                    required
                    placeholder="We currently track records in a notebook and need…"
                  />
                </Field>
                <input
                  type="text"
                  tabIndex={-1}
                  autoComplete="off"
                  value={form.company_website}
                  onChange={(event) => update('company_website', event.target.value)}
                  className="hidden"
                  aria-hidden="true"
                />
                <div className="flex flex-col gap-3 border-t border-brand-50 pt-4 sm:flex-row sm:items-center sm:justify-between">
                  <p className="inline-flex items-center gap-1.5 text-[11px] text-ink-faint">
                    <ShieldCheck className="h-3.5 w-3.5 text-emerald-500" /> Your details stay private. No mailing list unless you ask.
                  </p>
                  <button type="submit" disabled={sending} className="btn-primary">
                    {sending ? 'Sending…' : 'Send enquiry'} <Send className="h-4 w-4" />
                  </button>
                </div>
              </form>
            )}
          </div>
        </Reveal>
      </div>
    </section>
  );
}

export function Services() {
  usePageMeta(
    'Services | Websites, Custom Software, Systems, AI & Security | Reagansoft Innovation',
    'Explore all twelve Reagansoft Innovation services: custom software, websites, mobile apps, school, hospital and hotel systems, ERP, ministry platforms, AI automation, cybersecurity, phone tracking and developer training.',
    MEDIA.servicesShowcase,
  );

  const { services } = useSite();
  const [selectedService, setSelectedService] = useState('');

  const dbBySlug = useMemo(() => {
    const map = new Map<string, { slug: string; price_short: string; delivery_days?: number | null }>();
    services.forEach((service) => {
      map.set(service.slug, service);
      map.set(canonicalServiceSlug(service.slug), service);
    });
    return map;
  }, [services]);

  const handleEnquire = useCallback((serviceName: string) => {
    setSelectedService(serviceName);
    window.setTimeout(() => {
      document.getElementById('enquiry')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 40);
  }, []);

  return (
    <>
      <HeroReel />
      <ServiceNavRail />

      <section id="catalogue" className="scroll-mt-36 bg-white">
        <div className="container-x border-b border-brand-100 py-12">
          <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
            <div>
              <span className="eyebrow text-brand-600">The complete catalogue</span>
              <h2 className="h2 mt-3 max-w-2xl text-navy-900">Twelve services, one accountable team.</h2>
              <p className="mt-3 max-w-2xl text-[14px] leading-relaxed text-ink-muted">
                Each service below includes what we build, what you gain, where it fits and how to start a conversation.
                Prices are real starting points, confirmed in writing after discovery.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-3">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-brand-100 bg-brand-50/60 px-3 py-1.5 font-mono text-[10px] uppercase tracking-[0.14em] text-brand-700">
                <Clock3 className="h-3 w-3" /> Fixed scope before build
              </span>
              <span className="inline-flex items-center gap-1.5 rounded-full border border-brand-100 bg-brand-50/60 px-3 py-1.5 font-mono text-[10px] uppercase tracking-[0.14em] text-brand-700">
                <Layers3 className="h-3 w-3" /> Training & handover included
              </span>
            </div>
          </div>
        </div>

        {SERVICE_CATALOGUE.map((service, index) => (
          <ServiceFeature
            key={service.slug}
            service={service}
            index={index}
            dbService={dbBySlug.get(canonicalServiceSlug(service.slug))}
            onEnquire={handleEnquire}
          />
        ))}
      </section>

      <CinemaBand
        eyebrow="Studio reel · Services"
        title="From a single website to the system that runs the whole operation."
        lead="See the kind of work behind each service line: engineering, management systems, integrations and long-term support."
        slides={REELS.services}
        to="/pricing"
        cta="Compare starting prices"
      />

      <WhyChooseUs />
      <Approach />
      <Industries />
      <TechnologyApproach />

      <section className="border-t border-brand-100 bg-white py-16">
        <div className="container-x flex flex-col items-center gap-6 rounded-[28px] border border-brand-100 bg-brand-50/50 p-8 text-center sm:p-12">
          <img src={LOGO_NEW} alt="" className="h-14 w-14 object-contain" />
          <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.22em] text-brand-700">Innovating today for a smarter tomorrow.</p>
          <h2 className="h2 max-w-2xl text-navy-900">Not sure which of the twelve services fits?</h2>
          <p className="max-w-xl text-[14px] leading-relaxed text-ink-muted">
            Describe the problem in plain language. We will recommend the right service, a realistic scope and a written quote.
          </p>
          <div className="flex flex-wrap justify-center gap-3">
            <a href="#enquiry" className="btn-primary">
              Request a Consultation <ArrowRight className="h-4 w-4" />
            </a>
            <Link to="/contact" className="btn-ghost">
              Full contact page <ArrowUpRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </section>

      <ServiceFaq />
      <ServiceEnquiry selectedService={selectedService} onSelectedChange={setSelectedService} />
    </>
  );
}
