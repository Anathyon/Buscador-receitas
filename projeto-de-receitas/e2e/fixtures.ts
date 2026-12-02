import { test as base, expect, type Page } from '@playwright/test';

const meal = (id: string, name: string, extra: Record<string, string> = {}) => ({
  idMeal: id,
  strMeal: name,
  strCategory: 'Beef',
  strArea: 'British',
  strInstructions: 'Preheat the oven.\r\nSeason the beef.\r\nBake for 40 minutes.',
  strMealThumb: 'http://localhost:4173/icon/icon-512.png',
  strTags: 'Meat,Roast',
  strYoutube: 'https://www.youtube.com/watch?v=abc',
  strSource: '',
  strIngredient1: 'beef',
  strMeasure1: '1 kg',
  strIngredient2: 'salt',
  strMeasure2: '2 tsp',
  ...extra,
});

const MEALS = [meal('101', 'Beef Wellington'), meal('102', 'Roast Beef'), meal('103', 'Beef Stew')];

/** Intercepta a TheMealDB para que os testes não dependam da rede. */
async function mockApi(page: Page) {
  await page.route('https://www.themealdb.com/**', async (route) => {
    const url = new URL(route.request().url());
    const json = (body: unknown) => route.fulfill({ contentType: 'application/json', body: JSON.stringify(body) });
    const p = url.pathname;
    if (p.endsWith('categories.php')) {
      return json({
        categories: [{ idCategory: '1', strCategory: 'Beef', strCategoryThumb: '', strCategoryDescription: '' }],
      });
    }
    if (p.endsWith('list.php')) return json({ meals: [{ strArea: 'British' }, { strArea: 'Italian' }] });
    if (p.endsWith('random.php')) return json({ meals: [MEALS[Math.floor(Math.random() * MEALS.length)]] });
    if (p.endsWith('lookup.php'))
      return json({ meals: [MEALS.find((m) => m.idMeal === url.searchParams.get('i')) ?? null] });
    if (p.endsWith('search.php')) {
      const q = (url.searchParams.get('s') ?? '').toLowerCase();
      const found = MEALS.filter((m) => m.strMeal.toLowerCase().includes(q));
      return json({ meals: found.length ? found : null });
    }
    if (p.endsWith('filter.php')) {
      return json({
        meals: MEALS.map((m) => ({ idMeal: m.idMeal, strMeal: m.strMeal, strMealThumb: m.strMealThumb })),
      });
    }
    return route.fulfill({ status: 404 });
  });
  await page.route('https://api.mymemory.translated.net/**', (route) =>
    route.fulfill({
      contentType: 'application/json',
      body: JSON.stringify({ responseStatus: 200, responseData: { translatedText: 'traduzido' } }),
    }),
  );
}

export const test = base.extend({
  page: async ({ page }, provide) => {
    await mockApi(page);
    await page.addInitScript(() => {
      localStorage.setItem('recipe-language-storage', JSON.stringify({ state: { locale: 'en' }, version: 0 }));
    });
    await provide(page);
  },
});

export { expect };
