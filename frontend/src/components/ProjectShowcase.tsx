import { useCallback, useEffect, useMemo, useState } from 'react';
import { ArrowUpRight, ChevronLeft, ChevronRight, ExternalLink, Pause, Play, Radio, Sparkles } from 'lucide-react';
import {
  CLIENT_IDENTITIES,
  clientForUrl,
  media,
  mediaAlt,
  projectGroupKey,
  projectGroupLabel,
  type ClientIdentity,
} from '../lib/media';
import { cn } from '../lib/cn';
import { formatDate } from '../lib/format';
import type { Project } from '../lib/types';

const SLIDE_DURATION = 5200;

type SlideItem = {
  project: Project;
  identity: ClientIdentity | null;
  group: string;
};

function hostLabel(url: string): string {
  try {
    return new URL(url).hostname.replace(/^www\./, '');
  } catch {
    return url.replace(/^https?:\/\//, '').split('/')[0];
  }
}

function LogoStage({
  identity,
  websiteUrl,
  size = 'large',
  className,
}: {
  identity: ClientIdentity | null;
  websiteUrl?: string | null;
  size?: 'large' | 'small';
  className?: string;
}) {
  const dark = identity?.surface === 'dark';
  return (
    <div
      className={cn(
        'relative flex items-center justify-center overflow-hidden rounded-2xl border backdrop-blur-sm transition duration-500',
        dark
          ? 'border-white/15 bg-gradient-to-br from-navy-950 via-[#072944] to-brand-900 shadow-[inset_0_1px_0_rgba(255,255,255,.16)]'
          : 'border-white/60 bg-gradient-to-br from-white/95 via-white to-brand-50 shadow-[inset_0_1px_0_rgba(255,255,255,.95)]',
        size === 'large' ? 'h-40 w-full sm:h-48 lg:h-52' : 'h-20 w-24 sm:h-24 sm:w-32',
        className,
      )}
      style={identity ? { boxShadow: `0 24px 70px -34px ${identity.glow}88, inset 0 1px 0 rgba(255,255,255,.2)` } : undefined}
    >
      <div
        className="pointer-events-none absolute inset-0 opacity-40"
        style={{ background: `radial-gradient(circle at 50% 45%, ${identity?.glow ?? '#4fb6ff'}33, transparent 68%)` }}
      />
      {identity ? (
        <img
          src={media(identity.logo)}
          alt={mediaAlt(identity.logo)}
          className={cn(
            'relative z-10 object-contain',
            size === 'large' ? 'max-h-[82%] max-w-[82%]' : 'max-h-[80%] max-w-[84%]',
            dark ? 'drop-shadow-[0_6px_18px_rgba(0,0,0,.35)]' : 'drop-shadow-[0_4px_12px_rgba(8,59,102,.12)]',
          )}
          loading="lazy"
          decoding="async"
        />
      ) : (
        websiteUrl ? (
          <a
            href={websiteUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="relative z-10 inline-flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.18em] text-brand-700"
          >
            Live project <ExternalLink className="h-3.5 w-3.5" />
          </a>
        ) : (
          <span className="relative z-10 inline-flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.18em] text-brand-700">
            Delivered project
          </span>
        )
      )}
    </div>
  );
}

export function ProjectShowcase({ projects }: { projects: Project[] }) {
  const [group, setGroup] = useState('all');
  const [active, setActive] = useState(0);
  const [paused, setPaused] = useState(false);
  const [outgoing, setOutgoing] = useState<number | null>(null);

  const groups = useMemo(() => {
    const counts = new Map<string, number>();
    projects.forEach((project) => {
      const key = projectGroupKey(project);
      counts.set(key, (counts.get(key) ?? 0) + 1);
    });
    return Array.from(counts, ([key, count]) => ({ key, label: projectGroupLabel(key), count })).sort((a, b) => b.count - a.count);
  }, [projects]);

  const slides = useMemo<SlideItem[]>(
    () =>
      projects
        .filter((project) => group === 'all' || projectGroupKey(project) === group)
        .map((project) => ({ project, identity: clientForUrl(project.website_url), group: projectGroupKey(project) })),
    [projects, group],
  );

  const go = useCallback(
    (next: number) => {
      if (slides.length < 2) return;
      setActive((current) => {
        const target = (next + slides.length) % slides.length;
        if (target !== current) setOutgoing(current);
        return target;
      });
    },
    [slides.length],
  );

  useEffect(() => {
    setActive(0);
    setOutgoing(null);
  }, [group]);

  useEffect(() => {
    if (outgoing === null) return;
    const id = window.setTimeout(() => setOutgoing(null), 620);
    return () => window.clearTimeout(id);
  }, [outgoing]);

  useEffect(() => {
    if (paused || slides.length < 2) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const timer = window.setTimeout(() => go(active + 1), SLIDE_DURATION);
    return () => window.clearTimeout(timer);
  }, [active, paused, slides.length, go]);

  if (slides.length === 0) return null;

  const current = slides[active % slides.length];
  const previous = outgoing !== null ? slides[outgoing % slides.length] : null;
  const railDuration = Math.max(26, slides.length * 6);

  return (
    <section
      className="group relative isolate overflow-hidden bg-navy-950 text-white"
      aria-roledescription="carousel"
      aria-label="Live client projects and delivered websites"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
    >
      <div className="aurora opacity-70" />
      <div className="pointer-events-none absolute inset-0 bg-grid-dark opacity-30" />
      <div className="cine-grain pointer-events-none absolute inset-0 z-[2]" />
      <div className="screen-scan absolute inset-0" />
      <div className="pointer-events-none absolute -left-32 top-1/4 h-80 w-80 rounded-full bg-brand-500/15 blur-3xl glow-orb" />
      <div className="pointer-events-none absolute -right-24 bottom-0 h-80 w-80 rounded-full bg-gold-500/10 blur-3xl glow-orb" />
      <span className="frame-corner frame-corner-tl" aria-hidden="true" />
      <span className="frame-corner frame-corner-tr" aria-hidden="true" />
      <span className="frame-corner frame-corner-bl" aria-hidden="true" />
      <span className="frame-corner frame-corner-br" aria-hidden="true" />

      <div className="container-x relative z-10 py-12 sm:py-16">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-white/10 pb-5">
          <div>
            <span className="inline-flex items-center gap-2 rounded-full border border-brand-400/30 bg-brand-500/10 px-3 py-1.5 font-mono text-[9px] font-semibold uppercase tracking-[0.2em] text-brand-200">
              <Radio className="h-3 w-3" /> Delivered &amp; live
              <span className="live-eq text-emerald-300" aria-hidden="true"><span /><span /><span /><span /><span /></span>
            </span>
            <h2 className="mt-4 font-display text-[clamp(1.7rem,3.2vw,2.6rem)] font-semibold leading-[1.08] text-white">
              Websites we built, <span className="text-gradient">live on the internet.</span>
            </h2>
            <p className="mt-2.5 max-w-2xl text-[13px] leading-relaxed text-white/60 sm:text-sm">
              Real clients, real domains, real logos. Every project below comes straight from our delivery system and links directly to the live site.
            </p>
          </div>
          <div className="flex items-center gap-2">
            <button type="button" onClick={() => go(active - 1)} className="grid h-9 w-9 place-items-center rounded-full border border-white/15 bg-white/[0.04] text-white/75 transition hover:border-brand-400/60 hover:text-white" aria-label="Previous project">
              <ChevronLeft className="h-4 w-4" />
            </button>
            <button type="button" onClick={() => setPaused((value) => !value)} className="grid h-9 w-9 place-items-center rounded-full border border-white/15 bg-white/[0.04] text-white/75 transition hover:border-brand-400/60 hover:text-white" aria-label={paused ? 'Play slideshow' : 'Pause slideshow'}>
              {paused ? <Play className="h-4 w-4" /> : <Pause className="h-4 w-4" />}
            </button>
            <button type="button" onClick={() => go(active + 1)} className="grid h-9 w-9 place-items-center rounded-full border border-white/15 bg-white/[0.04] text-white/75 transition hover:border-brand-400/60 hover:text-white" aria-label="Next project">
              <ChevronRight className="h-4 w-4" />
            </button>
            <span className="ml-2 font-mono text-[10px] text-white/40">{String(active + 1).padStart(2, '0')} / {String(slides.length).padStart(2, '0')}</span>
          </div>
        </div>

        <div className="no-scrollbar mt-5 flex items-center gap-2 overflow-x-auto pb-1">
          <button
            type="button"
            onClick={() => setGroup('all')}
            className={cn(
              'shrink-0 rounded-full border px-3.5 py-1.5 text-[11px] font-semibold transition',
              group === 'all' ? 'border-brand-300 bg-brand-400 text-navy-950' : 'border-white/15 bg-white/[0.04] text-white/60 hover:border-white/35 hover:text-white',
            )}
          >
            All projects <span className="ml-1 opacity-70">{projects.length}</span>
          </button>
          {groups.map((item) => (
            <button
              key={item.key}
              type="button"
              onClick={() => setGroup(item.key)}
              className={cn(
                'shrink-0 rounded-full border px-3.5 py-1.5 text-[11px] font-semibold transition',
                group === item.key ? 'border-brand-300 bg-brand-400 text-navy-950' : 'border-white/15 bg-white/[0.04] text-white/60 hover:border-white/35 hover:text-white',
              )}
            >
              {item.label} <span className="ml-1 opacity-70">{item.count}</span>
            </button>
          ))}
        </div>

        <div className="cine-stack mt-8">
          {previous && (
            <div key={`out-${previous.project.id}`} className="cine-slide-out relative grid gap-7 rounded-3xl border border-white/10 bg-white/[0.04] p-6 backdrop-blur-xl lg:grid-cols-[0.9fr_1.1fr] lg:p-9" aria-hidden="true">
              <div className="flex flex-col justify-center">
                <div className="max-w-[330px]"><LogoStage identity={previous.identity} websiteUrl={previous.project.website_url} /></div>
              </div>
              <div>
                <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-brand-300">{projectGroupLabel(previous.group)}</span>
                <h3 className="mt-3 font-display text-2xl font-semibold text-white">{previous.project.title}</h3>
              </div>
            </div>
          )}
          <div key={`in-${current.project.id}`} className="cine-slide-in relative grid gap-7 rounded-3xl border border-white/12 bg-gradient-to-br from-white/[0.08] via-white/[0.035] to-white/[0.02] p-6 shadow-[0_40px_120px_-50px_rgba(3,26,46,.95)] backdrop-blur-xl lg:grid-cols-[0.9fr_1.1fr] lg:items-center lg:p-9" aria-live="polite">
            <div className="relative">
              <div className="pointer-events-none absolute -inset-4 rounded-3xl opacity-40 blur-2xl" style={{ background: `radial-gradient(circle at 45% 45%, ${current.identity?.glow ?? '#4fb6ff'}55, transparent 70%)` }} />
              <div className="relative max-w-[360px]">
                <LogoStage identity={current.identity} websiteUrl={current.project.website_url} />
              </div>
              <div className="mt-3 flex items-center justify-between gap-2 font-mono text-[9px] uppercase tracking-[0.18em] text-white/40">
                <span>Brand mark · transparent</span>
                {current.project.website_url ? (
                  <span className="inline-flex items-center gap-1.5 text-emerald-300"><span className="h-1.5 w-1.5 rounded-full bg-emerald-400" /> Live</span>
                ) : (
                  <span className="inline-flex items-center gap-1.5 text-white/45"><span className="h-1.5 w-1.5 rounded-full bg-white/40" /> Delivered</span>
                )}
              </div>
            </div>

            <div>
              <div className="flex flex-wrap items-center gap-2">
                <span className="inline-flex items-center gap-1.5 rounded-full border border-brand-400/30 bg-brand-500/10 px-3 py-1 font-mono text-[9px] font-semibold uppercase tracking-[0.18em] text-brand-200">
                  <Sparkles className="h-3 w-3" /> {projectGroupLabel(current.group)}
                </span>
                <span className="font-mono text-[9px] uppercase tracking-[0.16em] text-white/35">{current.project.ref_no}</span>
              </div>

              <h3 className="mt-4 font-display text-[clamp(1.35rem,2.4vw,2rem)] font-semibold leading-tight text-white">
                {current.identity?.name ?? current.project.title}
              </h3>
              <p className="mt-3 max-w-xl text-[13px] leading-relaxed text-white/65 sm:text-[14px]">{current.project.description}</p>

              {current.project.deliverables && (
                <div className="mt-5 flex flex-wrap gap-1.5">
                  {current.project.deliverables.split(/[,;\n]+/).map((item) => item.trim()).filter(Boolean).slice(0, 5).map((item) => (
                    <span key={item} className="rounded-full border border-white/12 bg-white/[0.05] px-2.5 py-1 font-mono text-[9px] uppercase tracking-[0.12em] text-white/60">
                      {item}
                    </span>
                  ))}
                </div>
              )}

              <div className="mt-6 flex flex-wrap items-center gap-3">
                {current.project.website_url ? (
                  <a
                    href={current.project.website_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn-primary"
                  >
                    Visit {hostLabel(current.project.website_url)} <ArrowUpRight className="h-4 w-4" />
                  </a>
                ) : (
                  <span className="inline-flex items-center rounded-full border border-white/15 px-4 py-2 text-[11px] font-semibold text-white/55">
                    Live website link not published
                  </span>
                )}
                {current.project.completed_at && (
                  <span className="font-mono text-[10px] uppercase tracking-[0.16em] text-white/35">
                    Delivered {formatDate(current.project.completed_at)}
                  </span>
                )}
              </div>
            </div>
          </div>
        </div>

        <div className="mt-7 flex flex-wrap items-center gap-2">
          {slides.map((item, index) => (
            <button
              key={item.project.id}
              type="button"
              onClick={() => go(index)}
              className="group relative h-1.5 flex-1 overflow-hidden rounded-full bg-white/15 transition hover:bg-white/30"
              aria-label={`Show ${item.identity?.name ?? item.project.title}`}
              aria-current={index === active}
            >
              <span
                key={`${item.project.id}-${active}-${paused}`}
                className={cn(
                  'absolute inset-y-0 left-0 rounded-full bg-brand-400',
                  index === active ? (paused ? 'w-full' : 'w-full tv-progress') : 'w-0 group-hover:w-full group-hover:bg-white/40',
                )}
                style={index === active && !paused ? { animationDuration: `${SLIDE_DURATION}ms` } : undefined}
              />
            </button>
          ))}
        </div>
      </div>

      <div className="client-rail relative z-10 border-t border-white/10 bg-navy-950/60 py-5">
        <div className="container-x mb-3 flex items-center justify-between font-mono text-[9px] uppercase tracking-[0.2em] text-white/35">
          <span className="inline-flex items-center gap-2"><span className="h-1.5 w-1.5 rounded-full bg-emerald-400" /> Client channel · sliding right to left</span>
          <span className="hidden sm:inline">Click any mark to open the live site</span>
        </div>
        <div className="client-rail-viewport overflow-hidden">
          <div className={cn('client-rail-track flex gap-4', paused && 'client-rail-paused')} style={{ animationDuration: `${railDuration}s` }}>
            {[0, 1].map((copy) => (
              <div key={copy} className="flex shrink-0 gap-4" aria-hidden={copy === 1}>
                {CLIENT_IDENTITIES.map((identity) => (
                  <a
                    key={`${copy}-${identity.host}`}
                    href={`https://${identity.host}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="group client-rail-card flex w-[250px] shrink-0 items-center gap-3 rounded-2xl border border-white/10 bg-white/[0.05] p-3 transition hover:border-brand-400/50 hover:bg-white/[0.09] sm:w-[280px]"
                  >
                    <div className="shrink-0">
                      <LogoStage identity={identity} websiteUrl={`https://${identity.host}`} size="small" />
                    </div>
                    <div className="min-w-0">
                      <p className="truncate font-display text-[12px] font-semibold text-white transition group-hover:text-brand-200">
                        {identity.name}
                      </p>
                      <p className="mt-1 truncate font-mono text-[9px] text-white/40">{identity.host}</p>
                      <span className="mt-1.5 inline-flex items-center gap-1 font-mono text-[8px] uppercase tracking-[0.16em] text-brand-300">
                        Visit site <ArrowUpRight className="h-2.5 w-2.5" />
                      </span>
                    </div>
                  </a>
                ))}
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
