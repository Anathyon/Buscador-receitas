import type { ReactElement } from 'react';
import { QueryClientProvider } from '@tanstack/react-query';
import { render } from '@testing-library/react';
import { IntlProvider } from 'react-intl';
import { MemoryRouter } from 'react-router-dom';
import { messages } from '../lib/i18n';
import { createQueryClient } from '../lib/queryClient';
import type { Locale } from '../store/useLanguageStore';
import type { Recipe, RecipeSummary } from '../types/recipe';

export function renderWithProviders(ui: ReactElement, { route = '/', locale = 'pt' as Locale } = {}) {
  const client = createQueryClient();
  client.setDefaultOptions({ queries: { retry: false, staleTime: 0, gcTime: 0 } });
  return render(
    <QueryClientProvider client={client}>
      <IntlProvider locale={locale} messages={messages[locale]}>
        <MemoryRouter initialEntries={[route]}>{ui}</MemoryRouter>
      </IntlProvider>
    </QueryClientProvider>,
  );
}

export const makeSummary = (over: Partial<RecipeSummary> = {}): RecipeSummary => ({
  id: '1',
  name: 'Spicy Arrabiata Penne',
  thumbnail: 'https://img.test/penne.jpg',
  category: 'Vegetarian',
  area: 'Italian',
  tags: ['Pasta', 'Curry'],
  ...over,
});

export const makeRecipe = (over: Partial<Recipe> = {}): Recipe => ({
  id: '1',
  name: 'Spicy Arrabiata Penne',
  category: 'Vegetarian',
  area: 'Italian',
  instructions: '1. Boil the pasta.\r\n2. Make the sauce.\r\n\r\nServe hot.',
  thumbnail: 'https://img.test/penne.jpg',
  tags: ['Pasta'],
  youtube: 'https://youtube.com/watch?v=x',
  source: null,
  ingredients: [
    { name: 'penne rigate', measure: '1 pound' },
    { name: 'olive oil', measure: '1/4 cup' },
    { name: 'salt', measure: 'to taste' },
  ],
  ...over,
});

/** Resposta crua da API (formato TheMealDB) para mocks de fetch. */
export const rawMeal = (over: Record<string, string | null> = {}) => ({
  idMeal: '1',
  strMeal: 'Spicy Arrabiata Penne',
  strCategory: 'Vegetarian',
  strArea: 'Italian',
  strInstructions: 'Boil.\r\nMix.',
  strMealThumb: 'https://img.test/penne.jpg',
  strTags: 'Pasta,Curry',
  strYoutube: 'https://youtube.com/watch?v=x',
  strSource: '',
  strIngredient1: 'penne',
  strMeasure1: '1 pound',
  strIngredient2: 'garlic',
  strMeasure2: '3 cloves',
  strIngredient3: '',
  strMeasure3: ' ',
  ...over,
});
