import { lazy, Suspense } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  ArrowUpRight,
  BadgeCheck,
  Check,
  CircleDollarSign,
  Clock3,
  Compass,
  HeartHandshake,
  Layers3,
  LifeBuoy,
  MapPin,
  Quote,
  Rocket,
  ShieldCheck,
  Sparkles,
  Star,
  Workflow,
} from 'lucide-react';
import { useSite } from '../lib/site';
import { usePageMeta } from '../lib/seo';
import { Reveal } from '../components/Reveal';
import { Tilt } from '../components/Tilt';
import { ProjectCover, ServiceGlyph, IndustryGlyph } from '../components/Graphics';
import { ProjectShowcase } from '../components/ProjectShowcase';
import { Badge, SectionHeading } from '../components/UI';
import { moneyBoth, usdRate } from '../lib/format';
import { CAPABILITY_GALLERY, clientForUrl, frameFit, media, mediaAlt, MEDIA, MEDIA_ALT } from '../lib/media';
import { cn } from '../lib/cn';

const LiveShowcase = lazy(() =>
  import('../components/LiveShowcase').then((module) => ({ default: module.LiveShowcase })),
);

const industries = [
  { key: 'commerce', label: 'Retail and commerce' },
  { key: 'education', label: 'Schools and training' },
  { key: 'health', label: 'Health and clinics' },
  { key: 'logistics', label: 'Logistics and field teams' },
  { key: 'hospitality', label: 'Hospitality' },
  { key: 'agriculture', label: 'Agriculture' },
  { key: 'government', label: 'Public sector' },
  { key: 'ngos', label: 'NGOs and community' },
];

const values = [
  {
    icon: Compass,
    title: 'Built around your real goals',
    text: 'We listen first, then shape software, AI, and robotics that fit the way your team works and the future you want to create.',
  },
  {
    icon: Workflow,
    title: 'One caring team, end to end',
    text: 'Strategy, design, engineering, deployment, and training stay with the same people who know your name and answer your calls.',
  },
  {
    icon: ShieldCheck,
    title: 'Safe, reliable, and ready to grow',
    text: 'Every solution is built with security, quality checks, and clear handover so you can trust it from day one.',
  },
  {
    icon: LifeBuoy,
    title: 'Support that stays close',
    text: 'After launch we keep improving, monitoring, and guiding your team so your technology keeps delivering value.',
  },
];

const process = [
  { step: '01', title: 'Listen', text: 'We learn about your goals, your people, and the challenge you want to solve.' },
  { step: '02', title: 'Design', text: 'We shape a clear solution, visual direction, and plan you can feel confident about.' },
  { step: '03', title: 'Build', text: 'We engineer in visible steps, sharing demos so you always know what is coming next.' },
  { step: '04', title: 'Launch', text: 'We test carefully, train your team, and go live with calm, hands on support.' },
  { step: '05', title: 'Grow', text: 'We stay with you, improving performance and adding new possibilities over time.' },
];

const stack = ['React', 'TypeScript', 'PHP 8', 'MySQL', 'Flutter', 'Python', 'AI Agents', 'Robotics', 'Cloud', 'Mobile Money', 'REST APIs', 'Analytics'];

