import { Link } from 'react-router-dom';
import { ArrowRight, Clock3, Wallet } from 'lucide-react';
import { useSite } from '../lib/site';
import { usePageMeta } from '../lib/seo';
import { Reveal } from '../components/Reveal';
import { SectionHeading } from '../components/UI';
import { ServiceGlyph } from '../components/Graphics';
import { CinemaBand } from '../components/CinemaBand';
import { REELS } from '../lib/media';

export function Pricing() {
  usePageMeta(
    'Pricing and Investment | Reagansoft Innovation',
    'Clear, practical pricing for software, websites, systems, AI and digital solutions. Review published Uganda market prices and request a written quotation.',
  );
  const { settings, services, loading } = useSite();
  const featuredServices = services.slice(0, 6);

  return (
    <>
      <section className="relative overflow-hidden bg-navy-950 pb-20 pt-16 text-white sm:pt-20">
        <div className="aurora" />
        <div className="pointer-events-none absolute inset-0 bg-grid-dark opacity-35" />
        <div className="pointer-events-none absolute right-[-8%] top-10 h-72 w-72 rounded-full bg-brand-500/20 blur-3xl" />
        <div className="pointer-events-none absolute left-[10%] top-24 h-56 w-56 rounded-full bg-gold-500/10 blur-3xl" />
        <div className="container-x relative">
          <span className="eyebrow text-brand-300">Pricing and Investment</span>
          <h1 className="h1 mt-4 max-w-4xl text-white">Honest pricing for work that truly moves your business forward.</h1>
          <p className="mt-5 max-w-2xl text-[1.02rem] leading-relaxed text-white/70">
            Whether you are launching something new or bringing AI and robotics into your operations, we will help you choose a path that feels clear, exciting, and right for your goals.
          </p>
          <p className="mt-7 font-mono text-[10px] uppercase tracking-[0.18em] text-white/45">Published prices in Ugandan shillings · confirmed timelines per service</p>
        </div>
      </section>

      <CinemaBand
        eyebrow="Studio reel and Pricing"
        title="Premium work, explained with care."
        lead="Every investment brings you a thoughtful team, beautiful engineering, and support that stays close after launch."
        slides={REELS.pricing}
        to="/contact"
        cta="Talk to our team"
      />

      <section className="py-16 sm:py-20">
        <div className="container-x">
          <Reveal>
            <SectionHeading
              align="center"
              eyebrow="Six core services"
              title="Clear starting prices. Real delivery estimates."
              lead="These figures and timelines come from the service catalogue. Final scope and a written quotation are confirmed before work begins."
            />
          </Reveal>

          <div className="mt-12 grid gap-5 md:grid-cols-2 xl:grid-cols-3">
            {loading && featuredServices.length === 0 && [0, 1, 2, 3, 4, 5].map((item) => (
              <div key={item} className="h-64 animate-pulse rounded-3xl border border-brand-100 bg-brand-50/50" aria-hidden="true" />
            ))}
            {!loading && featuredServices.length === 0 && (
              <div className="rounded-3xl border border-dashed border-brand-200 bg-brand-50/40 px-6 py-12 text-center md:col-span-2 xl:col-span-3">
                <h2 className="font-display text-lg font-semibold text-navy-900">Pricing is temporarily unavailable.</h2>
                <p className="mt-2 text-sm text-ink-muted">Contact our team for a current written quotation.</p>
                <Link to="/contact" className="btn-primary mt-5">Talk to the team <ArrowRight className="h-4 w-4" /></Link>
              </div>
            )}
            {featuredServices.map((service, index) => (
              <Reveal key={service.id} delay={index * 60}>
                <article className="card card-hover flex h-full flex-col p-6">
                  <div className="flex items-start justify-between gap-4">
                    <span className="grid h-12 w-12 place-items-center rounded-2xl bg-brand-50 text-brand-600 ring-1 ring-brand-100">
                      <ServiceGlyph name={service.icon} className="h-6 w-6" />
                    </span>
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-brand-50 px-3 py-1.5 text-[10px] font-semibold text-brand-700">
                      <Clock3 className="h-3.5 w-3.5" />
                      {service.delivery_days !== null ? `${service.delivery_days} days` : 'Scope dependent'}
                    </span>
                  </div>
                  <h2 className="mt-5 font-display text-lg font-semibold text-navy-900">{service.name}</h2>
                  <p className="mt-2 flex-1 text-[13px] leading-relaxed text-ink-muted">{service.description}</p>
                  <div className="mt-5 border-t border-brand-50 pt-4">
                    <p className="font-mono text-[9px] uppercase tracking-[0.16em] text-ink-faint">Published price</p>
                    <p className="mt-1 font-display text-lg font-semibold text-brand-700">{service.price_display}</p>
                    <Link to={`/services/${service.slug}`} className="btn-ghost btn-sm mt-4">
                      Service details <ArrowRight className="h-3.5 w-3.5" />
                    </Link>
                  </div>
                </article>
              </Reveal>
            ))}
          </div>
          <p className="mt-6 text-center text-[11px] text-ink-faint">
            These are catalogue prices and delivery estimates. Final scope, schedule and quotation are confirmed in writing before work begins.
          </p>
          <div className="mt-6 text-center">
            <Link to="/services" className="inline-flex items-center gap-2 text-sm font-semibold text-brand-700 hover:text-brand-800">
              Browse every service <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </section>

      <section className="py-16 sm:py-20">
        <div className="container-x grid gap-8 lg:grid-cols-[1fr_1fr]">
          <Reveal>
            <div className="rounded-3xl border border-brand-100 bg-white p-6 shadow-soft">
              <div className="flex items-center gap-3">
                <span className="grid h-11 w-11 place-items-center rounded-2xl bg-emerald-50 text-emerald-600"><Wallet className="h-5 w-5" /></span>
                <div>
                  <h2 className="font-display text-lg font-semibold text-navy-900">A clear, comfortable payment plan</h2>
                  <p className="text-[11px] text-ink-muted">Transparent milestones and written agreements.</p>
                </div>
              </div>
              <ol className="mt-5 space-y-4">
                {[
                  ['Discovery and proposal', 'We review your needs, define the scope, and share a clear written proposal.'],
                  ['Project kickoff', 'A 75% first payment confirms the project and allows work to begin.'],
                  ['Build and review', 'You review progress through demos and feedback at agreed milestones.'],
                  ['Launch and handover', 'We train your team, launch the solution, and the final 25% is due at handover.'],
                ].map(([title, text], index) => (
                  <li key={title} className="flex gap-3">
                    <span className="grid h-7 w-7 shrink-0 place-items-center rounded-full bg-brand-50 font-mono text-[10px] font-bold text-brand-700">{index + 1}</span>
                    <div>
                      <p className="text-[12.5px] font-semibold text-navy-900">{title}</p>
                      <p className="mt-0.5 text-[11.5px] leading-relaxed text-ink-muted">{text}</p>
                    </div>
                  </li>
                ))}
              </ol>
            </div>
          </Reveal>
                    <Reveal delay={100}>
            <div className="flex h-full flex-col justify-center rounded-3xl bg-navy-950 p-8 text-white">
              <span className="eyebrow text-brand-300">Ready when you are</span>
              <h2 className="h2 mt-3 text-white">Let us scope the right solution for your business.</h2>
              <p className="mt-4 max-w-xl text-sm leading-relaxed text-white/65">
                Call us on {settings.company_phone} or {settings.company_phone_alt}. You can also reach us on WhatsApp or send a message through the contact form for a clear, practical response.
              </p>
              <div className="mt-6 flex flex-wrap gap-3">
                <Link to="/contact" className="btn-primary">Book a consultation <ArrowRight className="h-4 w-4" /></Link>
                <a href={`https://wa.me/${(settings.company_whatsapp || settings.company_phone).replace(/\D/g, "")}`} target="_blank" rel="noreferrer" className="btn border border-white/15 bg-white/5 text-white hover:bg-white/10">Chat on WhatsApp</a>
              </div>
            </div>
          </Reveal>
        </div>
      </section>
    </>
  );
}
