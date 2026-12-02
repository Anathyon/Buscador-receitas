import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { UnitSystem } from '../utils/units';

interface PrefsState {
  units: UnitSystem;
  setUnits: (u: UnitSystem) => void;
}

export const usePrefsStore = create<PrefsState>()(
  persist((set) => ({ units: 'original', setUnits: (units) => set({ units }) }), { name: 'recipe-prefs-storage' }),
);
