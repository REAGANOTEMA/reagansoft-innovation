import { lazy, Suspense, useEffect, useRef, useState, type FormEvent } from 'react';
import { Link, NavLink, Outlet, useLocation } from 'react-router-dom';
import {
  ArrowRight,
  ArrowUp,
  ArrowUpRight,
  ChevronDown,
  Clock3,
  Facebook,
  Linkedin,
  Mail,
  MapPin,
  Menu,
  MessageCircle,
  Phone,
  Send,
  ShieldCheck,
  ShoppingBag,
  Sparkles,
  X,
} from 'lucide-react';
import { Logo } from './Logo';
import { useSite } from '../lib/site';
import { useAuth } from '../lib/auth';
import { useCart } from '../lib/cart';
import { api } from '../lib/api';
import { appUrl } from '../lib/env';
import { useToast } from './Toast';
import { ServiceGlyph } from './Graphics';
import { PremiumProof } from './PremiumProof';
import { InstallApp } from './InstallApp';
import { PuzzleMark } from './PuzzleMark';
import { cn } from '../lib/cn';

const AiGuide = lazy(() =>
  import('./AiGuide').then((module) => ({ default: module.AiGuide })),
);

const navLinks = [
  { to: '/', label: 'Home', end: true },
  { to: '/about', label: 'About' },
  { to: '/services', label: 'Services' },
  { to: '/portfolio', label: 'Work' },
  { to: '/process', label: 'Process' },
  { to: '/pricing', label: 'Pricing' },
  { to: '/faq', label: 'FAQ' },
];

function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
  }, [pathname]);
  return null;
}

function ScrollProgress() {
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    const onScroll = () => {
      const height = document.documentElement.scrollHeight - window.innerHeight;
      setProgress(height > 0 ? Math.min(1, window.scrollY / height) : 0);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };
  }, []);

  return (
    <div className="pointer-events-none fixed inset-x-0 top-0 z-[70] h-[2px] bg-transparent" aria-hidden="true">
      <div
        className="h-full origin-left bg-gradient-to-r from-brand-500 via-cyan-300 to-brand-400 shadow-[0_0_16px_rgba(30,158,232,.75)] transition-[width] duration-150 ease-out"
        style={{ width: `${progress * 100}%` }}
      />
    </div>
  );
}

function FloatingActions() {
  const { settings } = useSite();
  const waNumber = settings.company_whatsapp.replace(/\D/g, '') || settings.company_phone.replace(/\D/g, '');
  const wa = `https://wa.me/${waNumber}`;

  return (
    <div className="no-print fixed bottom-4 left-4 z-[65] flex flex-col items-start gap-2 sm:bottom-6 sm:left-6">
      <button
        type="button"
        onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
        aria-label="Back to top"
        className="grid h-10 w-10 place-items-center rounded-full border border-brand-100 bg-white/95 text-navy-800 shadow-soft backdrop-blur transition hover:-translate-y-0.5 hover:border-brand-300 hover:text-brand-700"
      >
        <ArrowUp className="h-4 w-4" />
      </button>
      <a
        href={`tel:${settings.company_phone.replace(/\s/g, '')}`}
        aria-label="Call Reagansoft"
        className="grid h-10 w-10 place-items-center rounded-full border border-brand-100 bg-white/95 text-navy-800 shadow-soft backdrop-blur transition hover:-translate-y-0.5 hover:border-brand-300 hover:text-brand-700"
      >
        <Phone className="h-4 w-4" />
      </a>
      <a
        href={wa}
        target="_blank"
        rel="noreferrer"
        aria-label="Chat on WhatsApp"
        className="group relative grid h-12 w-12 place-items-center rounded-full bg-emerald-500 text-white shadow-[0_16px_36px_-14px_rgba(16,185,129,.8)] transition hover:-translate-y-0.5 hover:bg-emerald-400"
      >
        <span className="absolute inset-0 animate-ping rounded-full bg-emerald-400/40 motion-reduce:animate-none" aria-hidden="true" />
        <MessageCircle className="relative h-5 w-5" />
      </a>
    </div>
  );
}

