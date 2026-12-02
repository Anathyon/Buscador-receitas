import { beforeEach, describe, expect, it, vi } from 'vitest';
import { chunkText, clearTranslationCache, translateMany, translateText } from './translator';

const ok = (translatedText: string) => ({
  ok: true,
  json: async () => ({ responseStatus: 200, responseData: { translatedText } }),
});

describe('translator', () => {
  beforeEach(() => {
    clearTranslationCache();
    vi.restoreAllMocks();
  });

  it('não chama a API para inglês ou texto vazio', async () => {
    const spy = vi.spyOn(globalThis, 'fetch');
    expect(await translateText('salt', 'en')).toBe('salt');
    expect(await translateText('', 'pt')).toBe('');
    expect(spy).not.toHaveBeenCalled();
  });

  it('resolve termos conhecidos pelo dicionário local, sem rede', async () => {
    const spy = vi.spyOn(globalThis, 'fetch');
    expect(await translateText('Olive oil', 'pt')).toBe('Azeite de oliva');
    expect(await translateText('garlic', 'es')).toBe('ajo');
    expect(spy).not.toHaveBeenCalled();
  });

  it('traduz e usa cache na segunda chamada', async () => {
    const spy = vi.spyOn(globalThis, 'fetch').mockResolvedValue(ok('sal') as Response);
    expect(await translateText('whisk until fluffy', 'pt')).toBe('sal');
    expect(await translateText('whisk until fluffy', 'pt')).toBe('sal');
    expect(spy).toHaveBeenCalledTimes(1);
  });

  it('deduplica requisições simultâneas do mesmo texto', async () => {
    const spy = vi.spyOn(globalThis, 'fetch').mockResolvedValue(ok('azeite') as Response);
    const out = await translateMany(['fold gently', 'fold gently', 'fold gently'], 'pt');
    expect(out).toEqual(['azeite', 'azeite', 'azeite']);
    expect(spy).toHaveBeenCalledTimes(1);
  });

  it('devolve o original (sem cachear) se a API falhar ou avisar sobre a cota', async () => {
    const spy = vi.spyOn(globalThis, 'fetch').mockRejectedValueOnce(new Error('rede'));
    expect(await translateText('knead the dough', 'es')).toBe('knead the dough');
    spy.mockResolvedValueOnce({
      ok: true,
      json: async () => ({
        responseStatus: 200,
        responseData: { translatedText: 'MYMEMORY WARNING: YOU USED ALL AVAILABLE FREE TRANSLATIONS' },
      }),
    } as Response);
    expect(await translateText('let it rest', 'es')).toBe('let it rest');
    spy.mockResolvedValueOnce(ok('harina') as Response);
    expect(await translateText('knead the dough', 'es')).toBe('harina');
  });
});

describe('chunkText', () => {
  it('mantém textos curtos intactos e quebra longos em frases', () => {
    expect(chunkText('Hello.')).toEqual(['Hello.']);
    const long = Array.from({ length: 30 }, (_, i) => `Sentence number ${i} goes here.`).join(' ');
    const chunks = chunkText(long, 200);
    expect(chunks.length).toBeGreaterThan(1);
    expect(chunks.every((c) => c.length <= 200)).toBe(true);
    expect(chunks.join(' ').replace(/\s+/g, ' ')).toBe(long);
  });
});
