import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export interface RecipeNote {
  rating: number; // 0 = sem avaliação, 1–5
  note: string;
}

interface NotesState {
  notes: Record<string, RecipeNote>;
  setRating: (id: string, rating: number) => void;
  setNote: (id: string, note: string) => void;
}

const EMPTY: RecipeNote = { rating: 0, note: '' };

export const useNotesStore = create<NotesState>()(
  persist(
    (set) => ({
      notes: {},
      setRating: (id, rating) =>
        set((s) => {
          const cur = s.notes[id] ?? EMPTY;
          // clicar na mesma nota remove a avaliação
          return { notes: { ...s.notes, [id]: { ...cur, rating: cur.rating === rating ? 0 : rating } } };
        }),
      setNote: (id, note) =>
        set((s) => ({ notes: { ...s.notes, [id]: { ...(s.notes[id] ?? EMPTY), note: note.slice(0, 2000) } } })),
    }),
    { name: 'recipe-notes-storage' },
  ),
);

export const selectRating = (id: string) => (s: NotesState) => s.notes[id]?.rating ?? 0;
