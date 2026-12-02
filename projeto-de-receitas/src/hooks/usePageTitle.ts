import { useEffect } from 'react';

const BASE = 'RecipeApp';

export function usePageTitle(title?: string) {
  useEffect(() => {
    document.title = title ? `${title} • ${BASE}` : `${BASE} — Descubra o que cozinhar hoje`;
  }, [title]);
}
