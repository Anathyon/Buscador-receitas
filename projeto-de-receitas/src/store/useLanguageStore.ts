import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export type Locale = 'pt' | 'en' | 'es';
export const LOCALES: Locale[] = ['pt', 'en', 'es'];

interface LanguageState {
  locale: Locale;
  setLocale: (locale: Locale) => void;
}

const detect = (): Locale => {
  const lang = typeof navigator !== 'undefined' ? navigator.language.slice(0, 2) : 'pt';
  return (LOCALES as string[]).includes(lang) ? (lang as Locale) : 'pt';
};

export const useLanguageStore = create<LanguageState>()(
  persist(
    (set) => ({
      locale: detect(),
      setLocale: (locale) => set({ locale }),
    }),
    { name: 'recipe-language-storage' },
  ),
);
