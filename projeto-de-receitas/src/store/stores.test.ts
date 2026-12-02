import { beforeEach, describe, expect, it } from 'vitest';
import { parseFavoritesFile, useFavoriteStore } from './useFavoriteStore';
import { useRecentSearchStore } from './useRecentSearchStore';
import { useShoppingStore } from './useShoppingStore';
import { useThemeStore } from './useThemeStore';
import { makeSummary } from '../test/utils';

beforeEach(() => {
  useFavoriteStore.setState({ favorites: [] });
  useShoppingStore.setState({ items: [] });
  useRecentSearchStore.setState({ terms: [] });
  useThemeStore.setState({ theme: 'system' });
});

describe('favorites', () => {
  it('alterna favorito e não duplica', () => {
    const s = makeSummary();
    expect(useFavoriteStore.getState().toggle(s)).toBe(true);
    useFavoriteStore.getState().add(s);
    expect(useFavoriteStore.getState().favorites).toHaveLength(1);
    expect(useFavoriteStore.getState().toggle(s)).toBe(false);
    expect(useFavoriteStore.getState().favorites).toHaveLength(0);
  });

  it('importa só receitas novas e converte o formato antigo', () => {
    useFavoriteStore.getState().add(makeSummary({ id: '1' }));
    const file = JSON.stringify({
      favorites: [
        { idMeal: '1', strMeal: 'Já existe', strMealThumb: 't' },
        { idMeal: '2', strMeal: 'Antiga', strMealThumb: 't', strCategory: 'Beef', strTags: 'A, B' },
        { lixo: true },
      ],
    });
    const added = useFavoriteStore.getState().importMany(parseFavoritesFile(file));
    expect(added).toBe(1);
    expect(useFavoriteStore.getState().favorites.find((f) => f.id === '2')).toMatchObject({
      name: 'Antiga',
      category: 'Beef',
      tags: ['A', 'B'],
    });
  });

  it('rejeita arquivo inválido', () => {
    expect(() => parseFavoritesFile('{"x":1}')).toThrow();
    expect(() => parseFavoritesFile('não é json')).toThrow();
  });
});

describe('shopping list', () => {
  it('adiciona sem duplicar, marca e remove', () => {
    const { addMany } = useShoppingStore.getState();
    expect(
      addMany('1', 'Pasta', [
        { name: 'Salt', measure: '1 tsp' },
        { name: 'Oil', measure: '2 tbsp' },
      ]),
    ).toBe(2);
    expect(addMany('1', 'Pasta', [{ name: 'salt', measure: '1 tsp' }])).toBe(0);
    const [first] = useShoppingStore.getState().items;
    useShoppingStore.getState().toggleChecked(first.key);
    expect(useShoppingStore.getState().items[0].checked).toBe(true);
    useShoppingStore.getState().clearChecked();
    expect(useShoppingStore.getState().items).toHaveLength(1);
    useShoppingStore.getState().removeRecipe('1');
    expect(useShoppingStore.getState().items).toHaveLength(0);
  });
});

describe('recent searches', () => {
  it('mantém únicos (sem diferenciar maiúsculas), mais recente primeiro, limite de 6', () => {
    const { push } = useRecentSearchStore.getState();
    ['a', 'b', 'A', 'c', 'd', 'e', 'f', 'g', '  '].forEach(push);
    const { terms } = useRecentSearchStore.getState();
    expect(terms).toEqual(['g', 'f', 'e', 'd', 'c', 'A']);
  });
});

describe('theme', () => {
  it('alterna system → light → dark → system', () => {
    const { cycle } = useThemeStore.getState();
    cycle();
    expect(useThemeStore.getState().theme).toBe('light');
    cycle();
    expect(useThemeStore.getState().theme).toBe('dark');
    cycle();
    expect(useThemeStore.getState().theme).toBe('system');
  });
});
