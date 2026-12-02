/**
 * Receita completa, como retornada por `lookup.php`, `search.php` e `random.php`
 * do TheMealDB (os campos `strIngredientN`/`strMeasureN` ficam em `raw`).
 */
export interface Recipe {
  id: string;
  name: string;
  category: string;
  area: string;
  instructions: string;
  thumbnail: string;
  tags: string[];
  youtube: string | null;
  source: string | null;
  ingredients: Ingredient[];
}

/** Versão enxuta (retornada por `filter.php`), suficiente para renderizar um card. */
export interface RecipeSummary {
  id: string;
  name: string;
  thumbnail: string;
  category?: string;
  area?: string;
  tags?: string[];
}

export interface Ingredient {
  name: string;
  measure: string;
}

export interface Category {
  idCategory: string;
  strCategory: string;
  strCategoryThumb: string;
  strCategoryDescription: string;
}

/** Filtros combináveis da busca. */
export interface RecipeFilters {
  query: string;
  category: string;
  area: string;
  ingredient: string;
}

export const EMPTY_FILTERS: RecipeFilters = { query: '', category: '', area: '', ingredient: '' };

/** Formato bruto devolvido pela API (campos dinâmicos de ingredientes). */
export type RawMeal = Record<string, string | null> & {
  idMeal: string;
  strMeal: string;
  strMealThumb: string;
};
