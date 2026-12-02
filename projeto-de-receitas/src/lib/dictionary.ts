import type { Locale } from '../store/useLanguageStore';

/**
 * Dicionário local [en, pt, es] para termos que a API devolve em inglês
 * (categorias, culinárias e ingredientes comuns). Traduz instantaneamente, funciona
 * offline, não gasta a cota do serviço de tradução e permite buscar em pt/es.
 */
const ENTRIES: Array<[string, string, string]> = [
  // categorias
  ['Beef', 'Carne bovina', 'Carne de res'],
  ['Chicken', 'Frango', 'Pollo'],
  ['Dessert', 'Sobremesa', 'Postre'],
  ['Lamb', 'Cordeiro', 'Cordero'],
  ['Miscellaneous', 'Variados', 'Variados'],
  ['Pasta', 'Massas', 'Pasta'],
  ['Pork', 'Porco', 'Cerdo'],
  ['Seafood', 'Frutos do mar', 'Mariscos'],
  ['Side', 'Acompanhamento', 'Guarnición'],
  ['Starter', 'Entrada', 'Entrante'],
  ['Vegan', 'Vegano', 'Vegano'],
  ['Vegetarian', 'Vegetariano', 'Vegetariano'],
  ['Breakfast', 'Café da manhã', 'Desayuno'],
  ['Goat', 'Cabra', 'Cabra'],
  // culinárias
  ['American', 'Americana', 'Estadounidense'],
  ['British', 'Britânica', 'Británica'],
  ['Canadian', 'Canadense', 'Canadiense'],
  ['Chinese', 'Chinesa', 'China'],
  ['Croatian', 'Croata', 'Croata'],
  ['Dutch', 'Holandesa', 'Holandesa'],
  ['Egyptian', 'Egípcia', 'Egipcia'],
  ['Filipino', 'Filipina', 'Filipina'],
  ['French', 'Francesa', 'Francesa'],
  ['Greek', 'Grega', 'Griega'],
  ['Indian', 'Indiana', 'India'],
  ['Irish', 'Irlandesa', 'Irlandesa'],
  ['Italian', 'Italiana', 'Italiana'],
  ['Jamaican', 'Jamaicana', 'Jamaiquina'],
  ['Japanese', 'Japonesa', 'Japonesa'],
  ['Kenyan', 'Queniana', 'Keniana'],
  ['Malaysian', 'Malaia', 'Malasia'],
  ['Mexican', 'Mexicana', 'Mexicana'],
  ['Moroccan', 'Marroquina', 'Marroquí'],
  ['Polish', 'Polonesa', 'Polaca'],
  ['Portuguese', 'Portuguesa', 'Portuguesa'],
  ['Russian', 'Russa', 'Rusa'],
  ['Spanish', 'Espanhola', 'Española'],
  ['Thai', 'Tailandesa', 'Tailandesa'],
  ['Tunisian', 'Tunisiana', 'Tunecina'],
  ['Turkish', 'Turca', 'Turca'],
  ['Ukrainian', 'Ucraniana', 'Ucraniana'],
  ['Uruguayan', 'Uruguaia', 'Uruguaya'],
  ['Vietnamese', 'Vietnamita', 'Vietnamita'],
  ['Algerian', 'Argelina', 'Argelina'],
  ['Argentinian', 'Argentina', 'Argentina'],
  ['Australian', 'Australiana', 'Australiana'],
  ['Brazilian', 'Brasileira', 'Brasileña'],
  ['Unknown', 'Desconhecida', 'Desconocida'],
  // pratos comuns (usados principalmente na busca em pt/es)
  ['cake', 'bolo', 'pastel'],
  ['pie', 'torta', 'tarta'],
  ['soup', 'sopa', 'sopa'],
  ['salad', 'salada', 'ensalada'],
  ['lasagne', 'lasanha', 'lasaña'],
  ['burger', 'hambúrguer', 'hamburguesa'],
  ['pancake', 'panqueca', 'panqueque'],
  ['pancakes', 'panquecas', 'panqueques'],
  ['cookie', 'biscoito', 'galleta'],
  ['cookies', 'biscoitos', 'galletas'],
  ['stew', 'ensopado', 'estofado'],
  ['pudding', 'pudim', 'pudín'],
  ['roast', 'assado', 'asado'],
  ['sandwich', 'sanduíche', 'sándwich'],
  ['ice cream', 'sorvete', 'helado'],
  ['pizza', 'pizza', 'pizza'],
  ['tacos', 'tacos', 'tacos'],
  ['fried rice', 'arroz frito', 'arroz frito'],
  ['meatballs', 'almôndegas', 'albóndigas'],
  ['dumplings', 'bolinhos', 'empanadillas'],
  // carnes e peixes
  ['chicken', 'frango', 'pollo'],
  ['chicken breast', 'peito de frango', 'pechuga de pollo'],
  ['chicken thighs', 'coxa de frango', 'muslos de pollo'],
  ['beef', 'carne bovina', 'carne de res'],
  ['ground beef', 'carne moída', 'carne molida'],
  ['minced beef', 'carne moída', 'carne molida'],
  ['pork', 'carne de porco', 'cerdo'],
  ['lamb', 'cordeiro', 'cordero'],
  ['bacon', 'bacon', 'tocino'],
  ['ham', 'presunto', 'jamón'],
  ['sausage', 'linguiça', 'salchicha'],
  ['sausages', 'linguiças', 'salchichas'],
  ['turkey', 'peru', 'pavo'],
  ['duck', 'pato', 'pato'],
  ['egg', 'ovo', 'huevo'],
  ['eggs', 'ovos', 'huevos'],
  ['salmon', 'salmão', 'salmón'],
  ['tuna', 'atum', 'atún'],
  ['cod', 'bacalhau', 'bacalao'],
  ['prawns', 'camarões', 'gambas'],
  ['shrimp', 'camarão', 'camarón'],
  ['fish', 'peixe', 'pescado'],
  ['mussels', 'mexilhões', 'mejillones'],
  // laticínios
  ['milk', 'leite', 'leche'],
  ['butter', 'manteiga', 'mantequilla'],
  ['cheese', 'queijo', 'queso'],
  ['cheddar cheese', 'queijo cheddar', 'queso cheddar'],
  ['parmesan', 'parmesão', 'parmesano'],
  ['mozzarella', 'muçarela', 'mozzarella'],
  ['cream', 'creme de leite', 'nata'],
  ['double cream', 'creme de leite fresco', 'nata para montar'],
  ['sour cream', 'creme azedo', 'crema agria'],
  ['yogurt', 'iogurte', 'yogur'],
  ['natural yogurt', 'iogurte natural', 'yogur natural'],
  ['cream cheese', 'cream cheese', 'queso crema'],
  // vegetais e frutas
  ['onion', 'cebola', 'cebolla'],
  ['onions', 'cebolas', 'cebollas'],
  ['red onion', 'cebola roxa', 'cebolla morada'],
  ['spring onions', 'cebolinha', 'cebolleta'],
  ['garlic', 'alho', 'ajo'],
  ['garlic clove', 'dente de alho', 'diente de ajo'],
  ['garlic cloves', 'dentes de alho', 'dientes de ajo'],
  ['ginger', 'gengibre', 'jengibre'],
  ['tomato', 'tomate', 'tomate'],
  ['tomatoes', 'tomates', 'tomates'],
  ['chopped tomatoes', 'tomate picado', 'tomate triturado'],
  ['tomato puree', 'purê de tomate', 'puré de tomate'],
  ['tomato paste', 'extrato de tomate', 'concentrado de tomate'],
  ['potato', 'batata', 'patata'],
  ['potatoes', 'batatas', 'patatas'],
  ['sweet potato', 'batata-doce', 'batata dulce'],
  ['carrot', 'cenoura', 'zanahoria'],
  ['carrots', 'cenouras', 'zanahorias'],
  ['celery', 'aipo', 'apio'],
  ['pepper', 'pimenta', 'pimienta'],
  ['black pepper', 'pimenta-do-reino', 'pimienta negra'],
  ['red pepper', 'pimentão vermelho', 'pimiento rojo'],
  ['green pepper', 'pimentão verde', 'pimiento verde'],
  ['chilli', 'pimenta chili', 'chile'],
  ['chili', 'pimenta chili', 'chile'],
  ['mushrooms', 'cogumelos', 'champiñones'],
  ['spinach', 'espinafre', 'espinacas'],
  ['broccoli', 'brócolis', 'brócoli'],
  ['cabbage', 'repolho', 'repollo'],
  ['lettuce', 'alface', 'lechuga'],
  ['cucumber', 'pepino', 'pepino'],
  ['zucchini', 'abobrinha', 'calabacín'],
  ['courgette', 'abobrinha', 'calabacín'],
  ['aubergine', 'berinjela', 'berenjena'],
  ['eggplant', 'berinjela', 'berenjena'],
  ['pumpkin', 'abóbora', 'calabaza'],
  ['corn', 'milho', 'maíz'],
  ['peas', 'ervilhas', 'guisantes'],
  ['beans', 'feijão', 'frijoles'],
  ['kidney beans', 'feijão vermelho', 'frijoles rojos'],
  ['black beans', 'feijão preto', 'frijoles negros'],
  ['chickpeas', 'grão-de-bico', 'garbanzos'],
  ['lentils', 'lentilhas', 'lentejas'],
  ['avocado', 'abacate', 'aguacate'],
  ['lemon', 'limão-siciliano', 'limón'],
  ['lemon juice', 'suco de limão', 'zumo de limón'],
  ['lime', 'limão', 'lima'],
  ['orange', 'laranja', 'naranja'],
  ['apple', 'maçã', 'manzana'],
  ['banana', 'banana', 'plátano'],
  ['strawberries', 'morangos', 'fresas'],
  ['mango', 'manga', 'mango'],
  ['coconut milk', 'leite de coco', 'leche de coco'],
  ['raisins', 'uvas-passas', 'pasas'],
  ['olives', 'azeitonas', 'aceitunas'],
  // despensa
  ['salt', 'sal', 'sal'],
  ['sugar', 'açúcar', 'azúcar'],
  ['brown sugar', 'açúcar mascavo', 'azúcar moreno'],
  ['icing sugar', 'açúcar de confeiteiro', 'azúcar glas'],
  ['caster sugar', 'açúcar refinado', 'azúcar extrafino'],
  ['flour', 'farinha', 'harina'],
  ['plain flour', 'farinha de trigo', 'harina de trigo'],
  ['self-raising flour', 'farinha com fermento', 'harina con levadura'],
  ['cornstarch', 'amido de milho', 'maicena'],
  ['cornflour', 'amido de milho', 'maicena'],
  ['baking powder', 'fermento em pó', 'levadura en polvo'],
  ['baking soda', 'bicarbonato de sódio', 'bicarbonato de sodio'],
  ['yeast', 'fermento', 'levadura'],
  ['olive oil', 'azeite de oliva', 'aceite de oliva'],
  ['vegetable oil', 'óleo vegetal', 'aceite vegetal'],
  ['sunflower oil', 'óleo de girassol', 'aceite de girasol'],
  ['oil', 'óleo', 'aceite'],
  ['vinegar', 'vinagre', 'vinagre'],
  ['white wine vinegar', 'vinagre de vinho branco', 'vinagre de vino blanco'],
  ['soy sauce', 'molho de soja', 'salsa de soja'],
  ['honey', 'mel', 'miel'],
  ['mustard', 'mostarda', 'mostaza'],
  ['ketchup', 'ketchup', 'kétchup'],
  ['mayonnaise', 'maionese', 'mayonesa'],
  ['water', 'água', 'agua'],
  ['stock', 'caldo', 'caldo'],
  ['chicken stock', 'caldo de galinha', 'caldo de pollo'],
  ['beef stock', 'caldo de carne', 'caldo de res'],
  ['vegetable stock', 'caldo de legumes', 'caldo de verduras'],
  ['red wine', 'vinho tinto', 'vino tinto'],
  ['white wine', 'vinho branco', 'vino blanco'],
  ['beer', 'cerveja', 'cerveza'],
  ['rice', 'arroz', 'arroz'],
  ['basmati rice', 'arroz basmati', 'arroz basmati'],
  ['noodles', 'macarrão', 'fideos'],
  ['spaghetti', 'espaguete', 'espagueti'],
  ['penne', 'penne', 'penne'],
  ['bread', 'pão', 'pan'],
  ['breadcrumbs', 'farinha de rosca', 'pan rallado'],
  ['tortilla', 'tortilla', 'tortilla'],
  ['oats', 'aveia', 'avena'],
  ['peanut butter', 'pasta de amendoim', 'mantequilla de maní'],
  ['almonds', 'amêndoas', 'almendras'],
  ['walnuts', 'nozes', 'nueces'],
  ['peanuts', 'amendoins', 'cacahuetes'],
  ['cashew nuts', 'castanhas-de-caju', 'anacardos'],
  ['chocolate', 'chocolate', 'chocolate'],
  ['dark chocolate', 'chocolate amargo', 'chocolate negro'],
  ['cocoa', 'cacau em pó', 'cacao en polvo'],
  ['vanilla extract', 'essência de baunilha', 'extracto de vainilla'],
  // ervas e temperos
  ['parsley', 'salsinha', 'perejil'],
  ['coriander', 'coentro', 'cilantro'],
  ['basil', 'manjericão', 'albahaca'],
  ['oregano', 'orégano', 'orégano'],
  ['thyme', 'tomilho', 'tomillo'],
  ['rosemary', 'alecrim', 'romero'],
  ['mint', 'hortelã', 'menta'],
  ['bay leaf', 'folha de louro', 'hoja de laurel'],
  ['bay leaves', 'folhas de louro', 'hojas de laurel'],
  ['cinnamon', 'canela', 'canela'],
  ['cumin', 'cominho', 'comino'],
  ['paprika', 'páprica', 'pimentón'],
  ['turmeric', 'cúrcuma', 'cúrcuma'],
  ['nutmeg', 'noz-moscada', 'nuez moscada'],
  ['chilli powder', 'pimenta em pó', 'chile en polvo'],
  ['curry powder', 'curry em pó', 'curry en polvo'],
  ['garam masala', 'garam masala', 'garam masala'],
  ['sesame seeds', 'sementes de gergelim', 'semillas de sésamo'],
];

