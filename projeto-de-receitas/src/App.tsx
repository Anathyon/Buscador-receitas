import { lazy, Suspense } from 'react';
import { QueryClientProvider } from '@tanstack/react-query';
import { LazyMotion } from 'framer-motion';
import { IntlProvider } from 'react-intl';
import { Route, Routes } from 'react-router-dom';
import { Layout } from './components/layout/Layout';
import { ErrorBoundary } from './components/ui/ErrorBoundary';
import { RecipeGridSkeleton } from './components/recipe/RecipeGrid';
import { messages } from './lib/i18n';
import { queryClient } from './lib/queryClient';
import { useLanguageStore } from './store/useLanguageStore';

// Rotas carregadas sob demanda (code splitting)
const HomePage = lazy(() => import('./pages/HomePage'));
const RecipePage = lazy(() => import('./pages/RecipePage'));
const FavoritesPage = lazy(() => import('./pages/FavoritesPage'));
const ShoppingListPage = lazy(() => import('./pages/ShoppingListPage'));
const PlannerPage = lazy(() => import('./pages/PlannerPage'));
const NotFoundPage = lazy(() => import('./pages/NotFoundPage'));

const PageFallback = () => (
  <div className="mx-auto max-w-7xl px-4 py-10">
    <RecipeGridSkeleton count={4} />
  </div>
);

const App = () => {
  const locale = useLanguageStore((s) => s.locale);

  return (
    <ErrorBoundary>
      <QueryClientProvider client={queryClient}>
        <IntlProvider locale={locale} messages={messages[locale]} defaultLocale="pt" onError={() => {}}>
          <LazyMotion features={() => import('./lib/motionFeatures').then((mod) => mod.default)}>
            <Suspense fallback={<PageFallback />}>
              <Routes>
                <Route element={<Layout />}>
                  <Route index element={<HomePage />} />
                  <Route path="recipe/:id" element={<RecipePage />} />
                  <Route path="favorites" element={<FavoritesPage />} />
                  <Route path="shopping-list" element={<ShoppingListPage />} />
                  <Route path="planner" element={<PlannerPage />} />
                  <Route path="*" element={<NotFoundPage />} />
                </Route>
              </Routes>
            </Suspense>
          </LazyMotion>
        </IntlProvider>
      </QueryClientProvider>
    </ErrorBoundary>
  );
};

export default App;
