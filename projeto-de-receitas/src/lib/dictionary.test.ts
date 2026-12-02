import { describe, expect, it } from 'vitest';
import { localize, localizeOr, toEnglishQuery } from './dictionary';

describe('localize', () => {
  it('traduz categorias, áreas e ingredientes mantendo a capitalização', () => {
    expect(localize('Chicken', 'pt')).toBe('Frango');
    expect(localize('chicken', 'es')).toBe('pollo');
    expect(localize('Italian', 'pt')).toBe('Italiana');
  });
  it('inglês e termos desconhecidos retornam null/o próprio termo', () => {
    expect(localize('Chicken', 'en')).toBeNull();
    expect(localize('xyzzy', 'pt')).toBeNull();
    expect(localizeOr('xyzzy', 'pt')).toBe('xyzzy');
  });
});

describe('toEnglishQuery', () => {
  it.each([
    ['frango', 'chicken'],
    ['Pollo', 'chicken'],
    ['peito de frango', 'chicken breast'],
    ['açúcar', 'sugar'],
    ['bolo de chocolate', 'cake de chocolate'],
    ['ovos', 'eggs'],
    ['lasanha', 'lasagne'],
    ['chicken', 'chicken'],
    ['arrabiata', 'arrabiata'],
    ['', ''],
  ])('%s → %s', (input, expected) => {
    expect(toEnglishQuery(input)).toBe(expected);
  });
});
