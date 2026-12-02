import { afterEach, describe, expect, it, vi } from 'vitest';
import { ApiError, intersectSummaries, recipeService } from './recipeService';
import { makeSummary, rawMeal } from '../test/utils';

const json = (body: unknown, ok = true, status = 200) => ({ ok, status, json: async () => body }) as Response;

afterEach(() => vi.restoreAllMocks());

describe('recipeService', () => {
  it('codifica o termo de busca na URL e normaliza a resposta', async () => {
    const spy = vi.spyOn(globalThis, 'fetch').mockResolvedValue(json({ meals: [rawMeal()] }));
    const [recipe] = await recipeService.search('mac & cheese');
    expect(spy.mock.calls[0][0]).toContain('search.php?s=mac%20%26%20cheese');
    expect(recipe.ingredients).toHaveLength(2);
  });

  it('retorna lista vazia quando a API devolve meals: null', async () => {
    vi.spyOn(globalThis, 'fetch').mockResolvedValue(json({ meals: null }));
    expect(await recipeService.search('xyz')).toEqual([]);
  });

  it('propaga erros HTTP e de rede (não engole falhas)', async () => {
    vi.spyOn(globalThis, 'fetch').mockResolvedValueOnce(json({}, false, 500));
    await expect(recipeService.search('a')).rejects.toBeInstanceOf(ApiError);
    vi.spyOn(globalThis, 'fetch').mockRejectedValueOnce(new TypeError('Failed to fetch'));
    await expect(recipeService.search('a')).rejects.toThrow('Failed to fetch');
  });

  it('usa "_" para ingredientes com espaço e anexa a categoria conhecida', async () => {
    const spy = vi
      .spyOn(globalThis, 'fetch')
      .mockResolvedValue(json({ meals: [{ idMeal: '9', strMeal: 'X', strMealThumb: 't' }] }));
    await recipeService.byIngredient('Chicken Breast');
    expect(spy.mock.calls[0][0]).toContain('filter.php?i=chicken_breast');
    const [c] = await recipeService.byCategory('Seafood');
    expect(c.category).toBe('Seafood');
  });

  it('detail devolve null quando não encontra', async () => {
    vi.spyOn(globalThis, 'fetch').mockResolvedValue(json({ meals: null }));
    expect(await recipeService.detail('0')).toBeNull();
  });

  it('combina filtros pela interseção dos resultados', async () => {
    vi.spyOn(globalThis, 'fetch').mockImplementation(async (input) => {
      const url = String(input);
      if (url.includes('filter.php?c=')) {
        return json({
          meals: [
            { idMeal: '1', strMeal: 'A', strMealThumb: 't' },
            { idMeal: '2', strMeal: 'B', strMealThumb: 't' },
          ],
        });
      }
      if (url.includes('filter.php?a=')) return json({ meals: [{ idMeal: '2', strMeal: 'B', strMealThumb: 't' }] });
      return json({ meals: [] });
    });
    const result = await recipeService.searchWithFilters({
      query: '',
      category: 'Beef',
      area: 'Italian',
      ingredient: '',
    });
    expect(result).toHaveLength(1);
    expect(result[0]).toMatchObject({ id: '2', category: 'Beef', area: 'Italian' });
  });

  it('sem filtros, busca receitas aleatórias sem duplicatas', async () => {
    let n = 0;
    vi.spyOn(globalThis, 'fetch').mockImplementation(async () =>
      json({ meals: [rawMeal({ idMeal: String(n++ % 3) })] }),
    );
    const result = await recipeService.searchWithFilters({ query: '', category: '', area: '', ingredient: '' });
    expect(result).toHaveLength(3);
  });
});

describe('randomMany', () => {
  it('aproveita as respostas que deram certo quando algumas falham', async () => {
    let n = 0;
    vi.spyOn(globalThis, 'fetch').mockImplementation(async () => {
      const i = n++;
      if (i % 2) throw new TypeError('Failed to fetch');
      return json({ meals: [rawMeal({ idMeal: String(i) })] });
    });
    expect(await recipeService.randomMany(6)).toHaveLength(3);
  });

  it('falha quando todas as requisições falham', async () => {
    vi.spyOn(globalThis, 'fetch').mockRejectedValue(new TypeError('Failed to fetch'));
    await expect(recipeService.randomMany(3)).rejects.toThrow('Failed to fetch');
  });
});

describe('intersectSummaries', () => {
  it('lista vazia → vazio; uma lista → ela mesma sem duplicados', () => {
    expect(intersectSummaries([])).toEqual([]);
    const a = makeSummary({ id: 'a' });
    expect(intersectSummaries([[a, a]])).toEqual([a]);
  });
});
