import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { recipeService } from '../services/recipeService';
import { translateMany, translateText } from '../utils/translator';
import { dayKey, parseSteps } from '../utils/recipe';
import { safeStorage } from '../lib/storage';
import { toEnglishQuery } from '../lib/dictionary';
import type { Recipe, RecipeFilters } from '../types/recipe';
import type { Locale } from '../store/useLanguageStore';

export const useRecipeSearch = (filters: RecipeFilters, nonce = 0) => {
  // A API só entende inglês: termos digitados em pt/es são convertidos pelo dicionário local.
  const apiFilters: RecipeFilters = {
    ...filters,
    query: toEnglishQuery(filters.query),
    ingredient: filters.ingredient
      .split(',')
      .map((i) => toEnglishQuery(i))
      .join(','),
  };
  return useQuery({
    queryKey: ['recipes', apiFilters, nonce],
    queryFn: ({ signal }) => recipeService.searchWithFilters(apiFilters, signal),
    placeholderData: keepPreviousData,
  });
};

export const useCategories = () =>
  useQuery({
    queryKey: ['categories'],
    queryFn: ({ signal }) => recipeService.categories(signal),
    staleTime: Infinity,
  });

export const useAreas = () =>
  useQuery({
    queryKey: ['areas'],
    queryFn: ({ signal }) => recipeService.areas(signal),
    staleTime: Infinity,
  });

export const useRecipe = (id: string | undefined) =>
  useQuery({
    queryKey: ['recipe', id],
    queryFn: ({ signal }) => recipeService.detail(id!, signal),
    enabled: !!id,
    staleTime: 1000 * 60 * 30,
  });

export const useRelatedRecipes = (category: string | undefined, excludeId: string | undefined) =>
  useQuery({
    queryKey: ['related', category],
    queryFn: ({ signal }) => recipeService.byCategory(category!, signal),
    enabled: !!category,
    select: (list) => list.filter((r) => r.id !== excludeId).slice(0, 4),
    staleTime: 1000 * 60 * 30,
  });

const DAILY_KEY = 'recipe-of-the-day';

/** Receita do dia: sorteada uma vez por dia e guardada em localStorage. */
export const useRecipeOfTheDay = () =>
  useQuery({
    queryKey: ['recipe-of-the-day', dayKey()],
    queryFn: async ({ signal }) => {
      const stored = safeStorage.get(DAILY_KEY);
      if (stored) {
        try {
          const parsed = JSON.parse(stored) as { day: string; recipe: Recipe };
          if (parsed.day === dayKey()) return parsed.recipe;
        } catch {
          /* cache corrompido: sorteia de novo */
        }
      }
      const recipe = await recipeService.random(signal);
      safeStorage.set(DAILY_KEY, JSON.stringify({ day: dayKey(), recipe }));
      return recipe;
    },
    staleTime: Infinity,
  });

export interface TranslatedRecipe {
  category: string;
  area: string;
  ingredients: string[];
  steps: string[];
}

/** Tradução (com cache) dos textos da receita. Em inglês não faz nenhuma requisição. */
export const useTranslatedRecipe = (recipe: Recipe | null | undefined, locale: Locale) =>
  useQuery({
    queryKey: ['translation', recipe?.id, locale],
    enabled: !!recipe && locale !== 'en',
    staleTime: Infinity,
    queryFn: async (): Promise<TranslatedRecipe> => {
      const r = recipe!;
      const steps = parseSteps(r.instructions);
      const [category, area] = await Promise.all([translateText(r.category, locale), translateText(r.area, locale)]);
      const ingredients = await translateMany(
        r.ingredients.map((i) => i.name),
        locale,
      );
      const translatedSteps = await translateMany(steps, locale);
      return { category, area, ingredients, steps: translatedSteps };
    },
  });
