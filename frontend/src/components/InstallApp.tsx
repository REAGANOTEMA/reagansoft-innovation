import { useEffect, useState } from 'react';
import { Download, Share, X } from 'lucide-react';

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>;
}

const DISMISS_KEY = 'rsi_install_dismissed';

function isStandalone(): boolean {
  if (typeof window === 'undefined') return false;
  const media = window.matchMedia('(display-mode: standalone)').matches;
  const ios = (window.navigator as Navigator & { standalone?: boolean }).standalone === true;
  return media || ios;
}

function isAppleMobile(): boolean {
  if (typeof navigator === 'undefined') return false;
  return /iphone|ipad|ipod/i.test(navigator.userAgent);
}

export function InstallApp() {
  const [prompt, setPrompt] = useState<BeforeInstallPromptEvent | null>(null);
  const [visible, setVisible] = useState(false);
  const [iosHelp, setIosHelp] = useState(false);

  useEffect(() => {
    if (isStandalone() || localStorage.getItem(DISMISS_KEY) === '1') return;

    const onPrompt = (event: Event) => {
      event.preventDefault();
      setPrompt(event as BeforeInstallPromptEvent);
      setVisible(true);
    };

    const onInstalled = () => {
      setVisible(false);
      setPrompt(null);
    };

    window.addEventListener('beforeinstallprompt', onPrompt);
    window.addEventListener('appinstalled', onInstalled);

    if (isAppleMobile()) {
      const timer = window.setTimeout(() => setVisible(true), 4500);
      return () => {
        window.clearTimeout(timer);
        window.removeEventListener('beforeinstallprompt', onPrompt);
        window.removeEventListener('appinstalled', onInstalled);
      };
    }

    return () => {
      window.removeEventListener('beforeinstallprompt', onPrompt);
      window.removeEventListener('appinstalled', onInstalled);
    };
  }, []);

  if (!visible) return null;

  const dismiss = () => {
    localStorage.setItem(DISMISS_KEY, '1');
    setVisible(false);
    setIosHelp(false);
  };

  const install = async () => {
    if (prompt) {
      await prompt.prompt();
      const choice = await prompt.userChoice;
      if (choice.outcome === 'accepted') dismiss();
      return;
    }
    if (isAppleMobile()) setIosHelp(true);
  };

  return (
    <div className="no-print fixed inset-x-3 bottom-[calc(5rem+env(safe-area-inset-bottom))] z-[70] sm:inset-x-auto sm:right-5 sm:bottom-5 sm:w-[330px]">
      <div className="relative overflow-hidden rounded-xl border border-brand-200 bg-white p-2.5 shadow-[0_24px_60px_-20px_rgba(8,59,102,.45)] sm:rounded-2xl sm:p-4">
        <button
          type="button"
          onClick={dismiss}
          aria-label="Dismiss install prompt"
          className="absolute right-1 top-1 hidden h-7 w-7 place-items-center rounded-full text-ink-faint transition hover:bg-brand-50 hover:text-ink sm:grid sm:right-2 sm:top-2"
        >
          <X className="h-4 w-4" />
        </button>
        <div className="flex items-center gap-2.5 sm:items-start sm:gap-3">
          <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-navy-900 text-white sm:h-10 sm:w-10">
            <Download className="h-4 w-4 sm:h-5 sm:w-5" />
          </span>
          <div className="min-w-0 flex-1">
            <p className="pr-5 text-[11px] font-semibold leading-tight text-navy-900 sm:text-[13px]">Install the Reagansoft app</p>
            <p className={iosHelp ? 'mt-1 text-[11px] leading-relaxed text-ink-muted sm:text-[12px]' : 'hidden sm:mt-1 sm:block sm:text-[12px] sm:leading-relaxed sm:text-ink-muted'}>
              {iosHelp
                ? 'Tap the Share button in Safari, then choose Add to Home Screen.'
                : 'Open the portal like a normal app and keep your projects a tap away.'}
            </p>
          </div>
          <div className="flex shrink-0 items-center gap-1 sm:mt-3 sm:gap-2">
              {iosHelp ? (
                <span className="inline-flex items-center gap-1.5 rounded-full bg-brand-50 px-2 py-1.5 text-[10px] font-semibold text-brand-700 sm:px-3 sm:text-[11px]">
                  <Share className="h-3.5 w-3.5" /> Share, then Add to Home Screen
                </span>
              ) : (
                <button type="button" onClick={install} className="btn-primary btn-sm px-3 py-2 text-[10px] sm:text-xs">
                  Install
                </button>
              )}
              <button
                type="button"
                onClick={dismiss}
                className="min-h-9 rounded-lg px-1.5 text-[10px] font-semibold text-ink-muted transition hover:text-ink sm:min-h-0 sm:px-0 sm:text-[11px]"
              >
                Not now
              </button>
          </div>
        </div>
      </div>
    </div>
  );
}
