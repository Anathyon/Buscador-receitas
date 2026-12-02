import type { Category, RawMeal, Recipe, RecipeFilters, RecipeSummary } from '../types/recipe';
import { normalizeMeal, toSummary } from '../utils/recipe';

export const BASE_URL = 'https://www.themealdb.com/api/json/v1/1';

export class ApiError extends Error {
  status?: number;
  constructor(message: string, status?: number) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
  }
}

async function getJson<T>(path: string, signal?: AbortSignal): Promise<T> {
  const response = await fetch(`${BASE_URL}/${path}`, { signal });
  if (!response.ok) throw new ApiError(`Falha na requisição (${response.status})`, response.status);
  try {
    return (await response.json()) as T;
  } catch {
    // A API devolve corpo vazio quando não há resultados em alguns endpoints.
    return { meals: null } as T;
  }
}

interface MealsResponse {
  meals: RawMeal[] | null;
}

const enc = encodeURIComponent;

/**
 * Serviço de acesso à API TheMealDB. Erros de rede/HTTP são propagados
 * (a camada de UI decide como exibi-los) e todas as chamadas aceitam `AbortSignal`.
 */
export const recipeService = {
  async search(name: string, signal?: AbortSignal): Promise<Recipe[]> {
    const data = await getJson<MealsResponse>(`search.php?s=${enc(name)}`, signal);
    return (data.meals ?? []).map(normalizeMeal);
  },

  async byCategory(category: string, signal?: AbortSignal): Promise<RecipeSummary[]> {
    const data = await getJson<MealsResponse>(`filter.php?c=${enc(category)}`, signal);
    return (data.meals ?? []).map((m) => ({ ...summaryFromFilter(m), category }));
  },

  async byArea(area: string, signal?: AbortSignal): Promise<RecipeSummary[]> {
    const data = await getJson<MealsResponse>(`filter.php?a=${enc(area)}`, signal);
    return (data.meals ?? []).map((m) => ({ ...summaryFromFilter(m), area }));
  },

  async byIngredient(ingredient: string, signal?: AbortSignal): Promise<RecipeSummary[]> {
    const slug = ingredient.trim().toLowerCase().replace(/\s+/g, '_');
    const data = await getJson<MealsResponse>(`filter.php?i=${enc(slug)}`, signal);
    return (data.meals ?? []).map(summaryFromFilter);
  },

  async detail(id: string, signal?: AbortSignal): Promise<Recipe | null> {
    const data = await getJson<MealsResponse>(`lookup.php?i=${enc(id)}`, signal);
    return data.meals?.[0] ? normalizeMeal(data.meals[0]) : null;
  },

  async random(signal?: AbortSignal): Promise<Recipe> {
    const data = await getJson<MealsResponse>('random.php', signal);
    if (!data.meals?.[0]) throw new ApiError('Nenhuma receita retornada');
    return normalizeMeal(data.meals[0]);
  },

  /** Sorteia várias receitas em paralelo; tolera falhas parciais e só falha se todas falharem. */
  async randomMany(count: number, signal?: AbortSignal): Promise<Recipe[]> {
    const settled = await Promise.allSettled(Array.from({ length: count }, () => this.random(signal)));
    const ok = settled.filter((r): r is PromiseFulfilledResult<Recipe> => r.status === 'fulfilled').map((r) => r.value);
    if (ok.length === 0) {
      const failure = settled.find((r): r is PromiseRejectedResult => r.status === 'rejected');
      throw failure?.reason ?? new ApiError('Nenhuma receita retornada');
    }
    return Array.from(new Map(ok.map((r) => [r.id, r])).values());
  },

  async categories(signal?: AbortSignal): Promise<Category[]> {
    const data = await getJson<{ categories: Category[] | null }>('categories.php', signal);
    return data.categories ?? [];
  },

  async areas(signal?: AbortSignal): Promise<string[]> {
    const data = await getJson<{ meals: Array<{ strArea: string }> | null }>('list.php?a=list', signal);
    return (data.meals ?? []).map((a) => a.strArea).sort();
  },

  /**
   * Busca com filtros combinados: a API só aceita um filtro por vez, então
   * cada critério ativo é consultado e o resultado é a interseção por `id`.
   * Sem nenhum critério, devolve receitas aleatórias.
   */
  async searchWithFilters(filters: RecipeFilters, signal?: AbortSignal): Promise<RecipeSummary[]> {
    const query = filters.query.trim();
    // vários ingredientes separados por vírgula → receitas que usam TODOS eles
    const ingredients = filters.ingredient
      .split(',')
      .map((i) => i.trim())
      .filter(Boolean);
    const lists: Promise<RecipeSummary[]>[] = [];

    if (query) lists.push(this.search(query, signal).then((rs) => rs.map(toSummary)));
    if (filters.category) lists.push(this.byCategory(filters.category, signal));
    if (filters.area) lists.push(this.byArea(filters.area, signal));
    for (const ing of ingredients) lists.push(this.byIngredient(ing, signal));

    if (lists.length === 0) return (await this.randomMany(12, signal)).map(toSummary);

    const resolved = await Promise.all(lists);
    return intersectSummaries(resolved);
  },
};

function summaryFromFilter(m: RawMeal): RecipeSummary {
  return { id: m.idMeal, name: m.strMeal, thumbnail: m.strMealThumb };
}

/** Interseção por id, mesclando os campos opcionais conhecidos de cada lista. */
export function intersectSummaries(lists: RecipeSummary[][]): RecipeSummary[] {
  if (lists.length === 0) return [];
  const [first, ...rest] = lists;
  const restMaps = rest.map((l) => new Map(l.map((r) => [r.id, r])));
  const out: RecipeSummary[] = [];
  const seen = new Set<string>();
  for (const item of first) {
    if (seen.has(item.id)) continue;
    const others = restMaps.map((m) => m.get(item.id));
    if (others.some((o) => !o)) continue;
    seen.add(item.id);
    const merged = { ...item };
    for (const o of others) {
      if (!o) continue;
      merged.category ||= o.category;
      merged.area ||= o.area;
      merged.tags ||= o.tags;
    }
    out.push(merged);
  }
  return out;
}
