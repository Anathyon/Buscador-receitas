import { describe, expect, it } from 'vitest';
import { convertMeasure, mergeMeasures, parseMeasure } from './units';
import { detectDurations, formatClock } from './duration';

describe('parseMeasure', () => {
  it('separa quantidade, unidade e resto', () => {
    expect(parseMeasure('1 1/2 cups chopped')).toMatchObject({ qty: 1.5, unit: 'cups', rest: ' chopped' });
    expect(parseMeasure('200g')).toMatchObject({ qty: 200, unit: 'g' });
    expect(parseMeasure('3 cloves')?.def).toBeNull();
    expect(parseMeasure('pinch')).toBeNull();
  });
});

describe('convertMeasure', () => {
  it.each([
    ['1 pound', 'metric', '455 g'],
    ['8 oz', 'metric', '225 g'],
    ['2 cups', 'metric', '480 ml'],
    ['200g', 'imperial', '7 oz'],
    ['1 kg', 'imperial', '2¼ lb'],
    ['250 ml', 'imperial', '1 cup'],
    ['2 tbsp', 'metric', '2 tbsp'],
    ['3 cloves', 'metric', '3 cloves'],
    ['to taste', 'imperial', 'to taste'],
    ['1 cup', 'original', '1 cup'],
  ])('%s → %s = %s', (input, system, expected) => {
    expect(convertMeasure(input, system as 'metric' | 'imperial' | 'original')).toBe(expected);
  });
});

describe('mergeMeasures', () => {
  it('soma unidades iguais e separa diferentes', () => {
    expect(mergeMeasures(['1 cup', '2 cups'])).toBe('3 cup');
    expect(mergeMeasures(['100g', '50g'])).toBe('150 g');
    expect(mergeMeasures(['1 cup', '2 tbsp'])).toBe('1 cup + 2 tbsp');
    expect(mergeMeasures(['to taste', 'to taste', '1 tsp'])).toBe('1 tsp + to taste');
    expect(mergeMeasures(['', ' '])).toBe('');
  });
});

describe('detectDurations', () => {
  it('encontra tempos em inglês e português, usando o maior valor dos intervalos', () => {
    expect(detectDurations('Bake for 10-12 minutes until golden')).toEqual([{ label: '10-12 minutes', seconds: 720 }]);
    expect(detectDurations('Cozinhe por 1 hora e depois 30 minutos')).toEqual([
      { label: '1 hora', seconds: 3600 },
      { label: '30 minutos', seconds: 1800 },
    ]);
    expect(detectDurations('Rest 30 seconds')[0].seconds).toBe(30);
  });
  it('ignora textos sem duração ou unidades que não são tempo', () => {
    expect(detectDurations('Add 2 tablespoons of oil')).toEqual([]);
    expect(detectDurations('Preheat the oven to 200 degrees')).toEqual([]);
  });
  it('formata relógio', () => {
    expect(formatClock(65)).toBe('01:05');
    expect(formatClock(3725)).toBe('1:02:05');
    expect(formatClock(-3)).toBe('00:00');
  });
});
