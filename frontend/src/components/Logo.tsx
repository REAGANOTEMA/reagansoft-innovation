import { Link } from 'react-router-dom';
import { LOGO_NEW, LOGO_NEW_WHITE, LOGO_REAL, LOGO_REAL_WHITE } from '../lib/env';
import { useSite } from '../lib/site';

type LogoVariant = 'new' | 'real';

export function Logo({
  dark = false,
  compact = false,
  variant = 'real',
}: {
  dark?: boolean;
  compact?: boolean;
  variant?: LogoVariant;
}) {
  const { settings } = useSite();
  const isReal = variant === 'real';
  const configured = isReal
    ? dark
      ? settings.logo_real_dark_url
      : settings.logo_real_url
    : dark
      ? settings.logo_mark_dark_url
      : settings.logo_mark_url;
  const fallback = isReal ? (dark ? LOGO_REAL_WHITE : LOGO_REAL) : dark ? LOGO_NEW_WHITE : LOGO_NEW;
  const src = configured || fallback;

  return (
    <Link
      to="/"
      className="group inline-flex min-w-0 items-center gap-2 min-[400px]:gap-2.5 sm:gap-3"
      aria-label="Reagansoft Innovation Limited, Home"
    >
      {isReal ? (
        <img
          src={src}
          alt="Reagansoft Innovation Limited"
          width={824}
          height={630}
          className={
            compact
              ? 'h-12 w-auto max-w-[132px] shrink-0 object-contain transition duration-300 sm:h-[72px] sm:max-w-[200px] group-hover:scale-[1.02]'
              : 'h-12 w-auto max-w-[132px] shrink-0 object-contain transition duration-300 sm:h-[72px] sm:max-w-[175px] lg:h-20 lg:max-w-[195px] group-hover:scale-[1.02]'
          }
          decoding="async"
        />
      ) : (
        <img
          src={src}
          alt={compact ? 'Reagansoft Innovation Limited' : ''}
          width={48}
          height={48}
          className="h-12 w-12 shrink-0 object-contain drop-shadow-[0_2px_10px_rgba(30,158,232,.2)] transition duration-300 group-hover:scale-105 group-hover:drop-shadow-[0_2px_16px_rgba(30,158,232,.38)]"
          decoding="async"
        />
      )}
      {isReal && !compact && (
        <span className={`min-w-0 leading-tight min-[400px]:border-l min-[400px]:pl-2.5 sm:pl-3.5 ${dark ? 'min-[400px]:border-white/15' : 'min-[400px]:border-brand-100'}`}>
          <span className={`block max-w-[220px] text-pretty font-display text-[9.5px] font-semibold leading-snug tracking-tight sm:text-[13px] lg:text-[14px] ${dark ? 'text-white/90' : 'text-navy-900'}`}>
            {settings.company_tagline}
          </span>
          <span className={`mt-0.5 block font-mono text-[7.5px] uppercase tracking-[0.16em] sm:mt-1 sm:text-[8.5px] sm:tracking-[0.18em] ${dark ? 'text-brand-200/70' : 'text-brand-600/75'}`}>
            Jinja, Uganda
          </span>
        </span>
      )}
    </Link>
  );
}
