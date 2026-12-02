import { useCallback, useRef, useState } from 'react';
import ReactCountryFlag from 'react-country-flag';
import { FaChevronDown } from 'react-icons/fa';
import { useIntl } from 'react-intl';
import { useDismiss } from '../../hooks/useDismiss';
import { countryByLocale } from '../../lib/i18n';
import { LOCALES, useLanguageStore, type Locale } from '../../store/useLanguageStore';

const LABELS: Record<Locale, string> = {
  pt: 'header.portuguese',
  en: 'header.english',
  es: 'header.spanish',
};

const Flag = ({ locale }: { locale: Locale }) => (
  <ReactCountryFlag
    countryCode={countryByLocale[locale]}
    svg
    aria-hidden="true"
    className="rounded-sm"
    style={{ width: '1.3em', height: '1.3em' }}
  />
);

export const LanguageMenu = () => {
  const intl = useIntl();
  const { locale, setLocale } = useLanguageStore();
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const close = useCallback(() => setOpen(false), []);
  useDismiss(ref, open, close);

  return (
    <div ref={ref} className="relative">
      <button
        onClick={() => setOpen((o) => !o)}
        className="btn btn-ghost !gap-2 !px-3"
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-label={intl.formatMessage({ id: 'header.language' })}
      >
        <Flag locale={locale} />
        <span className="text-sm uppercase">{locale}</span>
        <FaChevronDown size={10} aria-hidden="true" className={`transition-transform ${open ? 'rotate-180' : ''}`} />
      </button>
      {open && (
        <ul role="listbox" className="card absolute right-0 top-full z-50 mt-2 w-48 overflow-hidden p-1.5 !shadow-pop">
          {LOCALES.map((code) => (
            <li key={code} role="option" aria-selected={code === locale}>
              <button
                onClick={() => {
                  setLocale(code);
                  close();
                }}
                className={`flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left text-sm font-semibold transition-colors ${
                  code === locale
                    ? 'bg-brand text-white dark:text-[#1c0a02]'
                    : 'text-ink hover:bg-brand-soft hover:text-brand-on-soft'
                }`}
              >
                <Flag locale={code} />
                {intl.formatMessage({ id: LABELS[code] })}
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
};
