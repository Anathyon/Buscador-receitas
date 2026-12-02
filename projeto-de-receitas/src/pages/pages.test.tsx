import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Route, Routes } from 'react-router-dom';
import HomePage from './HomePage';
import RecipePage from './RecipePage';
import FavoritesPage from './FavoritesPage';
import ShoppingListPage from './ShoppingListPage';
import NotFoundPage from './NotFoundPage';
import { useFavoriteStore } from '../store/useFavoriteStore';
import { useShoppingStore } from '../store/useShoppingStore';
import { useNotesStore } from '../store/useNotesStore';
import { useLanguageStore } from '../store/useLanguageStore';
import { makeSummary, rawMeal, renderWithProviders } from '../test/utils';

const json = (body: unknown) => ({ ok: true, status: 200, json: async () => body }) as Response;

/** Servidor falso da TheMealDB. */
function mockApi(overrides: Record<string, unknown> = {}) {
  return vi.spyOn(globalThis, 'fetch').mockImplementation(async (input) => {
    const url = String(input);
    for (const [fragment, body] of Object.entries(overrides)) if (url.includes(fragment)) return json(body);
    if (url.includes('categories.php'))
      return json({
        categories: [{ idCategory: '1', strCategory: 'Beef', strCategoryThumb: '', strCategoryDescription: '' }],
      });
    if (url.includes('list.php?a=list')) return json({ meals: [{ strArea: 'Italian' }, { strArea: 'Mexican' }] });
    if (url.includes('random.php')) return json({ meals: [rawMeal({ idMeal: String(Math.random()) })] });
    if (url.includes('search.php'))
      return json({ meals: [rawMeal(), rawMeal({ idMeal: '2', strMeal: 'Penne Pasta' })] });
    if (url.includes('lookup.php')) return json({ meals: [rawMeal()] });
    if (url.includes('filter.php'))
      return json({ meals: [{ idMeal: '3', strMeal: 'Filtered Dish', strMealThumb: 't' }] });
    return json({ meals: null });
  });
}

beforeEach(() => {
  useLanguageStore.setState({ locale: 'en' });
  useFavoriteStore.setState({ favorites: [] });
  useShoppingStore.setState({ items: [] });
});
afterEach(() => vi.restoreAllMocks());

describe('HomePage', () => {
  it('lista receitas e permite buscar (estado na URL)', async () => {
    const spy = mockApi();
    renderWithProviders(<HomePage />);
    expect(await screen.findAllByRole('article')).not.toHaveLength(0);

    await userEvent.type(screen.getByRole('searchbox'), 'penne{Enter}');
    await waitFor(() => expect(spy.mock.calls.some(([u]) => String(u).includes('search.php?s=penne'))).toBe(true));
    expect(await screen.findByText('Penne Pasta')).toBeInTheDocument();
    expect(screen.getByText(/2 receitas encontradas/)).toBeInTheDocument();
  });

  it('abre filtros e filtra por categoria', async () => {
    const spy = mockApi();
    renderWithProviders(<HomePage />);
    await userEvent.click(screen.getByRole('button', { name: 'Filtros' }));
    await userEvent.click(await screen.findByRole('button', { name: 'Beef' }));
    await waitFor(() => expect(spy.mock.calls.some(([u]) => String(u).includes('filter.php?c=Beef'))).toBe(true));
    expect(await screen.findByText('Filtered Dish')).toBeInTheDocument();
  });

  it('mostra estado vazio quando nada é encontrado', async () => {
    mockApi({ 'search.php': { meals: null } });
    renderWithProviders(<HomePage />, { route: '/?query=zzzz' });
    expect(await screen.findByText('Nenhuma receita encontrada')).toBeInTheDocument();
  });

  it('mostra erro com botão de tentar novamente quando a rede falha', async () => {
    vi.spyOn(globalThis, 'fetch').mockRejectedValue(new TypeError('Failed to fetch'));
    renderWithProviders(<HomePage />, { route: '/?query=pizza' });
    expect(await screen.findByRole('alert')).toHaveTextContent('Não foi possível carregar as receitas');
    expect(screen.getByRole('button', { name: 'Tentar novamente' })).toBeInTheDocument();
  });
});

describe('RecipePage', () => {
  const renderRecipe = () =>
    renderWithProviders(
      <Routes>
        <Route path="/recipe/:id" element={<RecipePage />} />
      </Routes>,
      { route: '/recipe/1' },
    );

  it('mostra ingredientes e passos e escala as porções', async () => {
    mockApi();
    renderRecipe();
    expect(await screen.findByRole('heading', { level: 1, name: 'Spicy Arrabiata Penne' })).toBeInTheDocument();
    expect(screen.getByText('1 pound')).toBeInTheDocument();
    expect(screen.getByText('3 cloves')).toBeInTheDocument();

    await userEvent.click(screen.getByRole('button', { name: 'Aumentar porções' })); // 4 → 5
    expect(screen.getByText('1¼ pound')).toBeInTheDocument();
    expect(screen.getByText('5 porções')).toBeInTheDocument();
  });

  it('marca passos como concluídos e atualiza o progresso', async () => {
    mockApi();
    renderRecipe();
    await screen.findByRole('heading', { level: 1 });
    expect(screen.getByText('0 de 2 passos concluídos')).toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: /Boil/ }));
    expect(screen.getByText('1 de 2 passos concluídos')).toBeInTheDocument();
  });

  it('adiciona ingredientes à lista de compras', async () => {
    mockApi();
    renderRecipe();
    await screen.findByRole('heading', { level: 1 });
    await userEvent.click(screen.getByRole('button', { name: 'Adicionar à lista' }));
    expect(useShoppingStore.getState().items.map((i) => i.name)).toEqual(['penne', 'garlic']);
  });

  it('abre o modo cozinha e navega pelos passos', async () => {
    mockApi();
    renderRecipe();
    await screen.findByRole('heading', { level: 1 });
    await userEvent.click(screen.getByRole('button', { name: 'Modo cozinha' }));
    const dialog = await screen.findByRole('dialog');
    expect(within(dialog).getByText('Passo 1 de 2')).toBeInTheDocument();
    await userEvent.click(within(dialog).getByRole('button', { name: 'Próximo' }));
    expect(await within(dialog).findByText('Passo 2 de 2')).toBeInTheDocument();
  });

  it('exibe "não encontrada" para ids inexistentes', async () => {
    mockApi({ 'lookup.php': { meals: null } });
    renderRecipe();
    expect(await screen.findByText('Receita não encontrada')).toBeInTheDocument();
  });
});

