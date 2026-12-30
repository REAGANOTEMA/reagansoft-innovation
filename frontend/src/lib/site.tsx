import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import { api } from './api';
import { FALLBACK_SERVICES } from '../data/fallbackServices';
import type { Project, Service, Settings, SiteData } from './types';

const fallbackSettings: Settings = {
  company_name: 'Reagansoft Innovation Limited',
  company_tagline: 'Innovating today for a smarter tomorrow.',
  company_about:
    'Reagansoft Innovation Limited is a software company based in Jinja, Uganda. We design and build websites, business systems, ecommerce stores and custom software for organisations across the country, and we stay around to look after them after launch.',
  company_email: 'info@reagansoftinnovation.com',
  company_phone: '+256772514889',
  company_phone_alt: '+256730314979',
  company_whatsapp: '+256772514889',
  company_address: 'Jinja, Uganda',
  company_founder: 'Reagan Otema',
  company_hours: 'Mon - Fri, 8:00am - 6:00pm EAT',
  company_map_url: 'https://www.google.com/maps/search/?api=1&query=Jinja%2C+Uganda',
  company_legal_name: 'ReaganSof Innovation',
  company_registration_no: '80048847119307',
  currency: 'UGX',
  usd_rate: '3800',
  registration_open: '1',
  newsletter_enabled: '1',
};

interface SiteContextValue {
  settings: Settings;
  services: Service[];
  portfolio: Project[];
  stats: SiteData['stats'];
  loading: boolean;
  refresh: () => Promise<void>;
}

const SiteContext = createContext<SiteContextValue>({
  settings: fallbackSettings,
  services: [],
  portfolio: [],
  stats: { projects: 0, completed: 0, clients: 0, services: 0 },
  loading: true,
  refresh: async () => {},
});

export function SiteProvider({ children }: { children: ReactNode }) {
  const [data, setData] = useState<SiteData | null>(null);
  const [loading, setLoading] = useState(true);

  const refresh = useCallback(async () => {
    try {
      const res = await api<SiteData>('public/site');
      setData(res.data);
    } catch {
      // Keep marketing content usable when the DB is briefly unavailable;
      // api() already established CSRF via the session bootstrap.
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  const value = useMemo<SiteContextValue>(
    () => ({
      settings: { ...fallbackSettings, ...(data?.settings ?? {}) },
      services: data?.services?.length ? data.services : FALLBACK_SERVICES,
      portfolio: data?.portfolio ?? [],
      stats: data?.stats ?? { projects: 0, completed: 0, clients: 0, services: 0 },
      loading,
      refresh,
    }),
    [data, loading, refresh],
  );

  return <SiteContext.Provider value={value}>{children}</SiteContext.Provider>;
}

export function useSite(): SiteContextValue {
  return useContext(SiteContext);
}
