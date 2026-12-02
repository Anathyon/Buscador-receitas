import { describe, expect, it } from 'vitest';
import { normalizeMeal, parseSteps, scaleMeasure, toSummary } from './recipe';
import { rawMeal } from '../test/utils';

describe('normalizeMeal', () => {
  it('extrai ingredientes não vazios, tags e campos opcionais', () => {
    const r = normalizeMeal(rawMeal());
    expect(r.id).toBe('1');
    expect(r.ingredients).toEqual([
      { name: 'penne', measure: '1 pound' },
      { name: 'garlic', measure: '3 cloves' },
    ]);
    expect(r.tags).toEqual(['Pasta', 'Curry']);
    expect(r.youtube).toContain('youtube');
    expect(r.source).toBeNull();
  });
});

describe('toSummary', () => {
  it('mantém só campos de card e converte strings vazias em undefined', () => {
    const s = toSummary({ ...normalizeMeal(rawMeal()), category: '' });
    expect(s).toMatchObject({ id: '1', name: 'Spicy Arrabiata Penne', category: undefined, area: 'Italian' });
  });
});

describe('parseSteps', () => {
  it('remove numeração, rótulos "STEP n" e linhas vazias', () => {
    expect(parseSteps('STEP 1\r\n1. Boil water.\n\n2) Add pasta.\nServe.')).toEqual([
      'Boil water.',
      'Add pasta.',
      'Serve.',
    ]);
  });
  it('não remove números que fazem parte do texto', () => {
    expect(parseSteps('Cook for 10 minutes')).toEqual(['Cook for 10 minutes']);
  });
});

describe('scaleMeasure', () => {
  it.each([
    ['1 pound', 2, '2 pound'],
    ['200g', 2, '400g'],
    ['1/2 cup', 2, '1 cup'],
    ['1 1/2 cups', 2, '3 cups'],
    ['½ tsp', 3, '1½ tsp'],
    ['1/4 cup', 1, '1/4 cup'],
    ['2.5 tbsp', 2, '5 tbsp'],
    ['3 cloves', 0.5, '1½ cloves'],
  ])('%s × %d → %s', (input, factor, expected) => {
    expect(scaleMeasure(input, factor)).toBe(expected);
  });

  it('mantém medidas sem número ou intervalos intactos', () => {
    expect(scaleMeasure('to taste', 2)).toBe('to taste');
    expect(scaleMeasure('pinch', 2)).toBe('pinch');
    expect(scaleMeasure('1-2 cups', 2)).toBe('1-2 cups');
    expect(scaleMeasure('', 2)).toBe('');
  });
});
