import { useCallback } from 'react';
import { localizeOr } from '../lib/dictionary';
import { useLanguageStore } from '../store/useLanguageStore';

/** Traduz categorias/áreas/ingredientes conhecidos para o idioma atual (dicionário local). */
export function useLocalize() {
  const locale = useLanguageStore((s) => s.locale);
  return useCallback((term: string) => localizeOr(term, locale), [locale]);
}
