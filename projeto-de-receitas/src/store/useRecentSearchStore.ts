import { create } from 'zustand';
import { persist } from 'zustand/middleware';

const MAX = 6;

interface RecentState {
  terms: string[];
  push: (term: string) => void;
  remove: (term: string) => void;
  clear: () => void;
}

export const useRecentSearchStore = create<RecentState>()(
  persist(
    (set) => ({
      terms: [],
      push: (term) => {
        const t = term.trim();
        if (!t) return;
        set((s) => ({
          terms: [t, ...s.terms.filter((x) => x.toLowerCase() !== t.toLowerCase())].slice(0, MAX),
        }));
      },
      remove: (term) => set((s) => ({ terms: s.terms.filter((x) => x !== term) })),
      clear: () => set({ terms: [] }),
    }),
    { name: 'recipe-recent-searches' },
  ),
);
