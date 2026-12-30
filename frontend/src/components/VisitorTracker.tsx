import { useEffect, useRef } from 'react';
import { useLocation } from 'react-router-dom';
import { api } from '../lib/api';

const PRIVATE_PREFIXES = ['/console', '/portal', '/admin', '/client'];

/**
 * Sends anonymous page-view metadata to the owner's visitor console.
 * Never reads form values, cookies, tokens or input fields.
 */
export function VisitorTracker() {
  const location = useLocation();
  const sentRef = useRef<Record<string, number>>({});

  useEffect(() => {
    const path = location.pathname || '/';
    if (PRIVATE_PREFIXES.some((prefix) => path === prefix || path.startsWith(`${prefix}/`))) {
      return;
    }

    const timer = window.setTimeout(() => {
      const now = Date.now();
      if (sentRef.current[path] && now - sentRef.current[path] < 4000) {
        return;
      }
      sentRef.current[path] = now;

      let timezone = '';
      try {
        timezone = Intl.DateTimeFormat().resolvedOptions().timeZone || '';
      } catch {
        timezone = '';
      }

      api('public/track', {
        method: 'POST',
        body: {
          path,
          title: document.title,
          referrer: document.referrer || '',
          language: navigator.language || '',
          timezone,
          screen: `${window.screen.width}x${window.screen.height}`,
        },
      }).catch(() => undefined);
    }, 450);

    return () => window.clearTimeout(timer);
  }, [location.pathname]);

  return null;
}