export function Home() {
  usePageMeta(
    'Reagansoft Innovation Limited, Software, AI, and Robotics in Jinja, Uganda',
    'Reagansoft Innovation builds custom software, AI automation, and business robotics that help Ugandan organisations grow with confidence.',
  );

  const { settings, services, portfolio, stats } = useSite();
  const rate = usdRate(settings.usd_rate);
  const featured = services.slice(0, 6);
  const work = portfolio.slice(0, 3);

  return (
    <>
      {/* Live TV-style showcase */}
      <Suspense fallback={<div className="min-h-[560px] bg-navy-950 sm:min-h-[700px] lg:min-h-[760px]" />}>
        <LiveShowcase services={services} stats={stats} />
      </Suspense>

      <ProjectShowcase projects={portfolio} />

      <section className="relative overflow-hidden bg-navy-950 text-white">
        <div className="container-x relative py-6">
          <div className="flex flex-wrap items-center gap-4 rounded-2xl border border-white/10 bg-white/[0.04] px-5 py-4 backdrop-blur">
            <span className="font-mono text-[9px] uppercase tracking-[0.2em] text-white/35">Who we build for</span>
            <div className="flex flex-1 flex-wrap items-center gap-x-6 gap-y-2">
              {industries.map((industry) => (
                <Link
                  key={industry.key}
                  to="/services"
                  className="group inline-flex items-center gap-2 text-[12px] font-medium text-white/55 transition hover:text-white"
                >
                  <span className="transition group-hover:text-brand-300"><IndustryGlyph kind={industry.key} /></span> {industry.label}
                </Link>
              ))}
            </div>
            <span className="inline-flex items-center gap-1.5 font-mono text-[9px] uppercase tracking-[0.18em] text-white/30">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" /> Taking new projects in 2026
            </span>
          </div>
        </div>
      </section>

      {/* Solutions */}
      <section className="relative py-20 sm:py-24">
        <div className="container-x">
          <div className="flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
            <Reveal>
              <SectionHeading
                eyebrow="What we do"
                title={
                  <>
                    Intelligent technology,<br className="hidden sm:block" /> built with a human touch.
                  </>
                }
                lead="From beautiful websites to AI automation and business robotics, we bring your ideas to life with care, clarity, and world class engineering."
              />
            </Reveal>
            <Reveal delay={100}>
              <Link to="/services" className="btn-ghost btn-sm">
                Explore all services <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </Reveal>
          </div>

          <div className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {(featured.length ? featured : services.slice(0, 6)).map((service, index) => (
              <Reveal key={service.id} delay={index * 60}>
                <Link to={`/services/${service.slug}`} className="card card-hover group flex h-full flex-col p-6">
                  <div className="flex items-start justify-between">
                    <span className="grid h-12 w-12 place-items-center rounded-2xl bg-brand-50 text-brand-600 ring-1 ring-brand-100 transition duration-300 group-hover:bg-brand-600 group-hover:text-white">
                      <ServiceGlyph name={service.icon} className="h-6 w-6" />
                    </span>
                    <ArrowUpRight className="h-4 w-4 text-ink-faint transition group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-brand-600" />
                  </div>
                  <h3 className="mt-5 font-display text-lg font-semibold leading-snug text-navy-900">{service.name}</h3>
                  <p className="mt-2 flex-1 text-sm leading-relaxed text-ink-muted">{service.description}</p>
                  <div className="mt-5 flex items-center justify-between border-t border-brand-50 pt-4">
                    <span className="font-mono text-[11px] font-semibold text-brand-700">{service.price_short}</span>
                    {service.delivery_days ? (
                      <span className="inline-flex items-center gap-1 text-[11px] text-ink-faint">
                        <Clock3 className="h-3 w-3" /> {service.delivery_days} days
                      </span>
                    ) : (
                      <span className="text-[11px] text-ink-faint">Scoped per project</span>
                    )}
                  </div>
                </Link>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <section className="relative overflow-hidden bg-navy-950 text-white">
        <div className="pointer-events-none absolute inset-0 bg-grid-dark opacity-25" />
        <div className="pointer-events-none absolute -right-20 top-12 h-80 w-80 rounded-full bg-brand-500/20 blur-3xl" />
        <div className="container-x relative py-20 sm:py-24">
          <div className="flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
            <Reveal>
              <SectionHeading
                dark
                eyebrow="Capabilities"
                title="Every digital discipline, one studio."
                lead="Websites, custom systems, AI assistants, secure integrations and interactive products, designed and engineered under one roof."
              />
            </Reveal>
            <Reveal delay={100}>
              <Link to="/services" className="btn inline-flex justify-center border border-white/20 bg-white/5 text-white backdrop-blur hover:bg-white/10">
                Explore all services <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </Reveal>
          </div>

          <div className="mt-12 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {CAPABILITY_GALLERY.map((tile, index) => (
              <Reveal key={tile.key} delay={(index % 8) * 45}>
                <Link
                  to={tile.to}
                  className="group relative block overflow-hidden rounded-2xl border border-white/10 bg-white/[0.04] transition duration-300 hover:-translate-y-1 hover:border-brand-400/50 hover:bg-white/[0.08]"
                >
                  <div className="media-glow relative aspect-[16/10] overflow-hidden bg-navy-900">
                    <img
                      src={media(tile.key)}
                      alt={mediaAlt(tile.key)}
                      className={cn('h-full w-full transition duration-700 group-hover:scale-[1.06]', frameFit(MEDIA[tile.key]))}
                      loading="lazy"
                      decoding="async"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-navy-950/85 via-navy-950/10 to-transparent" />
                    <span className="absolute left-3 top-3 rounded-full border border-white/15 bg-navy-950/75 px-2.5 py-1 font-mono text-[8px] uppercase tracking-[0.18em] text-brand-200 backdrop-blur">
                      {tile.label}
                    </span>
                  </div>
                  <div className="flex items-center justify-between gap-2 px-4 py-3">
                    <span className="font-display text-[13px] font-semibold text-white">{tile.title}</span>
                    <ArrowUpRight className="h-3.5 w-3.5 shrink-0 text-white/40 transition group-hover:text-brand-300" />
                  </div>
                </Link>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* Why us */}
      <section className="relative overflow-hidden bg-brand-50/50 py-20 sm:py-24">
        <div className="pointer-events-none absolute -right-24 top-10 h-72 w-72 rounded-full bg-brand-200/40 blur-3xl" />
        <div className="container-x relative grid gap-14 lg:grid-cols-[0.9fr_1.1fr]">
          <Reveal>
            <SectionHeading
              eyebrow="Why Reagansoft"
              title="A partner who cares about the whole picture."
              lead="We are a Ugandan studio with a global mindset. We bring together software, AI, and robotics with honest guidance, clear communication, and solutions your team can truly own."
            />
            <div className="mt-8 space-y-3">
              {[
                'Clear scope, transparent milestones, and no surprise invoices',
                'You own your source code, data, and hosting accounts',
                'Friendly training and documentation with every delivery',
              ].map((item) => (
                <div key={item} className="flex items-start gap-3 text-sm text-ink-soft">
                  <span className="mt-0.5 grid h-5 w-5 shrink-0 place-items-center rounded-full bg-emerald-100 text-emerald-600">
                    <Check className="h-3 w-3" strokeWidth={3} />
                  </span>
                  {item}
                </div>
              ))}
            </div>
            <Link to="/about" className="btn-dark btn-sm mt-8">
              Meet the studio <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </Reveal>

          <div className="grid gap-4 sm:grid-cols-2">
            {values.map((value, index) => (
              <Reveal key={value.title} delay={index * 70}>
                <div className="card h-full p-6">
                  <span className="grid h-11 w-11 place-items-center rounded-2xl bg-navy-900 text-brand-300">
                    <value.icon className="h-5 w-5" />
                  </span>
                  <h3 className="mt-4 font-display text-[15px] font-semibold text-navy-900">{value.title}</h3>
                  <p className="mt-2 text-[13px] leading-relaxed text-ink-muted">{value.text}</p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* Inside the studio */}
      <section className="relative overflow-hidden bg-white py-20 sm:py-24">
        <div className="pointer-events-none absolute -left-24 top-24 h-72 w-72 rounded-full bg-brand-100/50 blur-3xl" />
        <div className="container-x relative">
          <div className="flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
            <Reveal>
              <SectionHeading
                eyebrow="Inside the studio"
                title="Design, engineering, and innovation under one roof."
                lead="From the first idea to the final launch, the same caring team designs, builds, and supports the digital experiences your customers will love."
              />
            </Reveal>
            <Reveal delay={100}>
              <Link to="/about" className="btn-ghost btn-sm">
                Meet the studio <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </Reveal>
          </div>

          <div className="mt-12 grid gap-4 lg:grid-cols-12">
            <Reveal className="lg:col-span-7">
              <figure className="media-glow group relative h-full overflow-hidden rounded-3xl border border-brand-100 bg-navy-950">
                <img
                  src={media('teamFieldwork')}
                  alt={MEDIA_ALT.teamFieldwork}
                  className="h-full min-h-[320px] w-full object-cover transition duration-700 group-hover:scale-[1.03]"
                  loading="lazy"
                  decoding="async"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-navy-950 via-navy-950/25 to-transparent" />
                <figcaption className="absolute inset-x-0 bottom-0 flex flex-wrap items-end justify-between gap-3 p-6 text-white">
                  <div>
                    <p className="font-mono text-[9px] uppercase tracking-[0.2em] text-brand-300">Field team · Mbarara</p>
                    <p className="mt-1 font-display text-lg font-semibold">We visit real workplaces and build around how teams operate.</p>
                  </div>
                  <span className="rounded-full border border-white/20 bg-white/10 px-3 py-1.5 font-mono text-[9px] uppercase tracking-[0.16em] text-white/80 backdrop-blur">
                    Live studio
                  </span>
                </figcaption>
              </figure>
            </Reveal>

            <div className="grid gap-4 sm:grid-cols-2 lg:col-span-5">
              <Reveal delay={80}>
                <figure className="media-glow group relative h-full overflow-hidden rounded-3xl border border-brand-100 bg-brand-50">
                  <img
                    src={media('branding')}
                    alt={MEDIA_ALT.branding}
                    className="h-full min-h-[170px] w-full object-cover transition duration-700 group-hover:scale-[1.04]"
                    loading="lazy"
                    decoding="async"
                  />
                  <figcaption className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-navy-950/90 to-transparent p-4 text-white">
                    <p className="font-mono text-[8px] uppercase tracking-[0.18em] text-brand-300">Product design</p>
                    <p className="mt-0.5 text-[12px] font-semibold">Interfaces before code</p>
                  </figcaption>
                </figure>
              </Reveal>

              <Reveal delay={140}>
                <figure className="media-glow group relative h-full overflow-hidden rounded-3xl border border-brand-100 bg-brand-50">
                  <img
                    src={media('code')}
                    alt={MEDIA_ALT.code}
                    className="h-full min-h-[170px] w-full object-cover transition duration-700 group-hover:scale-[1.04]"
                    loading="lazy"
                    decoding="async"
                  />
                  <figcaption className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-navy-950/90 to-transparent p-4 text-white">
                    <p className="font-mono text-[8px] uppercase tracking-[0.18em] text-brand-300">Engineering</p>
                    <p className="mt-0.5 text-[12px] font-semibold">Code you can inherit</p>
                  </figcaption>
                </figure>
              </Reveal>

              <Reveal delay={200} className="sm:col-span-2">
                <figure className="group relative overflow-hidden rounded-3xl border border-brand-100 bg-white p-4 sm:flex sm:items-center sm:gap-5">
                  <span className="media-glow block overflow-hidden rounded-2xl sm:w-24 sm:shrink-0">
                    <img
                      src={media('mobileCore')}
                      alt={MEDIA_ALT.mobileCore}
                      className="h-36 w-full object-cover sm:h-24 sm:w-full"
                      loading="lazy"
                      decoding="async"
                    />
                  </span>
                  <figcaption className="mt-3 sm:mt-0">
                    <p className="font-mono text-[8px] uppercase tracking-[0.18em] text-brand-600">Mobile core</p>
                    <p className="mt-1 font-display text-[13.5px] font-semibold text-navy-900">One product, every screen.</p>
                    <p className="mt-1 text-[11.5px] leading-relaxed text-ink-muted">
                      Responsive web, Android and iOS built from a shared, secure core.
                    </p>
                  </figcaption>
                </figure>
              </Reveal>
            </div>
          </div>

          <Reveal delay={160}>
            <div className="media-glow mt-4 overflow-hidden rounded-3xl border border-brand-100 bg-navy-950">
              <div className="grid items-center gap-0 md:grid-cols-[0.9fr_1.1fr]">
                <img
                  src={media('technology')}
                  alt={MEDIA_ALT.technology}
                  className="h-48 w-full object-cover md:h-full md:min-h-[180px]"
                  loading="lazy"
                  decoding="async"
                />
                <div className="p-6 text-white sm:p-8">
                  <span className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-3 py-1.5 font-mono text-[9px] uppercase tracking-[0.18em] text-white/60">
                    <Layers3 className="h-3 w-3" /> The technology we use
                  </span>
                  <h3 className="mt-4 font-display text-xl font-semibold">Readable code, proven stacks.</h3>
                  <p className="mt-2 max-w-lg text-[12.5px] leading-relaxed text-white/55">
                    TypeScript, React, PHP 8, MySQL and Flutter, chosen because they are reliable to run, easy to hire for and simple
                    to maintain long after handover.
                  </p>
                  <div className="mt-4 flex flex-wrap gap-2">
                    {['TypeScript', 'React', 'PHP 8', 'MySQL', 'Flutter', 'REST APIs'].map((item) => (
                      <span key={item} className="rounded-full border border-white/15 bg-white/5 px-3 py-1 text-[10.5px] font-medium text-white/70">
                        {item}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      {/* Work */}
      <section className="py-20 sm:py-24">
        <div className="container-x">
          <div className="flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
            <Reveal>
              <SectionHeading
                eyebrow="Selected work"
                title="Systems in production, not just concepts."
                lead="A snapshot of platforms we have designed, built and handed over to teams who use them every day."
              />
            </Reveal>
            <Reveal delay={100}>
              <Link to="/portfolio" className="btn-ghost btn-sm">
                View portfolio <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </Reveal>
          </div>

          <div className="mt-12 grid gap-5 md:grid-cols-3">
            {(work.length ? work : portfolio.slice(0, 3)).map((project, index) => {
              const identity = clientForUrl(project.website_url);
              return (
                <Reveal key={project.id} delay={index * 80}>
                  <div className="group block overflow-hidden rounded-3xl border border-brand-100 bg-white shadow-soft transition duration-300 hover:-translate-y-1 hover:shadow-lift">
                    <Link to={`/portfolio/${project.id}`} className="relative block" aria-label={`Case study: ${project.title}`}>
                      <ProjectCover cover={project.cover_art} className="aspect-[4/3] w-full" />
                      {identity && (
                        <span
                          className={cn(
                            'absolute bottom-3 left-3 flex h-16 w-24 items-center justify-center rounded-xl border p-2 backdrop-blur-md',
                            identity.surface === 'dark'
                              ? 'border-white/20 bg-navy-950/85'
                              : 'border-white/70 bg-white/95',
                          )}
                        >
                          <img
                            src={media(identity.logo)}
                            alt={mediaAlt(identity.logo)}
                            className="max-h-full max-w-full object-contain"
                            loading="lazy"
                            decoding="async"
                          />
                        </span>
                      )}
                    </Link>
                    <div className="p-5">
                      <div className="flex items-center gap-2">
                        <Badge tone="blue">{project.service ?? 'Custom build'}</Badge>
                        <span className="font-mono text-[9px] uppercase tracking-widest text-ink-faint">{project.ref_no}</span>
                      </div>
                      <Link to={`/portfolio/${project.id}`}>
                        <h3 className="mt-3 line-clamp-2 font-display text-[15px] font-semibold leading-snug text-navy-900 transition group-hover:text-brand-700">
                          {project.title}
                        </h3>
                        <p className="mt-2 line-clamp-2 text-[12.5px] leading-relaxed text-ink-muted">{project.description}</p>
                      </Link>
                      <div className="mt-4 flex flex-wrap items-center justify-between gap-2">
                        <Link to={`/portfolio/${project.id}`} className="inline-flex items-center gap-1 text-[11px] font-semibold text-brand-700">
                          Read case study <ArrowUpRight className="h-3 w-3" />
                        </Link>
                        {project.website_url && (
                          <a
                            href={project.website_url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-700 hover:text-emerald-800"
                          >
                            Live site <ArrowUpRight className="h-3 w-3" />
                          </a>
                        )}
                      </div>
                    </div>
                  </div>
                </Reveal>
              );
            })}
          </div>
        </div>
      </section>

      {/* Administration system */}
      <section className="relative overflow-hidden border-y border-brand-100 bg-brand-50/40 py-20 sm:py-24">
        <div className="container-x">
          <div className="grid items-center gap-12 lg:grid-cols-[0.92fr_1.08fr]">
            <Reveal>
              <SectionHeading
                eyebrow="Reagansoft administration system"
                title="One console for the whole operation."
                lead="Projects, clients, quotations, invoices, payments, tasks and reports live in the same secure workspace, so every team sees the same truth."
              />
              <div className="mt-8 space-y-3">
                {[
                  { icon: Layers3, title: 'Project command centre', text: 'Milestones, tasks, files and progress behind one clear status view.' },
                  { icon: CircleDollarSign, title: 'Finance you can audit', text: 'Quotations, invoices, receipts and expenses reconciled against real records.' },
                  { icon: ShieldCheck, title: 'Role-based access', text: 'Clients, staff and administrators only see what their role permits.' },
                  { icon: Workflow, title: 'Built around your workflow', text: 'Fields, stages and approvals shaped to how your organisation already works.' },
                ].map((item) => (
                  <div key={item.title} className="flex gap-3 rounded-2xl border border-brand-100 bg-white p-4">
                    <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-navy-900 text-brand-300">
                      <item.icon className="h-5 w-5" />
                    </span>
                    <div>
                      <p className="text-[13px] font-semibold text-navy-900">{item.title}</p>
                      <p className="mt-0.5 text-[12px] leading-relaxed text-ink-muted">{item.text}</p>
                    </div>
                  </div>
                ))}
              </div>
              <Link to="/services/business-systems" className="btn-dark btn-sm mt-7">
                Explore business systems <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </Reveal>

            <Reveal delay={100}>
              <Tilt className="relative">
                <figure className="overflow-hidden rounded-3xl border border-brand-100 bg-white p-2.5 shadow-lift">
                  <div className="media-glow overflow-hidden rounded-2xl">
                    <img
                      src={media('administration')}
                      alt={MEDIA_ALT.administration}
                      className="aspect-[16/11] w-full object-cover"
                      loading="lazy"
                      decoding="async"
                    />
                  </div>
                </figure>
                <div className="absolute -bottom-5 left-5 right-5 grid grid-cols-3 gap-2 rounded-2xl border border-brand-100 bg-white/95 p-3 shadow-soft backdrop-blur sm:left-8 sm:right-8">
                  {[
                    ['Projects', stats.projects ? String(stats.projects) : 'Live'],
                    ['Team roles', '3'],
                    ['Audit trail', 'On'],
                  ].map(([label, value]) => (
                    <div key={label} className="text-center">
                      <p className="font-mono text-[8px] uppercase tracking-[0.16em] text-ink-faint">{label}</p>
                      <p className="mt-0.5 font-display text-[13px] font-semibold text-navy-900">{value}</p>
                    </div>
                  ))}
                </div>
              </Tilt>
            </Reveal>
          </div>
        </div>
      </section>

      {/* Process */}
      <section className="relative overflow-hidden bg-navy-950 py-20 text-white sm:py-24">
        <div className="pointer-events-none absolute inset-0 bg-grid-dark opacity-30" />
        <div className="pointer-events-none absolute left-1/3 top-0 h-72 w-72 rounded-full bg-brand-500/20 blur-3xl" />
        <div className="container-x relative">
          <Reveal>
            <SectionHeading
              eyebrow="How we work"
              title="A calm, visible path from idea to launch."
              lead="No black boxes. You see the plan, the progress and the decisions at every stage."
              dark
            />
          </Reveal>

          <div className="mt-14 grid gap-4 md:grid-cols-5">
            {process.map((item, index) => (
              <Reveal key={item.step} delay={index * 70}>
                <div className="group relative h-full rounded-2xl border border-white/10 bg-white/[0.04] p-5 transition hover:border-brand-400/40 hover:bg-white/[0.07]">
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-[11px] font-semibold tracking-widest text-brand-300">{item.step}</span>
                    <span className="h-1.5 w-1.5 rounded-full bg-brand-400/50 transition group-hover:bg-brand-300" />
                  </div>
                  <h3 className="mt-4 font-display text-base font-semibold text-white">{item.title}</h3>
                  <p className="mt-2 text-[12px] leading-relaxed text-white/50">{item.text}</p>
                </div>
              </Reveal>
            ))}
          </div>

          <Reveal delay={200}>
            <div className="mt-10 flex flex-wrap items-center gap-3">
              <Link to="/process" className="btn-primary btn-sm">
                See the full process <ArrowRight className="h-3.5 w-3.5" />
              </Link>
              <span className="text-[12px] text-white/40">Typical first release: 3-10 weeks depending on scope.</span>
            </div>
          </Reveal>
        </div>
      </section>

      {/* Commitments + stack */}
      <section className="py-20 sm:py-24">
        <div className="container-x grid gap-12 lg:grid-cols-2">
          <Reveal>
            <SectionHeading
              eyebrow="Our commitments"
              title="Clear terms. Real accountability."
              lead="The things clients tell us matter most, written down and treated as part of the product."
            />
            <div className="mt-8 space-y-3">
              {[
                { icon: CircleDollarSign, title: 'Transparent pricing', text: 'Your first payment is 75% of the written quote, with the remaining 25% due at handover. No hidden fees.' },
                { icon: BadgeCheck, title: 'Quality gates', text: 'Peer review, responsive checks and a launch checklist on every release.' },
                { icon: HeartHandshake, title: 'Local support', text: 'A team in Jinja you can call, meet or WhatsApp during working hours.' },
              ].map((item) => (
                <div key={item.title} className="flex gap-4 rounded-2xl border border-brand-100 bg-white p-4">
                  <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-brand-50 text-brand-600">
                    <item.icon className="h-5 w-5" />
                  </span>
                  <div>
                    <h3 className="text-sm font-semibold text-navy-900">{item.title}</h3>
                    <p className="mt-0.5 text-[12.5px] leading-relaxed text-ink-muted">{item.text}</p>
                  </div>
                </div>
              ))}
            </div>
          </Reveal>

          <Reveal delay={120}>
            <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-brand-600 to-navy-900 p-7 text-white shadow-lift">
              <div className="pointer-events-none absolute inset-0 bg-grid-dark opacity-40" />
              <div className="relative">
                <span className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-1.5 font-mono text-[9px] uppercase tracking-[0.18em] text-white/70">
                  <Sparkles className="h-3 w-3" /> Engineering stack
                </span>
                <h3 className="mt-5 font-display text-2xl font-semibold">Modern tools, boring reliability.</h3>
                <p className="mt-2 text-sm leading-relaxed text-white/65">
                  We choose proven technology that is easy to hire for, easy to host and easy to maintain after we hand over.
                </p>
                <div className="mt-6 flex flex-wrap gap-2">
                  {stack.map((item) => (
                    <span key={item} className="rounded-full border border-white/15 bg-white/5 px-3 py-1.5 text-[11px] font-medium text-white/75">
                      {item}
                    </span>
                  ))}
                </div>
                <div className="mt-8 grid grid-cols-2 gap-3">
                  <div className="rounded-2xl bg-white/10 p-4">
                    <p className="font-display text-2xl font-semibold">99.9%</p>
                    <p className="mt-0.5 text-[10px] uppercase tracking-widest text-white/45">Target uptime</p>
                  </div>
                  <div className="rounded-2xl bg-white/10 p-4">
                    <p className="font-display text-2xl font-semibold">&lt; 24h</p>
                    <p className="mt-0.5 text-[10px] uppercase tracking-widest text-white/45">Support response</p>
                  </div>
                </div>
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      {/* Mini FAQ */}
      <section className="border-y border-brand-100 bg-brand-50/40 py-20 sm:py-24">
        <div className="container-x grid gap-10 lg:grid-cols-[0.8fr_1.2fr]">
          <Reveal>
            <SectionHeading eyebrow="Before you ask" title="Straight answers." lead="A few of the questions we hear most often. The rest live on the FAQ page." />
            <Link to="/faq" className="btn-ghost btn-sm mt-6">
              All questions <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </Reveal>
          <div className="space-y-3">
            {[
              { q: 'How much does a project cost', a: `It depends on scope. Websites start at ${moneyBoth(5000000, settings.currency, rate)}, and management systems start at ${moneyBoth(40000000, settings.currency, rate)}. Every proposal is itemised.` },
              { q: 'How long will it take', a: 'A focused website can be ready in 2-4 weeks. Management systems usually take 6-12 weeks, delivered in usable increments rather than one big reveal.' },
              { q: 'Do you support the system after launch', a: 'Yes. Maintenance plans cover updates, backups, monitoring and small improvements, with a clear response window.' },
            ].map((item, index) => (
              <Reveal key={item.q} delay={index * 60}>
                <details className="group rounded-2xl border border-brand-100 bg-white p-5 open:shadow-soft">
                  <summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-sm font-semibold text-navy-900">
                    {item.q}
                    <span className="grid h-6 w-6 shrink-0 place-items-center rounded-full bg-brand-50 text-brand-600 transition group-open:rotate-45">+</span>
                  </summary>
                  <p className="mt-3 text-[13px] leading-relaxed text-ink-muted">{item.a}</p>
                </details>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-20 sm:py-24">
        <div className="container-x">
          <Reveal>
            <div className="relative overflow-hidden rounded-[32px] bg-navy-950 px-6 py-14 text-center text-white sm:px-12">
              <div className="aurora opacity-70" />
              <div className="pointer-events-none absolute inset-0 bg-grid-dark opacity-30" />
              <div className="relative mx-auto max-w-2xl">
                <span className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-3 py-1.5 font-mono text-[9px] uppercase tracking-[0.2em] text-white/55">
                  <MapPin className="h-3 w-3" /> {settings.company_address}
                </span>
                <h2 className="h2 mt-5 text-white">Let's build something your team will actually use.</h2>
                <p className="mx-auto mt-4 max-w-xl text-sm leading-relaxed text-white/60">
                  Tell us what is slowing you down. We will come back with a clear, honest plan, and a realistic budget.
                </p>
                <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
                  <Link to="/contact" className="btn-primary">
                    Book a discovery call <ArrowRight className="h-4 w-4" />
                  </Link>
                  <a href={`https://wa.me/${settings.company_whatsapp.replace(/[^\d]/g, '')}`} target="_blank" rel="noreferrer" className="btn border border-white/20 bg-white/5 text-white hover:bg-white/10">
                    WhatsApp us
                  </a>
                </div>
                <div className="mt-8 flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-[11px] text-white/40">
                  <span className="inline-flex items-center gap-1.5"><Clock3 className="h-3 w-3" /> {settings.company_hours}</span>
                  <span className="inline-flex items-center gap-1.5"><Star className="h-3 w-3 text-gold-400" /> Fixed scope before work starts</span>
                  <span className="inline-flex items-center gap-1.5"><Rocket className="h-3 w-3" /> {settings.company_founder}</span>
                </div>
              </div>
            </div>
          </Reveal>
        </div>
      </section>
    </>
  );
}
