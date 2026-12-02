import { useEffect } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import { htmlLang } from '../../lib/i18n';
import { useLanguageStore } from '../../store/useLanguageStore';
import { applyTheme, useThemeStore } from '../../store/useThemeStore';
import { Toaster } from '../ui/Toaster';
import { Footer } from './Footer';
import { Header } from './Header';
import { PWAPrompts } from './PWAPrompts';

/** Casca da aplicação: tema, idioma do <html>, scroll-to-top, header/footer e avisos globais. */
export const Layout = () => {
  const theme = useThemeStore((s) => s.theme);
  const locale = useLanguageStore((s) => s.locale);
  const { pathname } = useLocation();

  useEffect(() => {
    applyTheme(theme);
    if (theme !== 'system') return;
    const mq = window.matchMedia('(prefers-color-scheme: dark)');
    const onChange = () => applyTheme('system');
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, [theme]);

  useEffect(() => {
    document.documentElement.lang = htmlLang[locale];
  }, [locale]);

  useEffect(() => {
    window.scrollTo({ top: 0 });
  }, [pathname]);

  return (
    <div className="flex min-h-screen flex-col">
      <Header />
      <main id="main" className="grow">
        <Outlet />
      </main>
      <Footer />
      <PWAPrompts />
      <Toaster />
    </div>
  );
};
