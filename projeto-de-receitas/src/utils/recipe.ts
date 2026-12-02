import type { Ingredient, RawMeal, Recipe, RecipeSummary } from '../types/recipe';

const clean = (v: string | null | undefined): string => (v ?? '').trim();

/** Converte o objeto bruto do TheMealDB no modelo `Recipe` normalizado. */
export function normalizeMeal(raw: RawMeal): Recipe {
  const ingredients: Ingredient[] = [];
  for (let i = 1; i <= 20; i++) {
    const name = clean(raw[`strIngredient${i}`]);
    if (name) ingredients.push({ name, measure: clean(raw[`strMeasure${i}`]) });
  }
  return {
    id: raw.idMeal,
    name: clean(raw.strMeal),
    category: clean(raw.strCategory),
    area: clean(raw.strArea),
    instructions: clean(raw.strInstructions),
    thumbnail: raw.strMealThumb,
    tags: clean(raw.strTags)
      .split(',')
      .map((t) => t.trim())
      .filter(Boolean),
    youtube: clean(raw.strYoutube) || null,
    source: clean(raw.strSource) || null,
    ingredients,
  };
}

/** Reduz uma receita completa ao formato de card. */
export function toSummary(r: Recipe | RecipeSummary): RecipeSummary {
  return {
    id: r.id,
    name: r.name,
    thumbnail: r.thumbnail,
    category: r.category || undefined,
    area: r.area || undefined,
    tags: r.tags,
  };
}

/**
 * Divide as instruções em passos. Remove numeração existente ("1.", "STEP 2")
 * e descarta linhas vazias ou que sejam apenas o rótulo do passo.
 */
export function parseSteps(instructions: string): string[] {
  return instructions
    .split(/\r?\n+/)
    .map((line) =>
      line
        .trim()
        .replace(/^(step\s*)?\d+[.):-]?\s*/i, '')
        .trim(),
    )
    .filter((line) => line.length > 0);
}

const UNICODE_FRACTIONS: Record<string, number> = {
  '½': 0.5,
  '⅓': 1 / 3,
  '⅔': 2 / 3,
  '¼': 0.25,
  '¾': 0.75,
  '⅛': 0.125,
};

const NICE_FRACTIONS: Array<[number, string]> = [
  [0.125, '⅛'],
  [0.25, '¼'],
  [1 / 3, '⅓'],
  [0.5, '½'],
  [2 / 3, '⅔'],
  [0.75, '¾'],
];

export function formatQuantity(n: number): string {
  const whole = Math.floor(n + 1e-9);
  const frac = n - whole;
  if (frac < 0.06) return String(whole || 0);
  const match = NICE_FRACTIONS.find(([v]) => Math.abs(v - frac) < 0.06);
  if (match) return whole ? `${whole}${match[1]}` : match[1];
  if (frac > 0.94) return String(whole + 1);
  return String(Math.round(n * 10) / 10);
}

/** Lê a quantidade no início da medida, devolvendo o valor e o texto restante. */
export function parseLeadingQuantity(text: string): { qty: number; rest: string } | null {
  const t = text.trimStart();
  let m: RegExpMatchArray | null;
  if ((m = t.match(/^(\d+)\s+(\d+)\/(\d+)/))) {
    return { qty: +m[1] + +m[2] / +m[3], rest: t.slice(m[0].length) };
  }
  if ((m = t.match(/^(\d+)\/(\d+)/)) && +m[2] !== 0) {
    return { qty: +m[1] / +m[2], rest: t.slice(m[0].length) };
  }
  if ((m = t.match(/^(\d+)\s*([½⅓⅔¼¾⅛])/))) {
    return { qty: +m[1] + UNICODE_FRACTIONS[m[2]], rest: t.slice(m[0].length) };
  }
  if ((m = t.match(/^([½⅓⅔¼¾⅛])/))) {
    return { qty: UNICODE_FRACTIONS[m[1]], rest: t.slice(m[0].length) };
  }
  if ((m = t.match(/^(\d+(?:[.,]\d+)?)/))) {
    return { qty: parseFloat(m[1].replace(',', '.')), rest: t.slice(m[0].length) };
  }
  return null;
}

/**
 * Multiplica a quantidade no início de uma medida ("1 1/2 cups", "200g", "½ tsp").
 * Medidas sem número inicial ("pinch", "to taste") e intervalos ("1-2") ficam intactos.
 */
export function scaleMeasure(measure: string, factor: number): string {
  if (!measure || factor === 1) return measure;
  const parsed = parseLeadingQuantity(measure);
  if (!parsed || parsed.qty <= 0) return measure;
  if (/^\s*[-–]\s*\d/.test(parsed.rest)) return measure;
  return `${formatQuantity(parsed.qty * factor)}${parsed.rest}`;
}

/** Chave estável para um item da lista de compras. */
export const shoppingKey = (recipeId: string, name: string) => `${recipeId}::${name.toLowerCase()}`;

/** Receita do dia: índice determinístico a partir da data (YYYY-MM-DD). */
export function dayKey(date = new Date()): string {
  return date.toISOString().slice(0, 10);
}
