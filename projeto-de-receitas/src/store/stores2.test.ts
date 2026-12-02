import { beforeEach, describe, expect, it } from 'vitest';
import { useNotesStore } from './useNotesStore';
import { uniquePlannedRecipes, usePlannerStore } from './usePlannerStore';
import { useShoppingStore } from './useShoppingStore';
import { makeSummary } from '../test/utils';

beforeEach(() => {
  usePlannerStore.getState().clear();
  useNotesStore.setState({ notes: {} });
  useShoppingStore.setState({ items: [] });
});

describe('planner', () => {
  it('adiciona sem duplicar no mesmo dia, move e remove', () => {
    const { add, move, remove } = usePlannerStore.getState();
    const r = makeSummary();
    expect(add('mon', r)).toBe(true);
    expect(usePlannerStore.getState().add('mon', r)).toBe(false);
    move('mon', 'wed', r.id);
    expect(usePlannerStore.getState().plan.mon).toHaveLength(0);
    expect(usePlannerStore.getState().plan.wed).toHaveLength(1);
    remove('wed', r.id);
    expect(usePlannerStore.getState().plan.wed).toHaveLength(0);
  });

  it('lista receitas únicas mesmo quando repetidas em vários dias', () => {
    const { add } = usePlannerStore.getState();
    add('mon', makeSummary({ id: 'a' }));
    usePlannerStore.getState().add('fri', makeSummary({ id: 'a' }));
    usePlannerStore.getState().add('fri', makeSummary({ id: 'b' }));
    expect(uniquePlannedRecipes(usePlannerStore.getState().plan).map((r) => r.id)).toEqual(['a', 'b']);
  });
});

describe('notes', () => {
  it('avalia, remove a avaliação ao clicar de novo e limita o tamanho da nota', () => {
    const { setRating, setNote } = useNotesStore.getState();
    setRating('1', 4);
    expect(useNotesStore.getState().notes['1'].rating).toBe(4);
    useNotesStore.getState().setRating('1', 4);
    expect(useNotesStore.getState().notes['1'].rating).toBe(0);
    setNote('1', 'x'.repeat(3000));
    expect(useNotesStore.getState().notes['1'].note).toHaveLength(2000);
  });
});

describe('shopping setChecked', () => {
  it('marca vários itens de uma vez', () => {
    useShoppingStore.getState().addMany('1', 'A', [{ name: 'salt', measure: '1 tsp' }]);
    useShoppingStore.getState().addMany('2', 'B', [{ name: 'salt', measure: '2 tsp' }]);
    const keys = useShoppingStore.getState().items.map((i) => i.key);
    useShoppingStore.getState().setChecked(keys, true);
    expect(useShoppingStore.getState().items.every((i) => i.checked)).toBe(true);
  });
});
