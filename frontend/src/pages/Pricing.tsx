import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Calculator, Check, Clock3, Sparkles, Wallet } from 'lucide-react';
import { useSite } from '../lib/site';
import { usePageMeta } from '../lib/seo';
import { Reveal } from '../components/Reveal';
import { SectionHeading } from '../components/UI';
import { CinemaBand } from '../components/CinemaBand';
import { REELS } from '../lib/media';
import { cn } from '../lib/cn';

type Currency = 'UGX' | 'USD';

const tiers = [
  {
    name: 'Web and Mobile Launchpad',
    badge: 'A beautiful beginning',
    ugx: 1800000,
    usd: 500,
    timeline: '2 to 4 weeks',
    description: 'A warm and polished digital home for your business, built to earn trust and welcome customers from day one.',
    features: [
      'Modern Web or Mobile App engineering',
      'Secure, scalable backend architecture',
      'Integration of Mobile Money and Card payments',
      'Search Engine Optimization for visibility',
      'Three months of dedicated engineering care',
    ],
    cta: 'Choose Launchpad',
    popular: false,
  },
  {
    name: 'AI Automation Suite',
    badge: 'Most Popular',
    ugx: 3500000,
    usd: 950,
    timeline: '3 to 6 weeks',
    description: 'Give your business a smart helping hand that answers customers, follows up leads, and keeps work flowing around the clock.',
    features: [
      'Full Web or App development',
      'Integration of a custom trained AI Chatbot or Virtual Assistant',
      'Automated client follow ups and lead capture',
      'Seamless connection to your existing business tools',
      'Six months of priority support and system updates',
    ],
    cta: 'Choose AI Automation',
    popular: true,
  },
  {
    name: 'Custom Enterprise Software',
    badge: 'Built for growth',
    ugx: 7500000,
    usd: 2000,
    timeline: '6 to 12 weeks',
    description: 'A powerful system shaped around your real operations, bringing your team, data, and decisions into one clear place.',
    features: [
      'Bespoke software architecture built for your exact workflows',
      'Advanced database design and secure cloud hosting',
      'Custom API integrations and multi role access',
      'Dedicated project manager and engineering team',
      'One year of premium system monitoring and scaling',
    ],
    cta: 'Choose Enterprise Software',
    popular: false,
  },
  {
    name: 'Business Robotics and Deep AI Systems',
    badge: 'The future, built for you',
    ugx: 15000000,
    usd: 4000,
    timeline: '8 to 16 weeks',
    description: 'For bold organisations ready to lead with intelligent robotics and advanced AI that solve real world business challenges.',
    features: [
      'Custom AI model training and Autonomous Agent deployment',
      'Business Robotics integration and logic engineering',
      'Deep learning predictive analytics for business growth',
      'On site deployment and staff training in Uganda',
      'Continuous algorithm optimization and 24/7 technical partnership',
    ],
    cta: 'Choose Robotics and Deep AI',
    popular: false,
  },
] as const;

type EstimateOption = { id: string; label: string; ugx: number; usd: number; weeks: number; group: 'Software' | 'AI' | 'Robotics' };

const estimateOptions: EstimateOption[] = [
  { id: 'website', label: 'Business website or web app', ugx: 1800000, usd: 500, weeks: 3, group: 'Software' },
  { id: 'mobile', label: 'Mobile app for Android and iOS', ugx: 4500000, usd: 1200, weeks: 6, group: 'Software' },
  { id: 'payments', label: 'Mobile Money and card payments', ugx: 700000, usd: 190, weeks: 1, group: 'Software' },
  { id: 'dashboard', label: 'Admin dashboard and reports', ugx: 1200000, usd: 320, weeks: 2, group: 'Software' },
  { id: 'chatbot', label: 'AI chatbot or virtual assistant', ugx: 1800000, usd: 480, weeks: 3, group: 'AI' },
  { id: 'automation', label: 'AI workflow automation', ugx: 2200000, usd: 600, weeks: 3, group: 'AI' },
  { id: 'predictive', label: 'Predictive analytics and insights', ugx: 2800000, usd: 760, weeks: 4, group: 'AI' },
  { id: 'robotics', label: 'Business robotics integration', ugx: 9000000, usd: 2400, weeks: 8, group: 'Robotics' },
];

function formatMoney(amount: number, currency: Currency) {
  if (currency === 'USD') return `$${amount.toLocaleString('en-US')}`;
  return `UGX ${amount.toLocaleString('en-UG')}`;
}

