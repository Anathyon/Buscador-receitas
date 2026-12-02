# 🍳 RecipeApp | Plataforma de Receitas Global

[![CI](https://github.com/Anathyon/Buscador-receitas/actions/workflows/ci.yml/badge.svg)](https://github.com/Anathyon/Buscador-receitas/actions/workflows/ci.yml)

Aplicação web moderna, acessível e instalável (PWA) para **descobrir, cozinhar e organizar receitas** de todo o mundo.
Construída com **React 19 + TypeScript + Tailwind CSS 4**, consumindo a API pública [TheMealDB](https://www.themealdb.com/api.php).

<div align="center">
  <img src="projeto-de-receitas/public/assets/Descktop-app.png" width="620" alt="Versão desktop" />
  <img src="projeto-de-receitas/public/assets/Mobile-app.jpeg" width="190" alt="Versão mobile em modo escuro" />
</div>

---

## ✨ Funcionalidades

**Descoberta**

- 🔎 **Busca com debounce** e histórico de buscas recentes
- 🧩 **Filtros combináveis** por categoria, culinária (país) e ingrediente — o estado fica na URL (`/?category=Beef&area=British`), então toda busca é compartilhável e o botão "voltar" funciona
- 🇧🇷 **Busca em português/espanhol**: "frango", "carne bovina" ou "lasanha" são convertidos para o inglês da API por um dicionário local (offline, instantâneo e gratuito)
- 🥕 **Busca por vários ingredientes** (`frango, tomate, alho`): receitas que usam todos eles
- 🎲 **Surpreenda-me** e **Receita do dia**
- ♾️ Paginação incremental ("Mostrar mais") e _skeletons_ de carregamento

**Receita**

- 📄 **Página própria por receita** (`/recipe/:id`) com link compartilhável
- ⚖️ **Ajuste de porções**: as medidas são recalculadas (suporta `1 1/2`, `½`, `200g`…)
- 📏 **Conversão de unidades** (original / métrico / imperial)
- ✅ Passos marcáveis com barra de progresso
- ⭐ **Avaliação por estrelas** e **anotações pessoais** em cada receita
- 🔥 **Modo cozinha**: passo a passo em tela cheia, navegação por setas e **tela sempre ligada** (Screen Wake Lock API)
- ⏱️ **Cronômetros automáticos**: detecta "asse por 40 minutos" no passo e oferece um timer (com alarme sonoro e vibração)
- 🛒 **Lista de compras** por receita ou **combinada** (soma o mesmo ingrediente de várias receitas), com checklist e botão de copiar
- 🗓️ **Planejador semanal**: distribua receitas pelos dias e gere a lista de compras da semana de uma vez
- 📤 Compartilhar (Web Share API), 🖨️ imprimir / salvar PDF (CSS de impressão dedicado) e vídeo no YouTube
- 🍽️ Receitas relacionadas

**Coleção pessoal**

- ❤️ Favoritos persistidos, com busca, **exportar/importar JSON** (migra automaticamente o formato antigo)

**Experiência e plataforma**

- 🌗 **Dark mode** (claro / escuro / sistema), sem "flash" no carregamento
- 🌍 **i18n** em Português, Inglês e Espanhol; categorias, países e ingredientes comuns são traduzidos por **dicionário local** e os passos via MyMemory (gratuito) com **cache persistente** e deduplicação
- 📱 **PWA**: instalável, funciona offline (conteúdo já visitado), aviso de nova versão e banner offline
- ♿ Acessibilidade: _skip link_, rótulos ARIA, foco visível, `prefers-reduced-motion`, navegação por teclado

---

## 📊 Qualidade medida

| Lighthouse (build de produção) | Performance | Acessibilidade | Boas práticas | SEO |
| ------------------------------ | :---------: | :------------: | :-----------: | :-: |
| Desktop                        |     95      |      100       |      100      | 100 |
| Mobile (CPU 4× mais lenta)     |     87      |      100       |      96       | 100 |

Além disso, o **axe-core** roda no CI em todas as páginas, nos temas claro e escuro, e falha o build em violações sérias de acessibilidade (WCAG 2.1 AA).

---

## 🧱 Arquitetura

```
src/
├── components/
│   ├── layout/     Header, Footer, Layout, PWAPrompts, ThemeToggle, LanguageMenu
│   ├── recipe/     RecipeCard, RecipeGrid, FilterPanel, SearchBar, CookMode, …
│   └── ui/         Skeleton, EmptyState, Toaster, ErrorBoundary
├── pages/          Home, Recipe, Favorites, ShoppingList, NotFound  (lazy-loaded)
├── hooks/          useRecipeQueries (TanStack Query), useDebounce, useWakeLock, …
├── services/       recipeService — acesso à API (AbortSignal, erros propagados)
├── store/          Zustand + persist: favoritos, lista de compras, tema, idioma, buscas
├── utils/          recipe (normalização, passos, escala de medidas), translator (cache)
├── lib/            i18n, queryClient, storage seguro
├── lang/           pt.json · en.json · es.json
└── types/
```

Decisões de projeto:

- **Zero custo operacional**: nenhuma chave de API, nenhum backend, nenhum serviço pago. Dados da TheMealDB, tradução de frases via MyMemory e todo o resto (dicionário, estado, PWA) roda no navegador.
- **Dados remotos** com TanStack Query (cache, retry, cancelamento, estados de loading/erro); **estado local persistido** com Zustand.
- **Camada de serviço** não engole erros: a UI distingue _"sem resultados"_ de _"falha de rede"_ e oferece "tentar novamente".
- **Modelo normalizado** (`Recipe` com `ingredients[]`) no lugar dos 40 campos `strIngredientN/strMeasureN` da API.
- **Filtros combinados** executados como interseção dos resultados (a API só aceita um filtro por vez).
- **Design tokens** em CSS variables (`--surface`, `--ink`, `--brand`…) → o dark mode não exige `dark:` em cada componente.
- **Service worker** próprio: _network-first_ para navegação e API, _cache-first_ para assets com hash, _stale-while-revalidate_ para imagens (com limite de entradas).
- **Code splitting** por rota, _chunks_ separados de vendor e animações do Framer Motion carregadas sob demanda (`LazyMotion`).

---

## 🧪 Stack

| Área         | Ferramentas                                                               |
| ------------ | ------------------------------------------------------------------------- |
| UI           | React 19, Tailwind CSS 4, Framer Motion, React Icons, Inter (self-hosted) |
| Dados/estado | TanStack Query, Zustand (`persist`), React Router 7                       |
| i18n         | react-intl                                                                |
| Qualidade    | TypeScript _strict_, ESLint, Prettier                                     |
| Testes       | Vitest + Testing Library (unit/integração), Playwright (E2E)              |
| CI           | GitHub Actions (lint → typecheck → testes → build → E2E)                  |

---

## 🚀 Como rodar

Pré-requisito: **Node.js 20+**. Não é necessária nenhuma chave de API.

```bash
cd projeto-de-receitas
npm install
npm run dev          # http://localhost:5173
```

| Script                  | O que faz                                        |
| ----------------------- | ------------------------------------------------ |
| `npm run dev`           | Servidor de desenvolvimento                      |
| `npm run build`         | Typecheck + build de produção                    |
| `npm run preview`       | Serve o build (necessário p/ testar PWA/offline) |
| `npm run lint`          | ESLint                                           |
| `npm run format`        | Prettier                                         |
| `npm test`              | Vitest em modo watch                             |
| `npm run test:run`      | Vitest uma vez                                   |
| `npm run test:coverage` | Cobertura de testes                              |
| `npm run test:e2e`      | Playwright (sobe o build e mocka a API)          |

> O service worker só é registrado no build de produção (`npm run build && npm run preview`).
> Primeira vez com E2E: `npx playwright install chromium`.

---

## ✅ Testes

- **Unitários/integração (Vitest)**: normalização de receitas, parser de passos, escala de medidas, tradutor (cache, dedupe, falhas), serviço da API (interseção de filtros, erros), stores, paridade das chaves de i18n, e páginas inteiras (busca, filtros, porções, modo cozinha, lista de compras, favoritos, estados de erro/vazio).
- **E2E (Playwright)**, em desktop e mobile, com a TheMealDB mockada: fluxo busca → detalhe → favorito, filtros na URL, porções + lista de compras, modo cozinha, tema persistente, troca de idioma, 404 e API fora do ar.

---

## 🌐 Deploy (gratuito)

O projeto é uma SPA estática, sem backend. O caminho mais simples é a **Vercel** (plano Hobby gratuito):

1. Em [vercel.com/new](https://vercel.com/new), importe o repositório do GitHub.
2. Defina **Root Directory** como `projeto-de-receitas` (o framework Vite é detectado sozinho).
3. Clique em **Deploy**. O `vercel.json` já cuida do fallback das rotas para `index.html`.

Alternativas gratuitas: Netlify ou Cloudflare Pages (mesmo ajuste de _root directory_ e fallback SPA) ou qualquer Apache (`public/.htaccess`).

---

## 🙏 Créditos

Receitas: [TheMealDB](https://www.themealdb.com/) · Tradução: [MyMemory](https://mymemory.translated.net/) · Projeto de estudo de **Anathyon**.