const strip = (s: string) => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().trim();

const IDX: Record<Locale, number> = { en: 0, pt: 1, es: 2 };

const byEnglish = new Map<string, [string, string, string]>();
const toEnglishMap = new Map<string, string>(); // termo pt/es (sem acento) → en

for (const entry of ENTRIES) {
  const key = strip(entry[0]);
  if (!byEnglish.has(key)) byEnglish.set(key, entry);
  for (const idx of [1, 2]) {
    const k = strip(entry[idx]);
    if (!toEnglishMap.has(k)) toEnglishMap.set(k, entry[0].toLowerCase());
  }
}

/** Replica a capitalização do termo original (a entrada do dicionário pode ter outra). */
const matchCase = (original: string, translated: string) => {
  const upper = original[0] === original[0].toUpperCase() && original[0] !== original[0].toLowerCase();
  return (upper ? translated[0].toUpperCase() : translated[0].toLowerCase()) + translated.slice(1);
};

/** Tradução instantânea de um termo conhecido (null se não estiver no dicionário). */
export function localize(term: string, locale: Locale): string | null {
  if (!term || locale === 'en') return null;
  const entry = byEnglish.get(strip(term));
  return entry ? matchCase(term, entry[IDX[locale]]) : null;
}

/** Igual a `localize`, mas devolve o próprio termo quando não conhece. */
export const localizeOr = (term: string, locale: Locale): string => localize(term, locale) ?? term;

/**
 * Converte uma busca digitada em pt/es para inglês (idioma da API).
 * Tenta a frase inteira, depois pares/palavras; o que não conhece fica como está.
 */
export function toEnglishQuery(query: string): string {
  const q = query.trim();
  if (!q) return q;
  const whole = toEnglishMap.get(strip(q));
  if (whole) return whole;
  const words = q.split(/\s+/);
  const out: string[] = [];
  for (let i = 0; i < words.length;) {
    const pair = i + 1 < words.length ? toEnglishMap.get(strip(`${words[i]} ${words[i + 1]}`)) : undefined;
    if (pair) {
      out.push(pair);
      i += 2;
      continue;
    }
    const single = strip(words[i]);
    out.push(toEnglishMap.get(single) ?? toEnglishMap.get(single.replace(/s$/, '')) ?? words[i]);
    i += 1;
  }
  return out.join(' ');
}