export function Pricing() {
  usePageMeta(
    'Pricing and Investment | Reagansoft Innovation',
    'Clear, friendly pricing for software, AI automation, and business robotics. Explore packages in UGX or USD and estimate your project with confidence.',
  );
  const { settings } = useSite();
  const [currency, setCurrency] = useState<Currency>('UGX');
  const [selected, setSelected] = useState<string[]>(['website', 'chatbot']);

  const estimate = useMemo(() => {
    const chosen = estimateOptions.filter((option) => selected.includes(option.id));
    const ugx = chosen.reduce((sum, option) => sum + option.ugx, 0);
    const usd = chosen.reduce((sum, option) => sum + option.usd, 0);
    const weeks = chosen.length ? Math.max(2, Math.round(chosen.reduce((sum, option) => sum + option.weeks, 0) * 0.7)) : 0;
    return { ugx, usd, weeks, count: chosen.length };
  }, [selected]);

  function toggleOption(id: string) {
    setSelected((current) => (current.includes(id) ? current.filter((value) => value !== id) : [...current, id]));
  }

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
          <div className="mt-8 flex flex-wrap items-center gap-3">
            <div className="inline-flex rounded-full border border-white/15 bg-white/[0.06] p-1 backdrop-blur">
              {(['UGX', 'USD'] as Currency[]).map((option) => (
                <button
                  key={option}
                  type="button"
                  onClick={() => setCurrency(option)}
                  className={cn('rounded-full px-4 py-2 text-xs font-semibold transition', currency === option ? 'bg-white text-navy-900 shadow-soft' : 'text-white/70 hover:text-white')}
                >
                  {option}
                </button>
              ))}
            </div>
            <span className="text-[12px] text-white/50">Instant currency view. No surprises.</span>
          </div>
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
              eyebrow="Choose your path"
              title="Packages designed to meet you where you are."
              lead="Pick the option that feels closest to your vision. We will shape the details together and give you a clear written plan before we begin."
            />
          </Reveal>

          <div className="mt-12 grid gap-5 xl:grid-cols-4 lg:grid-cols-2">
            {tiers.map((tier, index) => (
              <Reveal key={tier.name} delay={index * 70}>
                <div className={cn('relative flex h-full flex-col rounded-3xl border p-6 transition duration-300', tier.popular ? 'border-brand-400/40 bg-navy-950 text-white shadow-[0_30px_90px_-35px_rgba(10,123,206,.7)]' : 'border-brand-100 bg-white shadow-soft hover:-translate-y-1 hover:shadow-lift')}>
                  {tier.popular && <span className="absolute -top-3 left-6 rounded-full bg-gold-500 px-3 py-1 font-mono text-[9px] font-bold uppercase tracking-[0.16em] text-navy-950">Most Popular</span>}
                  <p className={cn('font-mono text-[9px] uppercase tracking-[0.2em]', tier.popular ? 'text-brand-300' : 'text-brand-600')}>{tier.badge}</p>
                  <h2 className={cn('mt-3 font-display text-xl font-semibold leading-snug', tier.popular ? 'text-white' : 'text-navy-900')}>{tier.name}</h2>
                  <div className="mt-5">
                    <p className={cn('font-mono text-[10px] uppercase tracking-wider', tier.popular ? 'text-white/40' : 'text-ink-faint')}>Starting at</p>
                    <p className={cn('mt-1 font-display text-[2rem] font-semibold leading-none', tier.popular ? 'text-white' : 'text-navy-900')}>{formatMoney(currency === 'UGX' ? tier.ugx : tier.usd, currency)}</p>
                    <p className={cn('mt-2 text-[11px]', tier.popular ? 'text-white/45' : 'text-ink-muted')}>{currency === 'UGX' ? `About $${tier.usd.toLocaleString('en-US')}` : `About UGX ${tier.ugx.toLocaleString('en-UG')}`}</p>
                  </div>
                  <p className={cn('mt-4 text-[13px] leading-relaxed', tier.popular ? 'text-white/68' : 'text-ink-muted')}>{tier.description}</p>
                  <div className={cn('mt-4 inline-flex w-fit items-center gap-1.5 rounded-full px-3 py-1 text-[10px] font-semibold', tier.popular ? 'bg-white/10 text-brand-200' : 'bg-brand-50 text-brand-700')}>
                    <Clock3 className="h-3 w-3" /> Typical delivery {tier.timeline}
                  </div>
                  <ul className="mt-5 flex-1 space-y-2.5">
                    {tier.features.map((feature) => (
                      <li key={feature} className={cn('flex items-start gap-2 text-[12.5px]', tier.popular ? 'text-white/75' : 'text-ink-soft')}>
                        <Check className={cn('mt-0.5 h-3.5 w-3.5 shrink-0', tier.popular ? 'text-brand-300' : 'text-emerald-500')} strokeWidth={2.5} />
                        {feature}
                      </li>
                    ))}
                  </ul>
                  <Link to={`/contact?tier=${encodeURIComponent(tier.name)}&service=${encodeURIComponent(tier.name)}`} className={cn('mt-6 w-full', tier.popular ? 'btn bg-white text-navy-900 hover:bg-brand-50' : 'btn-primary')}>
                    {tier.cta} <ArrowRight className="h-4 w-4" />
                  </Link>
                </div>
              </Reveal>
            ))}
          </div>
          <p className="mt-6 text-center text-[11px] text-ink-faint">
            All prices are starting points and are shaped to your scope. USD figures are a friendly guide. Contracts are invoiced in UGX.
          </p>
        </div>
      </section>

      <section className="border-y border-brand-100 bg-brand-50/40 py-16 sm:py-20">
        <div className="container-x grid gap-10 lg:grid-cols-[0.95fr_1.05fr]">
          <Reveal>
            <span className="eyebrow">Project Cost Estimator</span>
            <h2 className="h2 mt-4">Shape your investment in a few clicks.</h2>
            <p className="mt-4 max-w-xl text-sm leading-relaxed text-ink-muted">
              Choose the features you need and see an instant estimated investment and delivery timeline. When it feels right, send it to us and we will prepare a thoughtful proposal.
            </p>
            <div className="mt-6 rounded-3xl border border-brand-100 bg-white p-5 shadow-soft">
              <div className="flex items-center gap-3">
                <span className="grid h-11 w-11 place-items-center rounded-2xl bg-brand-50 text-brand-600"><Calculator className="h-5 w-5" /></span>
                <div>
                  <p className="font-display text-base font-semibold text-navy-900">Your estimate</p>
                  <p className="text-[11px] text-ink-muted">A helpful starting point for planning.</p>
                </div>
              </div>
              <div className="mt-5 grid gap-3 sm:grid-cols-2">
                <div className="rounded-2xl bg-navy-950 p-4 text-white">
                  <p className="font-mono text-[9px] uppercase tracking-[0.16em] text-white/45">Estimated investment</p>
                  <p className="mt-2 font-display text-2xl font-semibold">{estimate.count ? formatMoney(currency === 'UGX' ? estimate.ugx : estimate.usd, currency) : formatMoney(0, currency)}</p>
                  <p className="mt-1 text-[11px] text-white/50">{estimate.count ? (currency === 'UGX' ? `About $${estimate.usd.toLocaleString('en-US')}` : `About UGX ${estimate.ugx.toLocaleString('en-UG')}`) : 'Select features to begin'}</p>
                </div>
                <div className="rounded-2xl border border-brand-100 bg-brand-50/60 p-4">
                  <p className="font-mono text-[9px] uppercase tracking-[0.16em] text-ink-faint">Estimated delivery</p>
                  <p className="mt-2 font-display text-2xl font-semibold text-navy-900">{estimate.count ? `${estimate.weeks} weeks` : 'Flexible'}</p>
                  <p className="mt-1 text-[11px] text-ink-muted">{estimate.count ? `${estimate.count} feature${estimate.count === 1 ? '' : 's'} selected` : 'Choose what matters most'}</p>
                </div>
              </div>
              <div className="mt-5 rounded-2xl border border-gold-500/20 bg-gold-500/10 p-4 text-[12px] leading-relaxed text-navy-900">
                <span className="inline-flex items-center gap-1.5 font-semibold"><Sparkles className="h-3.5 w-3.5 text-gold-600" /> Friendly note</span>
                <p className="mt-1 text-ink-soft">This estimate helps you plan. We will confirm the exact scope, timeline, and investment in a clear written proposal.</p>
              </div>
              <Link to={`/contact?service=${encodeURIComponent('Custom Project Estimate')}&tier=${encodeURIComponent(estimate.count ? `${estimate.count} selected features` : 'New project estimate')}&message=${encodeURIComponent(estimate.count ? `Hello Reagansoft team, I used the project cost estimator and selected: ${estimateOptions.filter((o) => selected.includes(o.id)).map((o) => o.label).join(', ')}. Estimated investment: ${formatMoney(currency === 'UGX' ? estimate.ugx : estimate.usd, currency)}. Estimated timeline: ${estimate.weeks} weeks. Please guide me on the best next step.` : 'Hello Reagansoft team, I would like help estimating my project.')}`} className="btn-primary mt-5 w-full">
                Request this estimate <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </Reveal>

          <Reveal delay={100}>
            <div className="rounded-3xl border border-brand-100 bg-white p-6 shadow-soft">
              <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-brand-600">Select features</p>
              <div className="mt-5 space-y-5">
                {(['Software', 'AI', 'Robotics'] as const).map((group) => (
                  <div key={group}>
                    <p className="mb-3 text-[12px] font-semibold text-navy-900">{group}</p>
                    <div className="space-y-2">
                      {estimateOptions.filter((option) => option.group === group).map((option) => {
                        const active = selected.includes(option.id);
                        return (
                          <button
                            key={option.id}
                            type="button"
                            onClick={() => toggleOption(option.id)}
                            className={cn('flex w-full items-center justify-between gap-4 rounded-2xl border px-4 py-3 text-left transition', active ? 'border-brand-300 bg-brand-50 shadow-[0_0_0_1px_rgba(10,123,206,.15)]' : 'border-brand-100 bg-white hover:border-brand-200 hover:bg-brand-50/40')}
                          >
                            <span className="flex items-start gap-3">
                              <span className={cn('mt-0.5 grid h-5 w-5 shrink-0 place-items-center rounded-md border', active ? 'border-brand-500 bg-brand-600 text-white' : 'border-brand-200 bg-white text-transparent')}>
                                <Check className="h-3 w-3" strokeWidth={3} />
                              </span>
                              <span>
                                <span className="block text-[13px] font-medium text-navy-900">{option.label}</span>
                                <span className="mt-0.5 block text-[11px] text-ink-muted">Typical {option.weeks} week{option.weeks === 1 ? '' : 's'}</span>
                              </span>
                            </span>
                            <span className="shrink-0 font-mono text-[11px] font-semibold text-brand-700">{formatMoney(currency === 'UGX' ? option.ugx : option.usd, currency)}</span>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      <section className="py-16 sm:py-20">
        <div className="container-x grid gap-8 lg:grid-cols-[1fr_1fr]">
          <Reveal>
            <div className="rounded-3xl border border-brand-100 bg-white p-6 shadow-soft">
              <div className="flex items-center gap-3">
                <span className="grid h-11 w-11 place-items-center rounded-2xl bg-emerald-50 text-emerald-600"><Wallet className="h-5 w-5" /></span>
                <div>
                  <h2 className="font-display text-lg font-semibold text-navy-900">A payment rhythm that feels comfortable</h2>
                  <p className="text-[11px] text-ink-muted">Clear steps, clear communication.</p>
                </div>
              </div>
              <ol className="mt-5 space-y-4">
                {[
                  ['Discovery and proposal', 'We listen, shape the scope, and share a clear written proposal.'],
                  ['Project kickoff', 'A 75% first payment reserves your build slot and gets work moving.'],
                  ['Build and review', 'You see progress in weekly demos and give feedback along the way.'],
                  ['Launch and handover', 'We train your team, launch with care, and the final 25% is due at handover.'],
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
              <h2 className="h2 mt-3 text-white">Let us build something your customers will love.</h2>
              <p className="mt-4 max-w-xl text-sm leading-relaxed text-white/65">
                Call us on {settings.company_phone} or {settings.company_phone_alt}. You can also reach us on WhatsApp or send a message through the contact form and we will respond with warmth and clarity.
              </p>
              <div className="mt-6 flex flex-wrap gap-3">
                <Link to="/contact" className="btn-primary">Book a consultation <ArrowRight className="h-4 w-4" /></Link>
                <a href={`https://wa.me/${(settings.company_whatsapp || settings.company_phone).replace(/\D/g, '')}`} target="_blank" rel="noreferrer" className="btn border border-white/15 bg-white/5 text-white hover:bg-white/10">Chat on WhatsApp</a>
              </div>
            </div>
          </Reveal>
        </div>
      </section>
    </>
  );
}
