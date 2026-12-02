import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { shoppingKey } from '../utils/recipe';

export interface ShoppingItem {
  key: string;
  recipeId: string;
  recipeName: string;
  name: string;
  measure: string;
  checked: boolean;
}

interface ShoppingState {
  items: ShoppingItem[];
  addMany: (recipeId: string, recipeName: string, items: Array<{ name: string; measure: string }>) => number;
  toggleChecked: (key: string) => void;
  setChecked: (keys: string[], checked: boolean) => void;
  remove: (key: string) => void;
  removeRecipe: (recipeId: string) => void;
  clearChecked: () => void;
  clear: () => void;
}

export const useShoppingStore = create<ShoppingState>()(
  persist(
    (set, get) => ({
      items: [],
      addMany: (recipeId, recipeName, items) => {
        const known = new Set(get().items.map((i) => i.key));
        const fresh = items
          .map((i) => ({
            key: shoppingKey(recipeId, i.name),
            recipeId,
            recipeName,
            name: i.name,
            measure: i.measure,
            checked: false,
          }))
          .filter((i) => !known.has(i.key));
        if (fresh.length) set((s) => ({ items: [...s.items, ...fresh] }));
        return fresh.length;
      },
      toggleChecked: (key) =>
        set((s) => ({ items: s.items.map((i) => (i.key === key ? { ...i, checked: !i.checked } : i)) })),
      setChecked: (keys, checked) =>
        set((s) => ({ items: s.items.map((i) => (keys.includes(i.key) ? { ...i, checked } : i)) })),
      remove: (key) => set((s) => ({ items: s.items.filter((i) => i.key !== key) })),
      removeRecipe: (recipeId) => set((s) => ({ items: s.items.filter((i) => i.recipeId !== recipeId) })),
      clearChecked: () => set((s) => ({ items: s.items.filter((i) => !i.checked) })),
      clear: () => set({ items: [] }),
    }),
    { name: 'recipe-shopping-storage' },
  ),
);