function useImageLoading() {
  useEffect(() => {
    const mark = (image: HTMLImageElement) => {
      if (image.dataset.rsiImage === 'ready') return;
      image.dataset.rsiImage = 'ready';
      if (image.complete && image.naturalWidth > 0) {
        image.classList.add('img-loaded');
        return;
      }
      image.classList.add('img-loading');
      const settle = () => {
        image.classList.remove('img-loading');
        image.classList.add('img-loaded');
      };
      image.addEventListener('load', settle, { once: true });
      image.addEventListener('error', settle, { once: true });
    };

    document.querySelectorAll('img').forEach((image) => mark(image as HTMLImageElement));
    const observer = new MutationObserver((records) => {
      records.forEach((record) => {
        record.addedNodes.forEach((node) => {
          if (node instanceof HTMLImageElement) mark(node);
          else if (node instanceof HTMLElement) node.querySelectorAll('img').forEach((image) => mark(image as HTMLImageElement));
        });
      });
    });
    observer.observe(document.body, { childList: true, subtree: true });
    return () => observer.disconnect();
  }, []);
}

function RouteLoader({ pathname }: { pathname: string }) {
  const [visible, setVisible] = useState(true);
  useEffect(() => {
    setVisible(true);
    const timer = window.setTimeout(() => setVisible(false), 620);
    return () => window.clearTimeout(timer);
  }, [pathname]);
  if (!visible) return null;
  return (
    <div className="no-print pointer-events-none fixed inset-x-0 top-0 z-[90]">
      <div key={pathname} className="route-loader" />
      <div className="absolute right-4 top-4 rounded-full border border-brand-200/60 bg-white/90 px-3 py-1.5 shadow-soft backdrop-blur">
        <PuzzleMark />
      </div>
    </div>
  );
}

export function SiteLayout() {
  const [scrolled, setScrolled] = useState(false);
  const { settings } = useSite();
  const { user } = useAuth();
  const location = useLocation();
  useImageLoading();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const isPortal = user?.role === 'client';
  const isStaff = user?.role === 'admin' || user?.role === 'staff';

  return (
    <div className="flex min-h-screen flex-col bg-white">
      <ScrollToTop />
      <ScrollProgress />
      <RouteLoader pathname={location.pathname} />

      <div className="hidden border-b border-white/10 bg-navy-950 text-white/65 xl:block">
        <div className="container-x flex h-10 items-center justify-between gap-4 text-[11px]">
          <div className="flex min-w-0 items-center gap-5">
            <span className="inline-flex items-center gap-2 font-mono text-[9.5px] uppercase tracking-[0.18em] text-brand-300/90">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" /> Software Engineering Studio
            </span>
            <a href={`mailto:${settings.company_email}`} className="flex items-center gap-1.5 truncate transition hover:text-white">
              <Mail className="h-3 w-3 text-brand-300" /> {settings.company_email}
            </a>
            <a href={`tel:${settings.company_phone.replace(/\s/g, '')}`} className="flex items-center gap-1.5 transition hover:text-white">
              <Phone className="h-3 w-3 text-brand-300" /> {settings.company_phone}
            </a>
            <span className="flex items-center gap-1.5 text-white/45">
              <MapPin className="h-3 w-3 text-brand-300" /> {settings.company_address}
            </span>
          </div>
          <div className="flex items-center gap-5">
            <span className="font-mono text-[9.5px] uppercase tracking-[0.16em] text-white/35">Mon&ndash;Fri &bull; 8:00&ndash;18:00 EAT</span>
            {isStaff ? (
              <Link to="/console" className="font-semibold text-brand-300 transition hover:text-white">
                Staff console
              </Link>
            ) : isPortal ? (
              <Link to="/portal" className="font-semibold text-brand-300 transition hover:text-white">
                Client portal
              </Link>
            ) : (
              <>
                <Link to="/login" className="transition hover:text-white">
                  Client login
                </Link>
                <Link to="/register" className="font-semibold text-brand-300 transition hover:text-white">
                  Create account
                </Link>
              </>
            )}
          </div>
        </div>
      </div>

      <Header scrolled={scrolled} />

      {settings.site_announcement && (
        <div className="border-b border-brand-100 bg-brand-50">
          <div className="container-x flex items-center justify-center gap-2 py-2.5 text-center text-xs font-medium text-brand-800">
            <span className="h-1.5 w-1.5 rounded-full bg-brand-500" />
            {settings.site_announcement}
          </div>
        </div>
      )}

      <main key={location.pathname} className="page-enter flex-1">
        <Outlet />
      </main>

      <PremiumProof />
      <Footer />
      <InstallApp />
      <FloatingActions />
      <Suspense fallback={null}>
        <AiGuide />
      </Suspense>
    </div>
  );
}