describe('FavoritesPage', () => {
  it('mostra estado vazio', () => {
    renderWithProviders(<FavoritesPage />);
    expect(screen.getByText('Você ainda não favoritou nenhuma receita')).toBeInTheDocument();
  });

  it('mostra contagem correta de receitas e filtra por texto', async () => {
    useFavoriteStore.setState({
      favorites: [makeSummary(), makeSummary({ id: '2', name: 'Beef Wellington', category: 'Beef' })],
    });
    renderWithProviders(<FavoritesPage />);
    expect(screen.getByText('2 receitas')).toBeInTheDocument();
    await userEvent.type(screen.getByPlaceholderText('Filtrar favoritas...'), 'wellington');
    expect(screen.getAllByRole('article')).toHaveLength(1);
  });
});

describe('ShoppingListPage', () => {
  it('agrupa por receita, marca itens e mostra progresso', async () => {
    useShoppingStore.getState().addMany('1', 'Penne', [
      { name: 'garlic', measure: '3 cloves' },
      { name: 'oil', measure: '1 tbsp' },
    ]);
    renderWithProviders(<ShoppingListPage />);
    expect(screen.getByText('0 de 2 itens')).toBeInTheDocument();
    await userEvent.click(screen.getByRole('checkbox', { name: /garlic/ }));
    expect(screen.getByText('1 de 2 itens')).toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: 'Remover marcados' }));
    expect(useShoppingStore.getState().items).toHaveLength(1);
  });
});

describe('NotFoundPage', () => {
  it('oferece caminho de volta', () => {
    renderWithProviders(<NotFoundPage />);
    expect(screen.getByRole('link', { name: 'Voltar ao início' })).toHaveAttribute('href', '/');
  });
});

describe('Planner e lista combinada', () => {
  it('planeja receita, gera lista de compras com ingredientes localizados', async () => {
    const { default: PlannerPage } = await import('./PlannerPage');
    mockApi();
    useFavoriteStore.setState({ favorites: [makeSummary()] });
    renderWithProviders(<PlannerPage />);
    await userEvent.selectOptions(screen.getByRole('combobox', { name: /Adicionar favorita… \(Monday\)/ }), '1');
    expect(screen.getByText('1 receita planejada')).toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: 'Gerar lista de compras' }));
    await waitFor(() => expect(useShoppingStore.getState().items).toHaveLength(2));
  });

  it('soma o mesmo ingrediente de receitas diferentes na visão combinada', async () => {
    useShoppingStore.getState().addMany('1', 'A', [{ name: 'Flour', measure: '1 cup' }]);
    useShoppingStore.getState().addMany('2', 'B', [{ name: 'flour', measure: '2 cups' }]);
    renderWithProviders(<ShoppingListPage />);
    await userEvent.click(screen.getByRole('button', { name: 'Combinada' }));
    expect(screen.getAllByRole('checkbox')).toHaveLength(1);
    expect(screen.getByText('3 cup')).toBeInTheDocument();
  });
});

describe('Receita: notas, unidades e cronômetro', () => {
  const renderRecipe = () =>
    renderWithProviders(
      <Routes>
        <Route path="/recipe/:id" element={<RecipePage />} />
      </Routes>,
      { route: '/recipe/1' },
    );

  it('avalia a receita e salva anotações', async () => {
    mockApi();
    renderRecipe();
    await screen.findByRole('heading', { level: 1 });
    await userEvent.click(screen.getByRole('button', { name: 'Avaliar com 4 estrelas' }));
    await userEvent.type(screen.getByRole('textbox', { name: 'Sua avaliação e anotações' }), 'ficou ótimo');
    const saved = useNotesStore.getState().notes['1'];
    expect(saved.rating).toBe(4);
    expect(saved.note).toBe('ficou ótimo');
  });

  it('converte unidades para o sistema métrico', async () => {
    mockApi({ 'lookup.php': { meals: [rawMeal({ strIngredient1: 'flour', strMeasure1: '1 pound' })] } });
    renderRecipe();
    await screen.findByRole('heading', { level: 1 });
    await userEvent.click(screen.getByRole('button', { name: 'Métrico' }));
    expect(screen.getByText('455 g')).toBeInTheDocument();
  });

  it('sugere e inicia cronômetro no modo cozinha', async () => {
    mockApi({ 'lookup.php': { meals: [rawMeal({ strInstructions: 'Bake for 10 minutes.' })] } });
    renderRecipe();
    await screen.findByRole('heading', { level: 1 });
    await userEvent.click(screen.getByRole('button', { name: 'Modo cozinha' }));
    await userEvent.click(await screen.findByRole('button', { name: /Iniciar cronômetro de 10 minutes/ }));
    expect(screen.getByRole('list', { name: 'Cronômetros' })).toHaveTextContent('10:00');
  });
});
