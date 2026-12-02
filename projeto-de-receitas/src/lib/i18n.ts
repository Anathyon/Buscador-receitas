import pt from '../lang/pt.json';
import en from '../lang/en.json';
import es from '../lang/es.json';
import type { Locale } from '../store/useLanguageStore';

export const messages: Record<Locale, Record<string, string>> = { pt, en, es };

export const countryByLocale: Record<Locale, string> = { pt: 'BR', en: 'US', es: 'ES' };
export const htmlLang: Record<Locale, string> = { pt: 'pt-BR', en: 'en', es: 'es' };
