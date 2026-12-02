import { useMemo } from 'react';
import { DAYS, type DayId } from '../store/usePlannerStore';
import { useLanguageStore } from '../store/useLanguageStore';
import { htmlLang } from '../lib/i18n';

/** Nomes dos dias da semana no idioma atual (via Intl, sem arquivos de tradução). */
export function useDayNames() {
  const locale = useLanguageStore((s) => s.locale);
  return useMemo(() => {
    const fmt = new Intl.DateTimeFormat(htmlLang[locale], { weekday: 'long' });
    // 2024-01-01 foi uma segunda-feira
    return Object.fromEntries(
      DAYS.map((d, i) => {
        const name = fmt.format(new Date(2024, 0, 1 + i));
        return [d, name.charAt(0).toUpperCase() + name.slice(1)];
      }),
    ) as Record<DayId, string>;
  }, [locale]);
}
