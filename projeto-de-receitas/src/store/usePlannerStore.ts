import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { RecipeSummary } from '../types/recipe';

export const DAYS = ['mon', 'tue', 'wed', 'thu', 'fri', 'sat', 'sun'] as const;
export type DayId = (typeof DAYS)[number];

type Plan = Record<DayId, RecipeSummary[]>;

const emptyPlan = (): Plan => ({ mon: [], tue: [], wed: [], thu: [], fri: [], sat: [], sun: [] });

interface PlannerState {
  plan: Plan;
  add: (day: DayId, recipe: RecipeSummary) => boolean;
  remove: (day: DayId, id: string) => void;
  move: (from: DayId, to: DayId, id: string) => void;
  clear: () => void;
}

export const usePlannerStore = create<PlannerState>()(
  persist(
    (set, get) => ({
      plan: emptyPlan(),
      add: (day, recipe) => {
        if (get().plan[day].some((r) => r.id === recipe.id)) return false;
        set((s) => ({ plan: { ...s.plan, [day]: [...s.plan[day], recipe] } }));
        return true;
      },
      remove: (day, id) => set((s) => ({ plan: { ...s.plan, [day]: s.plan[day].filter((r) => r.id !== id) } })),
      move: (from, to, id) => {
        if (from === to) return;
        const recipe = get().plan[from].find((r) => r.id === id);
        if (!recipe) return;
        set((s) => ({
          plan: {
            ...s.plan,
            [from]: s.plan[from].filter((r) => r.id !== id),
            [to]: s.plan[to].some((r) => r.id === id) ? s.plan[to] : [...s.plan[to], recipe],
          },
        }));
      },
      clear: () => set({ plan: emptyPlan() }),
    }),
    { name: 'recipe-planner-storage' },
  ),
);

/** Receitas únicas da semana (para gerar a lista de compras). */
export const uniquePlannedRecipes = (plan: Plan): RecipeSummary[] =>
  Array.from(new Map(DAYS.flatMap((d) => plan[d]).map((r) => [r.id, r])).values());
