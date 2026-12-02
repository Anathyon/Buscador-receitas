import { useEffect, useState } from 'react';
import { AnimatePresence, m } from 'framer-motion';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { FaBars, FaCalendarAlt, FaHeart, FaShoppingBasket, FaTimes } from 'react-icons/fa';
import { useIntl } from 'react-intl';
import { useFavoriteStore } from '../../store/useFavoriteStore';
import { useShoppingStore } from '../../store/useShoppingStore';
import { LanguageMenu } from './LanguageMenu';
import { ThemeToggle } from './ThemeToggle';

const Badge = ({ count }: { count: number }) =>
  count > 0 ? (
    <span className="ml-1 inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-brand px-1.5 text-[11px] font-bold text-white dark:text-[#1c0a02]">
      {count > 99 ? '99+' : count}
    </span>
  ) : null;

export const Header = () => {
  const intl = useIntl();
  const [drawer, setDrawer] = useState(false);
  const { pathname } = useLocation();
  const favCount = useFavoriteStore((s) => s.favorites.length);
  const pendingItems = useShoppingStore((s) => s.items.filter((i) => !i.checked).length);

  useEffect(() => setDrawer(false), [pathname]);
  useEffect(() => {
    if (!drawer) return;
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setDrawer(false);
    document.addEventListener('keydown', onKey);
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = '';
    };
  }, [drawer]);

  const navClass = ({ isActive }: { isActive: boolean }) =>
    `flex items-center gap-2 rounded-xl px-3.5 py-2 text-sm font-semibold transition-colors ${
      isActive ? 'bg-brand-soft text-brand-on-soft' : 'text-muted hover:bg-surface-2 hover:text-ink'
    }`;

  const links = (
    <>
      <NavLink to="/favorites" className={navClass}>
        <FaHeart className="text-red-500" aria-hidden="true" />
        {intl.formatMessage({ id: 'header.favorites' })}
        <Badge count={favCount} />
      </NavLink>
      <NavLink to="/planner" className={navClass}>
        <FaCalendarAlt className="text-brand" aria-hidden="true" />
        {intl.formatMessage({ id: 'header.planner' })}
      </NavLink>
      <NavLink to="/shopping-list" className={navClass}>
        <FaShoppingBasket className="text-brand" aria-hidden="true" />
        {intl.formatMessage({ id: 'header.shopping' })}
        <Badge count={pendingItems} />
      </NavLink>
    </>
  );

  return (
    <header className="no-print sticky top-0 z-50 border-b border-line bg-surface/85 backdrop-blur-xl">
      <a
        href="#main"
        className="sr-only z-[300] rounded-lg bg-brand px-4 py-2 font-semibold text-white focus:not-sr-only focus:absolute focus:left-4 focus:top-3"
      >
        {intl.formatMessage({ id: 'header.skip' })}
      </a>
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-3 sm:px-6">
        <Link to="/" className="group flex items-center gap-3">
          <span className="rounded-xl border border-line bg-brand-soft p-1.5 transition-transform group-hover:rotate-6">
            <img src="/icon/cook-book.png" alt="" className="h-7 w-7" />
          </span>
          <span className="text-xl font-black uppercase tracking-tight">
            {intl.formatMessage({ id: 'header.appName' })}
          </span>
        </Link>

        <nav className="hidden items-center gap-1 md:flex" aria-label="Principal">
          {links}
        </nav>

        <div className="flex items-center gap-2">
          <ThemeToggle />
          <div className="hidden md:block">
            <LanguageMenu />
          </div>
          <button
            onClick={() => setDrawer(true)}
            className="btn btn-ghost !p-3 md:hidden"
            aria-label={intl.formatMessage({ id: 'header.menu' })}
            aria-expanded={drawer}
          >
            <FaBars aria-hidden="true" />
          </button>
        </div>
      </div>

      <AnimatePresence>
        {drawer && (
          <>
            <m.div
              className="fixed inset-0 z-[90] bg-black/60 backdrop-blur-sm md:hidden"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setDrawer(false)}
            />
            <m.aside
              role="dialog"
              aria-modal="true"
              aria-label={intl.formatMessage({ id: 'header.menu' })}
              className="fixed inset-y-0 left-0 z-[100] flex w-72 flex-col gap-6 bg-surface p-5 shadow-pop md:hidden"
              initial={{ x: '-100%' }}
              animate={{ x: 0 }}
              exit={{ x: '-100%' }}
              transition={{ type: 'spring', damping: 30, stiffness: 320 }}
            >
              <div className="flex items-center justify-between">
                <span className="text-xl font-black uppercase text-brand">
                  {intl.formatMessage({ id: 'header.appName' })}
                </span>
                <button
                  onClick={() => setDrawer(false)}
                  className="btn btn-ghost !p-2.5"
                  aria-label={intl.formatMessage({ id: 'common.close' })}
                >
                  <FaTimes aria-hidden="true" />
                </button>
              </div>
              <nav className="flex flex-col gap-1" aria-label="Principal">
                {links}
              </nav>
              <div>
                <h3 className="mb-2 text-xs font-bold uppercase tracking-widest text-muted">
                  {intl.formatMessage({ id: 'header.language' })}
                </h3>
                <LanguageMenu />
              </div>
            </m.aside>
          </>
        )}
      </AnimatePresence>
    </header>
  );
};
