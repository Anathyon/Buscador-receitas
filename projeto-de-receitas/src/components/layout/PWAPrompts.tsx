import { useEffect, useState } from 'react';
import { AnimatePresence, m } from 'framer-motion';
import { FaDownload, FaSyncAlt, FaTimes, FaWifi } from 'react-icons/fa';
import { useIntl } from 'react-intl';
import { safeStorage } from '../../lib/storage';

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>;
}

const DISMISS_KEY = 'pwa-install-dismissed-at';
const SNOOZE_MS = 1000 * 60 * 60 * 24 * 7;

/** Banner offline, aviso de nova versão do app e convite de instalação (PWA). */
export const PWAPrompts = () => {
  const intl = useIntl();
  const [installEvent, setInstallEvent] = useState<BeforeInstallPromptEvent | null>(null);
  const [online, setOnline] = useState(() => navigator.onLine);
  const [updateReady, setUpdateReady] = useState(false);

  useEffect(() => {
    const onInstall = (e: Event) => {
      e.preventDefault();
      const dismissedAt = Number(safeStorage.get(DISMISS_KEY) ?? 0);
      if (Date.now() - dismissedAt > SNOOZE_MS) setInstallEvent(e as BeforeInstallPromptEvent);
    };
    const onOnline = () => setOnline(true);
    const onOffline = () => setOnline(false);
    const onUpdate = () => setUpdateReady(true);
    window.addEventListener('beforeinstallprompt', onInstall);
    window.addEventListener('online', onOnline);
    window.addEventListener('offline', onOffline);
    window.addEventListener('sw-update-ready', onUpdate);
    return () => {
      window.removeEventListener('beforeinstallprompt', onInstall);
      window.removeEventListener('online', onOnline);
      window.removeEventListener('offline', onOffline);
      window.removeEventListener('sw-update-ready', onUpdate);
    };
  }, []);

  const install = async () => {
    if (!installEvent) return;
    await installEvent.prompt();
    const { outcome } = await installEvent.userChoice;
    if (outcome === 'dismissed') safeStorage.set(DISMISS_KEY, String(Date.now()));
    setInstallEvent(null);
  };

  const dismissInstall = () => {
    safeStorage.set(DISMISS_KEY, String(Date.now()));
    setInstallEvent(null);
  };

  return (
    <div className="no-print">
      <AnimatePresence>
        {!online && (
          <m.div
            role="status"
            initial={{ y: -40, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: -40, opacity: 0 }}
            className="fixed inset-x-0 top-0 z-[150] flex items-center justify-center gap-2 bg-stone-900 px-4 py-2 text-sm font-medium text-white"
          >
            <FaWifi aria-hidden="true" /> {intl.formatMessage({ id: 'pwa.offline' })}
          </m.div>
        )}
        {updateReady && (
          <m.div
            role="status"
            initial={{ y: 40, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 40, opacity: 0 }}
            className="card fixed bottom-4 left-4 z-[150] flex items-center gap-3 p-3 pl-4 !shadow-pop"
          >
            <span className="text-sm font-semibold">{intl.formatMessage({ id: 'pwa.update' })}</span>
            <button className="btn btn-primary !px-3 !py-1.5 text-sm" onClick={() => window.location.reload()}>
              <FaSyncAlt aria-hidden="true" /> {intl.formatMessage({ id: 'pwa.reload' })}
            </button>
          </m.div>
        )}
        {installEvent && (
          <m.div
            role="dialog"
            aria-label={intl.formatMessage({ id: 'pwa.install.title' })}
            initial={{ y: 60, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 60, opacity: 0 }}
            className="card fixed bottom-4 right-4 z-[150] w-[calc(100%-2rem)] max-w-sm p-5 !shadow-pop"
          >
            <button
              onClick={dismissInstall}
              className="absolute right-3 top-3 p-1 text-muted hover:text-ink"
              aria-label={intl.formatMessage({ id: 'pwa.install.dismiss' })}
            >
              <FaTimes aria-hidden="true" />
            </button>
            <div className="flex items-start gap-4">
              <div className="rounded-xl bg-brand-soft p-3 text-brand">
                <FaDownload size={22} aria-hidden="true" />
              </div>
              <div className="flex-1">
                <h3 className="font-bold">{intl.formatMessage({ id: 'pwa.install.title' })}</h3>
                <p className="mb-3 mt-1 text-sm text-muted">{intl.formatMessage({ id: 'pwa.install.description' })}</p>
                <div className="flex gap-2">
                  <button onClick={install} className="btn btn-primary flex-1 !py-2">
                    {intl.formatMessage({ id: 'pwa.install.button' })}
                  </button>
                  <button onClick={dismissInstall} className="btn btn-ghost !py-2">
                    {intl.formatMessage({ id: 'pwa.install.dismiss' })}
                  </button>
                </div>
              </div>
            </div>
          </m.div>
        )}
      </AnimatePresence>
    </div>
  );
};
