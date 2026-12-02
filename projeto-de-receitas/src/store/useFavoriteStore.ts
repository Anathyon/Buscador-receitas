import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { RecipeSummary } from '../types/recipe';

interface FavoriteState {
  favorites: RecipeSummary[];
  add: (recipe: RecipeSummary) => void;
  remove: (id: string) => void;
  toggle: (recipe: RecipeSummary) => boolean;
  /** Mescla uma lista importada; devolve quantas receitas novas entraram. */
  importMany: (recipes: RecipeSummary[]) => number;
  clear: () => void;
}

const isSummary = (r: unknown): r is RecipeSummary =>
  !!r &&
  typeof r === 'object' &&
  typeof (r as RecipeSummary).id === 'string' &&
  typeof (r as RecipeSummary).name === 'string';

/** Converte o formato antigo (v0: objeto cru da API com idMeal/strMeal). */
function migrateLegacy(item: Record<string, unknown>): RecipeSummary | null {
  if (isSummary(item)) return item;
  if (typeof item.idMeal === 'string') {
    return {
      id: item.idMeal,
      name: String(item.strMeal ?? ''),
      thumbnail: String(item.strMealThumb ?? ''),
      category: (item.strCategory as string) || undefined,
      area: (item.strArea as string) || undefined,
      tags:
        typeof item.strTags === 'string'
          ? item.strTags
              .split(',')
              .map((t) => t.trim())
              .filter(Boolean)
          : [],
    };
  }
  return null;
}

export const useFavoriteStore = create<FavoriteState>()(
  persist(
    (set, get) => ({
      favorites: [],
      add: (recipe) =>
        set((s) => (s.favorites.some((r) => r.id === recipe.id) ? s : { favorites: [recipe, ...s.favorites] })),
      remove: (id) => set((s) => ({ favorites: s.favorites.filter((r) => r.id !== id) })),
      toggle: (recipe) => {
        const exists = get().favorites.some((r) => r.id === recipe.id);
        if (exists) get().remove(recipe.id);
        else get().add(recipe);
        return !exists;
      },
      importMany: (recipes) => {
        const current = get().favorites;
        const known = new Set(current.map((r) => r.id));
        const fresh = recipes.filter((r) => isSummary(r) && !known.has(r.id));
        if (fresh.length) set({ favorites: [...fresh, ...current] });
        return fresh.length;
      },
      clear: () => set({ favorites: [] }),
    }),
    {
      name: 'recipe-favorites-storage',
      version: 1,
      migrate: (persisted) => {
        const state = persisted as { favorites?: Record<string, unknown>[] };
        const favorites = (state?.favorites ?? []).map(migrateLegacy).filter((r): r is RecipeSummary => r !== null);
        return { favorites } as FavoriteState;
      },
    },
  ),
);

export const parseFavoritesFile = (text: string): RecipeSummary[] => {
  const data = JSON.parse(text);
  const list = Array.isArray(data) ? data : data?.favorites;
  if (!Array.isArray(list)) throw new Error('invalid');
  return list.map(migrateLegacy).filter((r): r is RecipeSummary => r !== null);
};