function Header({ scrolled }: { scrolled: boolean }) {
  const { settings, services } = useSite();
  const { user } = useAuth();
  const { count } = useCart();
  const [open, setOpen] = useState(false);
  const [solutionsOpen, setSolutionsOpen] = useState(false);
  const [mobileSolutions, setMobileSolutions] = useState(false);
  const location = useLocation();
  const closeTimer = useRef<number | null>(null);

  useEffect(() => {
    setOpen(false);
    setSolutionsOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    document.body.style.overflow = open ? 'hidden' : '';
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setOpen(false);
        setSolutionsOpen(false);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', onKey);
    };
  }, [open]);

  const isServices = location.pathname.startsWith('/services');
  const featured = services.slice(0, 8);
  const fallbackSolutions = [
    { id: -1, name: 'Custom Software Systems', slug: 'custom-software-systems-development', price_short: 'Tailored platforms', icon: 'code-s' },
    { id: -2, name: 'Website Design & Development', slug: 'website-design-and-development', price_short: 'Fast & modern', icon: 'globe' },
    { id: -3, name: 'Mobile Application Development', slug: 'mobile-application-development', price_short: 'Android & iOS', icon: 'mobile' },
    { id: -4, name: 'AI Software & Automation', slug: 'artificial-intelligence-software-and-automation', price_short: 'Smart workflows', icon: 'ai' },
  ];

  return (
    <header
      className={cn(
        'sticky top-0 z-50 border-b transition-all duration-300',
        scrolled
          ? 'border-brand-100/80 bg-white/90 shadow-[0_12px_32px_-26px_rgba(8,59,102,.45)] backdrop-blur-xl'
          : 'border-brand-100/50 bg-white/95 backdrop-blur-md',
      )}
    >
      <div className="container-x flex h-[80px] items-center justify-between gap-3 lg:h-[96px]">
        <Logo />

        <nav className="hidden items-center gap-0.5 xl:flex" aria-label="Main navigation">
          {navLinks.map((link) => {
            const isSvc = link.to === '/services';
            const activeLink = (isActive: boolean) => isActive || (isSvc && isServices);
            return (
              <div
                key={link.to}
                className="relative"
                onMouseEnter={() => {
                  if (!isSvc) return;
                  if (closeTimer.current) window.clearTimeout(closeTimer.current);
                  setSolutionsOpen(true);
                }}
                onMouseLeave={() => {
                  if (!isSvc) return;
                  closeTimer.current = window.setTimeout(() => setSolutionsOpen(false), 160);
                }}
              >
                <div className="flex items-center">
                  <NavLink
                    to={link.to}
                    end={link.end}
                    className={({ isActive }) =>
                      cn(
                        'relative rounded-full px-3 py-2 text-[13px] font-semibold tracking-[-0.01em] text-ink-soft transition hover:bg-brand-50/70 hover:text-brand-700',
                        activeLink(isActive) && 'bg-brand-50 text-brand-700',
                      )
                    }
                  >
                    {link.label}
                  </NavLink>
                  {isSvc && (
                    <button
                      type="button"
                      onClick={() => setSolutionsOpen((v) => !v)}
                      aria-label="Toggle solutions menu"
                      aria-expanded={solutionsOpen}
                      className="-ml-1.5 grid h-7 w-6 place-items-center rounded-full text-ink-muted transition hover:text-brand-700"
                    >
                      <ChevronDown className={cn('h-3.5 w-3.5 transition', solutionsOpen && 'rotate-180')} />
                    </button>
                  )}
                </div>

                {isSvc && solutionsOpen && (
                  <div className="absolute left-1/2 top-full w-[680px] -translate-x-1/2 pt-3">
                    <div className="overflow-hidden rounded-3xl border border-brand-100 bg-white p-4 shadow-lift">
                      <div className="flex items-center justify-between px-2 pb-3">
                        <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.2em] text-brand-600">Engineering solutions</p>
                        <Link to="/services" className="text-[12px] font-semibold text-navy-800 transition hover:text-brand-700">
                          View all services &rarr;
                        </Link>
                      </div>
                      <div className="grid grid-cols-2 gap-1.5">
                        {(featured.length > 0 ? featured : fallbackSolutions).map((service) => (
                          <Link
                            key={service.id}
                            to={`/services/${service.slug}`}
                            className="group flex items-start gap-3 rounded-2xl p-3 transition hover:bg-brand-50"
                          >
                            <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-brand-50 text-brand-600 ring-1 ring-brand-100 transition group-hover:bg-brand-600 group-hover:text-white">
                              <ServiceGlyph name={service.icon} className="h-4 w-4" />
                            </span>
                            <span className="min-w-0">
                              <span className="block text-[13px] font-semibold leading-snug text-navy-900">{service.name}</span>
                              <span className="mt-0.5 block truncate text-[11px] leading-snug text-ink-muted">{service.price_short}</span>
                            </span>
                          </Link>
                        ))}
                      </div>
                      <div className="mt-3 flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-navy-950 px-4 py-3.5 text-white">
                        <div>
                          <p className="text-[12.5px] font-semibold">Not sure where to start?</p>
                          <p className="text-[11px] text-white/55">Book a free discovery session with our engineering team.</p>
                        </div>
                        <div className="flex items-center gap-2">
                          <Link to="/services#enquiry" className="rounded-full border border-white/20 px-3.5 py-1.5 text-[11px] font-semibold text-white/85 transition hover:bg-white/10 hover:text-white">
                            Request proposal
                          </Link>
                          <Link to="/contact" className="inline-flex items-center gap-1 rounded-full bg-brand-500 px-3.5 py-1.5 text-[11px] font-semibold text-white transition hover:bg-brand-400">
                            Talk to us <ArrowUpRight className="h-3 w-3" />
                          </Link>
                        </div>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </nav>

        <div className="hidden items-center gap-3 xl:flex">
          <Link
            to="/cart"
            className={cn(
              'relative grid h-10 w-10 place-items-center rounded-full border transition',
              location.pathname === '/cart'
                ? 'border-brand-300 bg-brand-50 text-brand-700'
                : 'border-brand-100 text-navy-800 hover:border-brand-300 hover:text-brand-700',
            )}
            aria-label={`Quote basket (${count} items)`}
            title="Quote basket"
          >
            <ShoppingBag className="h-4 w-4" />
            {count > 0 && (
              <span className="absolute -right-1 -top-1 grid min-h-[18px] min-w-[18px] place-items-center rounded-full bg-brand-600 px-1 text-[9px] font-bold text-white">
                {count}
              </span>
            )}
          </Link>
          {user ? (
            <Link to={user.role === 'client' ? '/portal' : '/console'} className="btn-ghost btn-sm">
              {user.role === 'client' ? 'Client portal' : 'Console'} <ArrowUpRight className="h-3.5 w-3.5" />
            </Link>
          ) : (
            <Link to="/login" className="px-2 text-[13px] font-semibold text-navy-800 transition hover:text-brand-700">
              Sign in
            </Link>
          )}
          <Link to="/contact" className="btn-primary btn-sm">
            Start a project <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        <div className="flex items-center gap-2 xl:hidden">
          <Link
            to="/cart"
            className="relative grid h-10 w-10 place-items-center rounded-xl border border-brand-100 text-navy-900"
            aria-label={`Quote basket (${count} items)`}
          >
            <ShoppingBag className="h-4 w-4" />
            {count > 0 && (
              <span className="absolute -right-1 -top-1 grid h-4 min-w-[16px] place-items-center rounded-full bg-brand-600 px-1 text-[9px] font-bold text-white">
                {count}
              </span>
            )}
          </Link>
          <button
            type="button"
            className="grid h-10 w-10 place-items-center rounded-xl border border-brand-100 bg-white text-navy-900 shadow-sm transition hover:border-brand-300"
            onClick={() => setOpen(true)}
            aria-label="Open menu"
            aria-expanded={open}
          >
            <Menu className="h-5 w-5" />
          </button>
        </div>
      </div>

      {open && (
        <div className="fixed inset-0 z-[80] xl:hidden" role="dialog" aria-modal="true" aria-label="Site menu">
          <div className="absolute inset-0 bg-navy-950/65 backdrop-blur-sm" onClick={() => setOpen(false)} />
          <div className="absolute right-0 top-0 flex h-full w-[min(94vw,420px)] flex-col overflow-hidden bg-white shadow-lift">
            <div className="relative shrink-0 overflow-hidden bg-navy-950 px-5 pb-5 pt-[calc(1.1rem+env(safe-area-inset-top))] text-white">
              <div className="pointer-events-none absolute inset-0 bg-grid-dark opacity-25" />
              <div className="pointer-events-none absolute -right-12 -top-16 h-48 w-48 rounded-full bg-brand-500/25 blur-3xl" />
              <div className="relative flex items-center justify-between gap-3">
                <Logo dark />
                <button
                  type="button"
                  onClick={() => setOpen(false)}
                  className="grid h-11 w-11 shrink-0 place-items-center rounded-full border border-white/15 bg-white/5 text-white/80 backdrop-blur transition hover:bg-white/10 hover:text-white"
                  aria-label="Close menu"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>

              <div className="relative mt-5 grid grid-cols-2 gap-2.5">
                <a
                  href={`tel:${settings.company_phone.replace(/\s/g, '')}`}
                  className="flex min-h-[46px] items-center justify-center gap-2 rounded-xl border border-white/12 bg-white/[0.06] px-3 py-2.5 text-[12px] font-semibold text-white/90 backdrop-blur transition hover:bg-white/10"
                >
                  <Phone className="h-3.5 w-3.5 shrink-0 text-brand-300" /> Call us
                </a>
                <a
                  href={`https://wa.me/${settings.company_whatsapp.replace(/[^\d]/g, '')}`}
                  target="_blank"
                  rel="noreferrer"
                  className="flex min-h-[46px] items-center justify-center gap-2 rounded-xl border border-white/12 bg-white/[0.06] px-3 py-2.5 text-[12px] font-semibold text-white/90 backdrop-blur transition hover:bg-white/10"
                >
                  <MessageCircle className="h-3.5 w-3.5 shrink-0 text-emerald-300" /> WhatsApp
                </a>
              </div>
            </div>

            <div className="flex-1 overflow-y-auto overscroll-contain px-4 py-4">
              <nav className="flex flex-col gap-1" aria-label="Mobile navigation">
                {navLinks.map((link) => (
                  <div key={link.to}>
                    <div className="flex items-center gap-1">
                      <NavLink
                        to={link.to}
                        end={link.end}
                        className={({ isActive }) =>
                          cn(
                            'flex min-h-[50px] flex-1 items-center justify-between rounded-xl px-4 py-3 font-display text-[15px] font-semibold tracking-[-0.01em] text-navy-900 transition hover:bg-brand-50',
                            (isActive || (link.to === '/services' && isServices)) && 'bg-brand-50 text-brand-700',
                          )
                        }
                      >
                        <span>{link.label}</span>
                        <ArrowUpRight className="h-4 w-4 text-ink-faint" />
                      </NavLink>
                      {link.to === '/services' && (
                        <button
                          type="button"
                          onClick={() => setMobileSolutions((v) => !v)}
                          className="grid h-[50px] w-11 place-items-center rounded-xl text-ink-muted transition hover:bg-brand-50"
                          aria-label="Expand solutions"
                          aria-expanded={mobileSolutions}
                        >
                          <ChevronDown className={cn('h-4 w-4 transition', mobileSolutions && 'rotate-180 text-brand-600')} />
                        </button>
                      )}
                    </div>
                    {link.to === '/services' && mobileSolutions && (
                      <div className="mb-2 ml-2 mt-1 space-y-1 rounded-2xl border border-brand-100 bg-brand-50/60 p-2">
                        {services.slice(0, 10).map((service) => (
                          <Link
                            key={service.id}
                            to={`/services/${service.slug}`}
                            className="flex min-h-[44px] items-center gap-2.5 rounded-xl bg-white px-3 py-2 text-[12.5px] font-medium text-navy-800 shadow-[0_1px_0_rgba(8,59,102,.04)] transition hover:text-brand-700"
                          >
                            <span className="grid h-7 w-7 shrink-0 place-items-center rounded-lg bg-brand-50 text-brand-600">
                              <ServiceGlyph name={service.icon} className="h-3.5 w-3.5" />
                            </span>
                            <span className="min-w-0 flex-1 leading-snug">{service.name}</span>
                          </Link>
                        ))}
                      </div>
                    )}
                  </div>
                ))}
                <NavLink to="/contact" className="flex min-h-[50px] items-center justify-between rounded-xl px-4 py-3 font-display text-[15px] font-semibold text-navy-900 transition hover:bg-brand-50">
                  Contact
                  <ArrowUpRight className="h-4 w-4 text-ink-faint" />
                </NavLink>
                <NavLink to="/cart" className="flex min-h-[50px] items-center justify-between rounded-xl px-4 py-3 font-display text-[15px] font-semibold text-navy-900 transition hover:bg-brand-50">
                  Quote basket
                  <span className="rounded-full bg-brand-50 px-2.5 py-0.5 font-mono text-[11px] text-brand-700">{count}</span>
                </NavLink>
              </nav>

              <div className="mt-4 space-y-2.5 rounded-2xl border border-brand-100 bg-brand-50/50 p-4 text-[12px] leading-relaxed text-ink-muted">
                <p className="flex items-start gap-2.5">
                  <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-brand-600" />
                  <span>{settings.company_address}</span>
                </p>
                <p className="flex items-start gap-2.5">
                  <Clock3 className="mt-0.5 h-4 w-4 shrink-0 text-brand-600" />
                  <span>{settings.company_hours}</span>
                </p>
                <p className="flex items-start gap-2.5">
                  <Mail className="mt-0.5 h-4 w-4 shrink-0 text-brand-600" />
                  <a href={`mailto:${settings.company_email}`} className="break-words text-navy-800">{settings.company_email}</a>
                </p>
              </div>
            </div>

            <div className="space-y-2 border-t border-brand-100 bg-white p-4 pb-[calc(1rem+env(safe-area-inset-bottom))]">
              <Link to="/contact" className="btn-primary w-full">
                Start a project <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                to={user ? (user.role === 'client' ? '/portal' : '/console') : '/login'}
                className="btn-ghost w-full"
              >
                {user ? (user.role === 'client' ? 'Open client portal' : 'Open staff console') : 'Sign in to your account'}
              </Link>
            </div>
          </div>
        </div>
      )}
    </header>
  );
}

function Footer() {
  const { settings, services } = useSite();
  const { push } = useToast();
  const [email, setEmail] = useState('');
  const [sending, setSending] = useState(false);

  async function subscribe(event: FormEvent) {
    event.preventDefault();
    if (!email.trim() || sending) return;
    setSending(true);
    try {
      await api('public/newsletter', { method: 'POST', body: { email } });
      push('success', 'You are subscribed. Look out for our monthly insights.');
      setEmail('');
    } catch (error) {
      push('error', error instanceof Error ? error.message : 'Could not subscribe right now.');
    } finally {
      setSending(false);
    }
  }

  const footerServiceLinks = services.length > 0
    ? services.slice(0, 6).map((s) => ({ label: s.name, to: `/services/${s.slug}` }))
    : [
        { label: 'Custom Software Systems', to: '/services/custom-software-systems-development' },
        { label: 'Website Design & Development', to: '/services/website-design-and-development' },
        { label: 'Mobile App Development', to: '/services/mobile-application-development' },
        { label: 'AI Software & Automation', to: '/services/artificial-intelligence-software-and-automation' },
        { label: 'Cybersecurity Solutions', to: '/services/cybersecurity-solutions' },
        { label: 'Developer Training', to: '/services/developer-training-and-software-development-education' },
      ];

  return (
    <footer className="relative overflow-hidden bg-navy-950 text-white">
      <div className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-brand-400/70 to-transparent" />
      <div className="pointer-events-none absolute inset-0 bg-grid-dark opacity-20" />

      <div className="container-x relative pb-4 pt-12 sm:pt-16">
        <div className="relative overflow-hidden rounded-3xl border border-white/10 bg-gradient-to-br from-brand-600/20 via-white/[0.04] to-transparent p-6 sm:p-8">
          <div className="relative flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
            <div className="max-w-2xl">
              <span className="inline-flex items-center gap-2 font-mono text-[10px] font-semibold uppercase tracking-[0.22em] text-brand-200">
                <Sparkles className="h-3.5 w-3.5" /> Let&apos;s build together
              </span>
              <h2 className="mt-3 font-display text-[clamp(1.5rem,4.5vw,2.15rem)] font-bold leading-[1.12] tracking-[-0.03em] text-white">
                Ready to engineer your next digital advantage?
              </h2>
              <p className="mt-2.5 max-w-xl text-[13.5px] leading-relaxed text-white/60">
                Tell us what is slowing your team down. We will respond with a clear technical plan, realistic timeline and itemised proposal.
              </p>
            </div>
            <div className="flex flex-col gap-2.5 min-[440px]:flex-row lg:shrink-0">
              <Link to="/contact" className="btn bg-white text-navy-950 hover:bg-brand-50">
                Start a project <ArrowRight className="h-4 w-4" />
              </Link>
              <a
                href={`https://wa.me/${settings.company_whatsapp.replace(/[^\d]/g, '')}`}
                target="_blank"
                rel="noreferrer"
                className="btn border border-white/20 bg-white/5 text-white hover:bg-white/10"
              >
                <MessageCircle className="h-4 w-4" /> WhatsApp us
              </a>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-y-10 py-12 sm:grid-cols-2 sm:gap-x-8 lg:grid-cols-[1.5fr_0.75fr_1.1fr_1.2fr] lg:gap-10 lg:py-14">
          <div className="sm:col-span-2 lg:col-span-1">
            <Logo dark variant="real" compact />
            <p className="mt-4 max-w-sm font-display text-[14.5px] font-medium leading-relaxed text-white/90">{settings.company_tagline}</p>
            <p className="mt-2 flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.2em] text-brand-300">
              <MapPin className="h-3 w-3" /> Jinja, Uganda
            </p>
            <p className="mt-4 max-w-sm text-[12.5px] leading-relaxed text-white/50">{settings.company_about}</p>
            <div className="mt-5 flex flex-wrap items-center gap-2 text-[10px] text-white/40">
              <span className="rounded-full border border-white/12 bg-white/[0.03] px-2.5 py-1 font-mono uppercase tracking-[0.12em]">
                URSB No. {settings.company_registration_no ?? '80048847119307'}
              </span>
            </div>
            <div className="mt-5 flex items-center gap-2.5">
              {settings.company_fb && (
                <a href={settings.company_fb} target="_blank" rel="noreferrer" className="grid h-10 w-10 place-items-center rounded-full border border-white/15 text-white/65 transition hover:border-brand-400 hover:text-white" aria-label="Facebook">
                  <Facebook className="h-4 w-4" />
                </a>
              )}
              {settings.company_linkedin && (
                <a href={settings.company_linkedin} target="_blank" rel="noreferrer" className="grid h-10 w-10 place-items-center rounded-full border border-white/15 text-white/65 transition hover:border-brand-400 hover:text-white" aria-label="LinkedIn">
                  <Linkedin className="h-4 w-4" />
                </a>
              )}
              <a href={`https://wa.me/${settings.company_whatsapp.replace(/[^\d]/g, '')}`} target="_blank" rel="noreferrer" className="grid h-10 w-10 place-items-center rounded-full border border-white/15 text-white/65 transition hover:border-brand-400 hover:text-white" aria-label="WhatsApp">
                <MessageCircle className="h-4 w-4" />
              </a>
              <a href={`mailto:${settings.company_email}`} className="grid h-10 w-10 place-items-center rounded-full border border-white/15 text-white/65 transition hover:border-brand-400 hover:text-white" aria-label="Email">
                <Mail className="h-4 w-4" />
              </a>
            </div>
          </div>

          <div>
            <h3 className="font-mono text-[10px] font-semibold uppercase tracking-[0.22em] text-white/40">Company</h3>
            <ul className="mt-4 space-y-1 text-[13px]">
              {[
                ['About us', '/about'],
                ['Services', '/services'],
                ['Our work', '/portfolio'],
                ['Process', '/process'],
                ['Pricing', '/pricing'],
                ['FAQ', '/faq'],
                ['Contact', '/contact'],
                ['Sign in', '/login'],
              ].map(([label, href]) => (
                <li key={href}>
                  <Link to={href} className="inline-flex min-h-[34px] items-center text-white/60 transition hover:translate-x-0.5 hover:text-white">
                    {label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h3 className="font-mono text-[10px] font-semibold uppercase tracking-[0.22em] text-white/40">Services</h3>
            <ul className="mt-4 space-y-1 text-[13px]">
              {footerServiceLinks.map((service) => (
                <li key={service.to}>
                  <Link to={service.to} className="inline-flex min-h-[34px] items-center text-white/60 transition hover:text-white">
                    <span className="break-words">{service.label}</span>
                  </Link>
                </li>
              ))}
              <li>
                <Link to="/services" className="mt-1 inline-flex min-h-[34px] items-center gap-1.5 font-semibold text-brand-300 transition hover:text-white">
                  Explore all services <ArrowRight className="h-3 w-3" />
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="font-mono text-[10px] font-semibold uppercase tracking-[0.22em] text-white/40">Contact</h3>
            <ul className="mt-4 space-y-2 text-[13px] text-white/65">
              <li>
                <a href={settings.company_map_url || 'https://maps.google.com/?q=Jinja,Uganda'} target="_blank" rel="noreferrer" className="flex gap-3 rounded-xl border border-white/10 bg-white/[0.03] p-3 transition hover:border-white/20 hover:bg-white/[0.06] hover:text-white">
                  <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-brand-300" />
                  <span className="break-words leading-relaxed">{settings.company_address}</span>
                </a>
              </li>
              <li>
                <a href={`tel:${settings.company_phone.replace(/\s/g, '')}`} className="flex items-center gap-3 rounded-xl border border-white/10 bg-white/[0.03] p-3 transition hover:border-white/20 hover:bg-white/[0.06] hover:text-white">
                  <Phone className="h-4 w-4 shrink-0 text-brand-300" />
                  <span className="break-words">{settings.company_phone}</span>
                </a>
              </li>
              {settings.company_phone_alt && (
                <li>
                  <a href={`tel:${settings.company_phone_alt.replace(/\s/g, '')}`} className="flex items-center gap-3 rounded-xl border border-white/10 bg-white/[0.03] p-3 transition hover:border-white/20 hover:bg-white/[0.06] hover:text-white">
                    <Phone className="h-4 w-4 shrink-0 text-brand-300" />
                    <span className="break-words">{settings.company_phone_alt}</span>
                  </a>
                </li>
              )}
              <li>
                <a href={`mailto:${settings.company_email}`} className="flex items-center gap-3 rounded-xl border border-white/10 bg-white/[0.03] p-3 transition hover:border-white/20 hover:bg-white/[0.06] hover:text-white">
                  <Mail className="h-4 w-4 shrink-0 text-brand-300" />
                  <span className="break-words">{settings.company_email}</span>
                </a>
              </li>
              <li className="flex items-center gap-3 px-3 pt-1 text-[12px] text-white/45">
                <Clock3 className="h-4 w-4 shrink-0 text-brand-300/70" />
                <span className="break-words">{settings.company_hours}</span>
              </li>
            </ul>

            {settings.newsletter_enabled !== '0' && (
              <form onSubmit={subscribe} className="mt-5">
                <label className="mb-2 block text-[11px] font-semibold text-white/50" htmlFor="newsletter">
                  Engineering insights newsletter
                </label>
                <div className="flex gap-2">
                  <input
                    id="newsletter"
                    type="email"
                    required
                    value={email}
                    onChange={(event) => setEmail(event.target.value)}
                    placeholder="you@company.com"
                    className="min-w-0 flex-1 rounded-xl border border-white/15 bg-white/5 px-3.5 py-2.5 text-sm text-white outline-none transition placeholder:text-white/30 focus:border-brand-400"
                  />
                  <button type="submit" disabled={sending} className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-brand-600 text-white transition hover:bg-brand-500 disabled:opacity-60" aria-label="Subscribe">
                    <Send className="h-4 w-4" />
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>

        <div className="grid grid-cols-2 gap-2 rounded-2xl border border-white/10 bg-white/[0.025] p-2 sm:grid-cols-4">
          {[
            { icon: ShieldCheck, label: 'Secure client portal' },
            { icon: Sparkles, label: 'Fixed scope before build' },
            { icon: MessageCircle, label: 'Direct team support' },
            { icon: MapPin, label: 'Jinja, Uganda' },
          ].map((item) => (
            <div key={item.label} className="flex items-center gap-2.5 rounded-xl px-3 py-2.5 text-[11px] font-medium text-white/55">
              <item.icon className="h-3.5 w-3.5 shrink-0 text-brand-300" />
              <span>{item.label}</span>
            </div>
          ))}
        </div>

        <div className="mt-6 flex flex-col items-center justify-between gap-4 border-t border-white/10 py-6 text-[11.5px] text-white/40 md:flex-row">
          <p className="text-center md:text-left">
            &copy; {new Date().getFullYear()} {settings.company_name}. All rights reserved.
          </p>
          <div className="flex flex-wrap items-center justify-center gap-x-5 gap-y-2.5">
            <a href={appUrl('/privacy.php')} className="inline-flex min-h-[32px] items-center transition hover:text-white">Privacy Policy</a>
            <a href={appUrl('/terms.php')} className="inline-flex min-h-[32px] items-center transition hover:text-white">Terms &amp; Conditions</a>
            <a href={appUrl('/cookie-policy.php')} className="inline-flex min-h-[32px] items-center transition hover:text-white">Cookies</a>
            <Link to="/login" className="inline-flex min-h-[32px] items-center transition hover:text-white">Client login</Link>
            <button
              type="button"
              onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
              className="inline-flex min-h-[32px] items-center gap-1.5 rounded-full border border-white/15 px-3 py-1 text-[10.5px] font-semibold text-white/65 transition hover:border-brand-400 hover:text-white"
            >
              Top <ArrowUp className="h-3 w-3" />
            </button>
          </div>
        </div>
      </div>
    </footer>
  );
}
