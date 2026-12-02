import { safeStorage } from '../lib/storage';
import { localize } from '../lib/dictionary';
import type { Locale } from '../store/useLanguageStore';

const CACHE_KEY = 'recipe-translation-cache-v1';
const MAX_ENTRIES = 1500;
const MAX_CHARS = 450; // MyMemory aceita até ~500 caracteres por requisição
const MAX_CONCURRENCY = 4;

type Cache = Record<string, string>;

let memory: Cache | null = null;
const inflight = new Map<string, Promise<string>>();

function loadCache(): Cache {
  if (memory) return memory;
  try {
    memory = JSON.parse(safeStorage.get(CACHE_KEY) ?? '{}') as Cache;
  } catch {
    memory = {};
  }
  return memory;
}

function saveCache() {
  const cache = loadCache();
  const keys = Object.keys(cache);
  if (keys.length > MAX_ENTRIES) {
    // descarta as entradas mais antigas (ordem de inserção)
    for (const k of keys.slice(0, keys.length - MAX_ENTRIES)) delete cache[k];
  }
  safeStorage.set(CACHE_KEY, JSON.stringify(cache));
}

/** Uso em testes. */
export function clearTranslationCache() {
  memory = {};
  inflight.clear();
  safeStorage.remove(CACHE_KEY);
}

/** Quebra textos longos em pedaços < MAX_CHARS, preferindo limites de frase. */
export function chunkText(text: string, max = MAX_CHARS): string[] {
  if (text.length <= max) return [text];
  const sentences = text.match(/[^.!?]+[.!?]*\s*/g) ?? [text];
  const chunks: string[] = [];
  let current = '';
  for (const s of sentences) {
    if ((current + s).length > max && current) {
      chunks.push(current.trim());
      current = '';
    }
    if (s.length > max) {
      for (let i = 0; i < s.length; i += max) chunks.push(s.slice(i, i + max).trim());
    } else {
      current += s;
    }
  }
  if (current.trim()) chunks.push(current.trim());
  return chunks;
}

async function requestTranslation(text: string, target: string): Promise<string> {
  const url = `https://api.mymemory.translated.net/get?q=${encodeURIComponent(text)}&langpair=en|${target}`;
  const response = await fetch(url);
  if (!response.ok) throw new Error(`MyMemory ${response.status}`);
  const data = await response.json();
  const translated: string | undefined = data?.responseData?.translatedText;
  // A API devolve avisos de cota como "texto traduzido" com status 200/429.
  if (data?.responseStatus !== 200 || !translated || /MYMEMORY WARNING/i.test(translated)) {
    throw new Error('Tradução indisponível');
  }
  return translated;
}

/**
 * Traduz texto do inglês para `target` via MyMemory, com cache persistente e
 * deduplicação de requisições. Nunca lança: em falha devolve o original.
 */
export async function translateText(text: string | null | undefined, target: string): Promise<string> {
  if (!text) return '';
  if (target === 'en') return text;

  const local = localize(text, target as Locale);
  if (local) return local;

  const key = `${target}|${text}`;
  const cache = loadCache();
  if (cache[key]) return cache[key];
  const pending = inflight.get(key);
  if (pending) return pending;

  const job = (async () => {
    try {
      const parts = await Promise.all(chunkText(text).map((c) => requestTranslation(c, target)));
      const result = parts.join(' ');
      loadCache()[key] = result;
      saveCache();
      return result;
    } catch {
      return text;
    } finally {
      inflight.delete(key);
    }
  })();
  inflight.set(key, job);
  return job;
}

/** Traduz vários textos limitando a concorrência (respeita a cota da API). */
export async function translateMany(texts: string[], target: string): Promise<string[]> {
  const results: string[] = new Array(texts.length);
  let next = 0;
  const worker = async () => {
    while (next < texts.length) {
      const i = next++;
      results[i] = await translateText(texts[i], target);
    }
  };
  await Promise.all(Array.from({ length: Math.min(MAX_CONCURRENCY, texts.length) }, worker));
  return results;
}
