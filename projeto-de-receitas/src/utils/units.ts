import { formatQuantity, parseLeadingQuantity } from './recipe';

export type UnitSystem = 'original' | 'metric' | 'imperial';

type Kind = 'weight' | 'volume';
interface UnitDef {
  kind: Kind;
  /** fator para a unidade-base (g para peso, ml para volume) */
  factor: number;
  canonical: string;
}

const UNITS: Record<string, UnitDef> = {
  g: { kind: 'weight', factor: 1, canonical: 'g' },
  gram: { kind: 'weight', factor: 1, canonical: 'g' },
  grams: { kind: 'weight', factor: 1, canonical: 'g' },
  kg: { kind: 'weight', factor: 1000, canonical: 'kg' },
  oz: { kind: 'weight', factor: 28.35, canonical: 'oz' },
  ounce: { kind: 'weight', factor: 28.35, canonical: 'oz' },
  ounces: { kind: 'weight', factor: 28.35, canonical: 'oz' },
  lb: { kind: 'weight', factor: 453.6, canonical: 'lb' },
  lbs: { kind: 'weight', factor: 453.6, canonical: 'lb' },
  pound: { kind: 'weight', factor: 453.6, canonical: 'lb' },
  pounds: { kind: 'weight', factor: 453.6, canonical: 'lb' },
  ml: { kind: 'volume', factor: 1, canonical: 'ml' },
  l: { kind: 'volume', factor: 1000, canonical: 'l' },
  litre: { kind: 'volume', factor: 1000, canonical: 'l' },
  liter: { kind: 'volume', factor: 1000, canonical: 'l' },
  cup: { kind: 'volume', factor: 240, canonical: 'cup' },
  cups: { kind: 'volume', factor: 240, canonical: 'cup' },
  tbsp: { kind: 'volume', factor: 15, canonical: 'tbsp' },
  tablespoon: { kind: 'volume', factor: 15, canonical: 'tbsp' },
  tablespoons: { kind: 'volume', factor: 15, canonical: 'tbsp' },
  tsp: { kind: 'volume', factor: 5, canonical: 'tsp' },
  teaspoon: { kind: 'volume', factor: 5, canonical: 'tsp' },
  teaspoons: { kind: 'volume', factor: 5, canonical: 'tsp' },
};

export interface ParsedMeasure {
  qty: number;
  unit: string; // texto original da unidade ('' se não houver)
  def: UnitDef | null;
  rest: string;
}

/** Separa "1 1/2 cups chopped" em quantidade, unidade e restante. */
export function parseMeasure(measure: string): ParsedMeasure | null {
  const lead = parseLeadingQuantity(measure);
  if (!lead || lead.qty <= 0) return null;
  const m = lead.rest.match(/^\s*([a-zA-Z]+)\b\.?/);
  const word = m?.[1].toLowerCase() ?? '';
  const def = UNITS[word] ?? null;
  return {
    qty: lead.qty,
    unit: def ? word : '',
    def,
    rest: def ? lead.rest.slice(m![0].length) : lead.rest,
  };
}

const roundTo = (n: number, step: number) => Math.round(n / step) * step;

function formatWeightMetric(grams: number): string {
  return grams >= 1000
    ? `${formatQuantity(roundTo(grams / 1000, 0.05))} kg`
    : `${roundTo(grams, grams < 50 ? 1 : 5)} g`;
}

function formatImperial(base: number, kind: Kind): string {
  if (kind === 'weight') {
    const oz = base / 28.35;
    return oz >= 16 ? `${formatQuantity(roundTo(oz / 16, 0.25))} lb` : `${formatQuantity(roundTo(oz, 0.25))} oz`;
  }
  if (base >= 60) return `${formatQuantity(roundTo(base / 240, 0.25))} cup`;
  if (base >= 15) return `${formatQuantity(roundTo(base / 15, 0.5))} tbsp`;
  return `${formatQuantity(roundTo(base / 5, 0.25))} tsp`;
}

/**
 * Converte uma medida entre sistemas. Métrico: oz/lb → g/kg e cup → ml (colheres ficam,
 * pois receitas métricas também as usam). Imperial: g/kg → oz/lb e ml/l → cup/tbsp/tsp.
 * Medidas sem unidade conhecida passam intactas.
 */
export function convertMeasure(measure: string, system: UnitSystem): string {
  if (system === 'original' || !measure) return measure;
  const p = parseMeasure(measure);
  if (!p?.def) return measure;
  const base = p.qty * p.def.factor;
  const tail = p.rest.trim() ? ` ${p.rest.trim()}` : '';

  if (system === 'metric') {
    const c = p.def.canonical;
    if (c === 'oz' || c === 'lb') return `${formatWeightMetric(base)}${tail}`;
    if (c === 'cup')
      return `${base >= 1000 ? `${formatQuantity(roundTo(base / 1000, 0.05))} l` : `${roundTo(base, 5)} ml`}${tail}`;
    return measure;
  }
  const c = p.def.canonical;
  if (c === 'g' || c === 'kg' || c === 'ml' || c === 'l') return `${formatImperial(base, p.def.kind)}${tail}`;
  return measure;
}

/**
 * Soma medidas do mesmo ingrediente: "1 cup" + "2 cups" → "3 cup"; unidades diferentes
 * ou sem número ficam separadas por " + ".
 */
export function mergeMeasures(measures: string[]): string {
  const sums = new Map<string, { qty: number; unit: string; rest: string }>();
  const others: string[] = [];
  for (const raw of measures) {
    const m = raw.trim();
    if (!m) continue;
    const p = parseMeasure(m);
    if (!p) {
      if (!others.includes(m)) others.push(m);
      continue;
    }
    const key = `${p.def?.canonical ?? p.unit}|${p.rest.trim().toLowerCase()}`;
    const cur = sums.get(key);
    if (cur) cur.qty += p.qty;
    else sums.set(key, { qty: p.qty, unit: p.def?.canonical ?? p.unit, rest: p.rest.trim() });
  }
  const parts = [...sums.values()].map((s) => [formatQuantity(s.qty), s.unit, s.rest].filter(Boolean).join(' '));
  return [...parts, ...others].join(' + ');
}
